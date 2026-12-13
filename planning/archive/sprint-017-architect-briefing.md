# Sprint 017 Architect briefing

## Where things stand

Instructors can open coaching and worked examples from Session Control. Both teams can read how a staffing transfer affects each cell and compare published outcomes with clearer charts and clause cards.

## Executive summary

- **Business outcome** — The instructor can coach from within the pilot and teams can trace a staffing choice to the published shortfalls and delivery result.
- **Current focus** — Run the targeted facilitated rehearsal and record each team's unaided explanation, access and pacing.
- **What is proven** — Local Node and Chrome checks verify instructor-only workbook access, both staffing directions, seven measure cards, chart presentation and Final Debrief.
- **What is not live** — Live rehearsal verification and the pilot invitation decision remain open.

## Readiness signals

| Signal | Status | Evidence |
| --- | --- | --- |
| Instructor-only workbook | passed | Role matrix, revocation, delayed response and both pilot rulesets passed locally. |
| Staffing, learning and participant presentation | passed | Browser regressions and desktop and narrow inspection passed. Independent replay matched all six coverage examples. |
| Live rehearsal and invitations | attention | Owner and instructor still need live access, pacing, isolation and individual team evidence. |

## Validation / test status

**Tests:** 34 passing, 0 failing.

- Node v24.22.3. `node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts tests/sprint-016.test.ts` exited 0 with 32 passing, 0 failing, 0 skipped and 0 cancelled using permitted local loopback. The default sandbox blocked loopback at baseline.
- `node --test --test-isolation=none tests/sprint-015-workbook.test.ts` exited 0 with 2 passing, 0 failing, 0 skipped and 0 cancelled.
- With local `CODEX_PLAYWRIGHT_CORE` and `CHROME_PATH` configured, `node tests/sprint-010-browser.mjs`, `node tests/sprint-011-browser.mjs`, `node tests/sprint-012-browser.mjs`, `node tests/sprint-015-browser.mjs`, `node tests/sprint-016-browser.mjs` and `node tests/sprint-017-browser.mjs` all passed in one sequential run. The sequence exited 0.
- `node --check` passed for all six changed JavaScript files. `git diff --check` exited 0. The repo has no configured build or static type-check command.

## Evidence

- Critical flight. The independent Architect passed the exact plan on decision 1 of 3 and the implementation on inspection 1 of 3. No blocking findings or accepted residual risk. [Flight evidence](sprints/017-in-app-workbook-and-participant-design/blueprint.md#flight-evidence)
- The workbook was available only to a current instructor. Keyboard disclosure, return, role changes, revocation, pending request cleanup and existing Q6 Final Debrief passed.
- Independent replay matched all six workbook rows. Cedar’s published 84% official delivery and the 81% modeled omission were verified separately. Maple exercised the reverse transfer, and the tests covered both teams’ visibility.
- Real Chrome surfaces were inspected at 1440 and 390 px for the instructor, Cedar and Maple. Checks covered the card hierarchy, shared icons, exact trend values and readable axis labels.

## Plan corrections

None. The tests use a subsequent shared issue for Maple’s opposite direction, preserving the existing unmatched example.

## Recommended next Architect action

- **Do** — Run the targeted facilitated rehearsal and record per-team unaided explanations, six publication times, pacing, access and isolation.
- **Owner** — Project owner and instructor.
- **Decision** — Apply the existing readiness criteria before approving pilot invitations.

Use the in-app workbook for coaching and the [rehearsal runbook](../docs/FACILITATED_REHEARSAL.md) for setup and live evidence.
