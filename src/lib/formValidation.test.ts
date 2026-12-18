import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { WorkloadForm } from "../components/WorkloadForm";
import { ReportView } from "../components/ReportView";
import { analyseWorkload } from "./engine";
import { toWorkloadLine, validateLine } from "./formValidation";
import { blankLine, exampleLines } from "./options";

describe("form validation and report rendering", () => {
  it("accepts the example workloads and converts percentages to shares", () => {
    const [support] = exampleLines();
    const r = validateLine(support);
    expect(r.ok).toBe(true);
    expect(toWorkloadLine(support).cachedPrefixShare).toBeCloseTo(0.7, 10);
  });

  it("returns a plain-English message per bad field instead of raw schema errors", () => {
    const [support] = exampleLines();
    const r = validateLine({ ...support, requests: "", inputTokens: "abc", prefixPct: "150" });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.errors.requests).toMatch(/requests per month/i);
      expect(r.errors.inputTokens).toMatch(/input tokens/i);
      expect(r.errors.prefixPct).toMatch(/0 and 100/);
    }
  });

  it("renders a complete report page with headline numbers, per-line cards and the method section", () => {
    const lines = exampleLines().map((l) => toWorkloadLine(l));
    const report = analyseWorkload(lines);
    const html = renderToString(createElement(ReportView, { report, lines }));
    expect(html).toContain("You spend today");
    expect(html).toContain("Support bot");
    expect(html).toContain("How we calculated this");
    expect(html).toContain("Meterline"); // high-savings verdict surfaces Meterline
  });

  it("says plainly when there is almost nothing to save", () => {
    const lines = [toWorkloadLine({ ...exampleLines()[0], modelId: "claude-haiku-5-5", requests: "1000", inputTokens: "300", outputTokens: "30", task: "classification", quality: "cheapest", prefixPct: "0", batchPct: "0" })];
    const html = renderToString(createElement(ReportView, { report: analyseWorkload(lines), lines }));
    expect(html).toContain("already efficient");
  });

  it("renders the initial form identically every time, so server and browser HTML match (no hydration error)", () => {
    const render = () => renderToString(createElement(WorkloadForm, { onSubmit: () => {} }));
    expect(render()).toBe(render());
    expect(blankLine("fixed").id).toBe("fixed");
    expect(blankLine().id).not.toBe(blankLine().id); // ids created in handlers are unique
  });
});
