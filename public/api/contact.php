<?php
// Contact form handler for Tech Palm Beaches. Runs on SiteGround PHP.
declare(strict_types=1);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  http_response_code(405);
  header('Allow: POST');
  exit('Method not allowed');
}

$configFile = __DIR__ . '/config.php';
$config = is_file($configFile) ? require $configFile : require __DIR__ . '/config.example.php';

function field(string $key, int $max): string {
  $v = isset($_POST[$key]) && is_string($_POST[$key]) ? trim($_POST[$key]) : '';
  $v = str_replace(["\r", "\0"], '', $v);
  return mb_substr($v, 0, $max);
}
function oneLine(string $v): string { return preg_replace('/[\n\t]+/', ' ', $v) ?? ''; }

// Bot checks: honeypot and minimum fill time. Bots get a normal-looking redirect.
$honeypot = field('website', 200);
$ts = (int) field('ts', 20);
$tooFast = $ts > 0 && (time() - $ts) < (int) ($config['min_seconds'] ?? 3);
if ($honeypot !== '' || $tooFast) {
  header('Location: /thank-you/', true, 303);
  exit;
}

$name    = oneLine(field('name', 120));
$email   = oneLine(field('email', 160));
$company = oneLine(field('company', 160));
$region  = oneLine(field('region', 60));
$interest= oneLine(field('interest', 120));
$message = field('message', 5000);

if ($name === '' || $message === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
  http_response_code(422);
  header('Content-Type: text/html; charset=utf-8');
  echo '<!doctype html><meta charset="utf-8"><title>Check your details</title><p style="font-family:system-ui;padding:40px">Please go back and add your name, a valid email and a message. <a href="/contact/">Return to the form</a></p>';
  exit;
}

$body = "New inquiry from techpalmbeaches.com\n\n"
  . "Name:     {$name}\n"
  . "Email:    {$email}\n"
  . "Company:  {$company}\n"
  . "Region:   {$region}\n"
  . "Interest: {$interest}\n\n"
  . "Message:\n{$message}\n\n"
  . '-- Sent ' . gmdate('Y-m-d H:i') . " UTC from " . ($_SERVER['REMOTE_ADDR'] ?? 'unknown') . "\n";

$headers = [
  'From: Tech Palm Beaches <' . $config['from'] . '>',
  'Reply-To: ' . $name . ' <' . $email . '>',
  'Content-Type: text/plain; charset=UTF-8',
  'X-Mailer: TPB-Contact',
];
$subject = $config['subject'] . ($interest !== '' ? " ({$interest})" : '');
$ok = mail($config['to'], '=?UTF-8?B?' . base64_encode($subject) . '?=', $body, implode("\r\n", $headers), '-f' . $config['from']);

if (!$ok) {
  error_log('TPB contact: mail() failed for ' . $email);
  http_response_code(500);
  header('Content-Type: text/html; charset=utf-8');
  echo '<!doctype html><meta charset="utf-8"><title>Something went wrong</title><p style="font-family:system-ui;padding:40px">Sorry, your message could not be sent. Please email <a href="mailto:' . htmlspecialchars($config['to']) . '">' . htmlspecialchars($config['to']) . '</a> directly.</p>';
  exit;
}

header('Location: /thank-you/', true, 303);
