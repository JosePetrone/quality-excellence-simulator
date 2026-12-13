# Sprint 022 Architect handoff — Instructor Dashboard and Final Debrief

Begin read-only 120x Fly discovery from the Sprint 021 close. Verify branch, HEAD, upstream and working tree. Preserve unrelated work including the untracked playthrough. Follow AGENTS.md. Present the plan, flight class, evidence, proposed wide and compact layouts, coverage, risks and blocking decisions. Wait for the owner's explicit go before any writes, Pack or implementation. This handoff records intent only.

## Inputs

Read the [briefing](ARCHITECT_BRIEFING.md) including corrections and readiness, [owner feedback](STATE.md), [roadmap](ROADMAP.md), [coverage register](UI-COVERAGE.md), decisions, domain, risks, questions and [021 sprint](sprints/021-learning-insights/). Compare the pilot and [021 replay](../docs/demo/qualityedge-sprint-021-offline.html) with docs/ARCHITECTURE.md, API.md, VALIDATION.md, INSTRUCTOR_WORKBOOK.md and FACILITATED_REHEARSAL.md.

Use the [specification](../references/sprint-019/QualityEdge-UI-UX.md), [Dashboard](../references/sprint-019/references/05-Dashboard.png), [Debrief](../references/sprint-019/references/07-Debrief.png) and companion references 01–04 and 06. Authorized behavior and the specification govern illustrative differences. Never treat mockup values as simulation rules.

## Proposed outcomes

1. **Instructor Dashboard I04–I10.** Make session phase, quarter, scenario, submission counts, team status, decision history, investments and comparative performance easy to scan. Preserve setup and lock, credential replacement and dismissal, next issue and cell choices, and recovery. Explain disabled actions. Distinguish Resolve from Publish, instructor-only resolved detail from published results, and terminal state from opening another quarter. Preserve configured and legacy behavior.
2. **Final Debrief F01–F05.** Preserve final publication gates and role-specific projections, exact scoring and eligibility, ties, shared winners and no winner. Show comparative trends with equivalent tables, clear units, consequences or an honest empty state, and detailed review paths. Keep team and quarter learning, all seven approved references, timed discussion and a workplace action, owner and success measure as discussion prompts. Keep observed changes separate from modeled effects.
3. **Owner navigation correction.** Remove all seven per-metric Chart data shortcuts from the participant pinned bar in pilot and new replay. Keep Trend charts and each local Chart data disclosure and table accessible. Retain KPI details and every other available shortcut, narrow Team navigation, focus, highlight through refresh, fallback and draft context. Update the inventory and tests to encode this specific exception. With unchanged fixtures expect 23 Q2 and 25 Q3 destinations, subject to inventory verification.
4. **Owner workbook correction.** Replace the easily missed right-side return link with a prominent Return to Session Control button at the top of the Instructor Workbook in pilot and new replay. Verify keyboard operation, focus on return, protected access, staffing hint continuity and closed worked answers after leaving, including via Final Debrief. Preserve retry, revocation and stale-response protection.

## Constraints and evidence

Trace pilot-store projections, standings, server authorization, pilot-view showInstructor, showStandings, showDebrief, debriefLearningReview, refreshPins and workbook lifecycle to the live and replay screens. Check failure paths including unauthorized roles, premature release, stale requests and accidental credential exposure. Use synthetic credentials only in tests. Keep worked answers out of public live assets. Synthetic offline data is inspectable.

Preserve rules, precision, timing, scoring, credentials, publication, storage and APIs. No new persistence, deployment, invitations or historical demo edits. Leave standalone redesign and broader replay reconciliation to 023. Do not assume a fixed final quarter. Reconcile any six-quarter-only documentation with configured behavior from source.

## Verification and owner review

Start from 48 Node tests and ten Chrome suites. Rerun relevant baselines and add direct tests. Compare all four recordings to 021, regenerate the new replay twice and check hashes. Cover partial submissions, waiting, first and final resolve before and after publication, invalid and duplicate actions, instructor and both team boundaries, credential rotation, legacy modes, restart, ties and ineligible teams. Test both owner changes in Full view and focused views, including local chart data with keyboard and equivalent table access. Revisit A06, O01, affected review and workbook rows without duplicate credit. Baseline 54 of 77, provisional 66 of 77 if all twelve new rows are proven.

Exercise specification A01–A08, both palettes and System, blocked storage, focus and contrast, 320/768/1280/1920 widths, doubled text and native 400% zoom. Record real screen-reader, human keyboard and facilitated rehearsal results separately, marking unavailable checks honestly. Provide a short owner walkthrough with exact role, scenario, step, screen, controls, current publication state and next replay action, distinguishing clickable destinations from comparison values. Include both owner corrections and final release checks.
