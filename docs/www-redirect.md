# www.orionmaxfield.com -> orionmaxfield.com

Today `https://www.orionmaxfield.com/` answers 200 with the same page as the apex domain.
Two hosts serving one site is a duplicate-content problem for search engines, and the
nightly site check (`~/agents/tools/sitecheck`) flags it as `host www.orionmaxfield.com:
answers 200 with no redirect (duplicate host)`.

The fix is a single Cloudflare **Redirect Rule** on the `orionmaxfield.com` zone. Nothing in
this repository has to change. Redirect Rules run at the edge before the request reaches
Cloudflare Pages, so this works whether or not `www` is attached to the Pages project.

## Steps (Cloudflare dashboard, about two minutes)

1. Sign in at <https://dash.cloudflare.com> (the Cloudflare account that owns the
   `orionmaxfield.com` zone and the `orionmaxfield-com` Pages project).
2. Open the **orionmaxfield.com** zone. First check **DNS -> Records**: there must be a
   record for `www` and it must be **Proxied** (orange cloud). If it is a CNAME to the Pages
   project (`orionmaxfield-com.pages.dev`) or any proxied record, leave it. Redirect Rules
   only fire on proxied hostnames.
3. Go to **Rules -> Redirect Rules** (older dashboards: **Rules -> Overview -> Redirect
   Rules**) and click **Create rule**.
4. Fill it in:
   - **Rule name:** `www to apex`
   - **When incoming requests match:** choose **Custom filter expression**, then
     Field `Hostname`, Operator `equals`, Value `www.orionmaxfield.com`.
     (Or click **Edit expression** and paste `(http.host eq "www.orionmaxfield.com")`.)
   - **Then:** Type `Dynamic`
   - **Expression:**
     ```
     concat("https://orionmaxfield.com", http.request.uri.path)
     ```
   - **Status code:** `301`
   - Tick **Preserve query string**.
5. Click **Deploy**.

## Check it

```sh
curl -sI https://www.orionmaxfield.com/            | grep -iE '^(HTTP|location)'
curl -sI 'https://www.orionmaxfield.com/writing.html?x=1' | grep -iE '^(HTTP|location)'
```

Expected: `HTTP/2 301` and `location: https://orionmaxfield.com/` (second one:
`https://orionmaxfield.com/writing.html?x=1`). Then:

```sh
python3 ~/agents/tools/sitecheck/sitecheck.py --site orionmaxfield --no-save
```

The `host www.orionmaxfield.com` row should read `OK 301 -> https://orionmaxfield.com/`.

## Alternative if the Redirect Rule is not available

If `www` is attached to the Pages project as a custom domain, a `_redirects` file in this
repository also works (Cloudflare Pages supports cross-host redirects):

```
https://www.orionmaxfield.com/*  https://orionmaxfield.com/:splat  301
```

The dashboard rule is preferred: it is independent of deploys and also covers the case
where `www` is served by something other than Pages.

## Related housekeeping

- The GitHub repository still has **GitHub Pages** enabled (Settings -> Pages, source
  `main`, custom domain `orionmaxfield.com`, HTTPS not enforced). The live site is served by
  Cloudflare Pages (`orionmaxfield-com.pages.dev`), so the GitHub Pages build is unused. It
  is harmless, but turning it off avoids a second copy of the site and a stale CNAME claim.
  The `CNAME` file in the repo root only matters to GitHub Pages.
- The older Cloudflare Pages project `orionmaxfield` (at `orionmaxfield.pages.dev`) serves
  the previous generation of the site from the `Orionmaxfield` repo. Delete it, or at least
  do not attach domains to it.
