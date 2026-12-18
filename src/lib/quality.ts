import type { QualityRequirement, TaskType, QualityTier } from "./types";

/**
 * Worst (highest-numbered) quality tier we will accept per requirement and task.
 * 1 = frontier only, 2 = strong or better, 3 = small models are fine.
 * These thresholds are judgment calls; each is explained in MODEL_TIERS.md.
 */
export const MAX_TIER: Record<QualityRequirement, Record<TaskType, QualityTier>> = {
  frontier: { chat: 1, classification: 1, summarisation: 1, code: 1, rag: 1, agentic: 1 },
  good_enough: { chat: 2, classification: 3, summarisation: 2, code: 2, rag: 2, agentic: 2 },
  cheapest: { chat: 3, classification: 3, summarisation: 3, code: 2, rag: 3, agentic: 2 },
};

/** Assumed share of requests that are "easy" enough for a small model, by task. */
export const ROUTE_SHARE: Record<TaskType, number> = {
  classification: 0,
  chat: 0.4,
  summarisation: 0.3,
  rag: 0.25,
  code: 0.15,
  agentic: 0.1,
};

export const ASSUMPTIONS = {
  /** Fraction of cacheable prefix tokens that hit the cache. */
  cacheHitRate: 0.9,
  /** Providers only cache prompts above ~1,024 tokens; below this we claim no caching savings. */
  cacheMinPrefixTokens: 1024,
  /** Meterline committed-capacity discount, applied last to remaining list-price spend. */
  committedDiscount: 0.2,
  /** Savings thresholds (USD/month) for the verdict. */
  highSavings: 1000,
  lowSavings: 50,
} as const;
