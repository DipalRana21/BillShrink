import { newLineId, type FormLine } from "./options";
import type { IntakeResponse } from "./schema";

/** Maps schema field names (what the LLM reports as guessed) to the form's field names. */
const FIELD_MAP: Record<string, keyof FormLine> = {
  modelId: "modelId", requestsPerMonth: "requests", avgInputTokens: "inputTokens", avgOutputTokens: "outputTokens",
  task: "task", quality: "quality", cachedPrefixShare: "prefixPct", batchableShare: "batchPct",
};

export interface Prefill {
  lines: FormLine[];
  /** Per line id: which form fields were guessed by the AI and should be reviewed. */
  inferred: Record<string, Array<keyof FormLine>>;
  nonce: number;
}

/** Call from an event handler only: it creates random ids. */
export function toPrefill(lines: IntakeResponse["lines"], nonce: number): Prefill {
  const out: Prefill = { lines: [], inferred: {}, nonce };
  for (const l of lines) {
    const id = newLineId();
    out.lines.push({
      id, label: l.label ?? "", modelId: l.modelId, requests: String(l.requestsPerMonth),
      inputTokens: String(l.avgInputTokens), outputTokens: String(l.avgOutputTokens), task: l.task, quality: l.quality,
      prefixPct: String(Math.round(l.cachedPrefixShare * 100)), batchPct: String(Math.round(l.batchableShare * 100)),
    });
    out.inferred[id] = l.inferred.map((f) => FIELD_MAP[f]).filter((f): f is keyof FormLine => Boolean(f));
  }
  return out;
}
