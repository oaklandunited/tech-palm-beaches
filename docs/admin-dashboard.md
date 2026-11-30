# Marketplace admin dashboard

**URL:** https://techpalmbeaches.com/admin/

Edit listing prices, wording, Stripe links, visibility, featured status and order from one screen, and create, duplicate or delete listings. Nothing is stored on the web server: every publish becomes one commit on `main` in GitHub, and the normal workflow rebuilds and deploys the site in about a minute. Edits made by AI assistants or by hand in GitHub stay in sync, because GitHub is the only source of truth.

## How it works

```
/admin/ (browser) ──► /api/admin.php (SiteGround, password + session)
                         │  GitHub API, fine-grained token
                         ▼
             commit to main: src/content/products/*.md
                         │
                         ▼
             GitHub Actions: build ──► rsync to SiteGround
```

- If a change would break the build (for example invalid data), the deploy stops and the live site is untouched. The status pill in the dashboard turns red and links to the log.
- If a listing changed in GitHub after you opened the dashboard, publishing stops with a "changed elsewhere" message instead of overwriting it. Reload and redo the edit.

## One-time setup (about 5 minutes)

### 1. Create a GitHub token
GitHub → your avatar → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**

- **Name:** `techpalmbeaches admin`
- **Expiration:** 1 year (set a calendar reminder to rotate it)
- **Repository access:** Only select repositories → `oaklandunited/tech-palm-beaches`
- **Permissions → Repository:** **Contents: Read and write**, **Actions: Read-only** (Metadata is added automatically)

Copy the token (`github_pat_…`). You will not see it again.

### 2. Generate your password hash
Open https://techpalmbeaches.com/admin/. With no password configured, it shows **First-time setup**. Choose a password of 12 or more characters; the page returns a hash. Copy it. The password itself is never stored anywhere.

### 3. Create `api/config.php` on the server
SiteGround **Site Tools → Site → File Manager → public_html/api**:

1. Right-click `config.example.php` → **Copy** → name it `config.php`
2. Edit `config.php` and fill in:
   - `'admin_password_hash' => '…the hash from step 2…',`
   - `'github_token' => '…the token from step 1…',`
3. Save.

`config.php` is never committed to GitHub, never overwritten by deploys, and blocked from being downloaded by `.htaccess`.

### 4. Sign in
Reload `/admin/` and sign in with your password.

## Using it

- **Quick edits:** change prices, the Featured and Live switches, and sort order right in the table.
- **Full edits:** click a listing (or **Edit**) to open the editor: details and pricing, page copy (Markdown with live preview), and a card preview.
- **Hide vs delete:** switching off **Live** hides a listing but keeps it; **Delete** removes the file on publish.
- **Publish:** edits collect in the bar at the bottom. Add an optional note and click **Publish changes**. All pending edits go out as one commit.
- **Status:** the pill at top right shows when the site is updating and when your changes are live.

## Security notes

- Password hashed with PHP `password_hash`; 5 wrong attempts locks sign-in for 15 minutes per IP.
- Session cookie is HttpOnly, Secure, SameSite=Strict, scoped to `/api/`; sessions expire after 2 idle hours.
- Every change request requires a CSRF token. The admin API only writes files matching `src/content/products/<slug>.md`.
- The GitHub token never reaches the browser.
- **Change the password:** generate a new hash (temporarily blank `admin_password_hash` in `config.php`, reload `/admin/`), paste it back.
- **Revoke access instantly:** delete the token in GitHub, or blank `github_token` in `config.php`.
