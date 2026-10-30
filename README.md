# Bramblewynd Press

Website for Bramblewynd Press, an independent publisher of digital books.
See [docs/site-plan.md](docs/site-plan.md) for the roadmap and design direction.

## Hosting

- **Vercel project:** `bramblewyndpress-bl12` (team: andrewmcc's projects), Git-linked to this repo
- **Production branch:** `main`. Every push deploys; other branches get preview URLs
- **Domains:** `www.bramblewyndpress.com` (primary), `bramblewyndpress.com` → 308 redirect to www
- **DNS:** Vercel nameservers (`ns1/ns2.vercel-dns.com`)

## Mailing list

The signup forms post to `api/subscribe.js`, which saves each email to the database
connected in Vercel → Storage. Either works, detected from the env vars Vercel adds:

- **Upstash Redis**: hash `signups` (field = email, value = JSON record)
- **Neon Postgres**: table `signups (email, source, subscribed_at)`, created on first signup

Repeat signups keep the original record. With no database connected the endpoint
returns 503 and the form says signups open soon.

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
  favicon.svg, robots.txt
api/
  subscribe.js   mailing list signup → Redis or Postgres
scripts/
  export-signups.mjs  download signups as CSV
docs/
  site-plan.md   roadmap
vercel.json      output dir, clean URLs, security headers
```
