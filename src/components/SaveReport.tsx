"use client";

import { useId, useState } from "react";
import { ROLES, SPEND_BANDS } from "../lib/apiSchemas";
import type { Verdict } from "../lib/types";

const inputCls =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700";
const labelCls = "mb-1 block text-sm font-medium text-slate-800";

export function SaveReport({ reportId, verdict }: { reportId: string; verdict: Verdict }) {
  const uid = useId();
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("");
  const [wantsCall, setWantsCall] = useState(false);
  const [wantsAlerts, setWantsAlerts] = useState(verdict === "efficient");
  const [website, setWebsite] = useState(""); // honeypot
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportId, email, company: company || undefined, role: role || undefined, spendBand: spendBand || undefined,
          wantsCall, wantsPriceAlerts: wantsAlerts, website,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; emailSent?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setStatus("error");
        setMessage(data.error ?? "Something went wrong. Please try again.");
        return;
      }
      setStatus("done");
      setMessage(
        data.emailSent
          ? "Saved. We sent the report link to your email."
          : "Saved. We could not send the email right now, so bookmark this page's link to find your report again.",
      );
    } catch {
      setStatus("error");
      setMessage("Could not reach the server. Check your connection and try again.");
    }
  }

  if (status === "done") {
    return <p role="status" className="rounded-md border border-teal-700 bg-teal-50 px-4 py-3 text-teal-950">{message}</p>;
  }

  return (
    <section aria-labelledby={`${uid}-h`} className="rounded-lg border border-slate-300 bg-white p-5">
      <h2 id={`${uid}-h`} className="text-xl font-semibold text-slate-900">
        {verdict === "efficient" ? "Hear when prices drop for your stack" : "Save this report"}
      </h2>
      <p className="mt-1 text-sm text-slate-700">Only your email is required. We never share it, and it never appears on the shared report.</p>
      <form onSubmit={submit} className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <label htmlFor={`${uid}-email`} className={labelCls}>Email</label>
          <input id={`${uid}-email`} type="email" required autoComplete="email" className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label htmlFor={`${uid}-co`} className={labelCls}>Company (optional)</label>
          <input id={`${uid}-co`} autoComplete="organization" maxLength={120} className={inputCls} value={company} onChange={(e) => setCompany(e.target.value)} />
        </div>
        <div>
          <label htmlFor={`${uid}-role`} className={labelCls}>Role (optional)</label>
          <select id={`${uid}-role`} className={inputCls} value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="">Prefer not to say</option>
            {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
        <div className="md:col-span-2">
          <label htmlFor={`${uid}-spend`} className={labelCls}>Monthly LLM spend (optional)</label>
          <select id={`${uid}-spend`} className={inputCls} value={spendBand} onChange={(e) => setSpendBand(e.target.value)}>
            <option value="">Prefer not to say</option>
            {SPEND_BANDS.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        </div>
        {/* Honeypot: hidden from people and assistive tech; bots tend to fill it. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>Website<input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
        </div>
        {verdict === "high" && (
          <label className="flex items-start gap-2 text-sm text-slate-900 md:col-span-2">
            <input type="checkbox" className="mt-1" checked={wantsCall} onChange={(e) => setWantsCall(e.target.checked)} />
            I would like a call with Meterline about capturing more of these savings.
          </label>
        )}
        <label className="flex items-start gap-2 text-sm text-slate-900 md:col-span-2">
          <input type="checkbox" className="mt-1" checked={wantsAlerts} onChange={(e) => setWantsAlerts(e.target.checked)} />
          Email me when prices change enough to affect this report.
        </label>
        <div className="md:col-span-2">
          <button type="submit" disabled={status === "sending"}
            className="rounded-md bg-slate-900 px-5 py-2.5 font-semibold text-white hover:bg-slate-700 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700">
            {status === "sending" ? "Saving…" : verdict === "high" && wantsCall ? "Save report and request a call" : "Save report"}
          </button>
          {status === "error" && <p role="alert" className="mt-2 text-sm font-medium text-red-700">{message}</p>}
        </div>
      </form>
    </section>
  );
}
