# Bramble Wynd Press

Website for Bramble Wynd Press, an independent publisher of digital books.
See [docs/site-plan.md](docs/site-plan.md) for the roadmap and design direction.

## Hosting

- **Vercel project:** `bramblewyndpress-bl12` (team: andrewmcc's projects), Git-linked to this repo
- **Production branch:** `main`. Every push deploys; other branches get preview URLs
- **Domains:** `www.bramblewyndpress.com` (primary), `bramblewyndpress.com` → 308 redirect to www
- **DNS:** Vercel nameservers (`ns1/ns2.vercel-dns.com`)

## Mailing list

The signup forms post to `api/subscribe.js`, which saves each email as a JSON file
(`signups/<hash>.json`) in the private Vercel Blob store `bramblewyndpress-signups`,
connected to the project in all environments (`BLOB_READ_WRITE_TOKEN`). Repeat
signups overwrite the same file. With no store connected the endpoint returns 503
and the form says signups open soon.

Export: `npx vercel env pull .env.local && node --env-file=.env.local scripts/export-signups.mjs > signups.csv`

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
  og.png         link-preview image (1200×630)
  favicon.svg, apple-touch-icon.png, robots.txt
api/
  subscribe.js   mailing list signup → Blob store
scripts/
  export-signups.mjs  download signups as CSV
docs/
  site-plan.md   roadmap
vercel.json      output dir, clean URLs, security headers
```
