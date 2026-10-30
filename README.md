# Bramblewynd Press

Website for Bramblewynd Press, an independent publisher of digital books.
See [docs/site-plan.md](docs/site-plan.md) for the roadmap and design direction.

## Hosting

- **Vercel project:** `bramblewyndpress-bl12` (team: andrewmcc's projects), Git-linked to this repo
- **Production branch:** `main`. Every push deploys; other branches get preview URLs
- **Domains:** `www.bramblewyndpress.com` (primary), `bramblewyndpress.com` → 308 redirect to www
- **DNS:** Vercel nameservers (`ns1/ns2.vercel-dns.com`)

## Mailing list

The signup forms post to `api/subscribe.js`, which forwards the email to Buttondown.
Set `BUTTONDOWN_API_KEY` in Vercel → Settings → Environment Variables (Production and Preview).
Without it the endpoint returns 503 and the form says signups open soon.

## Local preview

```sh
npx vercel dev     # serves public/ and api/
```

## Layout

```
public/
  index.html     homepage
  thanks.html    after signup (no-JS fallback)
  404.html       not-found page
  styles.css     shared styles
  signup.js      signup form handling
  favicon.svg, robots.txt
api/
  subscribe.js   mailing list signup → provider
docs/
  site-plan.md   roadmap
vercel.json      output dir, clean URLs, security headers
```
