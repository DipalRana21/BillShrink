# Build Log

## Day 1 — 2026-12-15
**Hours worked:** 0.5
**Shipped today:** Received the assignment at 4:46 PM IST. Read the full brief and listed the six MVP features and all required deliverables. Chose the name "BillShrink".
**Learned:** The first review is automated, so exact file names matter. Only the plain-English intake may use an LLM; the cost engine must be deterministic.
**Stuck on:** The first version of the brief I had was missing the project section, so I could not tell what to build until I got the full PDF.
**Tomorrow:** Scaffold the app, deploy it, and ask people who pay for LLM APIs for interviews.

## Day 2 — 2026-12-16
**Hours worked:** 2
**Shipped today:** Scaffolded Next.js (App Router, TypeScript, Tailwind) and deployed it to Vercel. Sent interview requests to developers I know and got replies from two of them (full stack developer and backend developer).
**Learned:** Both said they would not trust a savings number without a real comparison, and both are worried about sharing API keys or private prompts.
**Stuck on:** Finding people who pay for LLM APIs. I could only reach two on the first day.
**Tomorrow:** Add CI, the required doc stubs, and service accounts (Supabase, Gemini, Brevo). Start pricing research.

## Day 3 — 2026-12-17
**Hours worked:** 4
**Shipped today:** Added the documentation stubs, a GitHub Actions workflow (lint, typecheck, test) and created Supabase, Gemini and Brevo accounts. Completed the third customer interview (cloud/DevOps engineer). Researched official pricing pages for six providers (OpenAI, Anthropic, Google, Mistral, DeepSeek, Groq) and recorded them in PRICING_SOURCES.md. Built the cost engine with ordered levers and 14 tests.
**Learned:** Official pricing differs from third-party sites (Mistral Large 4 was listed at about twice the official price). Some discounts don't stack: Groq's batch and cache discounts are exclusive.
**Stuck on:** Three prices (Mistral batch, Groq cache, Groq batch) are not confirmed on official pages, so they are marked UNVERIFIED.
**Tomorrow:** Write MODEL_TIERS.md with benchmark sources, then build the workload form and results page.

## Day 4 — 2026-12-18
**Hours worked:** 4
**Shipped today:** Added shareable report pages with social preview images, email capture with Brevo, rate limiting and a spam trap. Built the Gemini plain-English intake with schema validation, a fallback to the manual form and a daily cap. Wrote GTM, UNIT_ECONOMICS, METRICS and LANDING_COPY, and added a FAQ to the home page.
**Learned:** A browser test caught a bug: random ids were longer than my schema allowed, which would have broken Calculate. Re-tiering with benchmark scores showed some open-weight models score far lower than I assumed.
**Stuck on:** Gemini's structured-output request format differs between doc versions, so I request JSON but rely on my own validation.
**Tomorrow:** Lighthouse and accessibility fixes, README with screenshots, ARCHITECTURE, RETRO, demo video.

## Day 5 — 2026-12-19
**Hours worked:** 3
**Shipped today:** Ran Lighthouse on the live site (mobile: Performance 95, Accessibility 100, Best Practices 100). Added README.md, ARCHITECTURE.md and RETRO.md. Tested the plain-English intake with awkward inputs (a one-word description, a Hindi description, text telling the model to ignore its instructions, and a sentence with no workload in it) and wrote the results into PROMPTS.md and RETRO.md. Added my self-ratings, fixed the page meta description, and started the screenshots and demo video.
**Learned:** The intake button is disabled under 10 characters, so a one-word input never reaches the model, which also protects the daily cap. I also learned to read my own docs critically: a break-even figure in UNIT_ECONOMICS.md was off by a factor of ten until I rechecked the maths.
**Stuck on:** Deciding how honest to be in the docs about the weak spot that my three interviewees spend $10-100 a month and are not Meterline's real buyers. I decided to say so plainly in GTM.md and UNIT_ECONOMICS.md.

