import { describe, expect, it } from "vitest";
import { parseIntakeJson } from "./schema";

const validLine = {
  id: "support-bot", modelId: "gpt-4o", requestsPerMonth: 40000, avgInputTokens: 2500, avgOutputTokens: 300,
  task: "chat", quality: "good_enough", cachedPrefixShare: 0.6, batchableShare: 0, inferred: ["avgInputTokens", "cachedPrefixShare"],
};

describe("LLM intake output validation", () => {
  it("accepts a valid response and keeps the inferred-field markers", () => {
    const r = parseIntakeJson(JSON.stringify({ lines: [validLine] }));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data.lines[0].inferred).toContain("avgInputTokens");
  });

  it("tolerates a markdown-fenced JSON reply", () => {
    const r = parseIntakeJson("```json\n" + JSON.stringify({ lines: [validLine] }) + "\n```");
    expect(r.ok).toBe(true);
  });

  it("rejects out-of-range numbers and unknown model ids so the UI falls back to the manual form", () => {
    expect(parseIntakeJson(JSON.stringify({ lines: [{ ...validLine, cachedPrefixShare: 1.5 }] })).ok).toBe(false);
    expect(parseIntakeJson(JSON.stringify({ lines: [{ ...validLine, modelId: "gpt-9000" }] })).ok).toBe(false);
    expect(parseIntakeJson(JSON.stringify({ lines: [{ ...validLine, requestsPerMonth: -5 }] })).ok).toBe(false);
  });

  it("rejects non-JSON text and empty line lists without throwing", () => {
    expect(parseIntakeJson("Sorry, I can't help with that").ok).toBe(false);
    expect(parseIntakeJson(JSON.stringify({ lines: [] })).ok).toBe(false);
  });
});
