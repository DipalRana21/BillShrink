import { leadBody } from "../apiSchemas";
import type { StoredReport } from "./reports";

export interface LeadRow {
  report_id: string;
  email: string;
  company: string | null;
  role: string | null;
  spend_band: string | null;
  wants_call: boolean;
  wants_price_alerts: boolean;
}

export interface LeadDeps {
  allow(key: string, windowSeconds: number, limit: number): Promise<boolean>;
  getReport(id: string): Promise<StoredReport | null>;
  insertLead(row: LeadRow): Promise<void>;
  sendEmail(to: string, report: StoredReport): Promise<boolean>;
}

export interface ServiceResponse { status: number; body: Record<string, unknown> }

export const LEAD_LIMIT = { windowSeconds: 3600, max: 5 };

/**
 * Saves a lead and emails the report link. A failed email never loses the lead, and the visitor is told
 * honestly whether the email went out.
 */
export async function createLead(body: unknown, callerKey: string, deps: LeadDeps): Promise<ServiceResponse> {
  const parsed = leadBody.safeParse(body);
  if (!parsed.success) return { status: 400, body: { error: "Check your email address and try again." } };
  const d = parsed.data;

  // Bots fill the hidden field. Pretend it worked so they learn nothing, and store nothing.
  if (d.website) return { status: 200, body: { ok: true, emailSent: false } };

  if (!(await deps.allow(`lead:${callerKey}`, LEAD_LIMIT.windowSeconds, LEAD_LIMIT.max))) {
    return { status: 429, body: { error: "Too many submissions from your network. Please try again later." } };
  }

  const report = await deps.getReport(d.reportId);
  if (!report) return { status: 404, body: { error: "That report no longer exists." } };

  try {
    await deps.insertLead({
      report_id: d.reportId, email: d.email, company: d.company || null, role: d.role ?? null,
      spend_band: d.spendBand ?? null, wants_call: d.wantsCall, wants_price_alerts: d.wantsPriceAlerts,
    });
  } catch (err) {
    console.error("insert lead failed", err);
    return { status: 500, body: { error: "Could not save your details. Please try again." } };
  }

  const emailSent = await deps.sendEmail(d.email, report).catch(() => false);
  return { status: 200, body: { ok: true, emailSent } };
}
