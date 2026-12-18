import { Calculator } from "../components/Calculator";

const FAQ: Array<{ q: string; a: string }> = [
  {
    q: "Is my data stored?",
    a: "Your answers stay in your browser until you choose to save a report. A saved report stores the models, volumes and savings, but never your email or company name on its public link. If you give an email, it is stored separately so we can send you the report. If you use the plain-English box, your text is sent to Google's Gemini to fill the form. We do not store it, but on Google's free tier it may be used to improve their products, so leave out secrets and customer data. We never ask for API keys or your prompts.",
  },
  {
    q: "How accurate is this?",
    a: "Prices come from each provider's official pricing page, and we show the date we last checked. The savings are estimates, not guarantees. They rest on stated assumptions: a 90% cache hit rate, a set share of easy requests for routing, and a flat 20% Meterline discount, all listed on your report. We assume you use no caching or batch pricing today. Quality tiers come from the Artificial Analysis Intelligence Index, which measures hard tasks. Always test a recommended model on a slice of your own traffic before switching.",
  },
  {
    q: "Do I need to give you my API keys or prompts?",
    a: "No. You only enter request volumes, average token counts and what the workload does. There is nothing to connect.",
  },
  {
    q: "Why is it free, and what does Meterline get out of it?",
    a: "Meterline sells discounted committed capacity and a routing gateway. If your report shows a large saving, we offer you a call. If it shows little, we say so and offer to tell you when prices drop. Most of the savings come from changes you can make without Meterline.",
  },
  {
    q: "Which models does it cover?",
    a: "OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek and open-weight models on Groq, in flagship, mid-tier and small sizes where they exist. We only recommend a model if public benchmarks support that it fits your task.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
        <header className="mb-10 max-w-2xl">
          <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">Find out how much your LLM bill is wasting</h1>
          <p className="mt-4 text-lg text-slate-700">
            Describe your workload and see cheaper models, caching, batching and routing savings in seconds. Free, no login, no API keys.
          </p>
        </header>

        <Calculator />

        <aside aria-labelledby="example-h" className="mt-16 rounded-lg border border-slate-300 bg-white p-5">
          <h2 id="example-h" className="text-lg font-semibold text-slate-900">What a report looks like</h2>
          <p className="mt-1 text-sm text-slate-700">
            <strong>Mocked example, not a real customer.</strong> A support bot plus a nightly tagging job, both on GPT-4o: $9,740 a month today, $245 after switching models and using caching and batch pricing.
          </p>
        </aside>

        <section aria-labelledby="faq-h" className="mt-12">
          <h2 id="faq-h" className="text-2xl font-bold tracking-tight">Questions</h2>
          <div className="mt-4 divide-y divide-slate-300 rounded-lg border border-slate-300 bg-white">
            {FAQ.map((f) => (
              <details key={f.q} className="group p-4">
                <summary className="cursor-pointer font-medium text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-700">{f.q}</summary>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <footer className="mt-12 border-t border-slate-300 pt-6 text-sm text-slate-600">
          BillShrink is a free tool by Meterline, a fictional company created for a hiring assignment.
        </footer>
      </div>
    </main>
  );
}
