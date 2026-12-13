# Sprint 018 Architect briefing

## Where things stand

An instructor can set the exercise length and complexity before teams begin. Teams in new Professional sessions can build staffing backup over several quarters and compare how earlier purchases and staff-led actions help during a budget freeze. The application and credential-free demo carry the approved results and workbook refinements.

## Executive summary

- **Business outcome** — The instructor can tailor a two-team exercise to the audience and available time, with Professional scenarios that teach preparedness and spending constraints.
- **Current focus** — Run the facilitated rehearsal and record unaided team explanations, timing, access and isolation before deciding on invitations.
- **What is proven** — Four setup combinations, both legacy rulesets, deterministic checkpoint replay, freeze economics, lasting coverage, shared later issues, publication, shorter-session debrief, workbook return and responsive presentation passed locally.
- **What is not live** — The sprint was verified with disposable local sessions. Live rehearsal and pilot invitations remain open.

## Readiness signals

| Signal | Status | Evidence |
| --- | --- | --- |
| Instructor setup and published results | passed | Role and command matrix, single start, reopen, legacy replay and exact three-quarter standings. |
| Professional scenarios and learning | passed | Exact staffing and freeze effects, source attribution after an idle quarter, and no transfer claimed for unused capacity. |
| Application and offline replay | passed | Real Chrome verification at 1440 and 390 px. Byte-identical demo regeneration. |
| Live rehearsal and invitation gate | attention | Project owner and instructor still need timed live access, isolation and individual team evidence. |

## Validation / test status

**Tests:** 39 passing, 0 failing.

- Node v24.22.3. `node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts tests/sprint-016.test.ts tests/sprint-018.test.ts` exited 0 with 37 passing, 0 failing, 0 skipped and 0 cancelled. Local-loopback permission was used.
- `node --test --test-isolation=none tests/sprint-015-workbook.test.ts` exited 0 with 2 passing, 0 failing, 0 skipped and 0 cancelled.
- With `CODEX_PLAYWRIGHT_CORE` and `CHROME_PATH` configured, `node tests/sprint-010-browser.mjs`, `node tests/sprint-011-browser.mjs`, `node tests/sprint-012-browser.mjs`, `node tests/sprint-015-browser.mjs`, `node tests/sprint-016-browser.mjs`, `node tests/sprint-017-browser.mjs` and `node tests/sprint-018-browser.mjs` each exited 0 after the review correction.
- `node --check` passed for changed JavaScript modules and the browser test. Direct Node import of the TypeScript engine and `git diff --check` exited 0. The repository has no configured build or static type-check script.
- `node scripts/generate-sprint-018-demo.mjs` exited 0 and repeated output matched SHA-256 `d53d191ebf9426b083bc3a905e4e8cb28a931e42dc7719c27794dbe8520f99b2`.

## Evidence

- Critical flight. The baseline was main at `8ab9a96`. See [Sprint 018 Flight evidence](sprints/018-instructor-setup-and-professional-scenarios/blueprint.md#flight-evidence).
- Disposable CLI checks confirmed `init` and `init-targeted` open Q1 under saved checkpoint version 1 and `init-configurable` waits in setup under version 2.
- The four complexity and length combinations, wrong-role and invalid start rejection, one successful competing start, settings lock, malformed checkpoint refusal, and persisted replay passed. Browser runs completed both configured Professional lengths and matched chart labels, official selected values and standings.
- The staffing fixtures used both directions after idle quarters and verified spare limits. A retained Q1 capacity used in Q3 produced 83.00% delivery versus 81.00% in same-issue replay without the move. Maple's matching but unused coverage showed no delivery contribution. Both cases were verified in published learning and decision explanations.
- Freeze cases verified zero purchasing, earlier process effect, preserved allowance, no frozen-quarter grant, later allowance recovery and all three independently checked responses. The browser verified role-scoped results, workbook navigation and stale response cleanup. The offline demo verified setup and Full view to Cedar in a single selection.
- Captured Chrome views for Cedar, Maple and instructor at 1440 and 390 px, plus Cedar offline views at both widths. Visual review confirmed the shallow readable plots, navy cards and associated insight accent. Browser assertions verified alternating observed rows and no page-width overflow.

## Plan corrections

Three pre-build exact-plan reviews established acceptance proof, followed by one focused repair-plan review and two independent inspections.

| ID | Stage | Finding and resolution | Status |
| --- | --- | --- | --- |
| PLAN-001 | Plan review 1 | Required six-quarter configured debrief, a discriminating complexity and length comparison, restart and malformed-state evidence, exact standings, and role/issue/workbook checks. The exact plan added the corresponding derived fixtures and browser cases. | resolved |
| PLAN-002 | Plan review 2 | Required individual denied-start and invalid freeze proofs plus exact scheduled pre-freeze effects. The exact plan enumerated the role matrix, rejection state preservation, freeze-only payload and prior process effect assertions. | resolved |
| INSPECT-001 | Inspection 1 | Retained coverage appeared in staffing but conflicted with generic empty copy in learning and decision explanations. The reviewed correction puts actual source and transfer in each relevant section, keeps unused capacity separate and proves both in Chrome. Inspection 2 passed. | resolved |

Deferred advisory: Add a direct game fixture for choosing budget freeze as the last quarter. Current checks cover freeze behavior and terminal publication through distinct fixtures. No accepted residual risk and no roadmap drift.

## Recommended next Architect action

- **Do** — Run the live facilitated rehearsal and record the three-computer access, timing, isolation, publication and per-team unaided decisions and results.
- **Owner** — Project owner and instructor.
- **Decision** — Use the existing live readiness criteria before approving pilot invitations.

Use the [rehearsal runbook](../docs/FACILITATED_REHEARSAL.md) and retain the actual publication times and per-team observations.
