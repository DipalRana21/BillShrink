import { MODELS, getModel, tierFor } from "./models";
import { ASSUMPTIONS, MAX_TIER, ROUTE_SHARE } from "./quality";
import type {
  LeverKey, LineResult, ModelOption, ModelPricing, ReportResult, Verdict, WorkloadLine,
} from "./types";

interface Rates { in: number; out: number; cacheRead?: number }
interface Mode { caching: boolean; batch: boolean }
const NONE: Mode = { caching: false, batch: false };
const M = 1_000_000;

function ratesFor(m: ModelPricing, batch: boolean): Rates {
  const std: Rates = { in: m.inputPerM, out: m.outputPerM, cacheRead: m.cacheReadPerM };
  if (!batch || m.batchInputPerM === undefined || m.batchOutputPerM === undefined) return std;
  const cacheRead =
    m.batchCacheReadPerM ??
    (m.cacheReadPerM === undefined ? undefined : Math.min(m.cacheReadPerM, m.batchInputPerM));
  return { in: m.batchInputPerM, out: m.batchOutputPerM, cacheRead };
}

function perRequestCost(r: Rates, inputTokens: number, outputTokens: number, prefixShare: number, caching: boolean): number {
  const prefixTokens = inputTokens * prefixShare;
  let prefixRate = r.in;
  if (caching && r.cacheRead !== undefined && prefixTokens >= ASSUMPTIONS.cacheMinPrefixTokens) {
    const effective = ASSUMPTIONS.cacheHitRate * r.cacheRead + (1 - ASSUMPTIONS.cacheHitRate) * r.in;
    if (effective < r.in) prefixRate = effective; // never let caching make things worse
  }
  return ((inputTokens - prefixTokens) * r.in + prefixTokens * prefixRate + outputTokens * r.out) / M;
}

/** Monthly cost of sending `requests` requests to one model under the given levers. */
export function lineCost(
  m: ModelPricing, requests: number, inputTokens: number, outputTokens: number,
  prefixShare: number, batchableShare: number, mode: Mode,
): number {
  const b = mode.batch ? batchableShare : 0;
  const std = perRequestCost(ratesFor(m, false), inputTokens, outputTokens, prefixShare, mode.caching);
  const bat = b > 0 ? perRequestCost(ratesFor(m, true), inputTokens, outputTokens, prefixShare, mode.caching) : 0;
  return requests * ((1 - b) * std + b * bat);
}

function cost(line: WorkloadLine, parts: Array<{ m: ModelPricing; share: number }>, mode: Mode): number {
  return parts.reduce(
    (sum, p) => sum + lineCost(p.m, line.requestsPerMonth * p.share, line.avgInputTokens, line.avgOutputTokens, line.cachedPrefixShare, line.batchableShare, mode),
    0,
  );
}

const stdCost = (line: WorkloadLine, m: ModelPricing) => cost(line, [{ m, share: 1 }], NONE);
const optimisedCost = (line: WorkloadLine, m: ModelPricing) =>
  cost(line, [{ m, share: 1 }], { caching: true, batch: true });

const round2 = (n: number) => Math.round(n * 100) / 100;

function candidatePool(line: WorkloadLine, current: ModelPricing): ModelPricing[] {
  const maxTier = MAX_TIER[line.quality][line.task];
  const currentStd = stdCost(line, current);
  const pool = MODELS.filter(
    (m) => !m.legacy && tierFor(m, line.task) <= maxTier && stdCost(line, m) <= currentStd + 1e-9,
  );
  if (!pool.some((m) => m.id === current.id)) pool.push(current); // staying put is always allowed
  return pool;
}

function rank(line: WorkloadLine, pool: ModelPricing[]): ModelPricing[] {
  return [...pool].sort(
    (a, b) =>
      optimisedCost(line, a) - optimisedCost(line, b) ||
      tierFor(a, line.task) - tierFor(b, line.task) ||
      a.id.localeCompare(b.id),
  );
}

function tradeoffText(opt: ModelPricing, current: ModelPricing, line: WorkloadLine): string {
  if (opt.id === current.id) return "No migration needed; keeps your current quality level.";
  const t = tierFor(opt, line.task);
  const ct = tierFor(current, line.task);
  const sameProvider = opt.provider === current.provider;
  const quality = current.legacy
    ? `Tier ${t}; your current model is legacy and unscored, so test on a slice of real traffic first`
    : t > ct ? `Tier ${t} vs your tier ${ct}: test on a slice of real traffic first` : `Tier ${t}, same quality class as your current model`;
  return `${quality}${sameProvider ? "; same provider, easy swap" : "; different provider, needs integration work"}.`;
}

/** Analyse one workload line. Levers are applied in a fixed order so none is double-counted. */
export function analyseLine(line: WorkloadLine): LineResult {
  const current = getModel(line.modelId);
  const ranked = rank(line, candidatePool(line, current));
  const recommended = ranked[0];

  // Routing: send a share of easy requests to the cheapest small model, rest stays on `recommended`.
  const small = MODELS.filter((m) => !m.legacy && m.tier === 3).sort(
    (a, b) => stdCost(line, a) - stdCost(line, b) || a.id.localeCompare(b.id),
  )[0];
  let routedShare = line.quality === "frontier" ? 0 : ROUTE_SHARE[line.task];
  if (!small || recommended.tier === 3 || stdCost(line, small) >= stdCost(line, recommended)) routedShare = 0;
  const mix = [
    { m: recommended, share: 1 - routedShare },
    ...(routedShare > 0 ? [{ m: small, share: routedShare }] : []),
  ];

  // Apply levers sequentially; each stage can only lower the running cost.
  const s0 = cost(line, [{ m: current, share: 1 }], NONE);
  const s1 = Math.min(s0, cost(line, [{ m: recommended, share: 1 }], NONE));
  const s2 = Math.min(s1, cost(line, mix, NONE));
  const s3 = Math.min(s2, cost(line, mix, { caching: true, batch: false }));
  const s4 = Math.min(s3, cost(line, mix, { caching: true, batch: true }));
  const s5 = s4 * (1 - ASSUMPTIONS.committedDiscount);

  const levers: Record<LeverKey, number> = {
    downgrade: s0 - s1, routing: s1 - s2, caching: s2 - s3, batch: s3 - s4, commit: s4 - s5,
  };

  const topOptions: ModelOption[] = ranked.slice(0, 3).map((m) => ({
    modelId: m.id, label: m.label, tier: tierFor(m, line.task),
    monthlyCost: round2(optimisedCost(line, m)), isCurrent: m.id === current.id,
    tradeoff: tradeoffText(m, current, line),
  }));

  return {
    lineId: line.id,
    currentModelId: current.id,
    recommendedModelId: recommended.id,
    routedModelId: routedShare > 0 ? small.id : null,
    routedShare,
    currentMonthlyCost: round2(s0),
    optimisedMonthlyCost: round2(s5),
    stages: {
      current: round2(s0), afterDowngrade: round2(s1), afterRouting: round2(s2),
      afterCaching: round2(s3), afterBatch: round2(s4), afterCommit: round2(s5),
    },
    levers: {
      downgrade: round2(levers.downgrade), routing: round2(levers.routing), caching: round2(levers.caching),
      batch: round2(levers.batch), commit: round2(levers.commit),
    },
    monthlySavings: round2(s0 - s5),
    reason: buildReason(line, current, recommended, levers, routedShare),
    topOptions,
  };
}

function buildReason(line: WorkloadLine, current: ModelPricing, rec: ModelPricing, lv: Record<LeverKey, number>, routed: number): string {
  const parts: string[] = [];
  if (rec.id !== current.id) parts.push(`switch ${current.label} to ${rec.label} (meets your "${line.quality}" requirement for ${line.task})`);
  if (routed > 0) parts.push(`route about ${Math.round(routed * 100)}% of easy requests to a small model`);
  if (lv.caching > 0.005) parts.push("cache the repeated prefix");
  if (lv.batch > 0.005) parts.push("move the 24h-tolerant traffic to batch pricing");
  if (parts.length === 0) return "Already efficient for this task; only the committed-capacity discount applies.";
  return `${parts[0][0].toUpperCase()}${parts[0].slice(1)}${parts.length > 1 ? `, ${parts.slice(1).join(", ")}` : ""}.`;
}

export function verdictFor(monthlySavings: number): Verdict {
  if (monthlySavings >= ASSUMPTIONS.highSavings) return "high";
  if (monthlySavings < ASSUMPTIONS.lowSavings) return "efficient";
  return "moderate";
}

export function analyseWorkload(lines: WorkloadLine[]): ReportResult {
  const results = lines.map(analyseLine);
  const sum = (f: (r: LineResult) => number) => results.reduce((s, r) => s + f(r), 0);
  const levers = { downgrade: 0, routing: 0, caching: 0, batch: 0, commit: 0 } as Record<LeverKey, number>;
  (Object.keys(levers) as LeverKey[]).forEach((k) => (levers[k] = round2(sum((r) => r.levers[k]))));
  const current = round2(sum((r) => r.currentMonthlyCost));
  const optimised = round2(sum((r) => r.optimisedMonthlyCost));
  const savings = round2(current - optimised);
  return {
    lines: results, currentMonthlyCost: current, optimisedMonthlyCost: optimised,
    monthlySavings: savings, annualSavings: round2(savings * 12), levers, verdict: verdictFor(savings),
  };
}
