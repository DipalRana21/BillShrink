import { describe, expect, it } from "vitest";
import { analyseWorkload } from "./engine";
import { toWorkloadLine } from "./formValidation";
import { exampleLines } from "./options";
import { createLead, type LeadDeps, type LeadRow } from "./server/leadService";
import type { StoredReport } from "./server/reports";

const lines = exampleLines().map(toWorkloadLine);
const report: StoredReport = { id: "abcdEFGH12_-", lines, result: analyseWorkload(lines) };

function fakeDeps(over: Partial<LeadDeps> = {}) {
  const inserted: LeadRow[] = [];
  const deps: LeadDeps = {
    allow: async () => true,
    getReport: async (id) => (id === report.id ? report : null),
    insertLead: async (row) => { inserted.push(row); },
    sendEmail: async () => true,
    ...over,
  };
  return { deps, inserted };
}
const body = { reportId: report.id, email: "Dev@Example.com", wantsCall: true };

describe("lead capture service", () => {
  it("stores the lead with a normalised email and reports that the email was sent", async () => {
    const { deps, inserted } = fakeDeps();
    const res = await createLead(body, "k", deps);
    expect(res).toEqual({ status: 200, body: { ok: true, emailSent: true } });
    expect(inserted[0]).toMatchObject({ email: "dev@example.com", report_id: report.id, wants_call: true });
  });

  it("keeps the lead and says so honestly when the email fails to send", async () => {
    const { deps, inserted } = fakeDeps({ sendEmail: async () => { throw new Error("smtp down"); } });
    const res = await createLead(body, "k", deps);
    expect(res.status).toBe(200);
    expect(res.body.emailSent).toBe(false);
    expect(inserted).toHaveLength(1);
  });

  it("silently drops honeypot submissions without storing anything", async () => {
    const { deps, inserted } = fakeDeps();
    const res = await createLead({ ...body, website: "http://spam.example" }, "k", deps);
    expect(res.status).toBe(200);
    expect(inserted).toHaveLength(0);
  });

  it("refuses with 429 when the per-IP limit is hit, and with 400 / 404 for bad input or unknown reports", async () => {
    expect((await createLead(body, "k", fakeDeps({ allow: async () => false }).deps)).status).toBe(429);
    expect((await createLead({ ...body, email: "nope" }, "k", fakeDeps().deps)).status).toBe(400);
    expect((await createLead({ ...body, reportId: "zzzzzzzzzz" }, "k", fakeDeps().deps)).status).toBe(404);
  });
});
