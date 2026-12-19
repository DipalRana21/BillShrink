# Architecture

## System diagram

```mermaid
flowchart LR
  V[Visitor browser] -->|1. optional plain-English text| I[/api/intake/]
  I -->|rate limit + daily cap| DB[(Supabase Postgres)]
  I -->|prompt| G[Gemini API]
  G -->|JSON| I
  I -->|Zod-validated lines| V
  V -->|2. reviewed workload lines| E[Cost engine, pure TypeScript]
  E -->|results in the browser| V
  V -->|3. lines| R[/api/reports/]
  R -->|rate limit, validate, recompute| E2[Cost engine on server]
  E2 --> DB
  R -->|report id| V
  V -->|4. email, optional fields| L[/api/leads/]
  L --> DB
  L -->|SMTP| B[Brevo relay] --> M[Visitor inbox]
  X[Anyone with the link] --> P[/r/id page + OG image/]
  P --> DB
```

## Data flow: plain English to final report

1. The visitor types a description. `/api/intake` checks length (10 to 1,500 characters), a per-IP limit (8 an hour) and the daily cap, then calls Gemini with a fixed prompt (`PROMPTS.md`).
2. The reply is parsed and checked against a Zod schema. Any failure returns a clear message and the manual form.
3. Valid lines fill the form, with guessed fields marked "Estimated". Nothing is calculated until the visitor reviews them and clicks Calculate.
4. The engine runs in the browser for an instant result. In order: switch model, route easy requests, cache the prefix, batch what can wait, apply Meterline's 20%. Each lever works on what the previous one left, so nothing is double-counted.
5. The browser also posts the inputs to `/api/reports`. The server validates them, recomputes the report, stores it, and returns a short id. Results are shown even if this step fails.
6. The share link `/r/<id>` renders the stored report with no email or company, plus a generated 1200x630 preview image.
7. Only after seeing results can the visitor save the report with an email. The lead is stored and a link is emailed. If email fails, the lead is kept and the visitor is told.

## Why this stack

- **Next.js and React on Vercel:** one codebase for pages, API routes and the preview image (`next/og`), free hosting, instant deploys. The share page needs server rendering for link previews, which a plain single-page app cannot do well.
- **TypeScript and Zod:** the same types and schemas validate form input, API bodies and LLM output.
- **Supabase Postgres:** a real database on a free tier, with rate limiting as an atomic SQL function. Row Level Security is on with no policies, so the browser can reach nothing.
- **Tailwind:** fast, accessible styling without a dashboard template.
- **Pure engine module:** no framework imports, so it runs in the browser and on the server and is tested in isolation.

## How LLM cost and latency stay bounded

- The LLM is called once per intake, never for maths or recommendations.
- Input is capped at 1,500 characters, output at 2,048 tokens, and each call times out after 15 seconds.
- Limits: 8 calls per IP per hour, and a hard daily cap (default 100) enforced in the database before the call is made. At roughly 1,000 tokens a call, the worst case is about 100,000 tokens a day, far below the $5 a day limit, and the free tier costs nothing.
- When any limit is hit, or Gemini fails, the manual form is shown with a plain message. The calculator does not depend on the AI.
- Calculation is instant because it is local arithmetic over a small table.

## What I would change for 10,000 reports a day

That is about 0.12 reports a second on average, so the first problems are not speed.

1. **Rate limiting:** move from a Postgres function to Redis (or edge limits), because every limited request currently costs a database round trip.
2. **Preview images:** reports never change, so cache each image at the CDN with a long lifetime. Today it is generated on each crawl.
3. **Email:** send through a queue with retries and use a custom domain with SPF and DKIM, so mail stops landing in spam.
4. **Deduplicate reports** by hashing the inputs, so identical calculations share one row and one link.
5. **Prices:** replace the hand-edited price table with a scheduled job that checks official pages and opens a pull request when a price changes. Today a stale price is the biggest accuracy risk.
6. **Observability:** error tracking, and alerts when intake fallbacks or the daily cap are hit.
7. **LLM spend:** give intake its own budget alerts, and if usage grows, move it to a queue.
8. **Abuse:** add a bot challenge on the lead form once volume attracts spam.
