import { randomBytes } from "node:crypto";
import { analyseWorkload } from "../engine";
import type { ReportResult, WorkloadLine } from "../types";
import { db } from "./supabase";

export interface StoredReport {
  id: string;
  lines: WorkloadLine[];
  result: ReportResult;
}

export async function createReport(lines: WorkloadLine[]): Promise<StoredReport> {
  const result = analyseWorkload(lines); // always recomputed on the server; never trust a client-sent result
  const id = randomBytes(8).toString("base64url");
  const { error } = await db().from("reports").insert({
    id, lines, result, monthly_savings: result.monthlySavings, annual_savings: result.annualSavings,
  });
  if (error) throw new Error(`Could not save report: ${error.message}`);
  return { id, lines, result };
}

export async function getReport(id: string): Promise<StoredReport | null> {
  if (!/^[A-Za-z0-9_-]{8,16}$/.test(id)) return null;
  const { data, error } = await db().from("reports").select("id, lines, result").eq("id", id).maybeSingle();
  if (error || !data) return null;
  return data as StoredReport;
}
