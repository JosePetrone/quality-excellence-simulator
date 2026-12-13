# Sprint 024 proposal — Offline replay navigation corrections

Owner review of Sprint 023, December 13. Prepare the Architect plan in read-only Fly discovery. Wait for fresh explicit go before Pack or code. Sprint 023 remains closed.

## Owner requests
- In focused Cedar and Maple hide the entire four-action toolbar, including disabled controls, from display, keyboard order and accessibility tree. Preserve replay playback, appearance and role selector.
- In Instructor and Full keep Show Instructor Workbook, Return to Session Control, Show latest team results and Show Final Debrief in that order and remove duplicate Session Control, Instructor Workbook and Final Debrief navigation above Instructor Dashboard, including compact menu. Keep the actual destinations and functional keyboard return, including a route back from debrief.
- Keep each team's Expand sections / Collapse sections visible in pinned team navigation, outside the closed menu, throughout scrolling in Full and focused views. Preserve independent state, all-open versus mixed behavior, nested items, drafts and quarter selection.

## References and boundaries
See planning/ARCHITECT_BRIEFING.md, UI-COVERAGE.md, docs/VALIDATION.md, references/sprint-019/QualityEdge-UI-UX.md, scripts/generate-sprint-023-demo.mjs (focusView, draw, syncReturn, frame creation), src/pilot.html (.session-nav and .session-workspace), pilot-view.js, pilot.css and tests/sprint-023-browser.mjs. Scope to a new offline replay. Keep live pilot navigation intact. Preserve 023, historical demos, untracked playthrough and unrelated work. No rule, recording, publication, authentication, storage or API changes, deployment or invitations. Role switching in the synthetic replay remains available and cannot provide private participant access.

## Verification
Start from 52 Node tests and 12 Chrome suites. Compare all four recordings and generate twice. Check setup, Professional six steps 10, 25 and 26, restart, repeated role changes and both teams in Full and focused views. Test keyboard focus, unavailable actions, stale workbook and answer closure, hints, results jump and debrief return without step changes. Inspect actual top/middle/bottom screens at 320/768/1280/1920, doubled text and native 400% zoom, Light/Dark/System and blocked storage. Check controls remain reachable and do not obscure content. Preserve live and historical regression tests. Document evidence, owner walkthrough and pending human checks.
