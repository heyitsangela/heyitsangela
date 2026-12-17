# Steady | What should a block actually do?

**[Try Steady](https://heyitsangela.polishedjam8.chatgpt.site/steady/)** · As Maya, like Noah and choose **Say hello**. Switch to Noah and open **Messages** to reply. This browser version uses the same rules with fictional profiles. Reload to reset your changes.

After I wrote about a dating app, people described seeing someone again after blocking them. I wanted to turn that frustration into a rule precise enough to test.

**If Maya blocks Daniel, neither should be able to find or message the other.** If a moderator links a replacement profile to Daniel in the demo, the block should still apply.

![Steady V2 discovery screen with two fictional profiles and Maya’s preferences](preview.jpg)

## How I got from comments to a prototype

I used AI to help organise **703 captured comments and replies** from one LinkedIn discussion, including 258 replies of my own. The thread gave me product questions to explore. It was a self-selected conversation with repeat contributors, so I wouldn’t use the count to estimate demand.

I prioritised the controls a person should be able to rely on, then iterated on the interface and copy. The prototype lets someone try both sides of a conversation and follow a report through a simulated moderator review.

| Concern | Decision | What the tests check |
| --- | --- | --- |
| Someone returns after being blocked | Apply the block in both directions to a known identity | The linked replacement is excluded. Other profiles remain available. |
| The app ignores a preference when options run out | Show an empty list | The age limit stays put when the last candidate is passed. |
| A match sends an unwanted photo | Ask the recipient first | The recipient can withdraw permission. |
| A report seems to disappear | Keep case context and show updates | A moderator response appears on the case timeline. |

## Explore the prototype

Start with Maya and send Noah a like. Switch to Noah to reply. Try blocking Daniel, then switch to the demo moderator and simulate a linked replacement account. Return to Maya to see which profiles remain available.

The [interface](app/page.tsx), [API](app/api/demo/route.ts), [rules](lib/model.ts) and [tests](tests/model.test.mjs) are included. All members and conversations are fictional. The portraits are AI-generated. Identity links are simulated, and role switching is a demo control. Use fictional data only. The local setup below includes the database and API.

## Run locally

Use Node.js 24 and pnpm 11.25.0 in this folder. Run the model tests on their own with `node --test tests/model.test.mjs`.

```sh
pnpm install --frozen-lockfile
pnpm build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_demo_spaces.sql
pnpm start
```

Open the local URL printed by Wrangler. In a second terminal in this folder, check the API with the command below. Change the port if Wrangler chose a different one.

```sh
STEADY_TEST_URL=http://127.0.0.1:8787 node tests/http-smoke.mjs
```

The smoke test creates its own demo session and checks persistence, concurrent writes, photo permission, blocking, reports and moderator responses. The app stores local state in a Cloudflare D1 development database.

[All projects](../README.md)
