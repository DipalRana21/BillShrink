import { db } from "./supabase";

/** Atomic fixed-window limiter in Postgres. Fails closed: if the check errors, the request is refused. */
export async function allowRequest(key: string, windowSeconds: number, limit: number): Promise<boolean> {
  const { data, error } = await db().rpc("hit_rate_limit", { p_key: key, p_window_seconds: windowSeconds, p_limit: limit });
  if (error) {
    console.error("rate limit check failed", error.message);
    return false;
  }
  return data === true;
}

/** Counts one LLM call against today's hard cap. Returns false once the cap is reached. */
export async function withinDailyLlmCap(cap: number): Promise<boolean> {
  const { data, error } = await db().rpc("bump_llm_usage", { p_cap: cap });
  if (error) {
    console.error("llm cap check failed", error.message);
    return false;
  }
  return data === true;
}
