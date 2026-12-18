import { z } from "zod";
import { parseIntakeJson, type IntakeResponse } from "../schema";
import { MAX_DESCRIPTION_CHARS, buildIntakePrompt } from "./intakePrompt";
import type { ServiceResponse } from "./leadService";

export interface IntakeDeps {
  allow(key: string, windowSeconds: number, limit: number): Promise<boolean>;
  /** Counts one call against today's hard cap. False once the cap is reached. */
  withinDailyCap(): Promise<boolean>;
  callModel(prompt: { system: string; user: string }): Promise<string>;
}

export const INTAKE_LIMIT = { windowSeconds: 3600, max: 8 };
const bodySchema = z.object({ description: z.string().trim().min(10).max(MAX_DESCRIPTION_CHARS) });

const FALLBACK = "Automatic fill isn't available right now, so please use the form below. Everything else works as normal.";

/**
 * Turns a plain-English description into validated workload lines. The LLM is used only here; every failure
 * (limits, timeout, bad JSON, schema mismatch) ends in a clear fallback to the manual form, never a crash.
 */
export async function runIntake(body: unknown, callerKey: string, deps: IntakeDeps): Promise<ServiceResponse> {
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return { status: 400, body: { ok: false, fallback: true, message: `Describe your workload in 10 to ${MAX_DESCRIPTION_CHARS} characters, or use the form below.` } };
  }
  if (!(await deps.allow(`intake:${callerKey}`, INTAKE_LIMIT.windowSeconds, INTAKE_LIMIT.max))) {
    return { status: 429, body: { ok: false, fallback: true, message: "You have used automatic fill several times already. Please use the form below, or try again later." } };
  }
  if (!(await deps.withinDailyCap())) {
    return { status: 503, body: { ok: false, fallback: true, message: "Automatic fill has reached its daily limit. Please use the form below, and it will be back tomorrow." } };
  }

  let raw: string;
  try {
    raw = await deps.callModel(buildIntakePrompt(parsed.data.description));
  } catch (err) {
    console.error("intake model call failed", err instanceof Error ? err.message : err);
    return { status: 502, body: { ok: false, fallback: true, message: FALLBACK } };
  }

  const result = parseIntakeJson(raw);
  if (!result.ok) {
    console.error("intake output rejected:", result.error);
    return { status: 502, body: { ok: false, fallback: true, message: FALLBACK } };
  }
  const data: IntakeResponse = result.data;
  return { status: 200, body: { ok: true, lines: data.lines } };
}
