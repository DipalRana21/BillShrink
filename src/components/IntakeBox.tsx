"use client";

import { useId, useState } from "react";
import { toPrefill, type Prefill } from "../lib/intakeClient";
import { intakeResponseSchema } from "../lib/schema";

const MAX_CHARS = 1500;
const EXAMPLE =
  "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.";

export function IntakeBox({ onFilled }: { onFilled: (p: Prefill) => void }) {
  const uid = useId();
  const [text, setText] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "fallback">("idle");
  const [message, setMessage] = useState("");

  async function fill() {
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/intake", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ description: text }),
      });
      const data: unknown = await res.json().catch(() => null);
      const body = data as { ok?: boolean; message?: string; lines?: unknown } | null;
      if (!res.ok || !body?.ok) {
        setStatus("fallback");
        setMessage(body?.message ?? "Automatic fill isn't available right now, so please use the form below.");
        return;
      }
      // Validate again in the browser: never trust the shape of a network response.
      const checked = intakeResponseSchema.safeParse({ lines: body.lines });
      if (!checked.success) {
        setStatus("fallback");
        setMessage("We couldn't read that description reliably, so please use the form below.");
        return;
      }
      onFilled(toPrefill(checked.data.lines, Date.now()));
      setStatus("done");
      setMessage(`Filled in ${checked.data.lines.length} workload${checked.data.lines.length === 1 ? "" : "s"} below. Values marked "Estimated" were guessed, so check them before you calculate.`);
    } catch {
      setStatus("fallback");
      setMessage("We couldn't reach automatic fill, so please use the form below.");
    }
  }

  const tooShort = text.trim().length < 10;
  return (
    <section aria-labelledby={`${uid}-h`} className="rounded-lg border border-slate-300 bg-white p-4 sm:p-5">
      <h2 id={`${uid}-h`} className="text-lg font-semibold text-slate-900">Or describe it in your own words</h2>
      <p className="mt-1 text-sm text-slate-700">Not sure about token counts? Write what you run and we will fill the form for you to review. Nothing is calculated until you check it.</p>
      <label htmlFor={`${uid}-t`} className="sr-only">Describe your LLM workload</label>
      <textarea id={`${uid}-t`} rows={4} maxLength={MAX_CHARS} value={text} onChange={(e) => setText(e.target.value)} aria-describedby={`${uid}-note`}
        placeholder={EXAMPLE}
        className="mt-3 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700" />
      <p id={`${uid}-note`} className="mt-1 text-xs text-slate-600">
        {text.length}/{MAX_CHARS}. Your description is sent to Google&apos;s Gemini API to fill the form and is not stored by us. On Google&apos;s free tier it may be used to improve their products, so leave out secrets and customer data.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" onClick={fill} disabled={tooShort || status === "loading"}
          className="rounded-md bg-teal-700 px-4 py-2 font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700">
          {status === "loading" ? "Reading your description…" : "Fill the form for me"}
        </button>
        <button type="button" onClick={() => setText(EXAMPLE)}
          className="text-sm font-medium text-teal-800 underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-700">
          Use an example
        </button>
      </div>
      <p role="status" className={`mt-3 text-sm ${status === "fallback" ? "font-medium text-amber-900" : "text-slate-800"}`}>{message}</p>
    </section>
  );
}
