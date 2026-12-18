import nodemailer from "nodemailer";
import { money } from "../format";
import type { ReportResult } from "../types";

export function buildReportEmail(report: ReportResult, url: string): { subject: string; text: string; html: string } {
  const subject = `Your BillShrink report: ${money(report.annualSavings)} a year in possible savings`;
  const text = [
    "Here is your BillShrink report.",
    "",
    `Today: ${money(report.currentMonthlyCost)} a month`,
    `Optimised: ${money(report.optimisedMonthlyCost)} a month`,
    `Possible savings: ${money(report.annualSavings)} a year`,
    "",
    `Open the full report: ${url}`,
    "",
    "Prices change often. Check any switch on a slice of your real traffic before you commit.",
  ].join("\n");
  const html = `<p>Here is your BillShrink report.</p>
<ul><li>Today: <strong>${money(report.currentMonthlyCost)}</strong> a month</li>
<li>Optimised: <strong>${money(report.optimisedMonthlyCost)}</strong> a month</li>
<li>Possible savings: <strong>${money(report.annualSavings)}</strong> a year</li></ul>
<p><a href="${url}">Open the full report</a></p>
<p>Prices change often. Check any switch on a slice of your real traffic before you commit.</p>`;
  return { subject, text, html };
}

/** Returns false (and does not throw) if email is not configured or sending fails. */
export async function sendReportEmail(to: string, report: ReportResult, url: string): Promise<boolean> {
  const { BREVO_SMTP_USER, BREVO_SMTP_KEY, EMAIL_FROM } = process.env;
  if (!BREVO_SMTP_USER || !BREVO_SMTP_KEY || !EMAIL_FROM) return false;
  try {
    const transport = nodemailer.createTransport({
      host: "smtp-relay.brevo.com", port: 587, secure: false, auth: { user: BREVO_SMTP_USER, pass: BREVO_SMTP_KEY },
    });
    const { subject, text, html } = buildReportEmail(report, url);
    await transport.sendMail({ from: EMAIL_FROM, to, subject, text, html });
    return true;
  } catch {
    return false;
  }
}
