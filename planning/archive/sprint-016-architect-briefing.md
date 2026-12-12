# Sprint 016 Architect briefing

## Where things stand

Instructors can open later quarters with the same issue for both teams. Teams can prepare backup coverage before an issue is known, see what each cell would lose or gain from moving a shift, and review the resulting delivery after publication.

## Executive summary

- **Business outcome** — Teams can choose which capability to train and practice balancing a receiving cell's urgency against the donor cell's capacity.
- **Current focus** — Rehearse the opt-in ruleset and observe whether both teams explain where the second shift's shortfall goes and how it changes delivery.
- **What is proven** — Local Node and Chrome checks verified both staffing directions, issue lock and publication, private choices, reconnect, deterministic replay, and original-session compatibility. Independent inspection passed.
- **What is not live** — Pilot invitations, configurable starting scenarios and difficulty remain open or deferred. No live readiness decision was made.

## Readiness signals

| Signal | Status | Evidence |
| --- | --- | --- |
| Training timing and staffing outcomes | passed | Node and browser checks reproduced the carryover, shift bounds, and 81%, 83%, 84% delivery outcomes for the Cell B shortage. |
| Issue locking and session compatibility | passed | Invalid and unauthorized issue changes, rollback, restart, replay and an original saved checkpoint passed. |
| Live rehearsal and invitation criteria | attention | Owner and instructor still need per-team unaided explanations, pacing, private access, isolation and credential replacement evidence. |

## Validation / test status

**Tests:** 33 passing, 0 failing.

- Node v24.22.3. `node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts tests/sprint-016.test.ts` exited 0 with 31 passing, 0 failing, 0 skipped and 0 cancelled. The default sandbox denied loopback. Permitted local loopback was used for pilot tests.
- `node --test --test-isolation=none tests/sprint-015-workbook.test.ts` exited 0 with 2 passing, 0 failing, 0 skipped and 0 cancelled.
- With `CODEX_PLAYWRIGHT_CORE=/home/josepetrone/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core/index.mjs` and `CHROME_PATH=/usr/bin/google-chrome`, the sequential commands `node tests/sprint-010-browser.mjs`, `node tests/sprint-011-browser.mjs`, `node tests/sprint-012-browser.mjs`, `node tests/sprint-015-browser.mjs` and `node tests/sprint-016-browser.mjs` each exited 0. Inspected screenshots at 1440 px and 390 px.
- `node --check src/pilot-view.js`, `node --check tests/sprint-016-browser.mjs` and `git diff --check` exited 0. There is no configured build or static type-check command. Disposable CLI smoke verified both provisioning versions.

## Evidence

- The Q3 Cell B shortage yielded 81%, 83% and 84% delivery for zero, one and two transfers. Two transfers left Cell A one shift short and Cell B fully covered. The mirrored Cell A shortage yielded 83%, 84% and 83%. The same-issue comparison with prior cross-training and its transfer omitted reproduced 81% against the official 84%.
- Both teams saw the same issue once opened. The instructor was the only role able to lock it. Each team retained its own decision and saw its own detailed outcomes after publication. The browser exercised editable drafts, reconnect, and Q6 purchase costs with no later in-session benefit.
- Critical flight because the change crosses instructor authorization and saved checkpoint replay. See the [Flight evidence](sprints/016-targeted-training-and-quarter-issues/blueprint.md#flight-evidence). One fresh plan review passed and one independent inspection passed. The inspector independently passed six focused non-loopback checks and inspected the narrow result view.

## Plan corrections

- The applied blueprint now states that Cell B depends on its regular staff **without cross-training**. This accounts for teams that already trained in Q1. No scope or roadmap drift was identified.
- Plan review and inspection reported no blockers. Deferred advisory **INSPECT-002** — the engine asserts the reverse coverage sequence and cell shortfalls, while workbook correspondence for those values was reviewed manually. Deferred advisory **INSPECT-003** — the browser's 81% text assertion is less specific than the engine's omission evidence and the inspected published comparison. Neither was treated as a passing result on its own.

## Recommended next Architect action

- **Do** — Run the facilitated rehearsal with the targeted pilot and record each team's unaided staffing explanation plus the existing pacing, access and isolation evidence.
- **Owner** — Project owner and instructor.
- **Decision** — Apply the existing readiness criteria before approving pilot invitations.

Use the [instructor workbook](../docs/INSTRUCTOR_WORKBOOK.md) and the [facilitator runbook](../docs/FACILITATED_REHEARSAL.md) to set up Q2 Normal operations and the Q3 Cell B shortage. Ask what changes when the second shift moves, then compare each answer with published Results.

## Sprint 017 discovery handoff

The owner reviewed mockups for an in-app Instructor Workbook and participant presentation improvements. The [Sprint 017 Architect handoff](sprint-017-architect-handoff.md) records the five design changes, visual references and verification expectations. The next Architect should prepare the plan and wait for explicit go before creating a Pack or starting implementation. The facilitated rehearsal and invitation decision remain open.
