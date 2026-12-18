import { createReportBody } from "../../../lib/apiSchemas";
import { clientKey, json, readJsonLimited } from "../../../lib/server/http";
import { allowRequest } from "../../../lib/server/rateLimit";
import { createReport } from "../../../lib/server/reports";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = await readJsonLimited(req, 20_000);
  if (body === null) return json({ error: "Invalid or oversized request." }, 400);
  const parsed = createReportBody.safeParse(body);
  if (!parsed.success) return json({ error: "Send between 1 and 8 valid workload lines." }, 400);

  if (!(await allowRequest(`report:${clientKey(req)}`, 3600, 20))) {
    return json({ error: "Too many reports from your network. Please try again later." }, 429);
  }
  try {
    const { id } = await createReport(parsed.data.lines);
    return json({ id });
  } catch (err) {
    console.error("create report failed", err);
    return json({ error: "Could not save the report." }, 500);
  }
}
