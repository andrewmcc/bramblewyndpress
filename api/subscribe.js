// Mailing list signup. Forwards a validated email to the newsletter provider.
//
// Configure in Vercel → Settings → Environment Variables:
//   BUTTONDOWN_API_KEY   Buttondown API key (Settings → API in Buttondown)
//
// Until a key is set the endpoint returns 503, so no signups are silently lost.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

async function subscribeButtondown(email, apiKey) {
  const res = await fetch("https://api.buttondown.com/v1/subscribers", {
    method: "POST",
    headers: {
      Authorization: `Token ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email_address: email, tags: ["website"] }),
  });
  if (res.ok) return;

  const body = await res.text();
  // An existing subscriber isn't an error from the reader's point of view.
  if (res.status === 400 && /already|exists/i.test(body)) return;
  throw new Error(`Buttondown ${res.status}: ${body.slice(0, 300)}`);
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

  const apiKey = process.env.BUTTONDOWN_API_KEY;
  if (!apiKey) {
    console.error("subscribe: BUTTONDOWN_API_KEY is not set");
    return respond(503, { ok: false, error: "Signups open very soon. Please check back shortly." });
  }

  try {
    await subscribeButtondown(email, apiKey);
  } catch (err) {
    console.error("subscribe:", err.message);
    return respond(502, { ok: false, error: "Something went wrong. Please try again in a moment." });
  }
  return respond(200, { ok: true });
}
