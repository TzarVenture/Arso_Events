import type { APIRoute } from "astro";
import { enquiryEmailHtml, enquirySchema } from "@/lib/enquiry";
import { contact } from "@/data/site";

// Runs on the server (Vercel function). Sends the enquiry by email through Resend.
// Env vars (set in Vercel and in a local .env, see .env.example):
//   RESEND_API_KEY  - required
//   ENQUIRY_TO      - default: first address in contact.emails (src/data/site.ts)
//   ENQUIRY_FROM    - a sender on a domain verified in Resend, e.g. "ARSO Events <website@arsoevents.com>"
export const prerender = false;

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

  const apiKey = import.meta.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("[enquiry] RESEND_API_KEY is not set");
    return json(503, { ok: false, message: "Our form is not available right now. Please call or WhatsApp us instead." });
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: import.meta.env.ENQUIRY_FROM ?? "ARSO Events Website <onboarding@resend.dev>",
      to: [import.meta.env.ENQUIRY_TO ?? contact.emails[0]!],
      reply_to: e.email || undefined,
      subject: `New enquiry: ${e.eventType} - ${e.name}`,
      html: enquiryEmailHtml(e),
    }),
  });

  if (!res.ok) {
    console.error("[enquiry] Resend error", res.status, await res.text());
    return json(502, { ok: false, message: "Your enquiry could not be sent. Please try again, or call or WhatsApp us." });
  }
  return json(200, { ok: true });
};
