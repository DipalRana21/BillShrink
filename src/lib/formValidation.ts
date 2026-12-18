import { workloadLineSchema } from "./schema";
import type { FormLine } from "./options";
import type { WorkloadLine } from "./types";

export type FieldErrors = Partial<Record<"requests" | "inputTokens" | "outputTokens" | "prefixPct" | "batchPct" | "modelId", string>>;

const FRIENDLY: Record<string, { key: keyof FieldErrors; msg: string }> = {
  requestsPerMonth: { key: "requests", msg: "Enter a whole number of requests per month, at least 1." },
  avgInputTokens: { key: "inputTokens", msg: "Enter average input tokens per request (1 to 200,000)." },
  avgOutputTokens: { key: "outputTokens", msg: "Enter average output tokens per request (1 to 100,000)." },
  cachedPrefixShare: { key: "prefixPct", msg: "Enter a percentage between 0 and 100." },
  batchableShare: { key: "batchPct", msg: "Enter a percentage between 0 and 100." },
  modelId: { key: "modelId", msg: "Pick one of the listed models." },
};

export function toWorkloadLine(f: FormLine): WorkloadLine {
  return {
    id: f.id,
    label: f.label.trim() || undefined,
    modelId: f.modelId,
    requestsPerMonth: Number(f.requests),
    avgInputTokens: Number(f.inputTokens),
    avgOutputTokens: Number(f.outputTokens),
    task: f.task,
    quality: f.quality,
    cachedPrefixShare: Number(f.prefixPct) / 100,
    batchableShare: Number(f.batchPct) / 100,
  };
}

export function validateLine(f: FormLine): { ok: true; line: WorkloadLine } | { ok: false; errors: FieldErrors } {
  const res = workloadLineSchema.safeParse(toWorkloadLine(f));
  if (res.success) return { ok: true, line: res.data as WorkloadLine };
  const errors: FieldErrors = {};
  for (const issue of res.error.issues) {
    const f = FRIENDLY[String(issue.path[0])];
    if (f && !errors[f.key]) errors[f.key] = f.msg;
  }
  return { ok: false, errors };
}
