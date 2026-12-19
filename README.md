# BillShrink

BillShrink is a free web app that shows an engineer or founder how much of their LLM API bill they can cut. They describe their workload (or write it in plain English), and it returns a cost breakdown across model switching, routing, prompt caching, batch pricing and Meterline's committed-capacity discount, with a shareable report. It was built for Meterline, a fictional company, as a lead-generation tool.

**Live:** https://bill-shrink.vercel.app/

## Screenshots and demo

> Replace these before submitting.

- Home page and workload form: `docs/screenshot-1-form.png`
- Results page with the savings waterfall: `docs/screenshot-2-results.png`
- Shared public report and its link preview: `docs/screenshot-3-share.png`
- Lighthouse mobile scores (95 / 100 / 100): `docs/screenshot-4-lighthouse.png`

- **Demo video:** https://drive.google.com/file/d/18eEqda9AGYQk0OC7wI90ryyjATdwJ1qh/view?usp=drive_link

## Quick start

```bash
git clone https://github.com/DipalRana21/BillShrink.git
cd BillShrink
npm install
cp .env.example .env.local   # fill in the values below
npm run dev                  # http://localhost:3000
npm test && npm run lint && npm run typecheck
```

**Database:** in Supabase, open SQL Editor and run `supabase/schema.sql` once.

**Deploy:** push to GitHub, import the repo in Vercel, add the environment variables below, deploy. Set `NEXT_PUBLIC_SITE_URL` to the deployed address.

| Variable | Purpose |
|---|---|
| `GEMINI_API_KEY` | Plain-English intake (Google AI Studio key) |
| `GEMINI_MODEL` | Optional; defaults to `gemini-3.5-flash-lite` |
| `DAILY_LLM_CAP` | Hard cap on intake calls per day (default 100) |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase secret key, server only |
| `BREVO_SMTP_USER`, `BREVO_SMTP_KEY` | Brevo SMTP login and key |
| `EMAIL_FROM` | Verified sender, e.g. `BillShrink <you@example.com>` |
| `NEXT_PUBLIC_SITE_URL` | Public site address, no trailing slash |

The app still works with no Gemini key: intake shows a message and the manual form does everything.

## Decisions

1. **The LLM only fills the form. All maths is plain code.** Cost, tiers and recommendations are deterministic and tested, so a visitor can trace every number. The cost is that intake is the only "smart" part; the benefit is that nothing the model says can change a price.
2. **Conservative quality tiers: a model below tier 3 is never recommended.** My first tier placements were wrong (the benchmark scores showed some open-weight models far below where I had put them), so I rebuilt tiers from the Artificial Analysis index. This understates savings for people who would test small open models, and I chose that over an unsupported claim.
3. **The server recomputes every report.** The browser sends only inputs. Otherwise anyone could publish a fake "$1M savings" page on our domain. The cost is one extra calculation per report, which is trivial.
4. **JSON mode plus our own validation, not the provider's schema feature.** Gemini's structured-output request format differs across doc versions. Zod validation of every reply is the real guarantee, and any failure falls back to the form.
5. **Rate limits and the daily LLM cap live in Postgres, and fail closed.** One fewer service than Redis, atomic per window. The trade-off is a database call on every limited request, and if the database is down, intake and sharing stop rather than run unprotected.
6. **Email through Nodemailer and Brevo's free relay with a Gmail sender.** Free and no domain needed, but mail can land in spam. A custom domain with SPF and DKIM is the fix I would make first.

See `ARCHITECTURE.md` for the system design and `BUILD_LOG.md` for the daily record.
