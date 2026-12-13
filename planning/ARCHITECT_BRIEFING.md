# Sprint 020 Architect briefing

## Where things stand

Participants can follow a published change back to the purchase that helped explain it and return to their draft. The [offline replay](../docs/demo/qualityedge-sprint-020-offline.html) passed the owner’s checklist on December 13. The owner clarified that the review instructions needed more precise directions and requested a named pinned button for each collapsible participant section.

## Executive summary

- **Business outcome** — Teams can distinguish observed performance from a modeled contribution and review delayed benefits.
- **Current focus** — [47 of 77 rows migrated](UI-COVERAGE.md). Learning Insights, Instructor Workbook and pinned participant navigation are next on the roadmap.
- **What is proven** — Local pilot and replay checks passed, including isolated roles, historical review, draft retention and deterministic results. Fresh inspection passed.
- **What is not live** — No deployment or invitations. Native zoom, real screen reader, human keyboard and rehearsal evidence remain open.

## Readiness signals

| Signal | Status | Evidence |
| --- | --- | --- |
| Results and purchases | passed | Professional example and alternate omission fixture, bidirectional links and terminal history |
| Role isolation and parity | passed | Published projections, sign-out, delayed workbook response and four unchanged recordings |
| Navigation and accessibility | attention | Automated checks passed. Highlight can reset on refresh. Human checks remain open. |
| Live invitations | attention | Facilitated rehearsal remains outstanding. |

## Validation / test status

**Tests:** 45 passing, 0 failing.

Node v24.22.3, zero skipped and cancelled. Nine Chrome suites passed separately. No configured compile, lint or static type scripts.

## Evidence

[Reproduction steps](../docs/VALIDATION.md#sprint-020-participant-review) include environment requirements. Final commands and exit codes follow.

- `for i in 1 2; do node scripts/generate-sprint-020-demo.mjs && sha256sum docs/demo/qualityedge-sprint-020-offline.html || exit 1; done` exited 0. Both hashes were `62f0d68a7a1ef7f9f9383304de9bab8acd3fb02360791b3769b1a5006fac127a`.
- `node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts tests/sprint-{016,018,019,020}.test.ts` exited 0 with 43 passes.
- `node --test --test-isolation=none tests/sprint-015-workbook.test.ts` exited 0 with two passes.
- `for n in 017 018 019 020 010 011 012 015 016; do node tests/sprint-$n-browser.mjs || exit 1; done` passed all nine sequentially with Chrome and local loopback.
- `for f in src/pilot-view.js scripts/generate-sprint-020-demo.mjs tests/sprint-020{.test.ts,-browser.mjs}; do node --check "$f" || exit 1; done` and `git diff --check` exited 0 after removing test-only type annotations. Node tests were rerun after that edit.

Chrome tested Full and focused team frames after Q2, repeated breakpoint crossings, focus, draft retention, unpublished data and role changes. New text samples reached at least 6.07 to 1. Both replay screenshots were reviewed. Width and doubled-text checks do not establish native zoom or assistive technology results.

## Plan corrections

The first browser sequence exited 1 at 017 after the compact behavior hid the instructor Final Debrief link on resize. Scoped breakpoint resets to team panes and reran all suites. The syntax loop initially exited 1 because node --check rejected TypeScript annotations. Removed those annotations from the new test. Moved the financial overview above the long explanation after visual review. No Pack or roadmap drift. Sprint 019 INSPECT-001 is addressed for participant navigation.

## Flight evidence

Critical flight from main 7ac025b. The store projects published private rounds and shared scores into separate fields. The UI uses those projections for review and clears detail on sign-out. The real server fixture distinguished Q3 without transfer (85%) from without process (83%). Recorded Cedar fell from 87% to 85%, versus 83% without transfer. Observed profit rose $20,000, modeled process benefit was $5,000 and margin rose four percentage points.

Plan review 1 of 3 passed. Fresh inspection 1 of 3 passed. No blockers or explicitly accepted residual risks.

| ID | Phase | Severity | Signature and evidence | Follow-up | Status |
| --- | --- | --- | --- | --- | --- |
| PLAN-001 | Plan 1 | advisory | Criterion 4, stale private view on role change | 020 checks open metric and return links cleared on sign-out. 017 checks delayed workbook responses. | resolved |
| INSPECT-001 | Inspection 1 | advisory | Criterion 1, render reads location.hash on changed snapshots even when frame or purchase navigation kept the old fragment | Retain the last valid destination on refresh in a future approved scope. | deferred-advisory |

## Recommended next Architect action

- **Do** — Use the [Sprint 021 Architect handoff](sprint-021-architect-handoff.md) to plan all seven learning topics, the protected Instructor Workbook and individual pinned buttons for every collapsible participant section, including nested targets. Address the refresh advisory and give exact review directions.
- **Owner** — Project owner and Architect.
- **Decision** — Agree on Sprint 021 scope in a new flight. Keep invitations separate pending rehearsal.
