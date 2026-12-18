"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { MODELS } from "../lib/models";
import {
  PROVIDER_NAMES, QUALITY_OPTIONS, TASK_OPTIONS, blankLine, exampleLines, type FormLine,
} from "../lib/options";
import { validateLine, type FieldErrors } from "../lib/formValidation";
import type { Prefill } from "../lib/intakeClient";
import type { Provider, WorkloadLine } from "../lib/types";

const STORAGE_KEY = "billshrink:form:v1";
const MAX_LINES = 8;

const inputCls =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700";
const labelCls = "mb-1 block text-sm font-medium text-slate-800";
const hintCls = "mt-1 text-xs text-slate-600";
const errCls = "mt-1 text-xs font-medium text-red-700";

function isFormLine(x: unknown): x is FormLine {
  if (typeof x !== "object" || x === null) return false;
  const o = x as Record<string, unknown>;
  return ["id", "label", "modelId", "requests", "inputTokens", "outputTokens", "task", "quality", "prefixPct", "batchPct"].every(
    (k) => typeof o[k] === "string",
  );
}

function parseSaved(raw: string | null): FormLine[] | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0 || parsed.length > MAX_LINES) return null;
    return parsed.every(isFormLine) ? parsed : null;
  } catch {
    return null; // corrupt data: start fresh
  }
}

export function persistLines(lines: FormLine[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  } catch {
    /* storage full or blocked: the form still works, it just won't persist */
  }
}

// Saved data is read once per page load and then frozen, so the snapshot stays stable while the user types.
let frozenRaw: string | null | undefined;
function readSavedRaw(): string | null {
  if (frozenRaw === undefined) {
    try {
      frozenRaw = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      frozenRaw = null;
    }
  }
  return frozenRaw;
}
const subscribeNever = () => () => {};
const serverSnapshot = () => null;

export interface WorkloadFormProps {
  onSubmit: (lines: WorkloadLine[]) => void;
  /** Lines filled in by the AI intake. A new nonce replaces the form contents. */
  prefill?: Prefill | null;
}

type Inferred = Record<string, Array<keyof FormLine>>;

/**
 * Server render and hydration use no saved data (so the HTML matches). Right after hydration React
 * re-reads localStorage and the key change remounts the form with the saved lines.
 */
export function WorkloadForm({ onSubmit, prefill }: WorkloadFormProps) {
  const raw = useSyncExternalStore(subscribeNever, readSavedRaw, serverSnapshot);
  const saved = useMemo(() => parseSaved(raw), [raw]);
  return (
    <WorkloadFormInner key={prefill ? `ai-${prefill.nonce}` : saved ? "saved" : "fresh"}
      initial={prefill?.lines ?? saved} initialInferred={prefill?.inferred ?? {}} onSubmit={onSubmit} />
  );
}

function WorkloadFormInner({ initial, initialInferred, onSubmit }: { initial: FormLine[] | null; initialInferred: Inferred; onSubmit: (lines: WorkloadLine[]) => void }) {
  const [lines, setLines] = useState<FormLine[]>(() => initial ?? [blankLine("line-initial")]);
  const [errors, setErrors] = useState<Record<string, FieldErrors>>({});
  const [inferred, setInferred] = useState<Inferred>(initialInferred);

  const isGuess = (lineId: string, f: keyof FormLine) => inferred[lineId]?.includes(f) ?? false;
  const cls = (lineId: string, f: keyof FormLine) => (isGuess(lineId, f) ? `${inputCls} !border-amber-600 !bg-amber-50` : inputCls);
  const tag = (lineId: string, f: keyof FormLine) =>
    isGuess(lineId, f) ? <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-xs font-semibold text-amber-900">Estimated, please check</span> : null;

  /** Every change goes through here so it is saved the moment it happens. */
  const commit = (next: FormLine[]) => {
    setLines(next);
    persistLines(next);
  };

  const update = (id: string, patch: Partial<FormLine>) => {
    commit(lines.map((l) => (l.id === id ? { ...l, ...patch } : l)));
    // Once the visitor edits a guessed value they have reviewed it, so the marker goes away.
    const touched = Object.keys(patch) as Array<keyof FormLine>;
    if (inferred[id]?.some((f) => touched.includes(f))) {
      setInferred({ ...inferred, [id]: inferred[id].filter((f) => !touched.includes(f)) });
    }
  };

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors: Record<string, FieldErrors> = {};
    const valid: WorkloadLine[] = [];
    for (const l of lines) {
      const r = validateLine(l);
      if (r.ok) valid.push(r.line);
      else nextErrors[l.id] = r.errors;
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) onSubmit(valid);
  }

  const providers = Object.keys(PROVIDER_NAMES) as Provider[];

  return (
    <form onSubmit={handleSubmit} noValidate aria-describedby="privacy-note" className="space-y-6">
      <p id="privacy-note" className="rounded-md border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-950">
        We never ask for API keys or your prompts. You only enter volumes and averages, and the form stays in this browser until you choose to save a report. The optional description box above is the one exception: its text goes to Google Gemini.
      </p>

      {lines.map((l, i) => {
        const e = errors[l.id] ?? {};
        const p = (name: string) => `${l.id}-${name}`;
        return (
          <fieldset key={l.id} className="rounded-lg border border-slate-300 bg-white p-4 sm:p-5">
            <legend className="px-2 text-base font-semibold text-slate-900">Workload {i + 1}</legend>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label htmlFor={p("label")} className={labelCls}>Name (optional)</label>
                <input id={p("label")} className={inputCls} value={l.label} maxLength={80} placeholder="e.g. Support bot" aria-describedby={p("label-hint")}
                  onChange={(ev) => update(l.id, { label: ev.target.value })} />
                <p id={p("label-hint")} className={hintCls}>Shown on the shareable report, so keep it generic.</p>
              </div>
              <div>
                <label htmlFor={p("model")} className={labelCls}>Model you use today{tag(l.id, "modelId")}</label>
                <select id={p("model")} className={cls(l.id, "modelId")} value={l.modelId}
                  aria-invalid={Boolean(e.modelId)} onChange={(ev) => update(l.id, { modelId: ev.target.value })}>
                  {providers.map((prov) => (
                    <optgroup key={prov} label={PROVIDER_NAMES[prov]}>
                      {MODELS.filter((m) => m.provider === prov).map((m) => (
                        <option key={m.id} value={m.id}>{m.label}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                {e.modelId && <p className={errCls} role="alert">{e.modelId}</p>}
              </div>

              <div>
                <label htmlFor={p("req")} className={labelCls}>Requests per month{tag(l.id, "requests")}</label>
                <input id={p("req")} className={cls(l.id, "requests")} inputMode="numeric" value={l.requests} placeholder="40000"
                  aria-invalid={Boolean(e.requests)} aria-describedby={e.requests ? p("req-err") : undefined}
                  onChange={(ev) => update(l.id, { requests: ev.target.value.replace(/[,\s]/g, "") })} />
                {e.requests && <p id={p("req-err")} className={errCls} role="alert">{e.requests}</p>}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor={p("in")} className={labelCls}>Input tokens{tag(l.id, "inputTokens")}</label>
                  <input id={p("in")} className={cls(l.id, "inputTokens")} inputMode="numeric" value={l.inputTokens} placeholder="3000"
                    aria-invalid={Boolean(e.inputTokens)} aria-describedby={e.inputTokens ? p("in-err") : undefined}
                    onChange={(ev) => update(l.id, { inputTokens: ev.target.value.replace(/[,\s]/g, "") })} />
                  <p className={hintCls}>Average per request</p>
                  {e.inputTokens && <p id={p("in-err")} className={errCls} role="alert">{e.inputTokens}</p>}
                </div>
                <div>
                  <label htmlFor={p("out")} className={labelCls}>Output tokens{tag(l.id, "outputTokens")}</label>
                  <input id={p("out")} className={cls(l.id, "outputTokens")} inputMode="numeric" value={l.outputTokens} placeholder="350"
                    aria-invalid={Boolean(e.outputTokens)} aria-describedby={e.outputTokens ? p("out-err") : undefined}
                    onChange={(ev) => update(l.id, { outputTokens: ev.target.value.replace(/[,\s]/g, "") })} />
                  <p className={hintCls}>Average per request</p>
                  {e.outputTokens && <p id={p("out-err")} className={errCls} role="alert">{e.outputTokens}</p>}
                </div>
              </div>

              <div>
                <label htmlFor={p("task")} className={labelCls}>What is it used for?{tag(l.id, "task")}</label>
                <select id={p("task")} className={cls(l.id, "task")} value={l.task}
                  onChange={(ev) => update(l.id, { task: ev.target.value as FormLine["task"] })}>
                  {TASK_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor={p("quality")} className={labelCls}>Quality you need{tag(l.id, "quality")}</label>
                <select id={p("quality")} className={cls(l.id, "quality")} value={l.quality}
                  onChange={(ev) => update(l.id, { quality: ev.target.value as FormLine["quality"] })}>
                  {QUALITY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>

              <div>
                <label htmlFor={p("prefix")} className={labelCls}>Repeated prefix (% of input){tag(l.id, "prefixPct")}</label>
                <input id={p("prefix")} className={cls(l.id, "prefixPct")} inputMode="numeric" value={l.prefixPct}
                  aria-invalid={Boolean(e.prefixPct)} aria-describedby={`${p("prefix-hint")}${e.prefixPct ? " " + p("prefix-err") : ""}`}
                  onChange={(ev) => update(l.id, { prefixPct: ev.target.value })} />
                <p id={p("prefix-hint")} className={hintCls}>The system prompt or shared context sent on every request. Used for caching.</p>
                {e.prefixPct && <p id={p("prefix-err")} className={errCls} role="alert">{e.prefixPct}</p>}
              </div>
              <div>
                <label htmlFor={p("batch")} className={labelCls}>Can wait up to 24 hours (% of requests){tag(l.id, "batchPct")}</label>
                <input id={p("batch")} className={cls(l.id, "batchPct")} inputMode="numeric" value={l.batchPct}
                  aria-invalid={Boolean(e.batchPct)} aria-describedby={`${p("batch-hint")}${e.batchPct ? " " + p("batch-err") : ""}`}
                  onChange={(ev) => update(l.id, { batchPct: ev.target.value })} />
                <p id={p("batch-hint")} className={hintCls}>Nightly jobs, backfills, anything not user-facing. Used for batch pricing.</p>
                {e.batchPct && <p id={p("batch-err")} className={errCls} role="alert">{e.batchPct}</p>}
              </div>
            </div>

            {lines.length > 1 && (
              <button type="button" className="mt-4 text-sm font-medium text-red-800 underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-700"
                onClick={() => commit(lines.filter((x) => x.id !== l.id))}>
                Remove workload {i + 1}
              </button>
            )}
          </fieldset>
        );
      })}

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit"
          className="rounded-md bg-slate-900 px-5 py-2.5 font-semibold text-white hover:bg-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700">
          Calculate my savings
        </button>
        <button type="button" disabled={lines.length >= MAX_LINES}
          className="rounded-md border border-slate-400 bg-white px-4 py-2.5 font-medium text-slate-900 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          onClick={() => commit([...lines, blankLine()])}>
          Add another workload
        </button>
        <button type="button"
          className="px-2 py-2.5 text-sm font-medium text-teal-800 underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-700"
          onClick={() => { commit(exampleLines()); setErrors({}); }}>
          Fill in an example
        </button>
      </div>
    </form>
  );
}
