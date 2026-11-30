<?php
// Copy to config.php ON THE SERVER ONLY (public_html/api/config.php).
// config.php is git-ignored and excluded from deploys, so it is never overwritten.
return [
  'to'        => 'hello@techpalmbeaches.com',    // where inquiries are delivered
  'from'      => 'noreply@techpalmbeaches.com',  // a mailbox on this domain (SiteGround Site Tools > Email)
  'subject'   => 'New Tech Palm Beaches inquiry',
  'min_seconds' => 3,                             // submissions faster than this are treated as bots
];
