# Pricing Sources

Every price in `src/lib/models.ts`. All prices are USD per 1M tokens, standard global endpoints, short-context rates, text only.
"Checked" is the date the official page was read. Where a price could not be confirmed on an official page, it is marked **UNVERIFIED** and the reason is given.

## OpenAI
Source page: https://developers.openai.com/api/docs/pricing (page copy retrieved 2026-12-16 21:36 UTC, read 2026-12-17)
- gpt-6.3-astra: input $8.00 / output $40.00 — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- gpt-6.2-sol: input $2.00 / output $10.00 — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- gpt-6-luna: input $0.10 / output $0.50 — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- gpt-4.1 (legacy): input $2.00 / output $8.00 — same URL — checked 2026-12-17
- gpt-4o (legacy): input $2.50 / output $10.00 — same URL — checked 2026-12-17
- gpt-4o-mini (legacy): input $0.15 / output $0.60 — same URL — checked 2026-12-17
- Prompt caching (cached input per 1M): astra $0.40, sol $0.10, luna $0.01, gpt-4.1 $0.50, gpt-4o $1.25, gpt-4o-mini $0.075 — same URL — checked 2026-12-17
- Batch API (input / output per 1M): astra $4.00 / $20.00 (cached $0.20), sol $1.00 / $5.00 (cached $0.05), luna $0.05 / $0.25 (cached $0.005), gpt-4.1 $1.00 / $4.00, gpt-4o $1.25 / $5.00, gpt-4o-mini $0.075 / $0.30 — same URL, Batch tab — checked 2026-12-17
- Note: the page also lists optional "30m write" / "12h write" cache rates. The engine assumes no extra write charge on the default cache path and ignores these; confirm before relying on it.

## Anthropic
Source page: https://platform.claude.com/docs/en/about-claude/pricing
- Claude Fable 5.2: input $8 / output $40 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
- Claude Opus 5.5: input $4 / output $20 — same URL — checked 2026-12-17
- Claude Sonnet 5.5: input $2 / output $10 — same URL — checked 2026-12-17
- Claude Haiku 5.5: input $0.10 / output $0.50 for prompts up to 100k tokens (input $0.50 / output $2.50 above 100k) — same URL — checked 2026-12-17
- Claude Sonnet 4.6 (legacy): input $3 / output $15 — same URL — checked 2026-12-17
- Claude Haiku 4.5 (legacy): input $1 / output $5 — same URL — checked 2026-12-17
- Prompt caching: cache hit per 1M — Fable 5.2 $0.20, Opus 5.5 $0.20, Sonnet 5.5 $0.10, Haiku 5.5 $0.01, Sonnet 4.6 $0.30, Haiku 4.5 $0.10; 5-minute writes cost 1.25x base input (not modelled; the engine treats misses at the base input price) — same URL — checked 2026-12-17
- Batch API (50% off input and output; the page says cache and batch multipliers stack): Fable 5.2 $4 / $20, Opus 5.5 $2 / $10, Sonnet 5.5 $1 / $5, Haiku 5.5 $0.05 / $0.25, Sonnet 4.6 $1.50 / $7.50, Haiku 4.5 $0.50 / $2.50 — same URL, Batch processing section — checked 2026-12-17

## Google (Gemini API)
Source page: https://ai.google.dev/gemini-api/docs/pricing (read via its mirror at https://aistudio.google.com/docs/pricing)
- Gemini 4 Carbon: input $4.00 / output $20.00 — https://aistudio.google.com/docs/pricing — checked 2026-12-17
- Gemini 4 Neon: input $3.00 / output $15.00 — same URL — checked 2026-12-17
- Gemini 4 Hydrogen: input $1.50 / output $7.50 — same URL — checked 2026-12-17
- Gemini 3.5 Flash-Lite: input $0.30 / output $2.50 — same URL — checked 2026-12-17
- Context caching (per 1M): Carbon $0.20, Neon $0.15, Hydrogen $0.075 (all implicit caching only), 3.5 Flash-Lite $0.03 (+ $1.00 per 1M tokens per hour storage, not modelled) — same URL — checked 2026-12-17
- Batch (input / output per 1M): Carbon $2.00 / $10.00 (cache $0.10), Neon $1.50 / $7.50 (cache $0.075), Hydrogen $0.75 / $3.75 (cache $0.0375), 3.5 Flash-Lite $0.15 / $1.25 (cache $0.015) — same URL — checked 2026-12-17
- Upcoming change noted on the page: from 2027-01-12, cache writes on Gemini 4 models cost 1.25x the base input rate. Not modelled.

## Mistral
Source page: https://docs.mistral.ai/inference/pricing
- Mistral Large 4: input $0.70 / output $2.10 — https://docs.mistral.ai/inference/pricing — checked 2026-12-17
- Mistral Small 4: input $0.15 / output $0.60 — same URL — checked 2026-12-17
- Ministral 3 (3B): input $0.10 / output $0.10 — same URL — checked 2026-12-17
- Prompt caching: Mistral Large 4 cached input $0.07 per 1M; Small 4 and Ministral list no cached price — same URL — checked 2026-12-17
- Batch: **UNVERIFIED.** The official page has a Batch toggle that did not render its values when read, and Mistral's marketing page advertises "50% on batch API requests" (https://mistral.ai/pricing). The engine assumes 50% off. Open the page, click "Batch", and confirm before submitting.
- Source conflict: a third-party article (developer.puter.com, Oct 2026) lists Large 4 at $1.36 / $4.18, which it calls the regular rate after a launch promotion. The official page now shows $0.70 / $2.10, so the official figure is used.

## DeepSeek
Source page: https://api-docs.deepseek.com/quick_start/pricing
- deepseek-v4-pro: input (cache miss) $1.32 / output $3.96 — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-17 (peak-hour rate; off-peak is half)
- deepseek-flash: input (cache miss) $0.30 / output $1.20 — same URL — checked 2026-12-17 (peak-hour rate)
- Prompt caching: cache hit $0.044 (v4-pro) and $0.006 (flash) per 1M, peak rate — same URL — checked 2026-12-17
- Batch: DeepSeek lists no batch API; the engine applies no batch discount.
- Note: DeepSeek lists only two current models, so there is no separate mid-tier. Peak hours are 01:00-04:00 and 06:00-10:00 UTC, Mon-Fri; the engine uses peak prices to avoid overstating savings.

## Open-weight models, hosted on Groq
Source page: https://console.groq.com/docs/models
- openai/gpt-oss-120b: input $0.15 / output $0.60 — https://console.groq.com/docs/models — checked 2026-12-17
- openai/gpt-oss-20b: input $0.075 / output $0.30 — https://console.groq.com/docs/models — checked 2026-12-17
- Prompt caching (50% off cached input: 120B $0.075, 20B $0.0375): **UNVERIFIED on an official page.** Confirm at https://console.groq.com/docs/prompt-caching (figures came from a third-party price index quoting Groq's changelog).
- Batch (50% off): **UNVERIFIED on an official page.** Confirm at https://console.groq.com/docs/batch. Groq states the batch and cache discounts do not stack, and the engine models it that way.
- Note: Groq's Llama 3.1 8B and Llama 3.3 70B are listed as "Contact Sales" on the official page, so no public price exists to cite. GPT-OSS is used as the open-weight family. Groq's Qwen entries are preview models and are excluded.

## Not modelled (and why)
- Regional/data-residency uplifts (+10% on several providers), fast/priority tiers, long-context surcharges, fine-tuned model rates.
- Gemini and DeepSeek time-limited pricing: Gemini 3.x Flash promotional prices end 2026-12-31; those models are not in the table.
