<?php
// Quantum Ready domain check: checker.techpalmbeaches.com
//
// GET ?domain=example.com  →  JSON describing that site's HTTPS setup:
//   - whether it accepts the hybrid post-quantum key exchange X25519MLKEM768
//     (and the NIST-curve hybrids SecP256r1MLKEM768 / SecP384r1MLKEM1024)
//   - the TLS version and cipher a normal client negotiates
//   - the certificate's key type, issuer and expiry
//
// How the post-quantum test works: we open a TLS 1.3 connection that offers ONLY
// the hybrid group. If the handshake completes, the server supports it.
//
// Safeguards: public hostnames only (no IP literals), every resolved address must
// be public (no private, loopback, link-local or reserved ranges), the connection
// is pinned to the address we checked (no DNS rebinding), port 443 only, short
// timeouts, per-visitor and global rate limits, one-hour cache, CORS limited to
// our own site. Domains are not logged; cached results expire after an hour.
declare(strict_types=1);

// ---- Settings ---------------------------------------------------------------
const ALLOWED_ORIGINS = ['https://techpalmbeaches.com', 'https://www.techpalmbeaches.com', 'http://localhost:4321'];
const TOOL_PAGE = 'https://techpalmbeaches.com/quantum/domain-check/';
const PER_IP_PER_HOUR = 10;      // fresh checks per visitor per hour (cached results don't count)
const GLOBAL_PER_HOUR = 300;     // fresh checks per hour across everyone
const CACHE_SECONDS = 3600;
const CONNECT_TIMEOUT = 4;       // seconds
const TOTAL_TIMEOUT = 7;         // seconds per handshake
const PQ_X25519 = 'X25519MLKEM768';
const PQ_SECP = 'SecP256r1MLKEM768:SecP384r1MLKEM1024';
// ----------------------------------------------------------------------------

@set_time_limit(30);
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');
header('Referrer-Policy: no-referrer');

function out(int $code, array $data): void { http_response_code($code); echo json_encode($data, JSON_UNESCAPED_SLASHES); exit; }

// CORS: only our own pages may call this from a browser.
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && in_array($origin, ALLOWED_ORIGINS, true)) {
  header('Access-Control-Allow-Origin: ' . $origin);
  header('Vary: Origin');
  header('Access-Control-Allow-Methods: GET, OPTIONS');
  header('Access-Control-Max-Age: 86400');
}
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method === 'OPTIONS') { http_response_code(204); exit; }
if ($method !== 'GET') { header('Allow: GET, OPTIONS'); out(405, ['ok' => false, 'error' => 'Method not allowed.']); }
if ($origin !== '' && !in_array($origin, ALLOWED_ORIGINS, true)) out(403, ['ok' => false, 'error' => 'This checker only answers requests from techpalmbeaches.com.']);

// A plain visit to the subdomain goes to the tool page.
if (!isset($_GET['domain'])) { header('Location: ' . TOOL_PAGE, true, 302); exit; }

// ---- Can this server run the test at all? ----------------------------------
function client_supports_pq(): bool {
  if (!function_exists('curl_init') || !defined('CURLOPT_SSL_EC_CURVES')) return false;
  $v = curl_version();
  $ssl = (string) ($v['ssl_version'] ?? '');
  // ML-KEM hybrids arrived in OpenSSL 3.5.
  if (!preg_match('~OpenSSL/(\d+)\.(\d+)~i', $ssl, $m)) return false;
  return ((int) $m[1] > 3) || ((int) $m[1] === 3 && (int) $m[2] >= 5);
}
if (!client_supports_pq()) out(503, ['ok' => false, 'error' => 'The checker is temporarily unavailable.', 'code' => 'client_unsupported']);

// ---- Validate the domain ----------------------------------------------------
function normalize_host(string $raw): ?string {
  $h = strtolower(trim($raw));
  if ($h === '' || strlen($h) > 300) return null;
  $h = preg_replace('~^[a-z][a-z0-9+.-]*://~', '', $h) ?? '';
  $h = preg_split('~[/?#\s]~', $h)[0] ?? '';
  if (str_contains($h, '@')) return null;                     // no userinfo tricks
  if (str_starts_with($h, '[')) return null;                 // no IPv6 literals
  $h = preg_replace('~:\d*$~', '', $h) ?? '';                // drop a port; we only test 443
  $h = rtrim($h, '.');
  if ($h === '') return null;
  if (preg_match('~[^\x20-\x7e]~', $h)) {                   // international names → punycode
    if (!function_exists('idn_to_ascii')) return null;
    $a = idn_to_ascii($h, IDNA_DEFAULT, INTL_IDNA_VARIANT_UTS46);
    if ($a === false) return null;
    $h = strtolower($a);
  }
  if (filter_var($h, FILTER_VALIDATE_IP)) return null;      // hostnames only
  if (strlen($h) > 253) return null;
  $labels = explode('.', $h);
  if (count($labels) < 2) return null;
  foreach ($labels as $l) if (!preg_match('~^(?!-)[a-z0-9-]{1,63}(?<!-)$~', $l)) return null;
  $tld = end($labels);
  if (!preg_match('~^([a-z]{2,63}|xn--[a-z0-9-]{1,59})$~', $tld)) return null;
  if (in_array($tld, ['local', 'localhost', 'internal', 'lan', 'home', 'corp', 'intranet', 'test', 'invalid', 'example', 'arpa'], true)) return null;
  return $h;
}

function is_public_ip(string $ip): bool {
  $flags = FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE;
  if (defined('FILTER_FLAG_GLOBAL_RANGE')) $flags |= FILTER_FLAG_GLOBAL_RANGE;
  if (!filter_var($ip, FILTER_VALIDATE_IP, $flags)) return false;
  if (filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_IPV4)) {
    $n = ip2long($ip);
    foreach ([['100.64.0.0', 10], ['0.0.0.0', 8], ['192.0.0.0', 24], ['198.18.0.0', 15]] as [$net, $bits]) {
      $mask = -1 << (32 - $bits);
      if (($n & $mask) === (ip2long($net) & $mask)) return false;
    }
  } else {
    $p = strtolower($ip);
    if (str_starts_with($p, '::ffff:') || str_starts_with($p, '64:ff9b:') || str_starts_with($p, '2002:') || str_starts_with($p, 'fc') || str_starts_with($p, 'fd') || str_starts_with($p, 'fe8')) return false;
  }
  return true;
}

$host = normalize_host(is_string($_GET['domain']) ? $_GET['domain'] : '');
if ($host === null) out(422, ['ok' => false, 'error' => 'Please enter a public domain name, like example.com.', 'code' => 'bad_domain']);

// ---- Cache and rate limits --------------------------------------------------
$dir = sys_get_temp_dir() . '/tpb_checker';
if (!is_dir($dir)) @mkdir($dir, 0700, true);
$cacheFile = $dir . '/c_' . hash('sha256', $host) . '.json';
if (is_file($cacheFile) && filemtime($cacheFile) > time() - CACHE_SECONDS) {
  $cached = json_decode((string) file_get_contents($cacheFile), true);
  if (is_array($cached)) { $cached['cached'] = true; out(200, $cached); }
}

function bump(string $file, int $limit): bool {
  $fh = @fopen($file, 'c+');
  if (!$fh) return true; // fail open on storage errors rather than break the tool
  flock($fh, LOCK_EX);
  $raw = stream_get_contents($fh);
  $hits = array_filter(array_map('intval', explode(',', (string) $raw)), fn ($t) => $t > time() - 3600);
  $allowed = count($hits) < $limit;
  if ($allowed) { $hits[] = time(); ftruncate($fh, 0); rewind($fh); fwrite($fh, implode(',', $hits)); }
  flock($fh, LOCK_UN); fclose($fh);
  return $allowed;
}
$visitor = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
if (!bump($dir . '/r_' . hash('sha256', $visitor), PER_IP_PER_HOUR)) out(429, ['ok' => false, 'error' => 'You have run a lot of checks. Please try again in an hour.', 'code' => 'rate_limited']);
if (!bump($dir . '/g_all', GLOBAL_PER_HOUR)) out(429, ['ok' => false, 'error' => 'The checker is busy. Please try again shortly.', 'code' => 'busy']);

// ---- Resolve and screen every address ---------------------------------------
$records = @dns_get_record($host, DNS_A | DNS_AAAA) ?: [];
$v4 = $v6 = [];
foreach ($records as $r) {
  if (($r['type'] ?? '') === 'A' && isset($r['ip'])) $v4[] = $r['ip'];
  if (($r['type'] ?? '') === 'AAAA' && isset($r['ipv6'])) $v6[] = $r['ipv6'];
}
$all = array_merge($v4, $v6);
if (!$all) out(422, ['ok' => false, 'error' => "We couldn't find {$host} in DNS. Check the spelling.", 'code' => 'no_dns']);
foreach ($all as $ip) if (!is_public_ip($ip)) out(422, ['ok' => false, 'error' => 'That name points to a private or reserved address, so we cannot check it.', 'code' => 'private_address']);
$ip = $v4[0] ?? $v6[0];
$ipUrl = str_contains($ip, ':') ? "[{$ip}]" : $ip;

// ---- Probes -----------------------------------------------------------------
// 1. A normal connection: TLS version, cipher and certificate.
function baseline(string $host, string $ipUrl): array {
  $res = ['reachable' => false, 'trusted' => false];
  foreach ([true, false] as $verify) {
    $ctx = stream_context_create(['ssl' => [
      'peer_name' => $host, 'SNI_enabled' => true, 'verify_peer' => $verify, 'verify_peer_name' => $verify,
      'allow_self_signed' => !$verify, 'capture_peer_cert' => true,
      'crypto_method' => STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT | STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT,
    ]]);
    $errno = 0; $errstr = '';
    $fp = @stream_socket_client("ssl://{$ipUrl}:443", $errno, $errstr, CONNECT_TIMEOUT, STREAM_CLIENT_CONNECT, $ctx);
    if (!$fp) continue;
    $meta = stream_get_meta_data($fp)['crypto'] ?? [];
    $params = stream_context_get_params($fp)['options']['ssl'] ?? [];
    fclose($fp);
    $res['reachable'] = true;
    $res['trusted'] = $verify;
    $res['tls_version'] = $meta['protocol'] ?? null;
    $res['cipher'] = $meta['cipher_name'] ?? null;
    if (isset($params['peer_certificate'])) {
      $c = $params['peer_certificate'];
      $x = openssl_x509_parse($c) ?: [];
      $pk = openssl_pkey_get_public($c);
      $d = $pk ? (openssl_pkey_get_details($pk) ?: []) : [];
      $type = match ($d['type'] ?? -1) { OPENSSL_KEYTYPE_RSA => 'RSA', OPENSSL_KEYTYPE_EC => 'ECDSA', default => 'Other' };
      $curve = $d['ec']['curve_name'] ?? null;
      $to = (int) ($x['validTo_time_t'] ?? 0);
      $issuer = $x['issuer']['O'] ?? ($x['issuer']['CN'] ?? null);
      $res['certificate'] = [
        'subject' => $x['subject']['CN'] ?? null,
        'issuer' => is_array($issuer) ? implode(', ', $issuer) : $issuer,
        'key_type' => $type,
        'key_detail' => $type === 'RSA' ? (($d['bits'] ?? 0) . '-bit') : ($curve ? strtoupper(str_replace(['prime256v1', 'secp384r1', 'secp521r1'], ['P-256', 'P-384', 'P-521'], $curve)) : null),
        'signature' => $x['signatureTypeSN'] ?? null,
        'expires' => $to ? gmdate('Y-m-d', $to) : null,
        'days_left' => $to ? (int) floor(($to - time()) / 86400) : null,
      ];
    }
    break;
  }
  return $res;
}

// 2. A TLS 1.3 handshake offering only the given key-exchange group(s).
//    Returns true (accepted), false (refused) or null (couldn't tell).
function pq_probe(string $host, string $ip, string $groups): ?bool {
  $ch = curl_init('https://' . $host . '/');
  curl_setopt_array($ch, [
    CURLOPT_RESOLVE => [$host . ':443:' . (str_contains($ip, ':') ? "[{$ip}]" : $ip)],
    CURLOPT_CONNECT_ONLY => true,
    CURLOPT_PROTOCOLS => CURLPROTO_HTTPS,
    CURLOPT_PROXY => '',
    CURLOPT_NOPROXY => '*',
    CURLOPT_SSLVERSION => CURL_SSLVERSION_TLSv1_3,
    CURLOPT_SSL_EC_CURVES => $groups,
    CURLOPT_SSL_VERIFYPEER => false,   // certificate trust is reported separately
    CURLOPT_SSL_VERIFYHOST => 0,
    CURLOPT_CONNECTTIMEOUT => CONNECT_TIMEOUT,
    CURLOPT_TIMEOUT => TOTAL_TIMEOUT,
    CURLOPT_NOSIGNAL => true,
  ]);
  $ok = curl_exec($ch) !== false;
  $err = curl_errno($ch);
  curl_close($ch);
  if ($ok) return true;
  // 35 = handshake failed (no shared group), 4/59 would mean our side can't offer it.
  if ($err === 35) return false;
  if ($err === 59 || $err === 4) out(503, ['ok' => false, 'error' => 'The checker is temporarily unavailable.', 'code' => 'client_unsupported']);
  return null;
}

$base = baseline($host, $ipUrl);
if (!$base['reachable']) out(422, ['ok' => false, 'error' => "We couldn't open a secure (HTTPS) connection to {$host} on port 443.", 'code' => 'unreachable']);

$tls13 = ($base['tls_version'] ?? '') === 'TLSv1.3';
$x25519 = $tls13 ? pq_probe($host, $ip, PQ_X25519) : false;
$secp = $tls13 ? pq_probe($host, $ip, PQ_SECP) : false;

if ($x25519 === true || $secp === true) $verdict = 'ready';
elseif ($x25519 === null && $secp === null) $verdict = 'unknown';
elseif ($tls13) $verdict = 'not_yet';
else $verdict = 'needs_tls13';

$result = [
  'ok' => true,
  'domain' => $host,
  'checked_at' => gmdate('c'),
  'cached' => false,
  'verdict' => $verdict,
  'pq' => ['x25519mlkem768' => $x25519, 'secp_hybrid' => $secp],
  'tls' => ['version' => $base['tls_version'] ?? null, 'cipher' => $base['cipher'] ?? null],
  'certificate' => ($base['certificate'] ?? []) + ['trusted' => $base['trusted']],
  'ipv6_only' => !$v4,
];
@file_put_contents($cacheFile, json_encode($result, JSON_UNESCAPED_SLASHES), LOCK_EX);
out(200, $result);
