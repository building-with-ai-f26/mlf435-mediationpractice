# Sponsor Memo: RA Practice Scenarios

**Product:** [ra-practice.onrender.com](https://ra-practice.onrender.com/) · **Builder:** Matt (mlf435) · **Drafted:** Dec 9, 2026

## 1. Recommendation: MAINTAIN

Keep it running at near-zero cost for 30 days and test it with more RAs before investing. It works end to end for about a third of a cent a session, but the evidence of value is thin: few outside users, a tester who got stuck, and no outside check that the scores are fair.

## 2. Usage (PostHog, all time)

- **Visitors:** 43 (all traffic, includes my own testing). **Live app:** 58 workflow starts and 32 debriefs viewed (55%), from 4 accounts including mine. Two more testers used my account, so most starts are my own testing.
- **Outside testers:** one NYU RA finished unaided in about 6 minutes but got stuck building a plan. A second tester's 18-minute recording (before the plan fixes) also ended without one; I left it unpublished to protect their identity. The one published replay shows only a visitor reading the Product Page.

## 3. Costs

| Item | Actual | Notes |
|---|---|---|
| Build tokens (Claude Code) | $53.51 | $51.65 on Dec 6, plus $1.86 this session |
| API calls (OpenRouter) | $26.70 | $26.62 build and testing key, $0.08 live-site key |
| Cost per completed task | about $0.003 | $0.083 live-site key ÷ 32 debriefs |
| Hosting per month | $0 | Render, Neon and PostHog free plans |
| My hours | 27 | Builds 1 to 5 |
| **Total** | **about $80 and 27 hours** | |

## 4. What broke

- **Early API spend ran high** on one expensive model; I switched tools and added mock mode and call caps.
- **Graders disagreed** (one conversation scored 9, 13 and 11 of 15). A prompt fix made one grader harsher, so I dropped it. Code now decides nine questions; graders landed within 1 point over 20 scripted sessions.
- **People could not reach a plan** (the tester; simulated RAs 2 of 8). My 426 tests and 40-point scorecard measured grading quality, not this. A "Plan on the table" box raised it to 8 of 17, not yet retested with a real RA.

## 5. Risks and next 30 days

- **Security** (reproduced locally Dec 8, fixes unmerged): the per-IP limit can be bypassed with a forged `x-forwarded-for` header; `/api/chat` accepts arbitrary message roles and image links; anonymous transcript writes work when there is no database (the live app has one).
- **Operational and cost:** slow wake-up on the free instance; limits reset on restart; grading checks can be gamed. Calls are capped at 500 a day (about $0.13), and sign-in is limited to NYU Google accounts.

**Plan.** Days 1 to 7: merge the security fixes. Days 8 to 21: retest with the tester, then 5 RAs run two sessions each. Days 15 to 25: an experienced RA grades 5 transcripts. Days 26 to 30: decide. **Invest** if at least 4 of 5 RAs finish unaided, 3 return, and a human grader is within 2 points of the app. **Sunset** if RAs do not return.
