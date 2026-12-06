# Sprint 012 Architect briefing

## Where things stand

Teams can compare their prior published allocations with their current draft and follow the size, timing and cost of modeled contributions in the published review. After Q6 publication, the instructor can revisit the same Learning Insights as either team. Local verification passed and the live readiness decision remains pending.

## Executive summary

- **Business outcome** — Teams can compare block counts in the form and connect purchases to modeled amounts and observed outcomes. The instructor can use each team's published reflections while leading Final Debrief.
- **Current focus** — Capture the remaining live rehearsal evidence and assess whether teams can explain a trade-off unaided.
- **What is proven** — All 23 Node tests and three Chrome harnesses passed. Local checks covered the mock-up layout, numeric effect cases, team/instructor parity, publication and role boundaries, and regression coverage for Q1, instructor charts, tables, standings and decision examples.
- **What is not live** — Pilot invitations remain pending the owner and instructor readiness decision backed by detailed timing and individual explanations and live access and isolation evidence.

## Readiness signals

| Signal | Status | Evidence |
| --- | --- | --- |
| Allocation form and quantitative results | passed | Desktop and 390 px layouts and six-quarter role flows passed. Fixtures reconciled adjacent process decisions, mixed labor effects, satisfaction clipping, zero spend and Q7. |
| Instructor Learning Insights and release boundaries | passed | Isolated role checks compared content for both teams and confirmed the Q6 release boundary and access cleanup. |
| Timed private HTTPS rehearsal | attention | The operator reported about two hours. Full timings, live access and isolation, and both teams’ timed unaided explanations remain pending. |

## Validation / test status

**Tests:** 23 passing, 0 failing.

- `node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts` exited 0 on Node v24.22.3 for the Builder and independent controller on disposable loopback sessions, with zero skipped and zero cancelled.
- With `CODEX_PLAYWRIGHT_CORE=/home/josepetrone/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core/index.mjs` and `CHROME_PATH=/usr/bin/google-chrome`, `node tests/sprint-010-browser.mjs`, `node tests/sprint-011-browser.mjs` and `node tests/sprint-012-browser.mjs` all exited 0 in Chrome 158.0.8127.88. The controller's initial parallel attempts for the existing harnesses timed out waiting for the credential field. The Builder runs and the controller's sequential reruns passed.
- `node --check src/pilot-view.js`, `node --check tests/sprint-011-browser.mjs`, `node --check tests/sprint-012-browser.mjs` and `git diff --check` exited 0.

## Evidence

- Local Chrome checked both teams’ Q2–Q6 previous allocations, explicit zeros, a mobile touch and keyboard edit, and refresh. Visual review covered the allocation and instructor views at 1440 and 390 pixels and the quantified team review at 390 pixels. The focused run captured screenshots under `/tmp/qualityedge-s012-builder`.
- In Q2, two prior process blocks contributed 4.00 delivery percentage points and reduced nonconforming transactions by 10,000 PPM. They cost $20,000 in Q1. The one Q2 process block cost $10,000 and was scheduled for Q3. The Q2 modeled training and technology productivity contributions were +0.05 and +0.09 transactions/hour. The Q4 five-block complaint contribution was +10.50 satisfaction points after clipping, with an actual published score of 100.
- Chrome checked resolved/unpublished and published states with complete own-team and shared projections. It matched each team's Learning Insights with the instructor’s selection across different Q1 choices, a zero-spend round and a scheduled Q7 effect. It checked credential switching and cleanup on access loss. Existing regressions cover the Q1 breakdown, 96 chart values, exact tables, standings, discussion prompt and example selection.
- In the separate December 4 private HTTPS rehearsal, the operator reported completing six quarters in about two hours and both teams discussing their reflections and clauses. Precise phase and publication times, the session and full review-block elapsed times, live access and isolation, and each team's separately timed, unaided explanation of its investment, timing, observed KPI change and financial consequence still need evidence. [Facilitator runbook](../docs/FACILITATED_REHEARSAL.md#sprint-012-follow-up)

## Plan corrections

The plan review added an explicit commitment to separate automated evidence from live reports, carry forward the unobserved readiness checks and record the critical flight reviews. The amended plan held with no roadmap drift.

## Flight record

**Class** — Critical. Quarterly reflections contain private decisions. Baseline HEAD and local origin/main were `e20f640`. Team records remained within own-team publications and the existing instructor projection. The instructor selector uses published inputs only after the existing Final Debrief gate. Applied calculations reuse the unchanged versioned resolver.

**Plan decisions** — 2 of 3. A fresh Architect passed the exact amended plan before implementation.

**Inspection decisions** — 1 of 3. A fresh Architect passed the implementation and confirmed the close-out plan. The live evidence and readiness criteria are recorded separately.

| Finding | Severity | Status | Disposition |
| --- | --- | --- | --- |
| PLAN-001 | Blocker | Resolved | Plan now separates local evidence from operator reports and names remaining readiness checks and flight-record fields. |
| INSPECT-001 | Advisory | Deferred | The 390 px published-quarter label and select wrap onto separate lines. They remain associated and fit inside the viewport. |
| INSPECT-002 | Advisory | Deferred | The focused harness does not force a changed instructor polling response with an active selection. Code inspection confirmed the selection is restored by stable team ID and quarter when rebuilding the view. |

No residual risk was formally accepted.

## Recommended next Architect action

- **Do** — Complete live timing for all phases, publications, the full review block and the exact session. Document access and isolation on the three rehearsal computers and time both teams separately as each explains its investment choice, effect timing, observed KPI change and financial consequence without prompting.
- **Owner** — Project owner and instructor.
- **Decision** — Apply the existing facilitator runbook criteria before inviting pilot participants.
