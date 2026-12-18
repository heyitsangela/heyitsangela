# Which articles help a buyer take the next step?

**[Explore the monthly report](https://whyhireangela.com/portfolio/content-metrics/report/)** · [Open the framework and calculator](https://whyhireangela.com/portfolio/content-metrics/)

I built a reporting framework to bring content into the growth conversation. I wanted the team to see which pages attracted readers, which led to enquiries and where the evidence ran out.

This interactive adaptation uses a fictional scheduling product. All figures, pages and recommendations are illustrative. It runs in your browser with no account connections.

![Monthly report showing four metrics, a page ranking and three next steps](report/preview.jpg)

## Try a decision

Select **June 2026** and compare **Sessions** with **New contacts**. The planner guide draws more than twice the traffic of the holiday cover template. The template brings in more new contacts. Which would you promote before the next long weekend?

Switch to **May 2026** to see how the recommendation changes. Each month has three suggested actions and a tracking gap to investigate.

## From a scheduled task to a team update

I set up a monthly Codex workflow to review the previous full month, check source totals and prepare different versions of the findings for marketing and leadership. A separate check helped flag overdue reports.

In the demo, select **GA4**, **HubSpot** or **Combined**. Switch between the dashboard, Slack draft, leadership brief, marketing update and sample run log. See which conclusions each source supports and what still needs to be checked.

The public version uses local JavaScript and invented data to illustrate those outputs. It has no scheduler, private prompts, connected accounts or message delivery.

## Can these numbers go to leadership?

Choose **Content Metrics QA** in the report. Select **June 2026**, **Combined**, **HubSpot contacts** and **Same total, different rules**. Both systems say 113. One counts newly created contacts and the other counts everyone with activity. Try the fix and see what changes.

The [QA checks](report/qa.js) compare dates, counting rules and totals. You can also try a missing export or a mismatch. The exercise leaves the dashboard and message drafts unchanged.

## What I measure

- **Google Analytics 4** tracks landing-page sessions and the share of sessions with a click on the main call to action.
- **HubSpot** separates form submissions from new contacts so a repeat enquiry doesn’t inflate contact growth.
- **Revenue attribution** stays unknown until contacts can be reliably linked to deals.

## Run locally

Open [report/index.html](report/index.html) in a browser. [report.js](report/report.js) contains the sample records, calculations and month-specific commentary. March is the baseline for April. Rankings and totals update with your selections.

Open [index.html](index.html) to see the reporting framework and experiment with the calculator.

[All projects](../README.md)
