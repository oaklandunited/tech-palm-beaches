# Deployment: GitHub → SiteGround

Every push to `main` runs `.github/workflows/deploy.yml`:

1. Installs dependencies and builds the Astro site into `dist/`
2. Lint-checks the PHP contact endpoint
3. rsyncs `dist/` over SSH to `/home/customer/www/techpalmbeaches.com/public_html/`
4. Checks that the homepage, marketplace, contact page and sitemap return 200

Until the secrets below exist, the workflow builds successfully and skips the deploy step with a notice.

## One-time setup

### 1. Make sure the site exists in SiteGround
Site Tools for **techpalmbeaches.com** should exist (Websites → Add New Website if not), with SSL enabled (Security → SSL Manager → Let's Encrypt).

### 2. SSH access
You can reuse the key and host you already use for Grand Strand Digital if both sites are on the same SiteGround account. Otherwise, in Site Tools for techpalmbeaches.com: **Devs → SSH Keys Manager → Generate**, set a passphrase, then open **Actions → Private Key** to copy it. Note the hostname, username and port (usually `18765`) shown under **SSH Credentials**.

### 3. GitHub secrets
Repo → **Settings → Secrets and variables → Actions → New repository secret**:

| Secret | Value |
|---|---|
| `SITEGROUND_HOST` | SSH hostname from Site Tools |
| `SITEGROUND_USERNAME` | SSH username |
| `SITEGROUND_PORT` | `18765` (default if omitted) |
| `SITEGROUND_SSH_KEY` | Full private key, including BEGIN/END lines |
| `SITEGROUND_SSH_PASSPHRASE` | The key's passphrase |
| `SITEGROUND_KNOWN_HOSTS` | Output of `ssh-keyscan -p 18765 <host>` (recommended) |
| `TPB_TARGET_PATH` | Optional. Defaults to `/home/customer/www/techpalmbeaches.com/public_html/` |

### 4. Contact form mail
In Site Tools → **Email → Accounts**, create `noreply@techpalmbeaches.com` (sender) and set up the inbox you want inquiries delivered to. Then on the server, copy `public_html/api/config.example.php` to `public_html/api/config.php` (File Manager works) and fill in `to` and `from`. The deploy never overwrites `config.php`.

### 5. First deploy
If the domain currently shows a SiteGround placeholder or an old WordPress install, back it up, then run the workflow manually (**Actions → Build & deploy to SiteGround → Run workflow**) with **prune** checked once to clear old files. Normal pushes never delete anything.

## Rolling back
Revert the bad commit on `main` (GitHub: open the commit → **Revert**, or `git revert <sha>` and push). The workflow redeploys the previous version in about a minute.
