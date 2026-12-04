<?php
// One-time capability test for the Quantum Ready domain checker.
// Upload to the checker.techpalmbeaches.com folder, open it in a browser,
// read the result, then DELETE this file (it shows server version details).
declare(strict_types=1);
header('Content-Type: text/html; charset=utf-8');
header('X-Robots-Tag: noindex, nofollow');
header('Cache-Control: no-store');

$rows = [];
function row(array &$rows, string $label, bool $pass, string $detail): void { $rows[] = [$label, $pass, $detail]; }

$cv = function_exists('curl_version') ? curl_version() : [];
$ssl = (string) ($cv['ssl_version'] ?? 'none');
$osslOk = (bool) preg_match('~OpenSSL/(\d+)\.(\d+)~i', $ssl, $m) && (((int) $m[1] > 3) || ((int) $m[1] === 3 && (int) $m[2] >= 5));

row($rows, 'PHP 8.2 or later', PHP_VERSION_ID >= 80200, 'PHP ' . PHP_VERSION);
row($rows, 'cURL extension', function_exists('curl_init'), 'libcurl ' . ($cv['version'] ?? 'missing'));
row($rows, 'Key-exchange option (CURLOPT_SSL_EC_CURVES)', defined('CURLOPT_SSL_EC_CURVES'), defined('CURLOPT_SSL_EC_CURVES') ? 'available' : 'missing');
row($rows, 'cURL TLS library is OpenSSL 3.5 or later', $osslOk, $ssl);
row($rows, 'PHP OpenSSL extension', defined('OPENSSL_VERSION_TEXT'), defined('OPENSSL_VERSION_TEXT') ? OPENSSL_VERSION_TEXT : 'missing');
row($rows, 'DNS lookups (dns_get_record)', function_exists('dns_get_record') && (bool) @dns_get_record('cloudflare.com', DNS_A), function_exists('dns_get_record') ? 'resolved cloudflare.com' : 'function disabled');
$tmp = sys_get_temp_dir() . '/tpb_checker_test';
$w = @file_put_contents($tmp, 'x') !== false; @unlink($tmp);
row($rows, 'Writable temp folder (cache and rate limits)', $w, sys_get_temp_dir());

// Live handshakes offering ONLY the hybrid post-quantum group.
function probe(string $host, string $groups): array {
  if (!function_exists('curl_init') || !defined('CURLOPT_SSL_EC_CURVES')) return [false, 'cURL option missing'];
  $ch = curl_init("https://{$host}/");
  curl_setopt_array($ch, [
    CURLOPT_CONNECT_ONLY => true, CURLOPT_SSLVERSION => CURL_SSLVERSION_TLSv1_3,
    CURLOPT_SSL_EC_CURVES => $groups, CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_TIMEOUT => 8, CURLOPT_NOSIGNAL => true,
  ]);
  $ok = curl_exec($ch) !== false;
  $detail = $ok ? 'handshake completed' : ('error ' . curl_errno($ch) . ': ' . curl_error($ch));
  curl_close($ch);
  return [$ok, $detail];
}
foreach (['cloudflare.com', 'www.google.com'] as $h) {
  [$ok, $d] = probe($h, 'X25519MLKEM768');
  row($rows, "Post-quantum handshake with {$h} (X25519MLKEM768)", $ok, $d);
}
[$ok, $d] = probe('cloudflare.com', 'X25519');
row($rows, 'Ordinary handshake with cloudflare.com (control)', $ok, $d);

$critical = [0, 1, 2, 3, 4, 5, 6, 7]; // everything except the Google probe and the control
$allPass = true; foreach ($critical as $i) if (isset($rows[$i]) && !$rows[$i][1]) $allPass = false;
$e = fn ($s) => htmlspecialchars((string) $s, ENT_QUOTES);
?><!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Checker capability test</title>
<style>
body{font:16px/1.5 system-ui,sans-serif;background:#081113;color:#eaf2f1;margin:0;padding:32px}
main{max-width:860px;margin:0 auto}h1{font-size:1.6rem;margin:0 0 6px}p{color:#9fb3b2}
.v{padding:18px 20px;border-radius:14px;margin:24px 0;font-weight:600}.ok{background:rgba(61,220,151,.14);color:#3ddc97}.no{background:rgba(255,122,89,.14);color:#ff9a80}
table{width:100%;border-collapse:collapse;font-size:.95rem}td{padding:10px 12px;border-bottom:1px solid #1f3236;vertical-align:top}
td:first-child{width:90px;font-weight:700}.p{color:#3ddc97}.f{color:#ff9a80}code{font-family:ui-monospace,monospace;font-size:.85rem;color:#9fb3b2;word-break:break-all}
</style></head><body><main>
<h1>Quantum Ready checker: server capability test</h1>
<p>Checks whether this hosting account can run the post-quantum domain check. Delete this file when you're done.</p>
<div class="v <?= $allPass ? 'ok' : 'no' ?>"><?= $allPass
  ? 'PASS. This server can run the domain checker. Send this result to Claude and we will switch it on.'
  : 'NOT READY. This server cannot run the post-quantum test yet. Send this page to Claude; we will move the checker to separate hosting (or ask SiteGround about OpenSSL 3.5).' ?></div>
<table>
<?php foreach ($rows as [$label, $pass, $detail]): ?>
<tr><td class="<?= $pass ? 'p' : 'f' ?>"><?= $pass ? 'PASS' : 'FAIL' ?></td><td><?= $e($label) ?><br><code><?= $e($detail) ?></code></td></tr>
<?php endforeach; ?>
</table>
<p>Tested <?= gmdate('Y-m-d H:i') ?> UTC.</p>
</main></body></html>
