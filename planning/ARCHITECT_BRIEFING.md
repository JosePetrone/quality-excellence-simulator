# Sprint 022 Architect briefing

## Executive summary

- **Business outcome** — Instructors can see who has submitted, preview results privately, publish and lead a timed final discussion. Teams retain accessible chart tables with fewer pinned destinations.
- **Current focus** — [66 of 77 rows migrated](UI-COVERAGE.md). Review the [022 replay](../docs/demo/qualityedge-sprint-022-offline.html) before planning standalone and replay work.
- **What is proven** — Local role checks, publication timing, workbook return, four unchanged recordings and independent inspection passed.
- **What is not live** — No deployment or invitations. The replay embeds synthetic data. Private access arrangements and human evaluation remain open.

## Readiness signals

| Signal | Status | Evidence |
| --- | --- | --- |
| Instructor facilitation | passed | Partial submissions, private resolution, publication, standings and final discussion |
| Navigation and coaching | passed | Local chart tables, 23 Q2 and 25 Q3 links, keyboard return and closed answers |
| Accessibility | attention | Human keyboard and screen-reader observations outstanding |
| Pilot invitations | attention | Separate-computer rehearsal and private access pending |

## Validation / test status

**Tests:** 50 passing, 0 failing.

48 plus two isolated workbook tests, zero skipped or cancelled. Eleven Chrome suites passed separately. Syntax and diff checks passed. No configured build, type or lint scripts.

## Evidence

[Commands](sprints/022-instructor-dashboard/handoff-prompt.md) and [measurements](../docs/VALIDATION.md#sprint-022-instructor-dashboard) record the full run and targeted reruns. The final replay built twice with SHA-256 9d77283abc1734174cbeb366208735411059e16d0068203ee16cd1af9a8d9281. Four recordings matched Sprint 021. The server and scoring code are unchanged.

## Owner walkthrough

Open the [offline replay](../docs/demo/qualityedge-sprint-022-offline.html). Under **Views** choose **Instructor**. Select **Professional** and **6 quarters**. Use **Next step** to reach each checkpoint. The story line describes the next recorded action.

1. **Step 3 of 26** — Instructor Dashboard shows one submission. Nothing has been published. Resolve is disabled. Next, Maple submits.
2. **Step 5** — Q1 is resolved privately. Published performance is empty. Next, publication opens Q2.
3. **Step 14** — Q3 is published and Q4 is open. Next, Cedar submits. Pause here. Choose **Team A · Cedar**, open **Team navigation** if narrow and select **Trend charts**. Open **Chart data** under a chart. Check that KPI details remain pinned and individual chart tables do not. Repeat for **Team B · Maple** and **Full view · All three roles**. Cedar’s 85% on-time delivery and $55,000 operating profit are comparison values.
4. At the same step choose **Instructor**, then **Show Instructor Workbook**. Open a worked example and reveal its answer privately. Use the top **Return to Session Control** button. Reopen the workbook and verify answers are closed. Return to the dashboard.
5. **Step 25** — Q6 is resolved. Q5 remains the latest published comparison. Neither team sees final standings. Use **Next step** to publish Q6.
6. **Step 26** — Choose **Show Final Debrief**. Maple scores 66.14 and Cedar 66.12. These are values to compare. On narrow screens scroll the standings table for score and rank. Try **Review detailed results** and return to the debrief. End with a workplace action, owner and measure of success. There is no next quarter.

## Plan corrections

The initial 320-pixel screenshot showed one-letter wrapping despite passing the page width check. The Builder corrected local table sizing and added a regression check. The 021 live navigation check now applies the seven-link exception while its historical replay still requires all 30 Q2 links. General final publication documentation now accounts for configured length. No roadmap drift.

## Flight evidence

Critical flight from main d192ca2. See [source traces and counterexamples](sprints/022-instructor-dashboard/blueprint.md#flight-evidence). Fresh exact plan review 1 of 3 passed. Fresh independent inspection 1 of 3 passed after verification. No findings, deferred advisories or accepted residual risks. [Prior briefing](archive/sprint-021-architect-briefing.md).

## Recommended next Architect action

- **Do** — Use the [Sprint 023 handoff](sprint-023-architect-handoff.md) to plan the eleven remaining rows and both owner requests.
- **Owner** — Project owner and Architect.
- **Decision** — Confirm historical replay scope before a new flight. Keep invitations pending human accessibility checks and rehearsal.
