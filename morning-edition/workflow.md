# Morning Edition

I write *Ban Boring B2B*. A daily list of headlines leaves me with the most time-consuming bit of the job. Which story is worth an opinion, and what can I add from my own experience?

I set up a recurring Claude task to put those questions on the page. The **14 December 2026** run produced an HTML magazine and **ten PNG cards** for review.

## How an edition comes together

1. **Find candidates.** Look for recent campaigns, launches, product decisions and shifts in customer behaviour. Check the original link and publication date. Prefer the previous 36 hours for news.
2. **Pick ten stories.** Give each a job. Some invite a marketing observation. Others prompt me to recall a decision and what happened. One slot is just for fun.
3. **Make the angle explicit.** Each record has a source, date, headline, summary and suggested angle. An observation needs a verdict and an implication. A personal story starts with a question I have to answer.
4. **Produce the issue.** Structured JSON goes to a Python renderer for the HTML magazine. Playwright and Chromium render the image cards.
5. **Make the editorial call.** I check the evidence, decide what I agree with and choose what to write. A generated prompt can’t supply a memory or a result.

## A fictional example

**The story**  A scheduling app has replaced its “Book a demo” button with a sample shift planner.

**Card headline**  *Let me fix Friday’s roster before I meet your sales team.*

**My angle**  The person handling a last-minute absence may have five minutes to test a fix. A meeting invitation creates a second scheduling problem.

**What I’d ask the team**  Are more people publishing their first roster? Have qualified demo bookings changed?

**Before publication**  This is a made-up example. For a real edition I’d verify the launch, date and original source before including it. Any claim about performance needs its own evidence.

This walkthrough describes my editorial system. It leaves out the private Claude workspace, original publications and production scripts.

[Back to the projects](../README.md)
