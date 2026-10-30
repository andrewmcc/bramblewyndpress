# Bramblewynd Press

Website for Bramblewynd Press, an independent publisher of digital books.

Currently a static holding page served from `public/`.

## Hosting

- **Vercel project:** `bramblewyndpress-bl12` (team: andrewmcc's projects), Git-linked to this repo
- **Production branch:** `main`. Every push deploys; other branches get preview URLs
- **Domains:** `www.bramblewyndpress.com` (primary), `bramblewyndpress.com` → 308 redirect to www
- **DNS:** Vercel nameservers (`ns1/ns2.vercel-dns.com`)

## Local preview

```sh
npx serve public
```

## Layout

```
public/
  index.html   holding page
  404.html     not-found page
  favicon.svg
  robots.txt
vercel.json    output dir, clean URLs, security headers
```
