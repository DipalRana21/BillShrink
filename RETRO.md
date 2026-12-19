# Retrospective

> Drafts based on what actually happened in this build. Edit every answer so it is in your own words and matches your memory. Answer 3 and the ratings in answer 5 need your own input.

## 1. The hardest bug

After the form and results page worked, the page threw a React hydration error in the browser and terminal. I suspected the saved-form code first, because it reads browser storage. Reading the stack trace, it pointed to a function that built a line id using `Date.now()`. That function ran while the page first rendered, so the server and the browser each produced a different id, and React refused to reuse the server HTML. I fixed it by giving the first line a fixed id and creating random ids only inside click handlers, which run after the page has loaded. I then added a test that renders the form twice and checks the HTML is identical, so the bug cannot quietly return. Fixing it exposed a second bug: the new random ids were 41 characters and my schema allowed 40, which would have broken the Calculate button for any added workload. A browser-style test caught that one. Later, `npm run lint` also flagged saving state inside an effect, which I replaced with a pattern that reads browser storage as an external store.

## 2. A decision I reversed

I first placed models into quality tiers by their size and brand. The engine then recommended an open-weight model for a GPT-4o chat bot and showed savings of 98.7%, which looked too good to be true. I searched for independent benchmark scores and found that those models scored near 4 on the Artificial Analysis index, far below what I had assumed. I reversed the placement: tiers are now assigned from index scores, and a new "basic" tier is never recommended. The same example now recommends Gemini 4 Hydrogen for chat and Claude Haiku 5.5 for tagging, with a smaller and more defensible saving. Two of my customer conversations had warned that a big number without a real comparison would not be trusted, which is what made me stop and check.

## 3. How the intake prompt evolved

> Write this from your own testing. Paste one real input that gave a bad result (for example a one-word description, a non-English one, or one that tried to give the model orders), what the first prompt did with it, the exact change you made, and what happened after. 150 to 400 words. Your results go in `PROMPTS.md` too.

## 4. How I used AI coding tools

I used Claude (in claude.ai) throughout: for reading the brief, the architecture, most of the code and tests, the pricing and benchmark research, and the first drafts of the docs. I ran everything myself, set up GitHub, Vercel, Supabase, Brevo and Gemini, deployed it, tested it in the browser and reported the errors back (the hydration error and the lint failure). I did not trust AI output for prices and benchmark scores without a source, which is why every price links to an official page and three prices are marked unverified. The AI was wrong more than once: it first placed open-weight models in a tier their scores did not support, and a break-even figure in `UNIT_ECONOMICS.md` was off by a factor of ten until a recheck caught it. I want to be clear that those two catches came from re-checking the AI's own work, not from me spotting them first. The customer conversations are my own notes from real calls.

## 5. Self-rating (1 to 10)

> Set honest numbers and write one sentence of your own reasoning for each. These suggestions are a starting point, not an answer.

- **Discipline:** __ / 10. Why: ...
- **Code quality:** __ / 10. Why: ...
- **Design sense:** __ / 10. Why: ...
- **Problem-solving:** __ / 10. Why: ...
- **Product thinking:** __ / 10. Why: ...
