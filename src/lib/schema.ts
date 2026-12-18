import { z } from "zod";
import { isKnownModel } from "./models";

export const taskSchema = z.enum(["chat", "classification", "summarisation", "code", "rag", "agentic"]);
export const qualitySchema = z.enum(["frontier", "good_enough", "cheapest"]);

export const workloadLineSchema = z.object({
  id: z.string().min(1).max(64),
  label: z.string().max(80).optional(),
  modelId: z.string().refine(isKnownModel, "Unknown model id"),
  requestsPerMonth: z.number().int().min(1).max(10_000_000_000),
  avgInputTokens: z.number().int().min(1).max(200_000),
  avgOutputTokens: z.number().int().min(1).max(100_000),
  task: taskSchema,
  quality: qualitySchema,
  cachedPrefixShare: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
});

/** Shape the LLM must return. `inferred` lists field names the model guessed rather than read. */
export const intakeLineSchema = workloadLineSchema.extend({
  inferred: z.array(z.string()).max(12).default([]),
});

export const intakeResponseSchema = z.object({
  lines: z.array(intakeLineSchema).min(1).max(8),
});

export type IntakeResponse = z.infer<typeof intakeResponseSchema>;

export type IntakeParseResult =
  | { ok: true; data: IntakeResponse }
  | { ok: false; error: string };

/** Parse raw LLM text into validated lines. Never throws; callers fall back to the manual form on `ok: false`. */
export function parseIntakeJson(raw: string): IntakeParseResult {
  const cleaned = raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  let json: unknown;
  try {
    json = JSON.parse(cleaned);
  } catch {
    return { ok: false, error: "Model did not return valid JSON" };
  }
  const parsed = intakeResponseSchema.safeParse(json);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") };
  }
  return { ok: true, data: parsed.data };
}
