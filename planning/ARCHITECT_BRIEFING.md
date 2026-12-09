# Sprint 015 Architect briefing

## Where things stand

Teams can see why some measures held steady or worsened even when an investment helped, cost money up front, or has a benefit scheduled for a later quarter. The instructor has a separate workbook for neutral coaching, rule-based hints and worked debrief examples.

## Executive summary

- **Business outcome** — Teams can distinguish official results from modeled comparisons and investment timing. Instructors can use the same rules to guide discussion.
- **Current focus** — Use the explainer and workbook in a facilitated rehearsal and record whether both teams distinguish observed results from modeled contributions without help.
- **What is proven** — The engine reproduced the workbook examples. Disposable Chrome sessions verified selected-quarter explanations, publication and role behavior, and desktop and narrow layout. The independent Architect inspection passed after a margin explanation correction.
- **What is not live** — Live invitation readiness remains open. Configurable starts, difficulty, session length and instructor-selected events remain future scope.

## Readiness signals

| Signal | Status | Evidence |
| --- | --- | --- |
| Participant Results explanation | passed | Chrome verified the official and modeled Q1 comparison, selected-quarter updates, later timing, cost, role boundaries and narrow layout. |
| Workbook rules and examples | passed | The engine and official standings reproduced all five categories, the delayed productivity example and the six-quarter ranking reversal. |
| Pilot invitation criteria | attention | The owner and instructor still need the live pacing, separate independent team explanations, access and recovery observations, and credential replacement evidence. |

## Validation / test status

**Tests:** 25 passing, 0 failing.

- Node v24.22.3. `node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts` exited 0 with 23 passing, zero skipped and zero cancelled. The normal sandbox could not bind loopback during discovery. The validation run used permitted local loopback access.
- `node --test --test-isolation=none tests/sprint-015-workbook.test.ts` exited 0 with 2 passing, zero skipped and zero cancelled.
- With `CODEX_PLAYWRIGHT_CORE=/home/josepetrone/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core/index.mjs` and `CHROME_PATH=/usr/bin/google-chrome`, the final sequential commands `node tests/sprint-015-browser.mjs`, `node tests/sprint-010-browser.mjs`, `node tests/sprint-011-browser.mjs` and `node tests/sprint-012-browser.mjs` each exited 0.
- `node --check src/pilot-view.js`, `node --check tests/sprint-015-browser.mjs` and `git diff --check` exited 0. The repository has no configured build or static type-check command.

## Evidence

- Q1 satisfaction was 70 at opening, 67 after the disruption with one complaint block and 64 with the block omitted. The browser fixture also distinguished flat Q3 nonconformance at 37,500 PPM from the modeled 40,000 PPM with the Q2 risk prevention effect omitted. The productivity decline in Q3 used Q2 as its official reference and kept the new training benefit scheduled for Q4.
- The corrected Q3 margin line showed the published 8.50% against Q2’s 10.50%, the 8.00% replay with the Q2 risk effect omitted, and the current $20,000 spend. The Q6 line showed the actual purchase cost with no later in-session benefit.
- The Builder inspected the live browser screenshots at 1440 px and 390 px. The focused check verified the new section’s placement beneath the KPI cards and no page-width overflow.
- The [instructor workbook](../docs/INSTRUCTOR_WORKBOOK.md) shows why a synthetic strategy peaking at 78.90 QES can place behind a strategy peaking at 72.13. Both qualify, and the six-quarter averages are 66.18 and 66.83 respectively.
- Cross-layer flight from the published own-team snapshot through the checked replay to the browser, and from the same engine and standings to the workbook. The [applied blueprint](sprints/015-results-explainer-and-instructor-workbook/blueprint.md#flight-evidence) records the trace. One independent inspection with a corrective read-back passed. There was no separate plan review. See [validation procedures](../docs/VALIDATION.md#participant-results-explainer-and-instructor-workbook).

## Plan corrections

- **INSPECT-001 — Resolved.** The inspection found that showing a favorable modeled contribution suppressed the current purchase cost on an adverse operating margin, contrary to acceptance criterion 2. The corrected line includes both. The focused browser assertion requires both explanations in the same margin item. The independent reviewer confirmed the correction and the affected suites passed.
- The initial focused browser fixture expected the single-block margin from the workbook while purchasing two blocks. The Builder corrected the fixture to expect the engine’s 6.00% for the two-block purchase. The 390 px visual review also prompted grouping measures affected by the same scheduled investment to avoid repeating the timing line.

## Recommended next Architect action

- **Do** — Run and document the detailed facilitated rehearsal with the explainer and workbook, then apply the existing readiness criteria.
- **Owner** — Project owner and instructor.
- **Decision** — Approve pilot invitations only after both teams’ independent explanations and live pacing, access, isolation and recovery are documented against the existing criteria.

In the rehearsal, observe whether teams identify the correct reference quarter and distinguish the official movement from the omitted-effect comparison before receiving a hint. Use the workbook hints only after recording the unaided attempt. Review pacing and access using the [facilitator runbook](../docs/FACILITATED_REHEARSAL.md#readiness-decision).
