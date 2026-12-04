<?php
// Emails a Quantum Ready readiness summary to the visitor who asked for it.
// The email is built here from numbers and checklist indexes only, so the form
// cannot be used to send arbitrary text. Optional follow-up goes to the site owner.
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');

function out(int $code, array $data): void { http_response_code($code); echo json_encode($data); exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { header('Allow: POST'); out(405, ['ok' => false, 'error' => 'Method not allowed']); }

$configFile = __DIR__ . '/config.php';
$config = is_file($configFile) ? require $configFile : require __DIR__ . '/config.example.php';

function field(string $key, int $max): string {
  $v = isset($_POST[$key]) && is_string($_POST[$key]) ? trim($_POST[$key]) : '';
  return mb_substr(preg_replace('/[\r\n\t\0]+/', ' ', $v) ?? '', 0, $max);
}

// Bot checks: honeypot and minimum time on page. Bots get a normal-looking reply.
$ts = (int) field('ts', 20);
if (field('website', 200) !== '' || ($ts > 0 && time() - $ts < 3)) out(200, ['ok' => true]);

// Rate limit: 5 requests per hour per IP.
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$rl = sys_get_temp_dir() . '/tpb_report_' . hash('sha256', $ip);
$hits = array_filter(is_file($rl) ? array_map('intval', explode(',', (string) file_get_contents($rl))) : [], fn ($t) => $t > time() - 3600);
if (count($hits) >= 5) out(429, ['ok' => false, 'error' => 'Too many requests. Please try again later.']);
$hits[] = time();
@file_put_contents($rl, implode(',', $hits), LOCK_EX);

$email = field('email', 160);
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) out(422, ['ok' => false, 'error' => 'Please enter a valid email address.']);
$name = field('name', 80);
$company = field('company', 100);
$followup = field('followup', 2) === '1';

$life = max(1, min(60, (int) field('life', 3)));
$mig = max(1, min(15, (int) field('mig', 3)));
$z = (int) field('z', 4);
if (!in_array($z, [2029, 2032, 2035, 2040], true)) $z = 2032;

$items = json_decode((string) @file_get_contents(__DIR__ . '/qr-checklist.json'), true);
if (!is_array($items)) $items = [];
$checked = [];
foreach (explode(',', field('checks', 60)) as $i) { if ($i !== '' && ctype_digit($i) && (int) $i < count($items)) $checked[(int) $i] = true; }
$n = count($checked);

$now = (int) gmdate('Y');
if ($now + $life > $z) $verdict = "Exposed under the {$z} scenario: data encrypted today must stay private until " . ($now + $life) . ", past {$z}.";
elseif ($now + $mig > $z) $verdict = "Tight under the {$z} scenario: your data's shelf life ends before {$z}, but a {$mig}-year migration finishes in " . ($now + $mig) . '.';
else $verdict = "Not exposed under the {$z} scenario. Try a later shelf life or an earlier planning date to test your margin.";

$band = $n <= 3 ? ['Starting point', 'Start by listing the systems and vendors that hold your most sensitive data. Our vendor question generator drafts the emails: ' . 'https://techpalmbeaches.com/quantum/vendor-questions/']
  : ($n <= 7 ? ['Partway there', 'The usual gaps are vendor commitments, certificate tracking and a named owner. A readiness audit turns them into a ranked plan.']
  : ['Well placed', 'Next: protect data in transit with hybrid post-quantum key exchange, and keep your inventory current with scheduled scans.']);

$have = $todo = '';
foreach ($items as $i => $text) { if (isset($checked[$i])) $have .= "  + {$text}\n"; else $todo .= "  - {$text}\n"; }

$hello = $name !== '' ? "Hello {$name}," : 'Hello,';
$phone = $config['phone'] ?? '(561) 260-5120';
$body = "{$hello}\n\nHere is the post-quantum readiness summary you asked for from Quantum Ready by Tech Palm Beaches.\n\n"
  . "EXPOSURE WINDOW\n"
  . "  Data must stay private: {$life} years (until " . ($now + $life) . ")\n"
  . "  Migration time: {$mig} years (done in " . ($now + $mig) . ")\n"
  . "  Planning date: {$z} (a scenario for comparison, not a prediction)\n"
  . "  Result: {$verdict}\n\n"
  . "READINESS SELF-CHECK: {$n} of " . count($items) . " ({$band[0]})\n"
  . ($have !== '' ? "In place:\n{$have}" : '')
  . ($todo !== '' ? "Still to do:\n{$todo}" : '')
  . "\nSUGGESTED NEXT STEP\n  {$band[1]}\n\n"
  . "Learn more: https://techpalmbeaches.com/quantum/\n"
  . "Book a free 30-minute call: {$phone} or {$config['to']}\n\n"
  . "This is a rough guide for planning, not a security rating or legal advice.\n"
  . "You received this because this address was entered at techpalmbeaches.com/quantum/readiness-check/. We have not added you to any mailing list.\n";

$headers = ['From: Tech Palm Beaches <' . $config['from'] . '>', 'Reply-To: Tech Palm Beaches <' . $config['to'] . '>', 'Content-Type: text/plain; charset=UTF-8', 'X-Mailer: TPB-Report'];
$subject = '=?UTF-8?B?' . base64_encode('Your post-quantum readiness summary') . '?=';
$ok = mail($email, $subject, $body, implode("\r\n", $headers), '-f' . $config['from']);
if (!$ok) { error_log('TPB report: mail() failed'); out(500, ['ok' => false, 'error' => 'Sorry, the email could not be sent. Please try again later.']); }

if ($followup) {
  $lead = "Readiness summary requested, with a follow-up request.\n\nName:    {$name}\nEmail:   {$email}\nCompany: {$company}\n\n"
    . "Shelf life {$life}y, migration {$mig}y, planning date {$z}. Self-check {$n}/" . count($items) . " ({$band[0]}).\n{$verdict}\n\n"
    . ($todo !== '' ? "Still to do:\n{$todo}" : '') . "\n-- " . gmdate('Y-m-d H:i') . " UTC\n";
  $lh = ['From: Tech Palm Beaches <' . $config['from'] . '>', 'Reply-To: ' . ($name !== '' ? $name : $email) . ' <' . $email . '>', 'Content-Type: text/plain; charset=UTF-8', 'X-Mailer: TPB-Report'];
  @mail($config['to'], '=?UTF-8?B?' . base64_encode('Quantum Ready follow-up request' . ($company !== '' ? " ({$company})" : '')) . '?=', $lead, implode("\r\n", $lh), '-f' . $config['from']);
}

out(200, ['ok' => true]);
