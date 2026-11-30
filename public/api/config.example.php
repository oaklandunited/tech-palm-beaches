<?php
// Copy to config.php ON THE SERVER ONLY (public_html/api/config.php).
// config.php is git-ignored and excluded from deploys, so it is never overwritten.
return [
  // ----- Contact form -----
  'to'          => 'hello@techpalmbeaches.com',    // where inquiries are delivered
  'from'        => 'noreply@techpalmbeaches.com',  // a mailbox on this domain
  'subject'     => 'New Tech Palm Beaches inquiry',
  'min_seconds' => 3,                               // faster submissions are treated as bots

  // ----- Admin dashboard (/admin/) -----
  // Paste the hash the dashboard's first-run screen gives you. Never store the plain password.
  'admin_password_hash' => '',
  // Fine-grained GitHub token: only this repo, Contents = Read and write, Actions = Read.
  'github_token'  => '',
  'github_repo'   => 'oaklandunited/tech-palm-beaches',
  'github_branch' => 'main',
];
