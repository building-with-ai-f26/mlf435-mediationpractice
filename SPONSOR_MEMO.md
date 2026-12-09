# Sponsor Memo: RA Practice Scenarios

**Product:** [RA Practice Scenarios](https://ra-practice.onrender.com/) · [Product Page source](docs/index.html) · **Builder:** Matt (mlf435) · **Drafted:** Dec 9, 2026

## 1. Recommendation: MAINTAIN

Keep it running at near-zero cost for 30 days and test it with more RAs before investing. It works end to end and a session costs about half a cent. But the evidence of value is one unassisted tester, who got stuck, and no outside RA has judged whether the scores are fair.

## 2. Usage

| PostHog | Count |
|---|---|
| Visitors, all time (active users, all traffic, may include my own testing) | 43, across 61 browsing sessions |
| Last 7 days (read Dec 8) | 13 browsing sessions, 18 pageviews |
| Workflow starts (`session_started`, live app) | 58, by 4 accounts |
| Workflow completions (`debrief_viewed`, live app) | 32, by 4 accounts (55% of starts) |

PostHog counts accounts, not people: 4 signed-in accounts have used the live app, including mine. Two further testers used my account, so their sessions are counted under me. Most of the 58 starts are my own testing.

- **Outside user:** one NYU RA finished a whole session without help in about 6 minutes, and got stuck developing a plan. A fix shipped afterwards; they have not retried it.
- **Replay** ([39 seconds, Dec 9](docs/screenshots/replay-2026-12-09-product-page.mp4)): a visitor reading the Product Page. They scroll to the Launch Ops section and select text, and never open the app or the demo. No recording of an RA mediating exists, so the replays show readership, not use.
- **Tester session recording** (Dec 9, about 18 minutes, not published because it shows the tester's name): two sessions on the version before the Build 5 plan fixes. The tester used all 15 messages in the second one without reaching a plan, and the app flagged "a solution came before both felt heard". That is the problem the plan box targets, so this recording is a baseline, not a test of the fix. Retesting on the new version is the first item below.

## 3. Costs

| Item | Actual | Notes |
|---|---|---|
| Build tokens (Claude Code) | $51.65 | `/cost` report, Dec 6. Later work not included |
| Runtime and API (OpenRouter) | about $30 or more | Mostly build-time testing, largely an expensive Kimi run. Not real user traffic |
| Cost per completed task | about $0.005 | Model calls for one session; excludes build cost |
| Hosting per month | $0 | Render free instance (sleeps when idle) |
| My hours | 27 | Builds 1 to 5: 8, 6, 5, 3, 5 |
| **Total to date** | **about $82 and 27 hours** | |

Spending is bounded: 500 AI calls a day (about $0.13), and the live key has only $5 of credit.

## 4. Failures

| What broke | Diagnosis | Recovery |
|---|---|---|
| About $30 of API spend, mostly on Kimi | Noticed the bill; the cache had not been cleared | Moved coding to Claude Code; added mock mode and call caps |
| Three graders scored one conversation 9, 13 and 11 of 15 | Compared per-question answers. A prompt fix made one grader far harsher | Dropped it. Code now decides nine questions; graders landed within 1 point over 20 scripted sessions |
| People struggled to reach a plan | The tester, plus simulated casual RAs (2 of 8 reached one) | Added a "Plan on the table" box: 8 of 17. Small sample, not retested with the RA |
| An earlier trust fix was missing from a merged pull request | Found while checking the plan change | Shipped it with that change |
| Security review found five issues | Agent review on a local server, plus two-account tests live | Access control and rate limits held. Some fixes never merged (below) |

**What the checks caught and missed:** the 426 offline tests and the 40-point scorecard caught grader disagreement, filler replies and the security findings. They measure grading and output quality, not whether a person can reach a plan; a real RA found that, and the plan box is the response.

## 5. Risks and next 30 days

**Operational:** the free instance can take a minute to wake; limits reset on restart; grading checks are word patterns an RA could game; residents sometimes accept plans that miss a stated need.

**Security** (the first three reproduced locally on Dec 8):
- The per-IP limit can be bypassed by changing the `x-forwarded-for` header. Not tested on Render.
- `/api/chat` accepts arbitrary message roles and image links from a signed-in user.
- With live AI off and no database, transcripts can be written without sign-in. The live setup uses a database, which requires sign-in.
- No Content-Security-Policy; stored script injection is untested live. RAs could type real residents' details.

**Cost:** low while the caps hold. A few accounts could use up the daily cap and lock others out.

| Days | Plan |
|---|---|
| 1 to 7 | Merge the three security fixes; confirm the sign-in domain limit in Render |
| 8 to 21 | Retest with the tester on the new plan fixes, then 5 RAs each run two sessions |
| 15 to 25 | One experienced RA or supervisor grades 5 transcripts by hand; compare with the app |
| 26 to 30 | Decide |

**Invest** if at least 4 of 5 RAs finish unaided, at least 3 return for a second session, and the human grader is typically within 2 points of the app. **Sunset** if RAs do not return or the scores do not match human judgment. Voice and new scenarios wait for that decision.
