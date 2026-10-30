// Print every mailing list signup as CSV (email, subscribed_at, source).
//
//   npx vercel env pull .env.local
//   node --env-file=.env.local scripts/export-signups.mjs > signups.csv

import { get, list } from "@vercel/blob";

const rows = [];
let cursor;
do {
  const page = await list({ prefix: "signups/", cursor });
  for (const blob of page.blobs) {
    const res = await get(blob.pathname, { access: "private", useCache: false });
    if (!res || res.statusCode !== 200) continue;
    rows.push(JSON.parse(await new Response(res.stream).text()));
  }
  cursor = page.hasMore ? page.cursor : undefined;
} while (cursor);

rows.sort((a, b) => a.subscribedAt.localeCompare(b.subscribedAt));

const csv = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
console.log("email,subscribed_at,source");
for (const r of rows) console.log([r.email, r.subscribedAt, r.source].map(csv).join(","));
console.error(`${rows.length} signups`);
