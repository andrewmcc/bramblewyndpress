// Mailing list signup. Saves each validated email as a small JSON file in a
// private Vercel Blob store, one file per address under signups/.
//
// Setup: Vercel → Storage → Create → Blob (private), connect it to this project.
// Vercel then provides the credentials automatically. Until then the endpoint
// returns 503, so no signups are silently lost.
//
// Export with: node --env-file=.env.local scripts/export-signups.mjs > signups.csv

import { createHash } from "node:crypto";
import { put } from "@vercel/blob";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function storeConfigured() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
}

async function saveSignup(email, source) {
  // Same address → same file, so repeat signups don't create duplicates.
  const id = createHash("sha256").update(email).digest("hex").slice(0, 32);
  const record = { email, source, subscribedAt: new Date().toISOString() };
  await put(`signups/${id}.json`, JSON.stringify(record), {
    access: "private",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
  });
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

  if (!storeConfigured()) {
    console.error("subscribe: no Blob store connected to this project");
    return respond(503, { ok: false, error: "Signups open very soon. Please check back shortly." });
  }

  let source = "unknown";
  try {
    source = new URL(request.headers.get("referer") || "").pathname;
  } catch {}

  try {
    await saveSignup(email, source);
  } catch (err) {
    console.error("subscribe:", err.message);
    return respond(502, { ok: false, error: "Something went wrong. Please try again in a moment." });
  }
  return respond(200, { ok: true });
}
