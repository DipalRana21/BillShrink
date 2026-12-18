import type { ModelPricing, QualityTier, TaskType } from "./types";

const CHECKED = "2026-12-17";
const OPENAI = "https://developers.openai.com/api/docs/pricing";
const ANTHROPIC = "https://platform.claude.com/docs/en/about-claude/pricing";
const GOOGLE = "https://aistudio.google.com/docs/pricing";
const MISTRAL = "https://docs.mistral.ai/inference/pricing";
const DEEPSEEK = "https://api-docs.deepseek.com/quick_start/pricing";
const GROQ = "https://console.groq.com/docs/models";

/**
 * Every number here must also appear in PRICING_SOURCES.md.
 * Prices: USD per 1M tokens, standard global endpoints, short-context rates.
 */
export const MODELS: ModelPricing[] = [
  // ---------- OpenAI ----------
  { id: "gpt-6.3-astra", provider: "openai", label: "GPT-6.3 Astra", tier: 1, aaIndex: 64, inputPerM: 8, outputPerM: 40, cacheReadPerM: 0.4, batchInputPerM: 4, batchOutputPerM: 20, batchCacheReadPerM: 0.2, sourceUrl: OPENAI, checkedOn: CHECKED },
  { id: "gpt-6.2-sol", provider: "openai", label: "GPT-6.2 Sol", tier: 2, aaIndex: 57.3, inputPerM: 2, outputPerM: 10, cacheReadPerM: 0.1, batchInputPerM: 1, batchOutputPerM: 5, batchCacheReadPerM: 0.05, sourceUrl: OPENAI, checkedOn: CHECKED },
  { id: "gpt-6-luna", provider: "openai", label: "GPT-6 Luna", tier: 3, aaIndex: 27.9, inputPerM: 0.1, outputPerM: 0.5, cacheReadPerM: 0.01, batchInputPerM: 0.05, batchOutputPerM: 0.25, batchCacheReadPerM: 0.005, sourceUrl: OPENAI, checkedOn: CHECKED },
  { id: "gpt-4.1", provider: "openai", label: "GPT-4.1 (legacy)", tier: 3, legacy: true, inputPerM: 2, outputPerM: 8, cacheReadPerM: 0.5, batchInputPerM: 1, batchOutputPerM: 4, sourceUrl: OPENAI, checkedOn: CHECKED },
  { id: "gpt-4o", provider: "openai", label: "GPT-4o (legacy)", tier: 3, legacy: true, inputPerM: 2.5, outputPerM: 10, cacheReadPerM: 1.25, batchInputPerM: 1.25, batchOutputPerM: 5, sourceUrl: OPENAI, checkedOn: CHECKED },
  { id: "gpt-4o-mini", provider: "openai", label: "GPT-4o mini (legacy)", tier: 4, legacy: true, inputPerM: 0.15, outputPerM: 0.6, cacheReadPerM: 0.075, batchInputPerM: 0.075, batchOutputPerM: 0.3, sourceUrl: OPENAI, checkedOn: CHECKED },

  // ---------- Anthropic ----------
  { id: "claude-fable-5-2", provider: "anthropic", label: "Claude Fable 5.2", tier: 1, aaIndex: 65, inputPerM: 8, outputPerM: 40, cacheReadPerM: 0.2, batchInputPerM: 4, batchOutputPerM: 20, batchCacheReadPerM: 0.1, sourceUrl: ANTHROPIC, checkedOn: CHECKED, notes: "Cache hit 0.025x base input; batch and cache multipliers stack per Anthropic." },
  { id: "claude-opus-5-5", provider: "anthropic", label: "Claude Opus 5.5", tier: 1, aaIndex: 59.1, inputPerM: 4, outputPerM: 20, cacheReadPerM: 0.2, batchInputPerM: 2, batchOutputPerM: 10, batchCacheReadPerM: 0.1, sourceUrl: ANTHROPIC, checkedOn: CHECKED },
  { id: "claude-sonnet-5-5", provider: "anthropic", label: "Claude Sonnet 5.5", tier: 2, aaIndex: 54.2, inputPerM: 2, outputPerM: 10, cacheReadPerM: 0.1, batchInputPerM: 1, batchOutputPerM: 5, batchCacheReadPerM: 0.05, sourceUrl: ANTHROPIC, checkedOn: CHECKED },
  { id: "claude-haiku-5-5", provider: "anthropic", label: "Claude Haiku 5.5", tier: 3, aaIndex: 36.5, inputPerM: 0.1, outputPerM: 0.5, cacheReadPerM: 0.01, batchInputPerM: 0.05, batchOutputPerM: 0.25, batchCacheReadPerM: 0.005, sourceUrl: ANTHROPIC, checkedOn: CHECKED, notes: "Rates shown are for prompts up to 100k tokens; longer prompts cost 5x more." },
  { id: "claude-sonnet-4-6", provider: "anthropic", label: "Claude Sonnet 4.6 (legacy)", tier: 3, legacy: true, inputPerM: 3, outputPerM: 15, cacheReadPerM: 0.3, batchInputPerM: 1.5, batchOutputPerM: 7.5, batchCacheReadPerM: 0.15, sourceUrl: ANTHROPIC, checkedOn: CHECKED },
  { id: "claude-haiku-4-5", provider: "anthropic", label: "Claude Haiku 4.5 (legacy)", tier: 4, aaIndex: 7.4, legacy: true, inputPerM: 1, outputPerM: 5, cacheReadPerM: 0.1, batchInputPerM: 0.5, batchOutputPerM: 2.5, batchCacheReadPerM: 0.05, sourceUrl: ANTHROPIC, checkedOn: CHECKED },

  // ---------- Google ----------
  { id: "gemini-4-carbon", provider: "google", label: "Gemini 4 Carbon", tier: 1, aaIndex: 59, inputPerM: 4, outputPerM: 20, cacheReadPerM: 0.2, batchInputPerM: 2, batchOutputPerM: 10, batchCacheReadPerM: 0.1, sourceUrl: GOOGLE, checkedOn: CHECKED, notes: "Implicit caching only. Cache writes cost 1.25x from 2027-01-12." },
  { id: "gemini-4-neon", provider: "google", label: "Gemini 4 Neon", tier: 1, aaIndex: 61.5, inputPerM: 3, outputPerM: 15, cacheReadPerM: 0.15, batchInputPerM: 1.5, batchOutputPerM: 7.5, batchCacheReadPerM: 0.075, sourceUrl: GOOGLE, checkedOn: CHECKED },
  { id: "gemini-4-hydrogen", provider: "google", label: "Gemini 4 Hydrogen", tier: 2, aaIndex: 51, inputPerM: 1.5, outputPerM: 7.5, cacheReadPerM: 0.075, batchInputPerM: 0.75, batchOutputPerM: 3.75, batchCacheReadPerM: 0.0375, sourceUrl: GOOGLE, checkedOn: CHECKED },
  { id: "gemini-3.5-flash-lite", provider: "google", label: "Gemini 3.5 Flash-Lite", tier: 4, aaIndex: 12, inputPerM: 0.3, outputPerM: 2.5, cacheReadPerM: 0.03, batchInputPerM: 0.15, batchOutputPerM: 1.25, batchCacheReadPerM: 0.015, sourceUrl: GOOGLE, checkedOn: CHECKED, notes: "Explicit caching also bills $1.00 per 1M tokens per hour storage (not modelled)." },

  // ---------- Mistral ----------
  { id: "mistral-large-4", provider: "mistral", label: "Mistral Large 4", tier: 3, aaIndex: 25.3, inputPerM: 0.7, outputPerM: 2.1, cacheReadPerM: 0.07, batchInputPerM: 0.35, batchOutputPerM: 1.05, batchCacheReadPerM: 0.07, sourceUrl: MISTRAL, checkedOn: CHECKED, notes: "Batch assumed 50% off (Mistral advertises 50% batch discount); batch cache stacking not assumed." },
  { id: "mistral-small-4", provider: "mistral", label: "Mistral Small 4", tier: 4, aaIndex: 4.3, inputPerM: 0.15, outputPerM: 0.6, batchInputPerM: 0.075, batchOutputPerM: 0.3, sourceUrl: MISTRAL, checkedOn: CHECKED, notes: "No cached-input price listed." },
  { id: "ministral-3-3b", provider: "mistral", label: "Ministral 3 (3B)", tier: 4, inputPerM: 0.1, outputPerM: 0.1, batchInputPerM: 0.05, batchOutputPerM: 0.05, sourceUrl: MISTRAL, checkedOn: CHECKED },

  // ---------- DeepSeek (peak-hour rates; off-peak is half) ----------
  { id: "deepseek-v4-pro", provider: "deepseek", label: "DeepSeek V4 Pro", tier: 3, aaIndex: 23.1, inputPerM: 1.32, outputPerM: 3.96, cacheReadPerM: 0.044, sourceUrl: DEEPSEEK, checkedOn: CHECKED, notes: "Peak-hour price used (conservative). No batch API." },
  { id: "deepseek-flash", provider: "deepseek", label: "DeepSeek Flash", tier: 3, aaIndex: 32.5, inputPerM: 0.3, outputPerM: 1.2, cacheReadPerM: 0.006, sourceUrl: DEEPSEEK, checkedOn: CHECKED, notes: "Peak-hour price used (conservative). No batch API." },

  // ---------- Open-weight on Groq ----------
  { id: "groq-gpt-oss-120b", provider: "groq", label: "GPT-OSS 120B (Groq)", tier: 4, aaIndex: 3.8, inputPerM: 0.15, outputPerM: 0.6, cacheReadPerM: 0.075, batchInputPerM: 0.075, batchOutputPerM: 0.3, batchCacheReadPerM: 0.075, sourceUrl: GROQ, checkedOn: CHECKED, notes: "Open-weight. Groq says batch and cache discounts do not stack." },
  { id: "groq-gpt-oss-20b", provider: "groq", label: "GPT-OSS 20B (Groq)", tier: 4, inputPerM: 0.075, outputPerM: 0.3, cacheReadPerM: 0.0375, batchInputPerM: 0.0375, batchOutputPerM: 0.15, batchCacheReadPerM: 0.0375, sourceUrl: GROQ, checkedOn: CHECKED, notes: "Open-weight. Batch and cache discounts do not stack." },
];

const BY_ID = new Map(MODELS.map((m) => [m.id, m]));

export function getModel(id: string): ModelPricing {
  const m = BY_ID.get(id);
  if (!m) throw new Error(`Unknown model id: ${id}`);
  return m;
}

export function isKnownModel(id: string): boolean {
  return BY_ID.has(id);
}

export function tierFor(model: ModelPricing, task: TaskType): QualityTier {
  return model.taskTier?.[task] ?? model.tier;
}
