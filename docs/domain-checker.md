# Quantum Ready domain checker

The page `/quantum/domain-check/` calls a small PHP service at
**https://checker.techpalmbeaches.com/** (code in `checker/`). The service opens a
TLS 1.3 connection to the visitor's chosen site offering **only** the hybrid
post-quantum key exchange (X25519MLKEM768, then SecP256r1MLKEM768 /
SecP384r1MLKEM1024). If the handshake completes, the site supports it. It also
reports the TLS version, cipher and certificate (key type, issuer, expiry, trust).

**Status: live since Dec 3, 2026.** SiteGround passed the capability test, and the checker was uploaded by hand.

It needs PHP 8.2+ with cURL built on **OpenSSL 3.5 or later** (the first OpenSSL
with ML-KEM). `checker/pq-test.php` confirms that before anything goes live.

## Files

| File | What it is | Deployed by GitHub Actions? |
|---|---|---|
| `checker/index.php` | The API. `GET ?domain=example.com` returns JSON. A plain visit redirects to the tool page. | Yes, once `CHECKER_TARGET_PATH` is set |
| `checker/.htaccess` | HTTPS only, no directory listing, noindex, blocks other files | Yes |
| `checker/pq-test.php` | One-time capability test | **No.** Upload by hand, delete after |

## Setup on SiteGround (about 10 minutes)

1. **Create the subdomain.** Site Tools → Domain → Subdomains → Create New Subdomain → name `checker`.
2. **Add SSL.** Site Tools → Security → SSL Manager → select `checker.techpalmbeaches.com` → Let's Encrypt → Get.
3. **PHP version.** Make sure the site runs PHP 8.2 or later (Site Tools → Devs → PHP Manager).
4. **Run the capability test.** Site Tools → Site → File Manager, open the subdomain's own folder (SiteGround creates a separate `public_html` for it), upload `checker/pq-test.php`, then visit
   **https://checker.techpalmbeaches.com/pq-test.php**.
   - **PASS:** carry on.
   - **NOT READY:** send the page to Claude. The fallback is a small Go service on separate hosting (e.g. Vercel). In that case delete the subdomain in Site Tools and add a CNAME record for `checker` instead, since SiteGround won't add a CNAME while other records exist for that name.
5. **Delete `pq-test.php`.** It shows server version details.
6. **Turn on automatic deploys.** In GitHub → repo Settings → Secrets and variables → Actions, add
   `CHECKER_TARGET_PATH` = the subdomain folder's full path with a trailing slash. Copy the path from File Manager; it usually looks like `/home/customer/www/checker.techpalmbeaches.com/public_html/`.
   (Or upload `index.php` and `.htaccess` by hand once.)
7. **Smoke test.** Visit `https://checker.techpalmbeaches.com/?domain=cloudflare.com`. You should get JSON with `"verdict":"ready"`.
8. **Merge** `feature/quantum-ready` to publish the page.

## Settings (top of `checker/index.php`)

| Setting | Default | Meaning |
|---|---|---|
| `PER_IP_PER_HOUR` | 10 | Fresh checks per visitor per hour. Cached results don't count. |
| `GLOBAL_PER_HOUR` | 300 | Fresh checks per hour across everyone, a cap on misuse. |
| `CACHE_SECONDS` | 3600 | How long a result is reused. |
| `ALLOWED_ORIGINS` | techpalmbeaches.com, www, localhost:4321 | Pages allowed to call the API from a browser. |

## Safeguards

- **Hostnames only.** No IP literals; local-only names such as `.local`, `.internal` and `localhost` are refused.
- **Public addresses only.** Every resolved A/AAAA address must be public. Private, loopback, link-local, carrier-grade NAT and reserved ranges are refused, including the cloud metadata address.
- **No DNS rebinding.** The connection is pinned to the address that passed the check.
- **Limited connections.** Port 443 only, a handshake only (no HTTP request is sent), 4-second connect and 7-second total timeouts, and no proxies.
- **No domain logs.** Cache files are named by a SHA-256 hash of the domain and expire after an hour. Rate-limit counters store a hash of the visitor IP.
- **Fails safe.** If the server's TLS library can't offer ML-KEM, the API returns `503 client_unsupported`. It never reports a false "not supported".

## Local development

```bash
PUBLIC_CHECKER_URL=http://127.0.0.1:8099/ npm run dev
php -S 127.0.0.1:8099 -t checker   # needs PHP linked to OpenSSL 3.5+ for real results
```

## Tested

Tested against local OpenSSL servers: TLS 1.3, TLS 1.2-only, accepted and refused key-exchange groups, unreachable hosts, private and reserved addresses, bad input, CORS, cache and rate limits.

The live ML-KEM handshake can only be confirmed on a host with OpenSSL 3.5+. That is the job of `pq-test.php`.
