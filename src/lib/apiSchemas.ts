import { z } from "zod";
import { workloadLineSchema } from "./schema";

export const SPEND_BANDS = ["Under $100", "$100 to $1,000", "$1,000 to $10,000", "$10,000 to $50,000", "Over $50,000"] as const;
export const ROLES = ["Founder", "Engineering lead", "Software engineer", "Product or ops", "Other"] as const;

export const createReportBody = z.object({
  lines: z.array(workloadLineSchema).min(1).max(8),
});

export const reportIdSchema = z.string().regex(/^[A-Za-z0-9_-]{8,16}$/);

export const leadBody = z.object({
  reportId: reportIdSchema,
  email: z.string().trim().toLowerCase().max(254).email(),
  company: z.string().trim().max(120).optional(),
  role: z.enum(ROLES).optional(),
  spendBand: z.enum(SPEND_BANDS).optional(),
  wantsCall: z.boolean().default(false),
  wantsPriceAlerts: z.boolean().default(false),
  /** Honeypot: real users never see or fill this field. */
  website: z.string().max(200).optional(),
});
export type LeadBody = z.infer<typeof leadBody>;
