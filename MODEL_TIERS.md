# Model Tiers

BillShrink only recommends a cheaper model if it sits in a quality tier that meets the user's requirement for their task. This file explains how tiers are assigned, the source for every placement, and where judgment was needed.

## Method

1. **Basis: the Artificial Analysis Intelligence Index v5** (an independent leaderboard, launched 2026-10-27, with 60% private test questions). It is the only public score I found that covers almost every model in the table on one scale. Methodology: https://artificialanalysis.ai/methodology/intelligence-benchmarking
2. **Tier bands** (my judgment, applied uniformly):

| Tier | Meaning | Index score |
|---|---|---|
| 1 | Frontier | 58 and above |
| 2 | Strong | 45 to 57.9 |
| 3 | Efficient | 20 to 44.9 |
| 4 | Basic | below 20, or no score found and below a scored sibling. **Never recommended.** |

3. **Per-task thresholds** (`src/lib/quality.ts`): the worst tier accepted for each quality requirement and task.

| Requirement | chat | classification | summarisation | code | RAG | agentic |
|---|---|---|---|---|---|---|
| Must stay frontier | 1 | 1 | 1 | 1 | 1 | 1 |
| Good enough is fine | 2 | 3 | 2 | 2 | 2 | 2 |
| Cheapest that works | 3 | 3 | 3 | 2 | 3 | 2 |

## Placements and sources

Scores are the Artificial Analysis v5 Intelligence Index at the model's highest published setting unless noted.

| Model | Score | Tier | Source |
|---|---|---|---|
| Claude Fable 5.2 | 65 | 1 | https://artificialanalysis.ai/articles/gpt-6-3-astra-new-number-two-intelligence |
| GPT-6.3 Astra | 64 | 1 | https://artificialanalysis.ai/articles/gpt-6-3-astra-new-number-two-intelligence |
| Gemini 4 Neon | 61.5 | 1 | same article (62); https://llmleaderboard.com/benchmarks/artificial-analysis-intelligence-index (61.5) |
| Gemini 4 Carbon | 59 | 1 | https://www.tomshardware.com/tech-industry/artificial-intelligence/google-reveals-new-gemini-4-carbon-ai-model-narrowly-beating-claude-opus-5-5-frontier-ai-model-is-also-the-least-likely-to-hallucinate-benchmarks-claim |
| Claude Opus 5.5 | 59.1 | 1 | https://llmleaderboard.com/benchmarks/artificial-analysis-intelligence-index |
| GPT-6.2 Sol | 57.3 | 2 | https://llmleaderboard.com/benchmarks/artificial-analysis-intelligence-index |
| Claude Sonnet 5.5 | 54.2 | 2 | https://atlas.village.dev/benchmarks/aa-intelligence-index-v5-0 |
| Gemini 4 Hydrogen | 51 (high), 54 (xhigh) | 2 | https://artificialanalysis.ai/models/gemini-4-hydrogen |
| Claude Haiku 5.5 | 36.5 | 3 | https://llmlearner.com/rankings/aa-intelligence-index-v5-0 |
| DeepSeek Flash (V4.1 Flash) | 32.5 | 3 | https://atlas.village.dev/benchmarks/aa-intelligence-index-v5-0 |
| GPT-6 Luna | 27.9 | 3 | https://llmlearner.com/rankings/aa-intelligence-index-v5-0 |
| Mistral Large 4 | 25.3 | 3 | https://llmlearner.com/rankings/aa-intelligence-index-v5-0 |
| DeepSeek V4 Pro | 23.1 | 3 | https://llmlearner.com/rankings/aa-intelligence-index-v5-0 |
| Gemini 3.5 Flash-Lite | 12 | 4 | https://artificialanalysis.ai/models/gemini-3-5-flash-lite |
| Mistral Small 4 | 4.3 | 4 | https://llmlearner.com/rankings/aa-intelligence-index-v5-0 |
| GPT-OSS 120B (Groq) | 3.8 | 4 | https://llmlearner.com/rankings/aa-intelligence-index-v5-0 |
| GPT-OSS 20B (Groq) | no score found | 4 | Inferred: smaller sibling of GPT-OSS 120B (3.8) |
| Ministral 3 (3B) | no score found | 4 | Inferred: smaller than Mistral Small 4 (4.3) |

**Legacy models** (GPT-4.1, GPT-4o, GPT-4o mini, Claude Sonnet 4.6, Claude Haiku 4.5) can be chosen as the user's *current* model but are never recommended. They have no v5 score except Haiku 4.5 (7.4, https://llmlearner.com/rankings/aa-intelligence-index-v5-0), so their tiers are placeholders used only for display text.

**Provider guidance used as a cross-check:** Anthropic describes Haiku 5.5 as built for "classification, extraction, and routing" (https://platform.claude.com/docs/en/about-claude/pricing), which supports allowing tier 3 for classification.

## Where I had to use judgment

- **The index measures hard tasks.** It weights coding, knowledge work and agentic evaluations, not simple chat or tagging. So a model's index score is a *conservative* signal for easy tasks. I handle this with the per-task thresholds above (tier 3 is accepted for classification and "cheapest" chat), not by pretending the index scores classification directly.
- **Tier 4 is never recommended**, even for classification, because I found no public benchmark showing those models are reliable. Several tier-4 models (GPT-OSS, Mistral Small 4) may well do simple tagging fine, so BillShrink may understate savings for people willing to test them. I preferred understating to making an unsupported claim.
- **v5 penalises open-weight models.** Reports say open-weight models lost 12-16 points when v5 launched, partly because most of its test data is private (https://www.actuia.com/en/news/mistral-large-4-drops-from-38-to-25-on-new-artificial-analysis-index/). A different benchmark could place them higher. This is a known limit and is disclosed in the app.
- **Band edges are arbitrary.** Gemini 4 Carbon (59) and Claude Opus 5.5 (59.1) sit just above the tier 1 line; GPT-6.2 Sol (57.3) sits just below it. A one-point change in a source would move a model.
- **Scores come from third-party mirrors for most models.** Primary pages are artificialanalysis.ai; I confirmed Hydrogen, Flash-Lite and the Dec 2026 Fable/Astra/Neon numbers on Artificial Analysis pages, and the rest through sites that republish its leaderboard. Check these against https://artificialanalysis.ai before relying on them.
- **Reasoning effort matters.** Scores are at each model's highest published setting. Running a model at a lower setting scores lower (Gemini 4 Hydrogen: 54 at xhigh, 27 at low), so the real quality at the user's settings may be lower than the tier suggests. The app tells users to test on their own prompts.
