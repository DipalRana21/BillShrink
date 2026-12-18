import { ASSUMPTIONS } from "../lib/quality";
import { MODELS, getModel } from "../lib/models";
import { LEVER_META } from "../lib/options";
import { count, money, percent } from "../lib/format";
import type { LeverKey, LineResult, ReportResult, WorkloadLine } from "../lib/types";

const LEVER_ORDER: LeverKey[] = ["downgrade", "routing", "caching", "batch", "commit"];
const label = (id: string) => getModel(id).label;
const lastChecked = MODELS.map((m) => m.checkedOn).sort().slice(-1)[0];

export interface ReportViewProps {
  report: ReportResult;
  lines: WorkloadLine[];
}

export function ReportView({ report, lines }: ReportViewProps) {
  const savingsPct = percent(report.monthlySavings, report.currentMonthlyCost);
  return (
    <div className="space-y-10">
      <section aria-labelledby="headline">
        <h2 id="headline" className="sr-only">Your results</h2>
        <dl className="grid gap-4 sm:grid-cols-3">
          <Stat term="You spend today" value={`${money(report.currentMonthlyCost)}/mo`} />
          <Stat term="You could spend" value={`${money(report.optimisedMonthlyCost)}/mo`} />
          <Stat term="You could save per year" value={money(report.annualSavings)} sub={`${savingsPct}% of today's bill`} accent />
        </dl>
        <Verdict report={report} />
      </section>

      <section aria-labelledby="where">
        <h2 id="where" className="text-xl font-semibold text-slate-900">Where the savings come from</h2>
        <p className="mt-1 text-sm text-slate-700">Levers are applied in this order, and each only counts what the one before it left over, so nothing is counted twice.</p>
        <Waterfall report={report} />
      </section>

      <section aria-labelledby="lines">
        <h2 id="lines" className="text-xl font-semibold text-slate-900">Workload by workload</h2>
        <div className="mt-4 space-y-6">
          {report.lines.map((r, i) => (
            <LineCard key={r.lineId} result={r} input={lines.find((l) => l.id === r.lineId)} index={i} />
          ))}
        </div>
      </section>

      <section aria-labelledby="how" className="rounded-lg border border-slate-300 bg-white p-5">
        <h2 id="how" className="text-xl font-semibold text-slate-900">How we calculated this</h2>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-slate-800">
          <li><strong>Switch model:</strong> the cheapest model whose quality tier meets your requirement for that task, picked by its cost after caching and batch. We never recommend a model scoring below tier 3 (see MODEL_TIERS.md).</li>
          <li><strong>Route easy requests:</strong> a share of requests goes to the cheapest small model. Assumed easy share by task: chat 40%, summarisation 30%, RAG 25%, code 15%, agentic 10%, classification 0%. Not applied when you need frontier quality.</li>
          <li><strong>Cache the prefix:</strong> assumes {Math.round(ASSUMPTIONS.cacheHitRate * 100)}% of the repeated prefix hits the cache, only when the prefix is at least {count(ASSUMPTIONS.cacheMinPrefixTokens)} tokens. Cache write fees and storage are not modelled.</li>
          <li><strong>Batch what can wait:</strong> batch prices apply only to the share you said can wait 24 hours, and only on providers with a batch API.</li>
          <li><strong>Committed capacity:</strong> Meterline&apos;s discount is assumed to be a flat {Math.round(ASSUMPTIONS.committedDiscount * 100)}% off what is left.</li>
        </ol>
        <p className="mt-3 text-sm text-slate-700">
          Prices are official list prices, last checked {lastChecked}, and use peak-hour rates where a provider has them. Quality tiers come from the Artificial Analysis Intelligence Index, which measures hard tasks, so test any switch on a slice of your real traffic first. We assume you use no caching or batch today.
        </p>
      </section>
    </div>
  );
}

function Stat({ term, value, sub, accent }: { term: string; value: string; sub?: string; accent?: boolean }) {
  return (
    <div className={`rounded-lg border p-5 ${accent ? "border-teal-700 bg-teal-700 text-white" : "border-slate-300 bg-white text-slate-900"}`}>
      <dt className={`text-sm ${accent ? "text-teal-50" : "text-slate-700"}`}>{term}</dt>
      <dd className="mt-1 text-3xl font-bold tabular-nums tracking-tight sm:text-4xl">{value}</dd>
      {sub && <dd className="mt-1 text-sm text-teal-50">{sub}</dd>}
    </div>
  );
}

function Verdict({ report }: { report: ReportResult }) {
  if (report.verdict === "high") {
    return (
      <p className="mt-4 rounded-md border border-teal-700 bg-teal-50 px-4 py-3 text-teal-950">
        <strong>That&apos;s {money(report.monthlySavings)} a month.</strong> Most of it comes from changes you can make yourself. Meterline sells discounted committed capacity and a routing gateway that handles the model choice per request, which is how teams capture the rest.
      </p>
    );
  }
  if (report.verdict === "efficient") {
    return (
      <p className="mt-4 rounded-md border border-slate-300 bg-slate-100 px-4 py-3 text-slate-900">
        <strong>Your setup is already efficient.</strong> We found under {money(ASSUMPTIONS.lowSavings)} a month to save, and we won&apos;t invent more. Prices change often, so you can ask to be told when they drop for your stack.
      </p>
    );
  }
  return (
    <p className="mt-4 rounded-md border border-slate-300 bg-white px-4 py-3 text-slate-900">
      <strong>There is real money here, {money(report.monthlySavings)} a month.</strong> Start with the biggest lever below and check the result on your own prompts.
    </p>
  );
}

function Waterfall({ report }: { report: ReportResult }) {
  const total = report.currentMonthlyCost || 1;
  const segs = [
    { key: "remaining", name: "What you would still pay", value: report.optimisedMonthlyCost, color: "#0f172a" },
    ...LEVER_ORDER.map((k) => ({ key: k, name: LEVER_META[k].label, value: report.levers[k], color: LEVER_META[k].color })),
  ];
  return (
    <div className="mt-4">
      <div role="img" aria-label={`Your ${money(report.currentMonthlyCost)} monthly bill split into what you would still pay and the savings from each lever.`}
        className="flex h-10 w-full overflow-hidden rounded-md border border-slate-300">
        {segs.map((s) => (s.value > 0 ? <div key={s.key} style={{ width: `${(s.value / total) * 100}%`, backgroundColor: s.color }} /> : null))}
      </div>
      <table className="mt-4 w-full text-left text-sm">
        <caption className="sr-only">Monthly savings by lever</caption>
        <thead>
          <tr className="border-b border-slate-300 text-slate-700">
            <th scope="col" className="py-2 pr-3 font-medium">Lever</th>
            <th scope="col" className="hidden py-2 pr-3 font-medium sm:table-cell">What it does</th>
            <th scope="col" className="py-2 text-right font-medium">Per month</th>
          </tr>
        </thead>
        <tbody>
          {segs.map((s) => (
            <tr key={s.key} className="border-b border-slate-200">
              <th scope="row" className="py-2 pr-3 font-medium text-slate-900">
                <span aria-hidden="true" className="mr-2 inline-block h-3 w-3 rounded-sm align-middle" style={{ backgroundColor: s.color }} />
                {s.name}
              </th>
              <td className="hidden py-2 pr-3 text-slate-700 sm:table-cell">{s.key === "remaining" ? "The bill after every lever" : LEVER_META[s.key as LeverKey].hint}</td>
              <td className="py-2 text-right tabular-nums text-slate-900">{s.key === "remaining" ? money(s.value) : `−${money(s.value)}`}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function LineCard({ result: r, input, index }: { result: LineResult; input?: WorkloadLine; index: number }) {
  const name = input?.label || `Workload ${index + 1}`;
  const keep = r.recommendedModelId === r.currentModelId;
  return (
    <article className="rounded-lg border border-slate-300 bg-white p-5" aria-labelledby={`line-${r.lineId}`}>
      <h3 id={`line-${r.lineId}`} className="text-lg font-semibold text-slate-900">{name}</h3>
      {input && (
        <p className="mt-0.5 text-sm text-slate-700">
          {count(input.requestsPerMonth)} requests a month, {count(input.avgInputTokens)} tokens in and {count(input.avgOutputTokens)} out on average.
        </p>
      )}
      <p className="mt-3 text-slate-900">
        <span className="font-medium">{label(r.currentModelId)}</span> at {money(r.currentMonthlyCost)}/mo{" "}
        <span aria-hidden="true">→</span><span className="sr-only">becomes</span>{" "}
        <span className="font-medium">{keep ? "keep " : ""}{label(r.recommendedModelId)}</span>
        {r.routedModelId && <> with {Math.round(r.routedShare * 100)}% routed to <span className="font-medium">{label(r.routedModelId)}</span></>}
        {" "}at <strong>{money(r.optimisedMonthlyCost)}/mo</strong>.
      </p>
      <p className="mt-1 text-sm font-medium text-teal-800">You save {money(r.monthlySavings)} a month. {r.reason}</p>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[34rem] text-left text-sm">
          <caption className="mb-2 text-left text-sm font-medium text-slate-800">Top options for this workload, by cost after caching and batch</caption>
          <thead>
            <tr className="border-b border-slate-300 text-slate-700">
              <th scope="col" className="py-2 pr-3 font-medium">Model</th>
              <th scope="col" className="py-2 pr-3 font-medium">Quality</th>
              <th scope="col" className="py-2 pr-3 text-right font-medium">Per month</th>
              <th scope="col" className="py-2 font-medium">Trade-off</th>
            </tr>
          </thead>
          <tbody>
            {r.topOptions.map((o) => {
              const m = getModel(o.modelId);
              return (
                <tr key={o.modelId} className="border-b border-slate-200 align-top">
                  <th scope="row" className="py-2 pr-3 font-medium text-slate-900">{o.label}{o.isCurrent && <span className="ml-1 text-xs font-normal text-slate-600">(your current)</span>}</th>
                  <td className="py-2 pr-3 text-slate-800">Tier {o.tier}{m.aaIndex !== undefined ? `, index ${m.aaIndex}` : ""}</td>
                  <td className="py-2 pr-3 text-right tabular-nums text-slate-900">{money(o.monthlyCost)}</td>
                  <td className="py-2 text-slate-700">{o.tradeoff}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </article>
  );
}
