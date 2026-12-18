import { clientKey, json, readJsonLimited } from "../../../lib/server/http";
import { callGemini } from "../../../lib/server/gemini";
import { runIntake, type IntakeDeps } from "../../../lib/server/intakeService";
import { allowRequest, withinDailyLlmCap } from "../../../lib/server/rateLimit";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(req: Request) {
  const body = await readJsonLimited(req, 4_000);
  if (body === null) return json({ ok: false, fallback: true, message: "Invalid or oversized request." }, 400);

  const deps: IntakeDeps = {
    allow: allowRequest,
    withinDailyCap: () => withinDailyLlmCap(Number(process.env.DAILY_LLM_CAP ?? 100)),
    async callModel(prompt) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) throw new Error("GEMINI_API_KEY is not set");
      return callGemini(prompt, { apiKey, model: process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite", timeoutMs: 15_000 });
    },
  };
  const res = await runIntake(body, clientKey(req), deps);
  return json(res.body, res.status);
}
