import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ReportView } from "../../../components/ReportView";
import { money } from "../../../lib/format";
import { getReport } from "../../../lib/server/reports";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const report = await getReport(id);
  if (!report) return { title: "Report not found | BillShrink" };
  const title = `This team could cut ${money(report.result.annualSavings)} a year off its LLM bill`;
  const description = `${money(report.result.currentMonthlyCost)} a month today, ${money(report.result.optimisedMonthlyCost)} after switching models, caching and batching. Check your own with BillShrink.`;
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  return {
    metadataBase: site ? new URL(site) : undefined,
    title: `${title} | BillShrink`,
    description,
    openGraph: { title, description, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function SharedReport({ params }: Props) {
  const { id } = await params;
  const report = await getReport(id);
  if (!report) notFound();
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
        <header className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">An LLM cost report</h1>
          <p className="mt-2 text-slate-700">
            Made with BillShrink. Email and company details are never shown on shared reports.{" "}
            <Link href="/" className="font-medium text-teal-800 underline underline-offset-2">Check your own bill</Link>
          </p>
        </header>
        <ReportView report={report.result} lines={report.lines} />
      </div>
    </main>
  );
}
