# Job Finder | When should a digest go out?

**[Run Job Finder](https://whyhireangela.com/portfolio/job-finder/)** · Change Launch Manager to **Open** and run the digest. Then try **Still waiting**. The browser runs the sample workflow’s JavaScript with fictional listings and sends no email.

Collecting listings and sending an email can fail independently. I wanted my job tracker to preserve the work it had already done, flag uncertain listings and respect decisions I had made by hand.

## What I built (aka my robot army)

My system checks eight job sources four times a day and sends one morning shortlist. Claude helps me tailor my résumé for each application. The [browser demo](https://whyhireangela.com/portfolio/job-finder/#demo) focuses on duplicates, manual review and the decision to send. It uses [sample workflow code](workflow.js) and fictional roles. It skips live searches, AI scoring, résumé changes and delivery.

## Run the sample in n8n

Import [job-finder-demo.json](job-finder-demo.json) into a **new** n8n workflow and run it manually. Inspect **Preview digest**. You can also run the JavaScript checks locally with Node.js 24 from this folder.

```sh
node --test workflow.test.mjs
```

| Input | Outcome |
| --- | --- |
| Two copies of a content role | One listing ready to review |
| One campaign role with unclear location eligibility | One listing for manual review |
| One declined role, one application and one hold | Three listings withheld |

The sample has no external connections, credentials, schedule or send step. It uses the original collection receipt reader, including the MIT-licensed LZ-String library, with a simplified handoff check and fictional inputs. The preview groups rows by a sample ID. The live system also has to reconcile identities across sources. The tests execute the Code node logic in Node.js with simulated n8n inputs.

## Why the receipt matters

The collector writes a summary when it has finished. The next stage checks the run ID, validates the count and rejects corrupt or oversized summaries. A previous run’s receipt can’t trigger today’s digest. In this demonstration a pending receipt stops the workflow. The live version polls for up to 30 minutes.

## What the run records showed

| Date in Melbourne | Evidence | Interpretation |
| --- | --- | --- |
| 10 Dec 2026 | One live run collected 1,796 listings after changes to source handling. Five assessments were processed. | A broken response should affect one listing. Rate-limited work can wait for another batch. Collection volume alone says little about fit. |
| 16 Dec 2026 | Collection recorded 1,734 listings. The notification runner stopped before sending. | A completed collection needs a separate delivery check. |
| 17 Dec 2026 | The next morning’s scheduled run collected 1,725 listings. The email service accepted a digest with five manual reviews. | Delivery resumed. The underlying cause of the earlier interruption remained unconfirmed. |

These are summaries of selected runs. They omit live tracker links, message identifiers, individual applications and operational logs.

[All projects](../README.md)
