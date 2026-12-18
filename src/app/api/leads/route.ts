import { clientKey, json, readJsonLimited } from "../../../lib/server/http";
import { createLead, type LeadDeps } from "../../../lib/server/leadService";
import { sendReportEmail } from "../../../lib/server/mailer";
import { allowRequest } from "../../../lib/server/rateLimit";
import { getReport } from "../../../lib/server/reports";
import { db } from "../../../lib/server/supabase";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = await readJsonLimited(req, 4_000);
  if (body === null) return json({ error: "Invalid or oversized request." }, 400);

  const site = (process.env.NEXT_PUBLIC_SITE_URL ?? new URL(req.url).origin).replace(/\/$/, "");
  const deps: LeadDeps = {
    allow: allowRequest,
    getReport,
    async insertLead(row) {
      const { error } = await db().from("leads").insert(row);
      if (error) throw new Error(error.message);
    },
    sendEmail: (to, report) => sendReportEmail(to, report.result, `${site}/r/${report.id}`),
  };
  const res = await createLead(body, clientKey(req), deps);
  return json(res.body, res.status);
}
