<?php
/**
 * Tech Palm Beaches admin API.
 *
 * The dashboard at /admin/ talks to this endpoint. Edits are committed to GitHub
 * (the single source of truth), which triggers the normal build + deploy workflow.
 *
 * Requires api/config.php on the server with:
 *   'admin_password_hash' => password_hash() output
 *   'github_token'        => fine-grained token: Contents read/write, Actions read, this repo only
 */
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');
header('X-Robots-Tag: noindex, nofollow');
header('X-Content-Type-Options: nosniff');

$configFile = __DIR__ . '/config.php';
$config = is_file($configFile) ? (require $configFile) : [];
if (!is_array($config)) { $config = []; }

const PRODUCTS_DIR = 'src/content/products';
const MAX_FILE_BYTES = 100000;
const MAX_CHANGES = 100;
const IDLE_SECONDS = 7200;
const MAX_FAILS = 5;
const LOCK_SECONDS = 900;

$repo    = (string) ($config['github_repo'] ?? 'oaklandunited/tech-palm-beaches');
$branch  = (string) ($config['github_branch'] ?? 'main');
$apiBase = rtrim((string) ($config['github_api'] ?? 'https://api.github.com'), '/');
$token   = (string) ($config['github_token'] ?? '');
$pwHash  = (string) ($config['admin_password_hash'] ?? '');

function out(int $code, array $data): never {
  http_response_code($code);
  echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
  exit;
}
function body(): array {
  $raw = file_get_contents('php://input') ?: '';
  if (strlen($raw) > 2_000_000) out(413, ['error' => 'Request too large']);
  $j = json_decode($raw, true);
  return is_array($j) ? $j : [];
}
function isHttps(): bool {
  return (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
    || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
}

// ---------- session ----------
session_name('tpb_admin');
session_set_cookie_params([
  'lifetime' => 0,
  'path' => '/api/',
  'secure' => isHttps(),
  'httponly' => true,
  'samesite' => 'Strict',
]);
session_start();
if (!empty($_SESSION['auth']) && (time() - (int) ($_SESSION['seen'] ?? 0)) > IDLE_SECONDS) {
  $_SESSION = [];
  session_regenerate_id(true);
}
if (!empty($_SESSION['auth'])) { $_SESSION['seen'] = time(); }

function authed(): bool { return !empty($_SESSION['auth']); }
function requireAuth(bool $csrf = false): void {
  if (!authed()) out(401, ['error' => 'Not signed in']);
  if ($csrf) {
    $sent = (string) ($_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');
    if ($sent === '' || !hash_equals((string) ($_SESSION['csrf'] ?? ''), $sent)) out(403, ['error' => 'Security token mismatch. Reload the page.']);
  }
}

// ---------- login throttling (per IP) ----------
function throttleFile(): string {
  $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
  return sys_get_temp_dir() . '/tpb_admin_' . hash('sha256', $ip) . '.json';
}
function throttleState(): array {
  $f = throttleFile();
  $s = is_file($f) ? json_decode((string) file_get_contents($f), true) : null;
  return is_array($s) ? $s : ['fails' => 0, 'until' => 0];
}
function throttleSave(array $s): void { @file_put_contents(throttleFile(), json_encode($s), LOCK_EX); }

// ---------- GitHub ----------
function gh(string $method, string $path, ?array $payload = null): array {
  global $apiBase, $token;
  $ch = curl_init($apiBase . $path);
  $headers = [
    'Accept: application/vnd.github+json',
    'X-GitHub-Api-Version: 2022-11-28',
    'User-Agent: tpb-admin',
    'Authorization: Bearer ' . $token,
  ];
  if ($payload !== null) {
    $headers[] = 'Content-Type: application/json';
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
  }
  curl_setopt_array($ch, [
    CURLOPT_CUSTOMREQUEST => $method,
    CURLOPT_HTTPHEADER => $headers,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 25,
  ]);
  $res = curl_exec($ch);
  $code = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
  $err = curl_error($ch);
  curl_close($ch);
  if ($res === false) out(502, ['error' => 'Could not reach GitHub: ' . $err]);
  $data = json_decode((string) $res, true);
  return [$code, is_array($data) ? $data : []];
}
function ghOk(array $r, string $what): array {
  [$code, $data] = $r;
  if ($code >= 200 && $code < 300) return $data;
  $msg = $data['message'] ?? 'unknown error';
  if ($code === 401) $msg = 'GitHub rejected the token. Check github_token in config.php.';
  if ($code === 403 || $code === 404) $msg = "GitHub denied access ($msg). The token needs Contents read/write on this repo.";
  out(502, ['error' => "$what failed: $msg"]);
}
function validPath(string $p): bool {
  return (bool) preg_match('#^' . PRODUCTS_DIR . '/[a-z0-9]+(?:-[a-z0-9]+)*\.md$#', $p);
}
function listProducts(): array {
  global $repo, $branch;
  [$code, $data] = gh('GET', "/repos/$repo/contents/" . PRODUCTS_DIR . '?ref=' . rawurlencode($branch));
  if ($code === 404) return [];
  $data = ghOk([$code, $data], 'Listing products');
  $map = [];
  foreach ($data as $f) {
    if (($f['type'] ?? '') === 'file' && str_ends_with((string) $f['name'], '.md')) $map[$f['path']] = $f['sha'];
  }
  return $map;
}

// ---------- routes ----------
$action = (string) ($_GET['action'] ?? '');
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($action === 'status' && $method === 'GET') {
  $missing = [];
  if ($pwHash === '') $missing[] = 'admin_password_hash';
  if ($token === '') $missing[] = 'github_token';
  if (authed() && empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(32));
  out(200, [
    'authed' => authed(),
    'missing' => $missing,
    'csrf' => authed() ? $_SESSION['csrf'] : null,
    'repo' => $repo,
    'branch' => $branch,
  ]);
}

// One-time helper: turns a chosen password into a hash to paste into config.php.
// Only available before a password is configured; it stores nothing.
if ($action === 'hash' && $method === 'POST') {
  if ($pwHash !== '') out(403, ['error' => 'A password is already configured.']);
  $pw = (string) (body()['password'] ?? '');
  if (strlen($pw) < 12) out(422, ['error' => 'Use at least 12 characters.']);
  out(200, ['hash' => password_hash($pw, PASSWORD_DEFAULT)]);
}

if ($action === 'login' && $method === 'POST') {
  if ($pwHash === '') out(503, ['error' => 'Admin password is not configured yet.']);
  $s = throttleState();
  if ($s['until'] > time()) out(429, ['error' => 'Too many attempts. Try again in ' . ceil(($s['until'] - time()) / 60) . ' minutes.']);
  $pw = (string) (body()['password'] ?? '');
  if (!password_verify($pw, $pwHash)) {
    $s['fails'] = (int) $s['fails'] + 1;
    if ($s['fails'] >= MAX_FAILS) { $s = ['fails' => 0, 'until' => time() + LOCK_SECONDS]; }
    throttleSave($s);
    usleep(800000);
    out(401, ['error' => 'Incorrect password.']);
  }
  throttleSave(['fails' => 0, 'until' => 0]);
  session_regenerate_id(true);
  $_SESSION['auth'] = true;
  $_SESSION['seen'] = time();
  $_SESSION['csrf'] = bin2hex(random_bytes(32));
  out(200, ['ok' => true, 'csrf' => $_SESSION['csrf']]);
}

if ($action === 'logout' && $method === 'POST') {
  $_SESSION = [];
  session_destroy();
  out(200, ['ok' => true]);
}

if ($action === 'list' && $method === 'GET') {
  requireAuth();
  if ($token === '') out(503, ['error' => 'github_token is not configured.']);
  $files = [];
  foreach (listProducts() as $path => $sha) {
    $blob = ghOk(gh('GET', "/repos/$repo/git/blobs/$sha"), "Reading $path");
    $files[] = ['path' => $path, 'sha' => $sha, 'content' => base64_decode(str_replace("\n", '', (string) $blob['content']))];
  }
  out(200, ['files' => $files]);
}

if ($action === 'save' && $method === 'POST') {
  requireAuth(true);
  if ($token === '') out(503, ['error' => 'github_token is not configured.']);
  $in = body();
  $changes = $in['changes'] ?? [];
  $message = trim((string) ($in['message'] ?? ''));
  if (!is_array($changes) || count($changes) === 0) out(422, ['error' => 'Nothing to save.']);
  if (count($changes) > MAX_CHANGES) out(422, ['error' => 'Too many changes in one publish.']);

  $current = listProducts();
  $entries = [];
  $summary = [];
  foreach ($changes as $c) {
    $path = (string) ($c['path'] ?? '');
    $base = $c['baseSha'] ?? null;
    $content = $c['content'] ?? null;
    if (!validPath($path)) out(422, ['error' => "Invalid file name: $path"]);
    $exists = isset($current[$path]);
    if ($base === null && $exists) out(409, ['error' => "A listing named " . basename($path, '.md') . ' already exists.', 'conflict' => true]);
    if ($base !== null && (!$exists || $current[$path] !== $base)) {
      out(409, ['error' => basename($path, '.md') . ' was changed elsewhere since you loaded it. Reload to get the latest version.', 'conflict' => true]);
    }
    if ($content === null) {
      if (!$exists) continue;
      $entries[] = ['path' => $path, 'mode' => '100644', 'type' => 'blob', 'sha' => null];
      $summary[] = 'remove ' . basename($path, '.md');
    } else {
      $content = (string) $content;
      if (strlen($content) > MAX_FILE_BYTES) out(422, ['error' => basename($path) . ' is too large.']);
      if (!str_starts_with($content, "---\n")) out(422, ['error' => basename($path) . ' is missing its settings block.']);
      $entries[] = ['path' => $path, 'mode' => '100644', 'type' => 'blob', 'content' => $content];
      $summary[] = ($exists ? 'update ' : 'add ') . basename($path, '.md');
    }
  }
  if (!$entries) out(422, ['error' => 'Nothing to save.']);

  $ref = ghOk(gh('GET', "/repos/$repo/git/ref/heads/" . rawurlencode($branch)), 'Reading branch');
  $headSha = $ref['object']['sha'];
  $head = ghOk(gh('GET', "/repos/$repo/git/commits/$headSha"), 'Reading latest commit');
  $tree = ghOk(gh('POST', "/repos/$repo/git/trees", ['base_tree' => $head['tree']['sha'], 'tree' => $entries]), 'Preparing changes');
  $title = $message !== '' ? mb_substr($message, 0, 120) : 'Marketplace: ' . implode(', ', array_slice($summary, 0, 4)) . (count($summary) > 4 ? ' and ' . (count($summary) - 4) . ' more' : '');
  $commit = ghOk(gh('POST', "/repos/$repo/git/commits", [
    'message' => $title . "\n\nPublished from the Tech Palm Beaches admin dashboard.\n\n- " . implode("\n- ", $summary),
    'tree' => $tree['sha'],
    'parents' => [$headSha],
  ]), 'Creating commit');
  [$code, $upd] = gh('PATCH', "/repos/$repo/git/refs/heads/" . rawurlencode($branch), ['sha' => $commit['sha'], 'force' => false]);
  if ($code === 422) out(409, ['error' => 'The site changed while publishing. Reload and try again.', 'conflict' => true]);
  ghOk([$code, $upd], 'Publishing');
  out(200, ['ok' => true, 'commit' => $commit['sha'], 'url' => $commit['html_url'] ?? null, 'summary' => $summary]);
}

if ($action === 'deploy' && $method === 'GET') {
  requireAuth();
  if ($token === '') out(200, ['run' => null]);
  [$code, $data] = gh('GET', "/repos/$repo/actions/runs?branch=" . rawurlencode($branch) . '&per_page=1');
  if ($code !== 200 || empty($data['workflow_runs'])) out(200, ['run' => null]);
  $r = $data['workflow_runs'][0];
  out(200, ['run' => [
    'status' => $r['status'],
    'conclusion' => $r['conclusion'],
    'sha' => $r['head_sha'],
    'title' => $r['display_title'] ?? '',
    'url' => $r['html_url'],
    'updated' => $r['updated_at'],
  ]]);
}

out(404, ['error' => 'Unknown action']);
