import type { APIRoute } from "astro";
import { getSecret } from "astro:env/server";
import { enquiryEmailHtml, enquirySchema, type Enquiry } from "@/lib/enquiry";
import { contact } from "@/data/site";

// Runs on the server (Vercel function). Saves the enquiry in the client's Google Sheet, whose script also
// emails a notification. Resend is an optional second channel.
// Env vars (set in Vercel and in a local .env, see .env.example):
//   LEADS_WEBHOOK_URL, LEADS_WEBHOOK_SECRET - the Apps Script web app behind the sheet
//   RESEND_API_KEY  - optional, sends a separate email
//   ENQUIRY_TO      - Resend only. Default: first address in contact.emails (src/data/site.ts)
//   ENQUIRY_FROM    - Resend only. A sender on a domain verified in Resend
export const prerender = false;

const LEADS_WEBHOOK_URL = getSecret("LEADS_WEBHOOK_URL");
const LEADS_WEBHOOK_SECRET = getSecret("LEADS_WEBHOOK_SECRET");
const RESEND_API_KEY = getSecret("RESEND_API_KEY");
const ENQUIRY_FROM = getSecret("ENQUIRY_FROM");
const ENQUIRY_TO = getSecret("ENQUIRY_TO");
const TIMEOUT_MS = 20_000;

async function saveToSheet(e: Enquiry) {
  const { company, startedAt, ...lead } = e;
  const res = await fetch(LEADS_WEBHOOK_URL!, {
    method: "POST",
    // Apps Script answers through a redirect, which fetch follows.
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ secret: LEADS_WEBHOOK_SECRET, lead }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  // Apps Script returns 200 even for its own error pages, so check the body as well.
  const text = await res.text();
  let saved = false;
  try {
    saved = JSON.parse(text).ok === true;
  } catch {}
  if (!res.ok || !saved) throw new Error(`${res.status} ${text.slice(0, 200)}`);
}

async function sendEmail(e: Enquiry) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: ENQUIRY_FROM || "ARSO Events Website <onboarding@resend.dev>",
      to: [ENQUIRY_TO || contact.emails[0]!],
      reply_to: e.email || undefined,
      subject: `New enquiry: ${e.eventType} - ${e.name}`,
      html: enquiryEmailHtml(e),
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
}

const json = (status: number, data: unknown) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });

export const POST: APIRoute = async ({ request }) => {
  let raw: Record<string, unknown>;
  try {
    raw = request.headers.get("content-type")?.includes("application/json")
      ? await request.json()
      : Object.fromEntries(await request.formData());
  } catch {
    return json(400, { ok: false, message: "We couldn't read your enquiry. Please try again." });
  }

  const parsed = enquirySchema.safeParse(raw);
  if (!parsed.success) {
    const errors = Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message]));
    // Honeypot filled: pretend success so bots learn nothing.
    if (errors.company) return json(200, { ok: true });
    return json(422, { ok: false, errors, message: "Please check the highlighted fields." });
  }
  const e = parsed.data;
  if (e.startedAt && Date.now() - e.startedAt < 3000) return json(200, { ok: true }); // filled too fast: bot

  // Send to every channel that is set up. One success is enough: the lead has reached the client.
  const channels = [
    { name: "sheet", ready: !!(LEADS_WEBHOOK_URL && LEADS_WEBHOOK_SECRET), send: saveToSheet },
    { name: "email", ready: !!RESEND_API_KEY, send: sendEmail },
  ].filter((c) => c.ready);
  if (channels.length === 0) {
    console.error("[enquiry] Neither the Google Sheet nor Resend is set up");
    return json(503, { ok: false, message: "Our form is not available right now. Please call or WhatsApp us instead." });
  }

  const results = await Promise.allSettled(channels.map((c) => c.send(e)));
  results.forEach((r, i) => {
    if (r.status === "rejected") console.error(`[enquiry] ${channels[i]!.name} failed:`, r.reason);
  });
  if (results.every((r) => r.status === "rejected")) {
    return json(502, { ok: false, message: "Your enquiry could not be sent. Please try again, or call or WhatsApp us." });
  }
  return json(200, { ok: true });
};
