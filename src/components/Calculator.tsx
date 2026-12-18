"use client";

import { useRef, useState } from "react";
import { analyseWorkload } from "../lib/engine";
import type { ReportResult, WorkloadLine } from "../lib/types";
import { ReportView } from "./ReportView";
import { SaveReport } from "./SaveReport";
import { IntakeBox } from "./IntakeBox";
import { WorkloadForm, persistLines } from "./WorkloadForm";
import type { Prefill } from "../lib/intakeClient";

type Result = { report: ReportResult; lines: WorkloadLine[]; shareId: string | "error" | null };

export function Calculator() {
  const [result, setResult] = useState<Result | null>(null);
  const [copied, setCopied] = useState(false);
  const [prefill, setPrefill] = useState<Prefill | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  async function handleSubmit(lines: WorkloadLine[]) {
    const report = analyseWorkload(lines); // instant, runs in the browser
    setCopied(false);
    setResult({ report, lines, shareId: null });
    requestAnimationFrame(() => resultsRef.current?.focus());
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines }),
      });
      const data = (await res.json()) as { id?: string };
      setResult({ report, lines, shareId: res.ok && data.id ? data.id : "error" });
    } catch {
      setResult({ report, lines, shareId: "error" });
    }
  }

  const shareUrl = result && result.shareId && result.shareId !== "error" ? `${window.location.origin}/r/${result.shareId}` : null;

  async function copy() {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
    } catch {
      /* clipboard blocked: the link is still visible to select by hand */
    }
  }

  return (
    <div className="space-y-12">
      <IntakeBox onFilled={(p) => { persistLines(p.lines); setPrefill(p); }} />
      <WorkloadForm onSubmit={handleSubmit} prefill={prefill} />
      <div ref={resultsRef} tabIndex={-1} aria-live="polite" className="scroll-mt-6 space-y-10 outline-none">
        {result && <ReportView report={result.report} lines={result.lines} />}
        {result && shareUrl && (
          <>
            <section aria-labelledby="share-h" className="rounded-lg border border-slate-300 bg-white p-5">
              <h2 id="share-h" className="text-xl font-semibold text-slate-900">Share this report</h2>
              <p className="mt-1 text-sm text-slate-700">Anyone with the link can see the models, volumes and savings. Your email is never included.</p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <input readOnly aria-label="Shareable report link" value={shareUrl} onFocus={(e) => e.currentTarget.select()}
                  className="min-w-0 flex-1 rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900" />
                <button type="button" onClick={copy}
                  className="rounded-md border border-slate-400 bg-white px-4 py-2 font-medium text-slate-900 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700">
                  {copied ? "Copied" : "Copy link"}
                </button>
              </div>
            </section>
            <SaveReport reportId={result.shareId as string} verdict={result.report.verdict} />
          </>
        )}
        {result && result.shareId === "error" && (
          <p role="status" className="rounded-md border border-slate-300 bg-slate-100 px-4 py-3 text-sm text-slate-900">
            Your results are shown above, but we could not create a shareable link right now. Try calculating again in a minute.
          </p>
        )}
      </div>
    </div>
  );
}
