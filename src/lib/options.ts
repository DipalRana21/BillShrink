import type { LeverKey, Provider, QualityRequirement, TaskType } from "./types";

export const PROVIDER_NAMES: Record<Provider, string> = {
  openai: "OpenAI", anthropic: "Anthropic", google: "Google", mistral: "Mistral", deepseek: "DeepSeek", groq: "Open-weight on Groq",
};

export const TASK_OPTIONS: Array<{ value: TaskType; label: string }> = [
  { value: "chat", label: "Chat assistant" },
  { value: "classification", label: "Classification or extraction" },
  { value: "summarisation", label: "Summarisation" },
  { value: "code", label: "Code generation" },
  { value: "rag", label: "RAG or Q&A over documents" },
  { value: "agentic", label: "Agentic or multi-step" },
];

export const QUALITY_OPTIONS: Array<{ value: QualityRequirement; label: string }> = [
  { value: "frontier", label: "Must stay frontier" },
  { value: "good_enough", label: "Good enough is fine" },
  { value: "cheapest", label: "Cheapest that works" },
];

export const LEVER_META: Record<LeverKey, { label: string; hint: string; color: string }> = {
  downgrade: { label: "Switch model", hint: "Move to the cheapest model that meets your quality need", color: "#0f766e" },
  routing: { label: "Route easy requests", hint: "Send a share of simple requests to a small model", color: "#2563eb" },
  caching: { label: "Cache the prefix", hint: "Pay the cached rate for your repeated system prompt", color: "#7c3aed" },
  batch: { label: "Batch what can wait", hint: "Use batch pricing for traffic that tolerates 24 hours", color: "#d97706" },
  commit: { label: "Committed capacity", hint: "Flat 20% off the remaining list price with Meterline", color: "#be185d" },
};

export interface FormLine {
  id: string;
  label: string;
  modelId: string;
  requests: string;
  inputTokens: string;
  outputTokens: string;
  task: TaskType;
  quality: QualityRequirement;
  prefixPct: string;
  batchPct: string;
}

/**
 * Only call this from event handlers or effects, never during render: it is random, so calling it
 * while rendering makes the server HTML differ from the browser HTML (a hydration error).
 */
export function newLineId(): string {
  const c = globalThis.crypto;
  if (c && typeof c.randomUUID === "function") return `line-${c.randomUUID()}`;
  return `line-${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`;
}

/** Pass a fixed id when rendering the initial state so server and client markup match. */
export function blankLine(id: string = newLineId()): FormLine {
  return {
    id, label: "", modelId: "gpt-6.2-sol", requests: "", inputTokens: "", outputTokens: "",
    task: "chat", quality: "good_enough", prefixPct: "0", batchPct: "0",
  };
}

/** The brief's own example: a support bot plus a nightly tagging job. */
export function exampleLines(): FormLine[] {
  return [
    { id: newLineId(), label: "Support bot", modelId: "gpt-4o", requests: "40000", inputTokens: "3000", outputTokens: "350", task: "chat", quality: "good_enough", prefixPct: "70", batchPct: "0" },
    { id: newLineId(), label: "Nightly ticket tagging", modelId: "gpt-4o", requests: "6000000", inputTokens: "500", outputTokens: "30", task: "classification", quality: "cheapest", prefixPct: "50", batchPct: "100" },
  ];
}
