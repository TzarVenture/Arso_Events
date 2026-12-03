import { z } from "astro/zod";
import { budgets, eventTypes } from "@/data/site";

// Shared by the API route. Messages are written to be shown next to the field.
export const enquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(80),
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s()-]/g, ""))
    .refine((v) => /^(\+?91)?[6-9]\d{9}$/.test(v) || /^\+\d{8,15}$/.test(v), "Please enter a valid phone number, e.g. 98765 43210."),
  email: z.union([z.literal(""), z.string().trim().email("Please check the email address.")]).optional(),
  eventType: z.enum(eventTypes, { errorMap: () => ({ message: "Please choose an event type." }) }),
  date: z.string().trim().optional(),
  guests: z.union([z.literal(""), z.coerce.number().int().min(1).max(100000)]).optional(),
  budget: z.union([z.literal(""), z.enum(budgets)]).optional(),
  venue: z.string().trim().max(160).optional(),
  message: z.string().trim().max(2000).optional(),
  // Spam traps
  company: z.string().max(0).optional(), // honeypot: must stay empty
  startedAt: z.coerce.number().optional(), // ms timestamp when the form was rendered
});

export type Enquiry = z.infer<typeof enquirySchema>;

const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function enquiryEmailHtml(e: Enquiry): string {
  const rows: [string, unknown][] = [
    ["Name", e.name],
    ["Phone", e.phone],
    ["Email", e.email],
    ["Event type", e.eventType],
    ["Event date", e.date],
    ["Approx. guests", e.guests],
    ["Budget", e.budget],
    ["Venue / city", e.venue],
    ["Message", e.message],
  ];
  const body = rows
    .filter(([, v]) => v !== undefined && v !== "")
    .map(
      ([k, v]) =>
        `<tr><td style="padding:8px 16px 8px 0;color:#7c5e1c;vertical-align:top;white-space:nowrap">${k}</td><td style="padding:8px 0;color:#1f1416">${esc(v).replace(/\n/g, "<br>")}</td></tr>`,
    )
    .join("");
  return `<div style="font-family:Arial,sans-serif;font-size:15px"><h2 style="color:#7a1016;font-weight:normal">New enquiry from the website</h2><table cellspacing="0" cellpadding="0">${body}</table></div>`;
}
