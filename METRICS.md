# Metrics

BillShrink is a lead-generation tool that most people use two or three times a year, when a bill or a price change makes them look. Daily active users would measure the wrong thing.

## North Star: qualified reports per week

**A qualified report is one that shows at least $1,000 a month in savings and has an email saved.**

Why this one: it is the unit that turns into Meterline revenue, since only those visitors can become call requests. It rewards getting the right people (high spenders) to finish the tool and leave contact details, and it cannot be inflated by bounced traffic or by a flood of small, efficient users.

## Three input metrics

1. **Report completion rate** (visitors who get results, divided by visitors). Target 30%. It measures whether the form and the AI intake are easy enough. It is where most visitors are lost.
2. **High-savings share** (reports at or above $1,000 a month in savings, divided by all reports). Target 15%. It measures whether we are reaching the right audience, not just any audience.
3. **Shared-link visitors per report** (new visitors who arrive on a shared `/r/` link, divided by reports created). Target 0.3 or more. It measures the growth loop: below that, the tool depends on paid effort.

A guard metric: **AI intake success rate**, the share of intake attempts that fill the form without falling back. If it drops, the easiest way into the tool is broken.

## What I would instrument first

Everything already stored (reports, leads, savings, verdict, call and alert flags) comes from the database with no new code. To add, in order:

1. **View counts on shared reports.** A counter incremented when a `/r/` page loads, which gives metric 3.
2. **Intake events:** attempted, succeeded, fell back, and which reason.
3. **Visitor to report funnel:** page view, first field edited, calculate clicked, results shown.
4. **Referrer on the first visit**, to know which channel each report came from, which feeds the CAC table.

No personal data goes into events. Savings are recorded in bands, not exact figures.

## The number that would make me change direction

- **Completion under 15% after the first 1,000 visitors:** stop promoting and fix the form first. Test shortening it to three fields.
- **High-savings share under 5% after 300 reports:** the audience is wrong. Stop posting where hobbyists are and go to places where teams with real bills are.
- **Under 3% of high-savings reports asking for a call:** the Meterline step is wrong, not the traffic. Test a lower-commitment offer, such as a free audit of one workload.
- **Under 0.1 shared-link visitors per report after 300 reports:** the share loop has failed. Redesign the preview image and the prompt to share before adding anything else.
