# Bramble Wynd Press: site plan

A living plan for bramblewyndpress.com. The site grows with the press: start as a
soft-launch page that builds a mailing list, then add pages as there are real
books, authors and news to fill them.

## Design direction

Editorial and bookish: cream paper, Garamond type, illustrated book covers in the
hero, a shelf of numbered spines, a moss-green signup band and colophon footer.
Draws on independent literary presses (Fitzcarraldo's numbered series, the calm
layouts of Faber and Pushkin Press, Persephone's consistent house style).

| | |
|---|---|
| Display type | Cormorant Garamond (headlines, wordmark) |
| Reading type | EB Garamond (body copy) |
| UI type | Inter (labels, buttons, small print) |
| Palette | Paper `#f6f1e7`, Ink `#1d2620`, Berry `#8e2f43`, Moss `#2f4a39`, Gold `#b08d4f` |
| Name | Styled **Bramble Wynd Press** (domain stays bramblewyndpress.com) |

**Copy stays non-committal** about what the press will publish: no genres,
title counts, dates or submission promises until the client is ready to announce.
A quieter, minimal alternative is in git history at `d7e7f72`.

## Phase 1: Soft launch (now)

Goal: look credible and capture interested readers and writers.

- [x] Holding page live at www.bramblewyndpress.com
- [x] Soft-launch homepage: hero, press statement, how we work, writers note, signup
- [x] Signup form (two placements) → `/api/subscribe` → private Vercel Blob store (temporary)
- [x] Thank-you page, branded 404
- [x] Private Blob store `bramblewyndpress-signups` connected to the project
- [ ] **Choose a newsletter provider** before the first send; import the CSV export
- [x] Copy and design pass: editorial direction, non-committal copy
- [ ] Client sign-off on copy (all wording is still proposed)
- [ ] Contact email (e.g. hello@bramblewyndpress.com) and set up domain email
- [x] Social share image (1200×630 PNG) for link previews
- [ ] Privacy notice (required once collecting emails, UK GDPR / EU)
- [ ] Enable Vercel Web Analytics (cookieless, no banner needed)

### Newsletter provider

| Provider | Good for | Notes |
|---|---|---|
| **Buttondown** | Simple, writerly newsletters | Clean API, double opt-in, cheap. Free tier is small |
| Kit (ConvertKit) | Book marketing at scale | Used by many authors and publishers; landing pages, automations, reader magnets |
| Mailchimp | Familiarity | Heavier, pricier as the list grows |

For now signups are stored as private JSON files in Vercel Blob
(`scripts/export-signups.mjs` exports a CSV). Switching to a provider is a small
change to `api/subscribe.js`, plus importing the CSV.

## Phase 2: First list announced

- **Books**: catalogue grid and a page per title: cover, blurb, author, formats,
  sample chapter, retailer links (Apple Books, Kobo, Amazon, Google Play, direct)
- **Authors**: profile pages linked from their books
- **Forthcoming**: the numbered shelf on the homepage becomes real covers
- Book structured data (schema.org `Book`) for search results
- Move to a static site generator (Astro is a good fit) with books as Markdown
  content files, so adding a title doesn't mean editing HTML

## Phase 3: Growing the press

- **Submissions**: guidelines page and form (or a Submittable-style service)
- **Journal**: news, essays, author interviews; feeds the newsletter
- **Direct sales**: sell ebooks from the site (e.g. Lemon Squeezy / Shopify /
  BookFunnel delivery) for better margins and a direct reader relationship
- Press kit / rights page for agents, booksellers and press

## Infrastructure

- GitHub `andrewmcc/bramblewyndpress` → Vercel project `bramblewyndpress-bl12`
- `main` deploys to production; other branches get preview URLs
- Apex `bramblewyndpress.com` 308-redirects to `www`
- Static files in `public/`, serverless functions in `api/`
