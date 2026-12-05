# Sprint 010 Architect briefing

## Where things stand

The updated quarterly review and instructor debrief are implemented and verified locally. The owner and instructor still need to assess an updated timed rehearsal before inviting pilot participants.

## Executive summary

- **Business outcome** — Teams can explain a decision's timing, distinguish modeled contributions from observed performance, and connect all seven measures to quality-management practice. The instructor can present the official standings and compare the teams' six published quarters.
- **Current focus** — Rehearse the updated review and debrief on three computers over private HTTPS and gather each team's timed trade-off explanation.
- **What is proven** — All 23 Node tests passed. Three isolated browser contexts verified the separate team and instructor views, Q1 and Q6 publication boundaries, all 12 productivity readings, clause links, and the debrief evidence.
- **What is not live** — The updated timed private HTTPS rehearsal and pilot invitations remain pending. The 2015 edition serves as the labeled pilot teaching reference.

## Readiness signals

| Signal | Status | Evidence |
| --- | --- | --- |
| Quarterly learning and timing | passed | Local tests distinguished current purchases from prior-quarter effects, verified all seven clause links, and checked the zero-investment prompt after refresh. |
| Publication and debrief privacy | passed | Three authenticated contexts verified both release boundaries, private detail and credential cleanup. |
| Timed private HTTPS rehearsal | attention | The owner and instructor still need elapsed timings and separate first-attempt trade-off observations on the updated experience. |

## Validation / test status

**Tests:** 23 passing, 0 failing.

- `node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts` exited 0 on Node v24.22.3, with zero skipped or cancelled. Local loopback used sandbox escalation.
- `node --check src/pilot-view.js`, `node --check tests/sprint-010-browser.mjs`, and `git diff --check` exited 0. The repository has no configured build, static type-check, or lint command.
- `CODEX_PLAYWRIGHT_CORE=/home/josepetrone/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core/index.mjs CHROME_PATH=/usr/bin/google-chrome QUALITYEDGE_SCREENSHOTS_DIR=/tmp node tests/sprint-010-browser.mjs` exited 0 in Chrome 158.0.8127.88. The Builder and flight controller reran the browser check after the inspection correction.

## Evidence

- The fixtures replicate a drop in productivity despite greater training purchases in Q3. Cedar dropped from 2.33 to 2.13 transactions/hour and Maple from 2.50 to 2.08. Their Q3 training applied in Q4. All 12 published productivity readings agreed with the team and instructor views.
- The browser verified all seven learning links, an immediate complaint reflection, a delayed training reflection, and grounded zero-spend reflections in Cedar Q5 and Maple Q4. Reselecting Maple Q4 after a refresh restored the same decision-grounded prompt. The clause titles, paraphrases and sources are documented in [validation](../docs/VALIDATION.md#iso-90012015-teaching-sources).
- The instructor compared exact Q1–Q6 values and official standings after Q6 publication. The decision examples distinguished purchase cost from observed effect-quarter KPIs and finances. Cedar's Q4 showed a $35,000 loss. Maple's Q6 purchase was labeled pending for Q7 beyond the session, with no observed outcome.
- Separate browser contexts and full responses established own-team detail and the shared scores projection before and after Q1 and Q6 publication. Checks included refresh, keyboard and touch at 390 pixels, sign-out, credential switching and revocation.
- The [facilitator runbook](../docs/FACILITATED_REHEARSAL.md#team-results-review) records the decision, effect timing, observed change, financial consequence, prompting, individual and block durations, and running session time. Those live observations and the owner's and instructor's readiness decision remain pending.

## Plan corrections

The first review required explicit effect-quarter KPI and finance evidence and made the rehearsal recording requirements testable. The first inspection found that the zero-spend prompt needed to ask about the team's recorded training choice. The corrected prompt and its browser assertions passed the second inspection. No roadmap drift was identified.

## Flight record

**Class** — Critical. The review and debrief read persisted simulation results from role-filtered snapshots. Private details must remain within the existing access and publication boundaries. Baseline git state was `a047006`. Distinct decisions, unpublished and published Q1 and Q6 states, and credential invalidation exercised the boundaries.

**Plan decisions** — 3 of 3. Review 1 requested fixes, review 2 approved implementation, and review 3 approved the narrow inspection repair.

**Inspection decisions** — 2 of 3. Inspection 1 requested a fix and inspection 2 passed.

| ID | Phase and round | Severity | Criterion and path | Evidence | Required correction | Status |
| --- | --- | --- | --- | --- | --- | --- |
| PLAN-001 | Plan review 1 | blocking | Acceptance 3, debrief evidence | Plan needed explicit observable evidence at the effect quarter and separate purchase cost. | Render and assert actual affected KPIs and concurrent finances, with Q7 pending and no observation. | resolved in plan review 2 |
| PLAN-002 | Plan review 1 | blocking | Acceptance 5, rehearsal evidence | Plan needed explicit scoring and timing fields. | Record all four trade-off elements, prompting, individual and block durations, the running session clock, separate live and automated evidence and the readiness owner. | resolved in plan review 2 |
| INSPECT-001 | Inspection 1 | blocking | Acceptance 2, zero-investment reflection | The prompt asked about a hypothetical need for evidence instead of the recorded choice. | Ground the prompt in the decision to buy zero training and verify both quarter headings and refresh behavior. | resolved in inspection 2 |

The BSI citation verified through its indexed primary-source PDF can redirect when opened directly. The source remains documented alongside the ANSI standard preview and ISO/IAF guidance. No residual risk was formally accepted.

## Recommended next Architect action

- **Do** — Conduct the updated three-computer private HTTPS rehearsal and record release behavior, each team's unaided decision explanation, and the timing of the review and full session.
- **Owner** — Project owner and instructor.
- **Decision** — Assess rehearsal evidence against the runbook before inviting pilot participants.
