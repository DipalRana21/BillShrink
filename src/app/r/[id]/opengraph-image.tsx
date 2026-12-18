import { ImageResponse } from "next/og";
import { money } from "../../../lib/format";
import { getReport } from "../../../lib/server/reports";

export const alt = "BillShrink LLM cost report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = await getReport(id);
  const savings = report ? money(report.result.annualSavings) : null;
  const now = report ? money(report.result.currentMonthlyCost) : null;
  const after = report ? money(report.result.optimisedMonthlyCost) : null;
  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", padding: 72, background: "#f8fafc", color: "#0f172a" }}>
        <div style={{ display: "flex", fontSize: 34, fontWeight: 700, color: "#0f766e" }}>BillShrink</div>
        {savings ? (
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 40, color: "#334155" }}>This team could save</div>
            <div style={{ display: "flex", fontSize: 168, fontWeight: 800, lineHeight: 1.05, color: "#0f766e" }}>{savings}</div>
            <div style={{ display: "flex", fontSize: 40, color: "#334155" }}>a year on its LLM API bill</div>
          </div>
        ) : (
          <div style={{ display: "flex", fontSize: 72, fontWeight: 800 }}>See how much of your LLM bill you can cut</div>
        )}
        <div style={{ display: "flex", fontSize: 32, color: "#475569" }}>
          {savings ? `${now} a month today, ${after} a month after` : "Free, no login"}
        </div>
      </div>
    ),
    size,
  );
}
