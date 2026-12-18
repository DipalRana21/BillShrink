# Customer Conversations

Three voice calls with developers who pay for LLM APIs. Names are withheld at their request; each person is identified by role and experience. Quotes are taken from my notes of the call.

---

## 1. Full-stack developer (about 1 year of experience)

**Company stage:** personal and smaller projects
**Approximate monthly LLM spend:** $10-30
**Stack:** mostly OpenAI (chatbot features, content generation, AI inside web apps), sometimes Gemini

He picked GPT models first and only later looked at cheaper options. He knows what prompt caching and batch pricing are but has implemented neither. He checks cost in the provider dashboard.

**Quotes**
- "Initially, I chose GPT models because they were popular, easy to integrate and had good documentation."
- "Just showing a 40% saving without proper comparison wouldn't convince me."
- "My biggest concern would be security, especially if it requires access to API keys or private prompts."
- "I'd prefer something simple and transparent."

**Most surprising:** his model choice was driven by popularity and docs, not price or quality, and he understood caching well enough to explain it but still had not turned it on.

**What it changed in BillShrink:** the tool never asks for API keys, and a visible "what we do and don't see" note sits next to the input box (prompts are used only to fill the form and are not stored). Every recommendation now carries a "test this on your own prompts first" note. I also kept the flow to one input screen and one results screen.

---

## 2. Backend developer (about 1.5 years of experience)

**Company stage:** small applications (stage not stated)
**Approximate monthly LLM spend:** $30-80
**Stack:** OpenAI and Gemini, for document processing, text extraction, summarisation and backend workflows

He weighs price, quality, latency and reliability, and says he revisits the choice when cheaper models appear. He tracks usage through provider dashboards only.

**Quotes**
- "There's no point using an expensive model for a task that a smaller one can handle equally well."
- "I'd need to see a proper benchmark using identical prompts across different models."
- "Ideally, I'd like to track usage at the individual API request or feature level so I can identify which part of the application is consuming the most money."
- "Data privacy would be my first concern."

**Most surprising:** he already believes in the "smaller model" idea, yet his visibility stops at the whole-account dashboard, so he cannot tell which feature is the expensive one.

**What it changed in BillShrink:** the per-line breakdown became the centre of the results page, so each feature gets its own cost and its own recommendation. Prices show the date they were last checked and link to the official page. A "tell me when prices drop for my stack" signup is the main option for people with little to save.

---

## 3. Cloud / DevOps engineer (about 1.2 years of experience)

**Company stage:** team using LLMs for internal automation (stage not stated)
**Approximate monthly LLM spend:** $50-100
**Stack:** mostly OpenAI, occasionally Gemini, for log analysis, summarising technical documents and a few AI features

His team moved to look at alternatives as usage grew. He sees log analysis as a natural fit for batch pricing but has not optimised caching or batch yet.

**Quotes**
- "I'd want to know whether that saving is calculated using our actual usage patterns or just standard pricing."
- "I think it's important to review model choices periodically rather than sticking with one provider."
- "I'd ideally like to have a centralized dashboard where we can monitor usage across different providers instead of checking each one separately."
- "I also wouldn't want another monitoring tool that adds complexity without providing much value."

**Most surprising:** his first question about a savings number was where it came from, and his team has several providers to check separately.

**What it changed in BillShrink:** a "How we calculated this" section lists every assumption (cache hit rate, routing share, the flat 20% Meterline discount, the order the levers are applied). A report can hold several lines across different providers, so one page covers the whole stack.
