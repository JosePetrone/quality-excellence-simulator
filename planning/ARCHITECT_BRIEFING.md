# Sprint 021 Architect briefing

## Where things stand

Teams can move between a draft, published results and the evidence behind each learning topic. Instructors can ask for an unaided explanation and reveal coaching separately. The [new replay](../docs/demo/qualityedge-sprint-021-offline.html) has been reviewed by the owner.

## Executive summary

- **Business outcome** — Teams can connect an investment to the quarter it affected and explain what evidence supports their interpretation. Instructors can protect worked comparisons when returning to a shared screen.
- **Current focus** — [54 of 77 rows migrated](UI-COVERAGE.md). The owner completed the replay review and requested [two adjustments for Sprint 022](STATE.md#owner-feedback-for-sprint-022--2026-12-13). Dashboard and Final Debrief remain planned for Sprint 022.
- **What is proven** — Local tests verified published-quarter learning, navigation across changed snapshots, role isolation, answer reset and four unchanged recordings. Fresh inspection passed.
- **What is not live** — No deployment or invitations. Human keyboard, screen-reader and facilitated rehearsal evidence remain open. The offline file contains inspectable synthetic material.

## Readiness signals

| Signal | Status | Evidence |
| --- | --- | --- |
| Team navigation and learning | passed | All 30 available Q2 destinations in each tested pilot and replay pane, seven topics in both learning contexts |
| Protected coaching | passed | Instructor-only endpoint, denial, retry, revocation, delayed response, worked-answer reset |
| Accessibility | attention | Chrome keyboard, contrast and native 400% zoom samples passed. Human tasks and screen-reader review remain open. |
| Invitations | attention | Separate-computer rehearsal and private access arrangements remain open. |

## Validation / test status

**Tests:** 48 passing, 0 failing.

Node v24.22.3, zero skipped or cancelled. All ten Chrome suites passed separately. No configured static type, lint or compile scripts.

## Evidence

The [verification commands](sprints/021-learning-insights/handoff-prompt.md) and [accessibility measurements](../docs/VALIDATION.md#sprint-021-learning-insights) document reproduction. Each final command exited 0.

- Two runs of `node scripts/generate-sprint-021-demo.mjs` produced SHA-256 `8397bf8e615d659525e4ce2d16d0c265c0831ab0faf1fdce3545e4384bead5ff`.
- `node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts tests/sprint-{016,018,019,020,021}.test.ts` passed 46. `node --test --test-isolation=none tests/sprint-015-workbook.test.ts` passed two. The baseline was 45.
- `for n in 021 020 019 018 017 016 015 012 011 010; do node tests/sprint-$n-browser.mjs || exit 1; done` passed all ten sequentially with local loopback and Chrome, up from nine.
- `node --check` passed for pilot-view.js, the generator and both new test files. `git diff --check` passed.
- Full and focused team panes, repeated resize, publication, restart, terminal review and legacy behavior were exercised. A Q3 resolution still showed only Q1 and Q2. A changed snapshot retained the Q2 purchase destination over a stale fragment. Rewind discarded an unavailable quarter.
- Light and dark Insights and Workbook screenshots were reviewed. Sampled contrast was at least 6.38 to 1. Native 400% zoom gave a 320 CSS pixel viewport, 294-pixel team panes with 32 destinations after Q3, and keyboard focus below the bar. This sample does not establish conformance.

## Owner walkthrough

1. Open the [Sprint 021 replay](../docs/demo/qualityedge-sprint-021-offline.html). Under **Views**, choose **Instructor**. On **Set up the session**, select **Professional** and **6 quarters**. Use **Next step** until **Step 14 of 26**, then stop. Q3 is published and Q4 is open. “Q4 · Cedar submits its recorded decision.” describes the next action.
2. Select **Team A · Cedar** under **Views**. On narrow screens open **Team navigation**. Use the arrows to find **Q2 purchases**, or open **Investment History** and expand Q2. In **Quarterly purchases**, find the **Process improvement** row. **View Q2 results** opens the spending quarter. Return to **Q2 purchases** and choose **View Q3 results** in the same row to see the applied quarter.
3. In **Participant Results**, check that **Review quarter** is **Quarter 3**. Choose **On-time delivery · KPI details**, then follow **Explore ISO 9001** to the topic. Check the edition, 8.5.1 and full title directly under the heading. Use **ISO 9001 Insights** to visit the other topics and **Return to Q3 Results** below the review. Try **Decision Center** and confirm the Q4 draft remains available.
4. Switch to **Team B · Maple**, then **Full view · All three roles**. Try a chart-data link and **Q2 private results** in each team pane. Each opens its own section and leaves keyboard focus below the navigation.
5. Choose **Instructor** and **Show Instructor Workbook**. In **Worked examples for debrief**, open **Targeted coverage and delivery**. Ask the question, then try **Reveal optional hint**. With screen sharing off, use **Reveal worked answer**. Choose **Return to Session Control**, reopen **Instructor Workbook** and verify worked answers are closed.

**Comparison figures.** Cedar delivery fell from 87% in Q2 to 85% in Q3. Without the trained transfer, modeled Q3 delivery was 83%. Profit rose from $35,000 to $55,000. The observed $20,000 increase and the modeled $5,000 contribution from Q2 process improvement answer different questions. These figures are values to compare.

Record owner replay feedback separately from human accessibility checks and the [facilitated rehearsal](../docs/FACILITATED_REHEARSAL.md).

## Plan corrections

The first historical 017 run failed at line 96 because it expected a worked answer to remain open after Final Debrief. The amended handoff and second plan review authorized changing that single assertion. Both same-instructor staffing hint checks remain. An initial Node fixture expected a uniform issue field across legacy and configured recordings. The test now accounts for optional issue data. The focused Maple check now restores Full view before selecting the other pane. Final reruns passed. No roadmap drift. Sprint 020 INSPECT-001 is resolved for snapshot refresh.

## Flight evidence

Critical flight from main b3cada7. The store projects private published rounds for the authorized team and shares only permitted scores. The instructor learning view filters published histories. The server checks instructor credentials before returning workbook data. Client guards reject stale responses. Synthetic replay data carries no live authorization.

Plan reviews 1 and 2 of 3 passed. Fresh inspection 1 of 3 passed with no findings. No deferred advisories or explicitly accepted residual risk.

| ID | Phase | Severity | Signature and evidence | Required correction | Status |
| --- | --- | --- | --- | --- | --- |
| PLAN-001 | Plan 2 | blocker | AC3, workbook exit through Final Debrief to reopened worked answer. The prior 017 assertion required disclosure on return. | Amend the handoff and require closed at line 96 only. All suites passed. | resolved |

## Recommended next Architect action

- **Do** — Use the [Sprint 022 Architect handoff](sprint-022-architect-handoff.md) to plan the Instructor Dashboard and Final Debrief. Remove the seven pinned chart-data shortcuts while keeping local tables, and place a prominent return button at the top of the workbook.
- **Owner** — Project owner and Architect.
- **Decision** — Agree Sprint 022 scope in a new flight. Keep pilot invitations pending human accessibility checks and rehearsal.
