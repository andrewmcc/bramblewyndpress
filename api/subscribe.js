// Mailing list signup. Saves each validated email to whichever database is
// connected to the project in Vercel → Storage:
//
//   Upstash Redis  (KV_REST_API_URL + KV_REST_API_TOKEN, or UPSTASH_REDIS_REST_*)
//                  → hash "signups", field = email, value = JSON record
//   Neon Postgres  (DATABASE_URL) → table "signups" (created on first use)
//
// Repeat signups keep the original record. With no database connected the
// endpoint returns 503, so no signups are silently lost.
//
// Export with: node --env-file=.env.local scripts/export-signups.mjs > signups.csv

import { neon } from "@neondatabase/serverless";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Vercel lets you pick a prefix when connecting storage (e.g. STORAGE_KV_REST_API_URL),
// so match on the suffix.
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

async function saveToRedis(record) {
  const res = await fetch(REDIS_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${REDIS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(["HSETNX", "signups", record.email, JSON.stringify(record)]),
  });
  if (!res.ok) throw new Error(`Redis ${res.status}: ${(await res.text()).slice(0, 300)}`);
}

async function saveToPostgres(record) {
  const sql = neon(DATABASE_URL);
  await sql`CREATE TABLE IF NOT EXISTS signups (
    email text PRIMARY KEY,
    source text,
    subscribed_at timestamptz NOT NULL DEFAULT now()
  )`;
  await sql`INSERT INTO signups (email, source)
    VALUES (${record.email}, ${record.source})
    ON CONFLICT (email) DO NOTHING`;
}

function saver() {
  if (REDIS_URL && REDIS_TOKEN) return saveToRedis;
  if (DATABASE_URL) return saveToPostgres;
  return null;
}

async function readEmail(request) {
  const type = request.headers.get("content-type") || "";
  if (type.includes("application/json")) {
    const body = await request.json();
    return { email: body.email, honeypot: body.company };
  }
  const form = await request.formData();
  return { email: form.get("email"), honeypot: form.get("company") };
}

export async function POST(request) {
  const wantsJson = (request.headers.get("accept") || "").includes("application/json");
  const respond = (status, body) =>
    wantsJson
      ? Response.json(body, { status })
      : Response.redirect(new URL(status < 400 ? "/thanks" : "/?signup=error#join", request.url), 303);

  let email = "";
  let honeypot = "";
  try {
    ({ email, honeypot } = await readEmail(request));
  } catch {
    return respond(400, { ok: false, error: "Please enter a valid email address." });
  }

  // Bots fill the hidden field; pretend it worked.
  if (honeypot) return respond(200, { ok: true });

  email = String(email || "").trim().toLowerCase();
  if (email.length > 254 || !EMAIL_RE.test(email)) {
    return respond(400, { ok: false, error: "Please enter a valid email address." });
  }

  const save = saver();
  if (!save) {
    // Names only, never values, to show what storage the deployment can see.
    const seen = Object.keys(process.env).filter((k) => /KV|REDIS|UPSTASH|DATABASE|POSTGRES/.test(k));
    console.error(`subscribe: no database connected to this project (storage-like env vars: ${seen.join(", ") || "none"})`);
    return respond(503, { ok: false, error: "Signups open very soon. Please check back shortly." });
  }

  let source = "unknown";
  try {
    source = new URL(request.headers.get("referer") || "").pathname;
  } catch {}

  try {
    await save({ email, source, subscribedAt: new Date().toISOString() });
  } catch (err) {
    console.error("subscribe:", err.message);
    return respond(502, { ok: false, error: "Something went wrong. Please try again in a moment." });
  }
  return respond(200, { ok: true });
}
