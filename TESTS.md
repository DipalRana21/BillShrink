# Tests

42 automated tests, run with Vitest. Run them all with:

```bash
npm test
```

CI (`.github/workflows/ci.yml`) runs lint, type-check and the tests on every push to `main`.

| File | Tests | What it covers |
|---|---|---|
| `src/lib/engine.test.ts` | 11 | **Cost engine.** Current cost from published prices; quality gates (never below the required tier, never a tier-4 model); **levers are not double-counted** (caching savings are measured on the recommended model, not the replaced one); lever contributions sum exactly to total savings; no invented savings for an already-efficient setup; no caching claim below the minimum prefix length; batch applies only to the batchable share; no batch discount where a provider has none; flat 20% commit applied last; verdict thresholds |
| `src/lib/schema.test.ts` | 4 | **LLM output validation.** Accepts valid JSON and keeps the inferred markers; tolerates a fenced reply; rejects out-of-range numbers and unknown models; rejects non-JSON text and empty lists |
| `src/lib/intakeService.test.ts` | 7 | **AI intake.** Validated success; fallback on non-JSON, on schema violations, and on timeout; the daily spend cap blocks the call; per-IP limit and input length checked before any spend; visitor text is sent only as delimited data and every priced model is offered |
| `src/lib/formValidation.test.ts` | 5 | Form validation messages in plain English; percentages to shares; full report renders; "already efficient" message; the first render is identical every time (guards against a hydration error) |
| `src/lib/leadService.test.ts` | 4 | Lead stored with normalised email; email failure keeps the lead and says so; honeypot stores nothing; 429 / 400 / 404 paths |
| `src/lib/server.test.ts` | 5 | Lead and report schemas, email content, hashed rate-limit key |
| `src/components/Calculator.test.ts` | 6 | **Click-through in a simulated browser.** Example, calculate, results and share link; results still show when saving the link fails; friendly errors on empty fields; saved form restored after reload; AI fill with Estimated markers that clear on edit; manual form still works when the AI is unavailable |

Not covered by automated tests: live Supabase, Brevo email delivery and the Gemini call itself. Those were checked by hand on the deployed site.
