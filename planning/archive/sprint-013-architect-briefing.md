# Sprint 013 Architect briefing

## Where things stand

The owner completed a private rehearsal and reported that the Sprint 013 checklist behaved as expected. The next design discussion is how closely the interface should follow the supplied participant, instructor and debrief screen references.

## Executive summary

- **Business outcome** — Teams and instructors can trace purchases and effects across quarters, reach the results sections they need, and discuss a quarter's investment trade-offs using the full clause mapping.
- **Current focus** — Use the owner's screen references to define the next interface design brief.
- **What is proven** — Local regressions, independent inspection and the owner's checklist confirmation cover the Sprint 013 presentation changes.
- **What is not live** — Pilot invitation approval and the fuller reference-led interface design remain open.

## Readiness signals

| Signal | Status | Evidence |
| --- | --- | --- |
| Results presentation | passed | Six Q2 process tiles and the Q1 immediate tile were checked at 1440 and 390 px. All observed-outcome columns fit at 1440 px. At 390 px table scrolling is contained. |
| Role views and release | passed | Isolated Chrome checks covered both team inventories, instructor quarter history and the existing publication and access gates. |
| Facilitated rehearsal | passed | The owner reported completing the session and confirmed the Sprint 013 checklist. |
| Pilot invitation criteria | attention | Detailed pacing, per-role refresh and isolation observations, credential replacement result and separately timed explanations still need evidence. |

## Validation / test status

**Tests:** 23 passing, 0 failing.

- Node v24.22.3. `node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts` exited 0 with no skipped or cancelled tests.
- With `CODEX_PLAYWRIGHT_CORE=/home/josepetrone/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core/index.mjs` and `CHROME_PATH=/usr/bin/google-chrome`, `node tests/sprint-010-browser.mjs`, `node tests/sprint-011-browser.mjs` and `node tests/sprint-012-browser.mjs` were run sequentially. Earlier overlapping browser runs hit navigation timeouts. Sequential runs passed.
- `node --check src/pilot-view.js`, `node --check tests/sprint-010-browser.mjs`, `node --check tests/sprint-012-browser.mjs` and `git diff --check` exited 0.

## Evidence

- The Q2 process fixture distinguished a +4 percentage-point modeled effect from +6 points against the opening baseline and +10 points from published Q1. The Q1 complaint fixture retained the disruption breakdown and verified +3 satisfaction points. Checks also covered scheduled Q7, capped satisfaction, mixed productivity, no purchases and the standalone palette at 1440 and 390 px.
- Focused Chrome exercised keyboard and touch disclosures, retention through publication, exact instructor and own-team history counts, and both Learning Insights views. The final cross-layer inspection passed, including the quarter-wide reflection. The Q1 layout helper initially expected six tiles for a one-tile fixture, was corrected and passed. No residual implementation blockers were accepted.
- In the live rehearsal both teams signed in after the private HTTPS relay was restored. The owner later reported completion and that the checklist behaved as expected. The runbook records open readiness evidence separately from automated results. [Rehearsal record](../docs/FACILITATED_REHEARSAL.md#december-6-sprint-013-rehearsal-observations)

## Plan corrections

Rehearsal feedback added Q1 tiles, disclosures, more desktop review width, full Learning Insights, instructor and own-team histories, and a quarter-wide reflection. These are recorded in the applied sprint files. The original discovery summary mislabeled the 85% delivery baseline as the prior publication. The verified prior Q1 result was 81%, and the blueprint now distinguishes both comparisons. The fuller reference-led interface design belongs in a new discovery rather than expanding this completed flight.

## Recommended next Architect action

- **Do** — Review the supplied screen references with the owner and define the smallest interface design scope that reflects them. Continue recording the remaining live readiness evidence.
- **Owner** — Project owner and next Architect for interface design. Project owner and instructor for pilot readiness.
- **Decision** — Agree the next design scope in a separate kickoff. Apply the facilitator criteria before pilot invitations.
