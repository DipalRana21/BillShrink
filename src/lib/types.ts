export type Provider = "openai" | "anthropic" | "google" | "mistral" | "deepseek" | "groq";
export type TaskType = "chat" | "classification" | "summarisation" | "code" | "rag" | "agentic";
export type QualityRequirement = "frontier" | "good_enough" | "cheapest";
/** 1 = frontier (AA index >= 58), 2 = strong (45-57.9), 3 = efficient (20-44.9), 4 = basic (< 20, never recommended). Lower is better. */
export type QualityTier = 1 | 2 | 3 | 4;

export interface ModelPricing {
  id: string;
  provider: Provider;
  label: string;
  tier: QualityTier;
  /** Artificial Analysis Intelligence Index v5 score, where one is published. Basis for `tier` (see MODEL_TIERS.md). */
  aaIndex?: number;
  /** Per-task tier overrides, only where we have a source for them (see MODEL_TIERS.md). */
  taskTier?: Partial<Record<TaskType, QualityTier>>;
  /** Legacy models can be selected as "current" but are never recommended. */
  legacy?: boolean;
  /** USD per 1M tokens, standard (non-batch) pricing. */
  inputPerM: number;
  outputPerM: number;
  /** USD per 1M cached input tokens (cache hit/read). Undefined = provider has no caching discount. */
  cacheReadPerM?: number;
  /** USD per 1M tokens on the provider's batch API. Undefined = no batch API. */
  batchInputPerM?: number;
  batchOutputPerM?: number;
  /** Cached-read price when combined with batch. Defaults to min(cacheRead, batchInput). */
  batchCacheReadPerM?: number;
  sourceUrl: string;
  checkedOn: string;
  notes?: string;
}

export interface WorkloadLine {
  id: string;
  label?: string;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  task: TaskType;
  quality: QualityRequirement;
  /** 0..1 share of input tokens that is a repeated prefix. */
  cachedPrefixShare: number;
  /** 0..1 share of requests that can wait up to 24h. */
  batchableShare: number;
}

export type LeverKey = "downgrade" | "routing" | "caching" | "batch" | "commit";

export interface ModelOption {
  modelId: string;
  label: string;
  tier: QualityTier;
  monthlyCost: number; // after caching + batch, before routing and commit
  isCurrent: boolean;
  tradeoff: string;
}

export interface LineResult {
  lineId: string;
  currentModelId: string;
  recommendedModelId: string;
  routedModelId: string | null;
  routedShare: number;
  currentMonthlyCost: number;
  optimisedMonthlyCost: number;
  /** Cost after each stage, in application order. */
  stages: Record<"current" | "afterDowngrade" | "afterRouting" | "afterCaching" | "afterBatch" | "afterCommit", number>;
  /** Savings attributed to each lever. Sums exactly to total savings. */
  levers: Record<LeverKey, number>;
  monthlySavings: number;
  reason: string;
  topOptions: ModelOption[];
}

export type Verdict = "high" | "moderate" | "efficient";

export interface ReportResult {
  lines: LineResult[];
  currentMonthlyCost: number;
  optimisedMonthlyCost: number;
  monthlySavings: number;
  annualSavings: number;
  levers: Record<LeverKey, number>;
  verdict: Verdict;
}
