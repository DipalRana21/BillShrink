import { createHash } from "node:crypto";

export const json = (data: unknown, status = 200) => Response.json(data, { status });

/** Read a JSON body but refuse anything larger than maxBytes. Returns null if too large or not JSON. */
export async function readJsonLimited(req: Request, maxBytes: number): Promise<unknown | null> {
  const declared = Number(req.headers.get("content-length") ?? 0);
  if (declared > maxBytes) return null;
  const text = await req.text();
  if (text.length > maxBytes) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** Hash the caller's IP so we never store raw addresses in the rate-limit table. */
export function clientKey(req: Request): string {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
  return createHash("sha256").update(`billshrink:${ip}`).digest("hex").slice(0, 32);
}
