# Sprint 011 Architect briefing

## Where things stand

Teams can explain how the Q1 disruption and investment choices contributed to their published results. When entering allocations from Q2 onward, they can see the preceding published counts. The instructor can present both teams' performance after Q6 publication. The updated experience passed local checks. The operator reported completing a private HTTPS rehearsal in approximately two hours.

## Executive summary

- **Business outcome** — Teams can separate the disruption, immediate investment contributions and spending in the Q1 map, then see their last published allocations while deciding. The instructor can present Q1–Q6 trends beside the exact tables and official standings.
- **Current focus** — Observe whether teams can use the updated views unaided and complete the full facilitated session in about 120 minutes.
- **What is proven** — The Node suite and both Chrome harnesses passed. Local checks reconciled all six Q1 KPI rows, five prior allocation counts and 96 chart values, and verified role and publication boundaries.
- **What is not live** — Pilot invitations remain pending detailed live timing, access and isolation evidence, and individual trade-off assessments.

## Readiness signals

| Signal | Status | Evidence |
| --- | --- | --- |
| Q1 map and previous allocation counts | passed | Four allocation cases reconciled with the engine and published records. Counts included zeros and stayed tied to the correct team and prior published quarter through draft edits and refresh. |
| Instructor trends and publication boundaries | passed | Eight charts matched 96 plotted values to published results and exact tables. Three authenticated roles verified resolved and published states, sign-out and credential switching. |
| Timed private HTTPS rehearsal | attention | The operator reported approximately two hours total. Exact phase and review timings, live access and isolation evidence, and both teams’ separately timed unaided explanations remain unconfirmed. |

## Validation / test status

**Tests:** 23 passing, 0 failing.

- `node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts` exited 0 on Node v24.22.3, with zero skipped or cancelled. The Builder used approved sandbox escalation for the disposable loopback server. The controller independently reran the suite.
- `CODEX_PLAYWRIGHT_CORE=/home/josepetrone/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core/index.mjs CHROME_PATH=/usr/bin/google-chrome node tests/sprint-010-browser.mjs` exited 0 in Chrome 158.0.8127.88 with three isolated role contexts.
- `CODEX_PLAYWRIGHT_CORE=/home/josepetrone/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core/index.mjs CHROME_PATH=/usr/bin/google-chrome QUALITYEDGE_SCREENSHOTS_DIR=/tmp/qualityedge-s011-builder node tests/sprint-011-browser.mjs` exited 0 in the same Chrome version. The controller independently reran the harness with the same result. The Builder inspected the draft and Q1 review at 390 pixels and the chart layouts at 1440 and 390 pixels.
- `node --check src/pilot-view.js`, `node --check tests/sprint-011-browser.mjs`, and `git diff --check` exited 0. The repository has no configured build, static type-check or lint command.

## Evidence

- With equal $20,000 spending, two complaint blocks raised Q1 satisfaction from the disruption-only 64 to 70. Two delayed blocks left satisfaction at 64. Both decisions reduced margin from the disruption-only 10% to 6%. A mixed fixture reached 67 with one complaint block. The zero-spend fixture confirmed the disruption-only values across all six measures. The browser reselected Q1 after Q6 to verify the published breakdown.
- The Q2 and Q3 forms displayed the preceding own-team publication for all five categories, including zeros and a change between quarters. Local checks covered keyboard and touch at 390 pixels, refresh and a draft edit.
- The full instructor projection matched eight charts and both exact tables across six quarters. Fixtures included a $40,000 operating loss, a negative margin and a flat productivity series. Separate role contexts checked full team projections before and after releases, including when results had been resolved but withheld, with additional refresh, sign-out and credential switching checks. The Sprint 010 regression covered standings, examples, team ISO learning links and credential revocation.
- The visual check identified a clipped productivity tick label. The Builder shortened the tick to its numeric value, placed the unit in the chart caption and verified that all tick labels fit within the chart.
- The [facilitator runbook](../docs/FACILITATED_REHEARSAL.md) preserves the owner and instructor readiness criteria and keeps timed live observations separate from browser automation. The December 4 operator reported six completed quarters in approximately two hours and both teams discussing their ISO 9001 reflections and related clauses for each quarter. Exact timings and independently scored trade-off explanations remain unconfirmed.

## Plan corrections

None. The approved scope held with no roadmap drift.

## Flight record

**Class** — Critical. Published team decisions and results feed the presentation changes. Baseline HEAD and local origin/main were `6d7d1f6`. Team details remained scoped to the team and instructor. Charts displayed both teams only in the instructor view after Q6 publication. The applied blueprint records the underlying data paths and discriminating fixtures.

**Plan decisions** — 1 of 3. A fresh Architect passed the exact Builder plan before code changes.

**Inspection decisions** — 1 of 3. A fresh Architect passed all five acceptance criteria after reviewing the implementation and evidence.

No findings or deferred advisories were recorded. No residual risk was formally accepted.

## Recommended next Architect action

- **Do** — Complete the missing live evidence for role isolation, publication timing, each team’s unaided four-part trade-off explanation, and individual, review-block, phase and exact session durations. Record existing evidence and repeat affected checks where needed.
- **Owner** — Project owner and instructor.
- **Decision** — Apply the facilitator runbook criteria before inviting pilot participants.
