# Unit economics

All numbers below are my assumptions, stated so they can be challenged. None are measured yet.

## What a converted customer is worth

- Average customer spend resold through Meterline: **$10,000 a month ($120,000 a year)**. This is the typical customer from the GTM target: a startup spending $2,000 to $30,000 a month.
- Customer pays 20% below list price. Meterline buys committed capacity from providers at about 30% below list (assumption). Gross margin = (0.8 - 0.7) / 0.8 = **12.5% of revenue**.
- Gross profit per customer: $120,000 x 12.5% = **$15,000 a year**.
- Average life 2 years (customers churn when prices fall or they build in-house): **LTV = $30,000 gross profit**.

## Customer acquisition cost by channel

Time is valued at $40 an hour. The funnel (assumption, B2B-conservative): visitor to completed report 30%, report to high-savings (over $1,000 a month) 15%, high-savings to call booked 8%, call to paying 20%. That is **0.072% of visitors becoming customers**, or 0.72 per 1,000 visitors. Each call also costs Meterline about 6 hours of follow-up: $240 per call, or $1,200 per customer at a 20% close rate.

| Channel | Effort (cost) | Visitors (assumed) | Customers | Acquisition cost | + sales time | Total CAC |
|---|---|---|---|---|---|---|
| Show HN | 10 h ($400) | 2,500 | 1.8 | $222 | $1,200 | **$1,422** |
| Reddit / HN replies | 40 h ($1,600) | 1,500 | 1.1 | $1,455 | $1,200 | **$2,655** |
| Direct messages | 20 h ($800) | 300, but 40% high-savings | 0.6 | $1,333 | $1,200 | **$2,533** |
| Share loop | about $0 | 0.3 per report | n/a | about $0 | $1,200 | **about $1,200** |

LTV to CAC is roughly 11 to 25 on paper, far above the usual 3. I would not trust that margin: visitor numbers are guesses and early customers will be harder to close.

## Conversion needed to be profitable

Say Meterline spends 60 hours a month ($2,400) on this plus $1,200 per customer closed. One customer brings $15,000 gross profit in year one, so break-even is **about 1 customer every 5 months**. In funnel terms that is roughly 280 visitors a month at the rates above (0.2 customers a month divided by 0.072%), or a report-to-call rate of about 1.2% (0.15 x 0.08).

## What would have to be true for $1M ARR in 18 months

I count ARR as billed capacity revenue, not gross profit. $1,000,000 / $120,000 = **about 8 customers at $10,000 a month** (or 20 at $4,000).

Working back at the rates above: 8 customers need ~11,000 visitors, ~3,300 reports, ~500 high-savings reports and ~40 calls. Over 18 months that is **roughly 600 visitors a month**, small for a tool people share.

What must be true:
1. **Meterline can actually buy capacity at 30% below list** and the gap survives provider price cuts (the biggest risk: list prices fell often in my research, which squeezes a flat 20% discount).
2. **High-savings visitors exist in this audience.** I only have evidence of low-spend users so far.
3. **Customers stay** for at least 18 months and expand.
4. **Trust holds.** Both interviewees would test before switching, so the call has to offer a pilot on a slice of traffic.

Gross profit at 8 customers is only $120,000 a year, so $1M ARR does not make Meterline profitable on its own. It proves the channel, and the gateway is the real business.

## The honest weak spot

I have not yet spoken to anyone spending over $5,000 a month. The next step is three conversations with that group, to test the 8% report-to-call and 20% call-to-paid assumptions, which everything else rests on.
