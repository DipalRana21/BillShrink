import { Calculator } from "../components/Calculator";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
        <header className="mb-10 max-w-2xl">
          <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">See how much of your LLM bill you can cut</h1>
          <p className="mt-4 text-lg text-slate-700">
            Describe what you run. BillShrink compares cheaper models, caching, batch pricing and routing, and shows what each one saves. Free, no login.
          </p>
        </header>
        <Calculator />
      </div>
    </main>
  );
}
