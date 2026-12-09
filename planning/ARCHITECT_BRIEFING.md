# Sprint 014 Architect briefing

## Where things stand

The four redesigned pilot views are ready for the owner to see in a local session. Common navigation, clearer summaries and existing quarter controls make it easier to find the decision or review at hand.

## Executive summary

- **Business outcome** — Teams and the instructor can find current decisions, official results, session controls and the guided debrief in a visually consistent interface.
- **Current focus** — Review the redesign in a facilitated session and capture the outstanding live readiness evidence.
- **What is proven** — Local browser checks at 1440 and 390 px, 23 Node tests, three Chrome acceptance harnesses and an independent Architect inspection passed.
- **What is not live** — Pilot invitation approval remains open. Starting scenario, difficulty and in-session event selection are parked for future discovery.

## Readiness signals

| Signal | Status | Evidence |
| --- | --- | --- |
| Pilot presentation | passed | Builder and Architect inspected the four real views at desktop and narrow widths. Keyboard navigation and viewport containment passed. |
| Decision and release behavior | passed | Node and Chrome checks covered the two team roles and instructor, draft retention, quarter publication, final debrief and access cleanup. |
| Pilot invitation criteria | attention | Detailed pacing, separate trade-off explanations, per-role access and refresh observations and credential replacement evidence still need a live record. |

## Validation / test status

**Tests:** 23 passing, 0 failing.

- Node v24.22.3. `node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts` exited 0, with 0 skipped and 0 cancelled.
- With `CODEX_PLAYWRIGHT_CORE=/home/josepetrone/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core/index.mjs` and `CHROME_PATH=/usr/bin/google-chrome`, `node tests/sprint-010-browser.mjs` and `node tests/sprint-011-browser.mjs` exited 0. `node tests/sprint-012-browser.mjs` initially exited 1 on the computed masthead contrast fallback and exited 0 after the fallback was corrected. Browser runs were sequential.
- `node --check src/pilot-view.js` and `git diff --check` exited 0. The repo has no configured build or static type-check command.

## Evidence

- The Builder's temporary Playwright check, run as `node /tmp/qe014-visual.mjs --all` with the same browser settings and an isolated loopback session, exited 0. It captured Decision Center in Q1 and Q2, Participant Results, Instructor Session Control and Final Debrief at 1440 and 390 px. It exercised keyboard section jumps, same-quarter draft retention through polling, publication-dependent Results navigation, six selected-quarter KPI values, instructor-only Final Debrief and sign-out cleanup. The durable verification procedure is in [validation](../docs/VALIDATION.md#four-screen-pilot-redesign).
- The Architect independently read the actual HTML, CSS and browser JavaScript diff, inspected all four layouts at both widths, and reran the 23 Node tests. This local flight used one independent implementation review with a pass and no separate plan review. The applied [blueprint](sprints/014-pilot-ui-redesign/blueprint.md) records Flight evidence.
- The existing Chrome acceptance checked distinct modeled and observed values, investment history, role boundaries and team-to-instructor Learning Insights parity. Local evidence leaves the [live readiness criteria](../docs/FACILITATED_REHEARSAL.md#readiness-decision) open.
- The owner completed the six-quarter design-preview walkthrough, reviewed Final Debrief, and confirmed the Sprint 014 design review could close. The interactive preview and standalone replay include later review refinements. The separate live rehearsal evidence for pilot invitations remains open.

## Plan corrections

The sprint scope held. Participant visual review prompted sticky navigation after section jumps and a compact productivity unit treatment. The browser contrast check prompted a solid navy fallback behind the gradient. The final checks and independent review passed after those corrections. No residual implementation blockers were accepted.

## Recommended next Architect action

- **Do** — Plan two related learning improvements for Sprint 015: a short explanation under the Participant Results KPI cards and a separate instructor workbook. Continue collecting the timed rehearsal and separate-computer evidence before pilot invitations.
- **Owner** — Project owner and Architect for Sprint 015 scope. Project owner and instructor for coaching material review and live rehearsal.
- **Decision** — Confirm the sprint scope and obtain explicit go before creating an Architect Pack or implementing. Keep configurable starting scenarios, difficulty, session length and between-quarter events in future discovery.

### Proposed Sprint 015 scope

- **Participant Results** — Explain a flat or declining KPI when the selected quarter has verified evidence of a modeled contribution, an upfront cost or a benefit scheduled for later. Keep the official comparison against the prior publication or opening baseline distinct from the same-quarter estimate with one investment effect omitted. Check the explanation against the selected quarter and avoid implying a scheduled benefit already occurred.
- **Instructor workbook** — Provide a quick reference for all five categories, including affected measures, timing and trade-offs. Give facilitators a neutral question and a rule-based hint for each category. Put exact allocations and worked score examples in the debrief, where teams can compare strategies after making decisions. Cross-reference the existing facilitator runbook for rehearsal operations.
- **Verification** — Reproduce the examples against the current engine, including Quarter 1 satisfaction at 70 opening, 64 after disruption with zero complaint blocks and 67 with one complaint block. Check the participant explanation against the correct publication in the pilot. Include an eligible six-quarter example that distinguishes a strong single quarter from the final average.
