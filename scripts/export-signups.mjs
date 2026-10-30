// Print every mailing list signup as CSV (email, subscribed_at, source).
//
//   npx vercel env pull .env.local
//   node --env-file=.env.local scripts/export-signups.mjs > signups.csv

import { neon } from "@neondatabase/serverless";

function envEndingWith(...suffixes) {
  for (const suffix of suffixes) {
    const key = Object.keys(process.env).find((k) => k === suffix || k.endsWith(`_${suffix}`));
    if (key && process.env[key]) return process.env[key];
  }
  return undefined;
}

const REDIS_URL = envEndingWith("KV_REST_API_URL", "UPSTASH_REDIS_REST_URL");
const REDIS_TOKEN = envEndingWith("KV_REST_API_TOKEN", "UPSTASH_REDIS_REST_TOKEN");
const DATABASE_URL = envEndingWith("DATABASE_URL", "POSTGRES_URL");

let rows;
if (REDIS_URL && REDIS_TOKEN) {
  const res = await fetch(REDIS_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${REDIS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(["HVALS", "signups"]),
  });
  if (!res.ok) throw new Error(`Redis ${res.status}: ${await res.text()}`);
  rows = (await res.json()).result.map((v) => JSON.parse(v));
} else if (DATABASE_URL) {
  const sql = neon(DATABASE_URL);
  rows = (await sql`SELECT email, source, subscribed_at FROM signups`).map((r) => ({
    email: r.email,
    source: r.source,
    subscribedAt: new Date(r.subscribed_at).toISOString(),
  }));
} else {
  console.error("No database credentials found. Run `npx vercel env pull .env.local` first.");
  process.exit(1);
}

rows.sort((a, b) => a.subscribedAt.localeCompare(b.subscribedAt));

const csv = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
console.log("email,subscribed_at,source");
for (const r of rows) console.log([r.email, r.subscribedAt, r.source].map(csv).join(","));
console.error(`${rows.length} signups`);
