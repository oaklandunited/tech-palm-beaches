// /llms.txt: a plain-language summary of Tech Palm Beaches for AI assistants and other machines.
// Generated at build time from the same content as the site, so it never drifts from the pages.
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { site, regions, categories } from '../data/site';
import { faqGroups } from '../data/faq';
import { qrNav } from '../data/quantum';
import {
  businessProfile,
  formatAddressLine,
  hasEmail,
  hasGbpUrl,
  hasPhone,
  hasServiceArea,
  publishedAwards,
  publishedClients,
  publishedReviews,
} from '../data/businessProfile';

export const GET: APIRoute = async () => {
  const products = (await getCollection('products', ({ data }) => !data.draft)).sort((a, b) => a.data.order - b.data.order);
  const money = (n?: number) => (n ? `from USD ${n.toLocaleString('en-US')}` : 'custom quote');
  const lines: string[] = [];
  lines.push(`# ${site.name}`, '');
  lines.push(`> ${site.description}`, '');
  lines.push(`${site.name} (${site.domain}) is a founder-led studio run by ${site.founder}, with ${site.founderCredential}. It is part of the Capitol CoDesign family, alongside Web Palm Beaches and Grand Strand Digital. It builds technology; it does not provide legal advice.`, '');
  lines.push('## What we build');
  for (const c of Object.values(categories)) lines.push(`- ${c.label}: ${c.blurb}`);
  lines.push('');
  lines.push('## Marketplace listings');
  for (const p of products) {
    lines.push(`- [${p.data.title}](${site.url}/marketplace/${p.id}/): ${p.data.summary} Pricing: ${money(p.data.priceFrom)}${p.data.priceNote ? ` (${p.data.priceNote})` : ''}. Delivery: ${p.data.delivery}.`);
  }
  lines.push('');
  lines.push('## Where we work');
  for (const r of regions) lines.push(`- ${r.name} (${r.mode}): ${r.areas.join(', ')}. ${site.url}/locations/${r.slug}/`);
  lines.push('');
  lines.push('## How projects work');
  lines.push('1. Free 30-minute scoping call.', '2. Written fixed quote before any work starts.', '3. Build sprints in the client\'s own accounts, tested on real data.', '4. Launch with human review, then more autonomy.', '5. Optional monthly care plan.', '');
  lines.push('## Frequently asked questions');
  for (const g of faqGroups) for (const f of g.items) lines.push(`- [${f.q}](${site.url}/faq/#${f.id})`);
  lines.push('');
  lines.push('## Contact');
  if (hasPhone()) lines.push(`- Phone: ${site.phone}`);
  if (hasEmail()) lines.push(`- Email: ${site.email}`);
  const addressLine = formatAddressLine();
  if (addressLine) lines.push(`- Address: ${addressLine}`);
  if (hasServiceArea()) lines.push(`- Service area: ${businessProfile.serviceArea.trim()}`);
  if (hasGbpUrl()) lines.push(`- Google Business Profile: ${businessProfile.googleBusinessProfileUrl.trim()}`);
  lines.push(`- Contact form: ${site.url}/contact/`);
  if (publishedClients.length) {
    lines.push('', '## Clients (permissioned)');
    for (const c of publishedClients) lines.push(`- ${c.name}${c.url?.trim() ? ` (${c.url.trim()})` : ''}`);
  }
  if (publishedReviews.length) {
    lines.push('', '## Reviews (permissioned)');
    for (const r of publishedReviews) lines.push(`- "${r.quote}" - ${r.author}${r.source?.trim() ? `, ${r.source.trim()}` : ''}`);
  }
  if (publishedAwards.length) {
    lines.push('', '## Awards');
    for (const a of publishedAwards) {
      const bits = [a.title];
      if (a.issuer?.trim()) bits.push(a.issuer.trim());
      if (a.date?.trim()) bits.push(a.date.trim());
      lines.push(`- ${bits.join(', ')}`);
    }
  }
  lines.push('');
  lines.push('## Quantum Ready (post-quantum security microsite)');
  lines.push('Quantum Ready by Tech Palm Beaches covers post-quantum cryptography readiness: harvest-now-decrypt-later risk, the federal and NSA deadlines (2030 to 2033), services, industries, a readiness check and a glossary.');
  for (const n of qrNav) lines.push(`- ${n.label}: ${site.url}${n.href}`);
  lines.push('');
  lines.push('## Key pages');
  lines.push(`- Home: ${site.url}/`, `- Marketplace: ${site.url}/marketplace/`, `- Services: ${site.url}/services/`, `- Law firm AI builds: ${site.url}/for/law-firms/`, `- Build log: ${site.url}/build-log/`, `- Where we work: ${site.url}/locations/`, `- About: ${site.url}/about/`, `- Quantum Ready (post-quantum hub): ${site.url}/quantum/`, `- FAQ: ${site.url}/faq/`);
  lines.push('');
  lines.push('## Sister studios (related, not the same company)');
  lines.push('- Capitol CoDesign (parent studio): https://capitolcodesign.com');
  lines.push('- Web Palm Beaches (web, SEO and AI consulting for Palm Beach County): https://webpalmbeaches.com');
  lines.push('- Grand Strand Digital (web, SEO and AI for the Myrtle Beach / Grand Strand market): https://grandstranddigital.com');
  return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
