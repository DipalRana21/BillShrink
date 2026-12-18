import { describe, expect, it } from "vitest";
import { analyseLine, analyseWorkload, lineCost, verdictFor } from "./engine";
import { getModel, tierFor } from "./models";
import type { WorkloadLine } from "./types";

const base: WorkloadLine = {
  id: "l1", modelId: "gpt-6.3-astra", requestsPerMonth: 1000, avgInputTokens: 1000, avgOutputTokens: 500,
  task: "chat", quality: "good_enough", cachedPrefixShare: 0, batchableShare: 0,
};

describe("cost engine", () => {
  it("computes current monthly cost from published per-token prices", () => {
    // 1000 req * (1000 in * $8/M + 500 out * $40/M) = 1000 * (0.008 + 0.02) = $28
    expect(analyseLine(base).currentMonthlyCost).toBe(28);
  });

  it("never recommends a model below the user's quality requirement", () => {
    const frontier = analyseLine({ ...base, quality: "frontier", task: "code" });
    expect(tierFor(getModel(frontier.recommendedModelId), "code")).toBe(1);
    const cheap = analyseLine({ ...base, quality: "cheapest", task: "classification" });
    expect(getModel(cheap.recommendedModelId).tier).toBe(3);
    expect(cheap.routedModelId).toBeNull(); // classification already runs on a small model
  });

  it("does not double-count: caching savings are computed on the recommended mix, not the replaced model", () => {
    const line: WorkloadLine = { ...base, requestsPerMonth: 100_000, avgInputTokens: 4000, avgOutputTokens: 300, cachedPrefixShare: 0.8 };
    const r = analyseLine(line);
    expect(r.recommendedModelId).not.toBe(line.modelId);

    const rec = getModel(r.recommendedModelId);
    const parts = [{ m: rec, share: 1 - r.routedShare }, ...(r.routedModelId ? [{ m: getModel(r.routedModelId), share: r.routedShare }] : [])];
    const expected = parts.reduce((s, p) => {
      const args = [line.requestsPerMonth * p.share, line.avgInputTokens, line.avgOutputTokens, line.cachedPrefixShare, 0] as const;
      return s + lineCost(p.m, ...args, { caching: false, batch: false }) - lineCost(p.m, ...args, { caching: true, batch: false });
    }, 0);
    expect(r.levers.caching).toBeCloseTo(expected, 1);

    const current = getModel(line.modelId);
    const args = [line.requestsPerMonth, line.avgInputTokens, line.avgOutputTokens, line.cachedPrefixShare, 0] as const;
    const naiveOnCurrent = lineCost(current, ...args, { caching: false, batch: false }) - lineCost(current, ...args, { caching: true, batch: false });
    expect(r.levers.caching).toBeLessThan(naiveOnCurrent); // the replaced model's cache savings are not real savings
  });

  it("lever contributions add up exactly to total savings", () => {
    const lines: WorkloadLine[] = [
      { ...base, id: "a", requestsPerMonth: 40_000, avgInputTokens: 3000, avgOutputTokens: 400, cachedPrefixShare: 0.7 },
      { ...base, id: "b", modelId: "claude-sonnet-4-6", task: "classification", quality: "cheapest", requestsPerMonth: 200_000 * 30, avgInputTokens: 600, avgOutputTokens: 40, batchableShare: 1 },
      { ...base, id: "c", modelId: "gemini-4-carbon", task: "rag", requestsPerMonth: 9000, avgInputTokens: 8000, avgOutputTokens: 600, cachedPrefixShare: 0.5, batchableShare: 0.3 },
    ];
    for (const l of lines) {
      const r = analyseLine(l);
      const sum = Object.values(r.levers).reduce((a, b) => a + b, 0);
      expect(sum).toBeCloseTo(r.monthlySavings, 1);
    }
    const report = analyseWorkload(lines);
    expect(Object.values(report.levers).reduce((a, b) => a + b, 0)).toBeCloseTo(report.monthlySavings, 1);
    expect(report.annualSavings).toBeCloseTo(report.monthlySavings * 12, 0);
  });

  it("invents no savings for an already-efficient setup (only the flat 20% commit applies)", () => {
    const r = analyseLine({ ...base, modelId: "claude-haiku-5-5", task: "classification", quality: "cheapest", avgInputTokens: 500, avgOutputTokens: 50 });
    expect(r.levers.downgrade).toBe(0);
    expect(r.levers.routing).toBe(0);
    expect(r.levers.caching).toBe(0);
    expect(r.levers.batch).toBe(0);
    expect(r.levers.commit).toBeCloseTo(r.currentMonthlyCost * 0.2, 2);
    expect(verdictFor(r.monthlySavings)).toBe("efficient");
  });

  it("claims no caching savings when the repeated prefix is below the provider minimum", () => {
    const r = analyseLine({ ...base, avgInputTokens: 800, cachedPrefixShare: 0.5 }); // 400-token prefix
    expect(r.levers.caching).toBe(0);
  });

  it("applies batch pricing only to the batchable share of traffic", () => {
    const sol = getModel("gpt-6.2-sol");
    // std = $0.007/req, batch = $0.0035/req; half the traffic batched => 1000 * (0.5*0.007 + 0.5*0.0035)
    expect(lineCost(sol, 1000, 1000, 500, 0, 0.5, { caching: false, batch: true })).toBeCloseTo(5.25, 6);
    expect(lineCost(sol, 1000, 1000, 500, 0, 0, { caching: false, batch: true })).toBeCloseTo(7, 6);
    expect(analyseLine({ ...base, batchableShare: 0 }).levers.batch).toBe(0);
  });

  it("gives no batch discount on providers without a batch API", () => {
    const ds = getModel("deepseek-flash");
    expect(lineCost(ds, 1000, 1000, 500, 0, 1, { caching: false, batch: true })).toBeCloseTo(
      lineCost(ds, 1000, 1000, 500, 0, 1, { caching: false, batch: false }), 10);
  });

  it("never recommends a basic-tier (tier 4) model, even when it is the cheapest", () => {
    const r = analyseLine({ ...base, modelId: "gpt-4o", task: "classification", quality: "cheapest" });
    expect(getModel(r.recommendedModelId).tier).toBeLessThanOrEqual(3);
    expect(r.routedModelId === null || getModel(r.routedModelId).tier === 3).toBe(true);
  });

  it("applies the flat 20% committed-capacity discount last", () => {
    const r = analyseLine({ ...base, requestsPerMonth: 50_000, cachedPrefixShare: 0.6, avgInputTokens: 3000, batchableShare: 0.4 });
    expect(r.stages.afterCommit).toBeCloseTo(r.stages.afterBatch * 0.8, 1);
  });

  it("classifies verdicts by monthly savings thresholds", () => {
    expect(verdictFor(49.99)).toBe("efficient");
    expect(verdictFor(50)).toBe("moderate");
    expect(verdictFor(1000)).toBe("high");
  });
});
