import * as yaml from 'js-yaml';
import { marked } from 'marked';

// ---------------- types & state ----------------
type Data = {
  title: string;
  category: string;
  summary: string;
  priceFrom?: number;
  priceNote?: string;
  stripeLink?: string;
  delivery: string;
  platforms: string[];
  outcomes: string[];
  featured: boolean;
  order: number;
  draft: boolean;
  [k: string]: unknown;
};
type Item = {
  key: string; // stable client id
  slug: string;
  path: string | null; // original path in repo (null = new)
  sha: string | null;
  original: string; // serialized content as loaded (for dirty check)
  data: Data;
  body: string;
  deleted: boolean;
};

const API = '/api/admin.php';
const DIR = 'src/content/products';
const FIELD_ORDER = ['title', 'category', 'summary', 'priceFrom', 'priceNote', 'stripeLink', 'delivery', 'platforms', 'outcomes', 'featured', 'order', 'draft'];
const CATS: Record<string, string> = JSON.parse(document.body.dataset.categories || '{}');
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

let csrf = '';
let items: Item[] = [];
let openKey: string | null = null;
let lastPublishedSha: string | null = null;
let deployTimer: number | undefined;

const $ = <T extends HTMLElement = HTMLElement>(s: string, root: ParentNode = document) => root.querySelector(s) as T;
const $$ = <T extends HTMLElement = HTMLElement>(s: string, root: ParentNode = document) => [...root.querySelectorAll(s)] as T[];

function h(tag: string, attrs: Record<string, unknown> = {}, ...kids: (Node | string | null | undefined | false)[]) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') el.className = String(v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v as EventListener);
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, String(v));
  }
  for (const c of kids) if (c !== null && c !== undefined && c !== false) el.append(c);
  return el;
}

// ---------------- API ----------------
async function api(action: string, opts: { method?: string; body?: unknown } = {}) {
  const res = await fetch(`${API}?action=${action}`, {
    method: opts.method || 'GET',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', ...(csrf ? { 'X-CSRF-Token': csrf } : {}) },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  let data: any = {};
  try { data = await res.json(); } catch { data = { error: `Server returned ${res.status}. Is PHP enabled for /api/?` }; }
  if (res.status === 401 && action !== 'login') { showAuth('login'); }
  if (!res.ok) throw Object.assign(new Error(data.error || `Request failed (${res.status})`), { status: res.status, data });
  return data;
}

// ---------------- parse / serialize ----------------
function parse(content: string): { data: Data; body: string } {
  const m = content.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  const raw = (m ? yaml.load(m[1]) : {}) as Partial<Data>;
  return {
    data: {
      title: '', category: 'agent', summary: '', delivery: '', platforms: [], outcomes: [],
      featured: false, order: 100, draft: false,
      ...raw,
    } as Data,
    body: (m ? m[2] : content).replace(/^\n+/, ''),
  };
}
function serialize(it: Item): string {
  const d = it.data;
  const out: Record<string, unknown> = {};
  for (const k of FIELD_ORDER) {
    const v = d[k];
    if (v === undefined || v === null || v === '') continue;
    if (Array.isArray(v) && v.length === 0 && (k === 'platforms' || k === 'outcomes')) { out[k] = []; continue; }
    out[k] = v;
  }
  // keep any unknown fields an AI or human added by hand
  for (const k of Object.keys(d)) if (!FIELD_ORDER.includes(k) && d[k] !== undefined) out[k] = d[k];
  const fm = yaml.dump(out, { lineWidth: -1, noRefs: true, quotingType: '"' });
  return `---\n${fm}---\n\n${it.body.trim()}\n`;
}
const pathFor = (slug: string) => `${DIR}/${slug}.md`;
const isDirty = (it: Item) => it.deleted ? it.path !== null : (it.path === null || serialize(it) !== it.original || pathFor(it.slug) !== it.path);
const dirtyItems = () => items.filter(isDirty);

function validate(it: Item): string[] {
  const e: string[] = [];
  const d = it.data;
  if (!d.title.trim()) e.push('Title is required.');
  if (!SLUG_RE.test(it.slug)) e.push('Slug must be lowercase letters, numbers and single hyphens.');
  if (items.some((o) => o !== it && !o.deleted && o.slug === it.slug)) e.push('Another listing already uses this slug.');
  if (!CATS[d.category]) e.push('Pick a category.');
  if (!d.summary.trim()) e.push('Summary is required.');
  if (d.summary.length > 220) e.push('Summary must be 220 characters or fewer.');
  if (!d.delivery.trim()) e.push('Delivery is required.');
  if (d.priceFrom !== undefined && (!Number.isInteger(d.priceFrom) || d.priceFrom <= 0)) e.push('Price must be a whole number above zero.');
  if (d.stripeLink) { try { const u = new URL(d.stripeLink); if (u.protocol !== 'https:') e.push('Stripe link must start with https://'); } catch { e.push('Stripe link is not a valid URL.'); } }
  if (/—/.test(JSON.stringify(d) + it.body)) e.push('Replace em dashes (—) with commas, colons or full stops.');
  return e;
}

// ---------------- auth screens ----------------
function showAuth(view: 'login' | 'setup' | 'missing' | 'loading', missing: string[] = []) {
  $('#screen-app').hidden = true;
  $('#screen-auth').hidden = false;
  $$('[data-view]').forEach((v) => (v.hidden = v.dataset.view !== view));
  if (view === 'missing') {
    const labels: Record<string, string> = {
      admin_password_hash: 'admin_password_hash (your hashed admin password)',
      github_token: 'github_token (fine-grained token for this repo)',
    };
    $('.missing-list').replaceChildren(...missing.map((m) => h('li', {}, h('code', {}, labels[m] || m))));
  }
  if (view === 'login') setTimeout(() => $<HTMLInputElement>('#login-pw').focus(), 30);
}

async function boot() {
  showAuth('loading');
  try {
    const s = await api('status');
    if (s.authed) { csrf = s.csrf; return startApp(); }
    if (s.missing.includes('admin_password_hash')) return showAuth('setup');
    showAuth('login');
  } catch (e: any) {
    showAuth('missing', [e.message]);
  }
}

$('#login-form').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const msg = $('#login-form .auth-msg');
  const btn = $<HTMLButtonElement>('#login-form button');
  msg.textContent = ''; btn.disabled = true;
  try {
    const r = await api('login', { method: 'POST', body: { password: $<HTMLInputElement>('#login-pw').value } });
    csrf = r.csrf;
    $<HTMLInputElement>('#login-pw').value = '';
    const s = await api('status');
    if (s.missing.length) return showAuth('missing', s.missing);
    startApp();
  } catch (e: any) { msg.textContent = e.message; }
  finally { btn.disabled = false; }
});

$('#setup-form').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const msg = $('#setup-form .auth-msg');
  const a = $<HTMLInputElement>('#setup-pw').value, b = $<HTMLInputElement>('#setup-pw2').value;
  msg.textContent = '';
  if (a !== b) { msg.textContent = 'Passwords do not match.'; return; }
  try {
    const r = await api('hash', { method: 'POST', body: { password: a } });
    $<HTMLInputElement>('#setup-hash').value = r.hash;
    $('#setup-result').hidden = false;
    $('#setup-form').hidden = true;
  } catch (e: any) { msg.textContent = e.message; }
});

document.addEventListener('click', (ev) => {
  const t = (ev.target as HTMLElement).closest<HTMLElement>('[data-copy]');
  if (!t) return;
  const input = $<HTMLInputElement>(t.dataset.copy!);
  navigator.clipboard?.writeText(input.value).then(() => toast('Copied to clipboard'), () => { input.select(); });
});

$('#logout').addEventListener('click', async () => {
  if (dirtyItems().length && !confirm('You have unpublished changes. Sign out anyway?')) return;
  await api('logout', { method: 'POST' }).catch(() => {});
  csrf = ''; items = [];
  showAuth('login');
});

// ---------------- app ----------------
async function startApp() {
  $('#screen-auth').hidden = true;
  $('#screen-app').hidden = false;
  const sel = $<HTMLSelectElement>('#cat-filter');
  if (sel.options.length === 1) for (const [k, v] of Object.entries(CATS)) sel.append(h('option', { value: k }, v));
  const fc = $<HTMLSelectElement>('#f-category');
  if (!fc.options.length) for (const [k, v] of Object.entries(CATS)) fc.append(h('option', { value: k }, v.replace(/s$/, '')));
  await load();
  pollDeploy();
}

async function load() {
  try {
    const r = await api('list');
    items = (r.files as { path: string; sha: string; content: string }[]).map((f) => {
      const { data, body } = parse(f.content);
      const slug = f.path.split('/').pop()!.replace(/\.md$/, '');
      const it: Item = { key: slug + ':' + f.sha.slice(0, 7), slug, path: f.path, sha: f.sha, original: '', data, body, deleted: false };
      it.original = serialize(it); // normalize so untouched files are not "dirty"
      return it;
    });
    render();
  } catch (e: any) {
    $('#rows').replaceChildren(h('tr', {}, h('td', { colspan: 8, class: 'err-cell' }, e.message)));
  }
}

function sorted() {
  return [...items].sort((a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title));
}

function render() {
  const q = $<HTMLInputElement>('#search').value.trim().toLowerCase();
  const cat = $<HTMLSelectElement>('#cat-filter').value;
  const vis = $<HTMLSelectElement>('#vis-filter').value;
  const live = items.filter((i) => !i.deleted);
  $('#kpi-total').textContent = String(live.length);
  $('#kpi-live').textContent = String(live.filter((i) => !i.data.draft).length);
  $('#kpi-hidden').textContent = String(live.filter((i) => i.data.draft).length);
  $('#kpi-stripe').textContent = String(live.filter((i) => i.data.stripeLink && !i.data.draft).length);

  const rows = sorted().filter((it) => {
    if (cat && it.data.category !== cat) return false;
    if (vis === 'live' && it.data.draft) return false;
    if (vis === 'hidden' && !it.data.draft) return false;
    if (q && !`${it.data.title} ${it.slug} ${it.data.summary}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const tbody = $('#rows');
  if (!rows.length) {
    tbody.replaceChildren(h('tr', {}, h('td', { colspan: 8, class: 'muted', style: 'padding:28px' }, items.length ? 'No listings match your filters.' : 'No listings yet. Create the first one.')));
  } else {
    tbody.replaceChildren(...rows.map(rowFor));
  }
  updatePubbar();
}

function rowFor(it: Item) {
  const d = it.data;
  const dirty = isDirty(it);
  const errs = it.deleted ? [] : validate(it);
  const price = h('input', {
    type: 'number', min: 1, step: 1, value: d.priceFrom ?? '', placeholder: 'Custom quote', class: 'cell-input', 'aria-label': `Price for ${d.title}`,
    disabled: it.deleted,
    oninput: (e: Event) => { const v = (e.target as HTMLInputElement).value; d.priceFrom = v === '' ? undefined : Math.round(Number(v)); markRow(it); },
  });
  const order = h('input', {
    type: 'number', step: 1, value: d.order, class: 'cell-input cell-input--sm', 'aria-label': `Sort order for ${d.title}`, disabled: it.deleted,
    onchange: (e: Event) => { d.order = Math.round(Number((e.target as HTMLInputElement).value) || 0); render(); },
  });
  const toggle = (checked: boolean, label: string, fn: (v: boolean) => void) =>
    h('label', { class: 'switch switch--sm', title: label }, h('input', { type: 'checkbox', checked, disabled: it.deleted, 'aria-label': label, onchange: (e: Event) => { fn((e.target as HTMLInputElement).checked); render(); } }), h('span'));

  return h('tr', { class: [dirty ? 'is-dirty' : '', it.deleted ? 'is-deleted' : '', errs.length ? 'has-err' : ''].join(' '), dataset: { key: it.key } },
    h('td', {},
      h('button', { class: 'lname', onclick: () => openDrawer(it.key) },
        h('strong', {}, d.title || 'Untitled'),
        h('span', {}, `/marketplace/${it.slug}/`),
      ),
      dirty ? h('em', { class: 'badge badge--dirty' }, it.deleted ? 'Will be deleted' : it.path === null ? 'New' : 'Edited') : null,
      errs.length ? h('em', { class: 'badge badge--err', title: errs.join('\n') }, `${errs.length} issue${errs.length > 1 ? 's' : ''}`) : null,
    ),
    h('td', {}, h('span', { class: `tag tag--${d.category}` }, (CATS[d.category] || d.category).replace(/s$/, ''))),
    h('td', { class: 'num' }, h('div', { class: 'price-cell' }, h('span', {}, '$'), price)),
    h('td', {}, d.stripeLink ? h('span', { class: 'pill pill--ok' }, 'Buy now') : h('span', { class: 'pill' }, 'Request')),
    h('td', { class: 'c' }, toggle(d.featured, `Featured: ${d.title}`, (v) => (d.featured = v))),
    h('td', { class: 'c' }, toggle(!d.draft, `Live: ${d.title}`, (v) => (d.draft = !v))),
    h('td', { class: 'num' }, order),
    h('td', { class: 'r' },
      it.deleted
        ? h('button', { class: 'btn btn--ghost btn--sm', onclick: () => { it.deleted = false; render(); } }, 'Undo')
        : h('button', { class: 'btn btn--ghost btn--sm', onclick: () => openDrawer(it.key) }, 'Edit'),
    ),
  );
}

function markRow(it: Item) {
  // lightweight update while typing in a cell (avoid re-render stealing focus)
  const tr = $(`tr[data-key="${CSS.escape(it.key)}"]`);
  if (tr) tr.classList.toggle('is-dirty', isDirty(it));
  updatePubbar();
}

function updatePubbar() {
  const n = dirtyItems().length;
  $('#pubbar').hidden = n === 0;
  $('#dirty-count').textContent = String(n);
  $('#dirty-s').textContent = n === 1 ? '' : 's';
  document.body.classList.toggle('has-pubbar', n > 0);
}

['#search', '#cat-filter', '#vis-filter'].forEach((s) => $(s).addEventListener('input', render));

$('#new-listing').addEventListener('click', () => {
  let n = 1, slug = 'new-listing';
  while (items.some((i) => i.slug === slug)) slug = `new-listing-${++n}`;
  const maxOrder = Math.max(0, ...items.map((i) => i.data.order));
  const it: Item = {
    key: 'new:' + Date.now(), slug, path: null, sha: null, original: '', deleted: false,
    data: { title: '', category: 'agent', summary: '', delivery: '', platforms: [], outcomes: [], featured: false, order: maxOrder + 1, draft: true },
    body: '## What it does\n\nDescribe the job it takes over.\n\n## How we build it\n\n1. **Step.** What happens.\n\n## What you get\n\n- Deliverable\n\n## Good fit if\n\nWho this is for.\n',
  };
  items.push(it);
  render();
  openDrawer(it.key);
  setTimeout(() => $<HTMLInputElement>('#f-title').focus(), 60);
});

// ---------------- drawer ----------------
const F = {
  title: () => $<HTMLInputElement>('#f-title'),
  slug: () => $<HTMLInputElement>('#f-slug'),
  category: () => $<HTMLSelectElement>('#f-category'),
  summary: () => $<HTMLTextAreaElement>('#f-summary'),
  price: () => $<HTMLInputElement>('#f-price'),
  priceNote: () => $<HTMLInputElement>('#f-pricenote'),
  stripe: () => $<HTMLInputElement>('#f-stripe'),
  delivery: () => $<HTMLInputElement>('#f-delivery'),
  platforms: () => $<HTMLInputElement>('#f-platforms'),
  outcomes: () => $<HTMLTextAreaElement>('#f-outcomes'),
  live: () => $<HTMLInputElement>('#f-live'),
  featured: () => $<HTMLInputElement>('#f-featured'),
  order: () => $<HTMLInputElement>('#f-order'),
  body: () => $<HTMLTextAreaElement>('#f-body'),
};
const current = () => items.find((i) => i.key === openKey)!;

function openDrawer(key: string) {
  openKey = key;
  const it = current();
  const d = it.data;
  $('#drawer-kicker').textContent = it.path === null ? 'New listing' : 'Edit listing';
  F.title().value = d.title;
  F.slug().value = it.slug;
  F.slug().readOnly = it.path !== null;
  $('#slug-hint').textContent = it.path !== null ? 'Fixed after publishing so links keep working. Duplicate to change it.' : 'Becomes the page address.';
  F.category().value = d.category;
  F.summary().value = d.summary;
  F.price().value = d.priceFrom != null ? String(d.priceFrom) : '';
  F.priceNote().value = d.priceNote ?? '';
  F.stripe().value = d.stripeLink ?? '';
  F.delivery().value = d.delivery;
  F.platforms().value = d.platforms.join(', ');
  F.outcomes().value = d.outcomes.join('\n');
  F.live().checked = !d.draft;
  F.featured().checked = d.featured;
  F.order().value = String(d.order);
  F.body().value = it.body;
  selectTab('details');
  refreshDrawer();
  $('#scrim').hidden = false;
  $('#drawer').classList.add('open');
  $('#drawer').setAttribute('aria-hidden', 'false');
}
function closeDrawer() {
  $('#drawer').classList.remove('open');
  $('#drawer').setAttribute('aria-hidden', 'true');
  $('#scrim').hidden = true;
  openKey = null;
  render();
}
function readDrawer() {
  const it = current();
  if (!it) return;
  const d = it.data;
  d.title = F.title().value.trim() ? F.title().value : '';
  if (it.path === null) it.slug = F.slug().value.trim();
  d.category = F.category().value;
  d.summary = F.summary().value.replace(/\s+/g, ' ').trimStart();
  d.priceFrom = F.price().value === '' ? undefined : Math.round(Number(F.price().value));
  d.priceNote = F.priceNote().value.trim() || undefined;
  d.stripeLink = F.stripe().value.trim() || undefined;
  d.delivery = F.delivery().value;
  d.platforms = F.platforms().value.split(',').map((s) => s.trim()).filter(Boolean);
  d.outcomes = F.outcomes().value.split('\n').map((s) => s.trim()).filter(Boolean);
  d.draft = !F.live().checked;
  d.featured = F.featured().checked;
  d.order = Math.round(Number(F.order().value) || 0);
  it.body = F.body().value;
  refreshDrawer();
}
function refreshDrawer() {
  const it = current();
  if (!it) return;
  $('#drawer-title').textContent = it.data.title || 'Untitled listing';
  $('#summary-count').textContent = `${it.data.summary.length}/220`;
  $('#summary-count').classList.toggle('over', it.data.summary.length > 200);
  $('#body-preview').innerHTML = marked.parse(it.body, { async: false }) as string;
  $('#card-preview').replaceChildren(cardFor(it));
  $('#preview-link').replaceChildren(
    it.path ? h('a', { href: `/marketplace/${it.slug}/`, target: '_blank', rel: 'noopener' }, `Open the live page /marketplace/${it.slug}/ ↗`) : 'This page will exist after you publish.',
  );
  const errs = validate(it);
  $('#drawer-errors').textContent = errs[0] ?? '';
  updatePubbar();
}
function cardFor(it: Item) {
  const d = it.data;
  return h('div', { class: 'card product in' },
    h('div', { class: 'product-top' },
      h('span', { class: `tag tag--${d.category}` }, (CATS[d.category] || '').replace(/s$/, '')),
      h('span', { class: 'chip' }, d.stripeLink ? 'Buy online' : 'Built to order'),
    ),
    h('h3', {}, d.title || 'Untitled'),
    h('p', {}, d.summary || 'Summary goes here.'),
    d.platforms.length ? h('div', { class: 'chips' }, ...d.platforms.slice(0, 4).map((p) => h('span', { class: 'chip' }, p))) : null,
    h('div', { class: 'product-foot' },
      h('div', { class: 'price' }, h('small', {}, d.priceFrom ? 'From' : 'Pricing'), d.priceFrom ? `$${d.priceFrom.toLocaleString('en-US')}` : 'Custom quote'),
      h('span', { class: 'go' }, 'View →'),
    ),
  );
}
function selectTab(name: string) {
  $$('[role="tab"]').forEach((t) => t.setAttribute('aria-selected', String(t.dataset.tab === name)));
  $$('[data-pane]').forEach((p) => (p.hidden = p.dataset.pane !== name));
}
$$('[role="tab"]').forEach((t) => t.addEventListener('click', () => selectTab(t.dataset.tab!)));
$('#drawer').addEventListener('input', readDrawer);
$('#drawer').addEventListener('change', readDrawer);
F.title().addEventListener('input', () => {
  const it = current();
  if (it && it.path === null && (!F.slug().dataset.touched)) {
    F.slug().value = F.title().value.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
    readDrawer();
  }
});
F.slug().addEventListener('input', () => (F.slug().dataset.touched = '1'));
$('#drawer-close').addEventListener('click', closeDrawer);
$('#drawer-done').addEventListener('click', closeDrawer);
$('#scrim').addEventListener('click', closeDrawer);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && openKey) closeDrawer(); });
$('#delete-listing').addEventListener('click', () => {
  const it = current();
  if (!it) return;
  if (it.path === null) { items = items.filter((i) => i !== it); closeDrawer(); return; }
  if (!confirm(`Delete "${it.data.title}"? It will be removed from the site when you publish. Tip: switching off "Live" hides it instead and keeps the content.`)) return;
  it.deleted = true;
  closeDrawer();
});
$('#duplicate-listing').addEventListener('click', () => {
  const src = current();
  if (!src) return;
  let slug = `${src.slug}-copy`, n = 1;
  while (items.some((i) => i.slug === slug)) slug = `${src.slug}-copy-${++n}`;
  const it: Item = { key: 'new:' + Date.now(), slug, path: null, sha: null, original: '', deleted: false, data: structuredClone({ ...src.data, title: `${src.data.title} (copy)`, draft: true }), body: src.body };
  items.push(it);
  closeDrawer();
  openDrawer(it.key);
  F.slug().dataset.touched = '1';
});

// ---------------- publish ----------------
$('#discard').addEventListener('click', () => {
  if (!confirm('Discard all unpublished changes?')) return;
  load();
});
$('#publish').addEventListener('click', async () => {
  const dirty = dirtyItems();
  const bad = dirty.filter((i) => !i.deleted && validate(i).length);
  if (bad.length) {
    toast(`Fix ${bad.length} listing${bad.length > 1 ? 's' : ''} first: ${bad.map((b) => b.data.title || b.slug).join(', ')}`, 'err');
    openDrawer(bad[0].key);
    return;
  }
  const changes: { path: string; baseSha: string | null; content: string | null }[] = [];
  for (const it of dirty) {
    const newPath = pathFor(it.slug);
    if (it.deleted) { changes.push({ path: it.path!, baseSha: it.sha, content: null }); continue; }
    if (it.path && it.path !== newPath) changes.push({ path: it.path, baseSha: it.sha, content: null });
    changes.push({ path: newPath, baseSha: it.path === newPath ? it.sha : null, content: serialize(it) });
  }
  const btn = $<HTMLButtonElement>('#publish');
  btn.disabled = true; btn.textContent = 'Publishing…';
  try {
    const r = await api('save', { method: 'POST', body: { changes, message: $<HTMLInputElement>('#commit-note').value } });
    lastPublishedSha = r.commit;
    $<HTMLInputElement>('#commit-note').value = '';
    toast(`Published ${r.summary.length} change${r.summary.length > 1 ? 's' : ''}. The site updates in about a minute.`, 'ok');
    await load();
    pollDeploy(true);
  } catch (e: any) {
    toast(e.message, 'err');
  } finally {
    btn.disabled = false; btn.textContent = 'Publish changes';
  }
});
window.addEventListener('beforeunload', (e) => { if (dirtyItems().length) { e.preventDefault(); e.returnValue = ''; } });

// ---------------- deploy status ----------------
function ago(iso: string) {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} hr ago`;
  return `${Math.round(s / 86400)} days ago`;
}
async function pollDeploy(fast = false) {
  clearTimeout(deployTimer);
  const pill = $<HTMLAnchorElement>('#deploy-pill');
  let next = 60000;
  try {
    const { run } = await api('deploy');
    if (!run) { pill.className = 'deploy-pill'; pill.querySelector('span')!.textContent = 'Status unavailable'; }
    else {
      pill.href = run.url;
      const waitingForMine = lastPublishedSha && run.sha !== lastPublishedSha;
      let cls = 'ok', text = `Site live · updated ${ago(run.updated)}`;
      if (waitingForMine || run.status !== 'completed') { cls = 'busy'; text = 'Publishing to the site…'; next = 6000; }
      else if (run.conclusion !== 'success') { cls = 'err'; text = 'Last publish failed · view details'; }
      else if (lastPublishedSha && run.sha === lastPublishedSha) { lastPublishedSha = null; toast('Your changes are live.', 'ok'); }
      pill.className = `deploy-pill deploy-pill--${cls}`;
      pill.querySelector('span')!.textContent = text;
    }
  } catch { /* ignore */ }
  if (fast) next = 6000;
  deployTimer = window.setTimeout(() => pollDeploy(), next);
}

// ---------------- toasts ----------------
function toast(msg: string, kind: 'ok' | 'err' | '' = '') {
  const t = h('div', { class: `toast ${kind ? 'toast--' + kind : ''}` }, msg);
  $('#toasts').append(t);
  setTimeout(() => t.classList.add('show'), 10);
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, kind === 'err' ? 7000 : 4000);
}

boot();
