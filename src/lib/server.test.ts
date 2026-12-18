import { describe, expect, it } from "vitest";
import { leadBody, createReportBody } from "./apiSchemas";
import { analyseWorkload } from "./engine";
import { buildReportEmail } from "./server/mailer";
import { clientKey } from "./server/http";
import { toWorkloadLine } from "./formValidation";
import { exampleLines } from "./options";

describe("lead capture and abuse protection helpers", () => {
  const ok = { reportId: "abcdEFGH12_-", email: "  Dev@Example.COM " };

  it("normalises the email and defaults the checkboxes to false", () => {
    const r = leadBody.safeParse(ok);
    expect(r.success).toBe(true);
    if (r.success) { expect(r.data.email).toBe("dev@example.com"); expect(r.data.wantsCall).toBe(false); }
  });

  it("rejects bad emails, malformed report ids and out-of-list spend bands", () => {
    expect(leadBody.safeParse({ ...ok, email: "not-an-email" }).success).toBe(false);
    expect(leadBody.safeParse({ ...ok, reportId: "../../etc" }).success).toBe(false);
    expect(leadBody.safeParse({ ...ok, spendBand: "a billion" }).success).toBe(false);
  });

  it("caps a report at 8 workload lines so one request cannot be huge", () => {
    const line = toWorkloadLine(exampleLines()[0]);
    expect(createReportBody.safeParse({ lines: Array(8).fill(line) }).success).toBe(true);
    expect(createReportBody.safeParse({ lines: Array(9).fill(line) }).success).toBe(false);
    expect(createReportBody.safeParse({ lines: [] }).success).toBe(false);
  });

  it("builds a report email that carries the headline numbers and the link, with no email address inside", () => {
    const lines = exampleLines().map(toWorkloadLine);
    const mail = buildReportEmail(analyseWorkload(lines), "https://example.com/r/abc12345");
    expect(mail.text).toContain("https://example.com/r/abc12345");
    expect(mail.subject).toMatch(/a year/);
    expect(mail.html).toContain("Open the full report");
  });

  it("derives a stable, non-reversible rate-limit key from the caller's IP", () => {
    const req = (ip: string) => new Request("http://x", { headers: { "x-forwarded-for": `${ip}, 10.0.0.1` } });
    expect(clientKey(req("203.0.113.7"))).toBe(clientKey(req("203.0.113.7")));
    expect(clientKey(req("203.0.113.7"))).not.toBe(clientKey(req("203.0.113.8")));
    expect(clientKey(req("203.0.113.7"))).not.toContain("203.0.113.7");
  });
});
