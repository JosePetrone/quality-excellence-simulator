# Sprint 023 Architect handoff — Standalone and replay

Begin read-only 120x Fly discovery from Sprint 022. Verify git state and preserve unrelated work, including the untracked playthrough. Present the plan, flight class, evidence, risks and decisions. Wait for a new explicit owner `go` before creating a Pack or implementing anything.

## Confirmed owner feedback from the Sprint 022 review

These two additions belong to the planned sprint.

1. **Expand or collapse sections.** Place one button at the top of the participant view. Start with eligible sections expanded. When all are open, show **Collapse sections** and close them all on activation. When all are closed or only some are open, show **Expand sections** and open the remaining sections on activation. Update the label after individual toggles too. During discovery map which sections and nested disclosures participate, including how to handle refresh and role changes. Keep each team independent. Preserve drafts, published-quarter selection and access gates. Never automatically reveal protected coaching or worked answers.
2. **Keep Return to Session Control visible while scrolling.** Move the existing workbook return button into the pinned replay toolbar. The requested order is **Show Instructor Workbook**, **Return to Session Control**, **Show latest team results**, **Show Final Debrief**. An instructor at the bottom of a long workbook should be able to return without scrolling up. Preserve keyboard focus on return, answer closure and authorized staffing hints. Plan the equivalent persistent instructor control in the live pilot using its own navigation. Preserve role and publication boundaries.

The owner verified the seven individual Chart data shortcuts are already gone. This is completed Sprint 022 work. Retain Trend charts and local accessible tables.

## Existing roadmap scope

Review the [roadmap](ROADMAP.md), [coverage register](UI-COVERAGE.md), [briefing](ARCHITECT_BRIEFING.md), [state](STATE.md), decisions, risks, questions and [022 sprint](sprints/022-instructor-dashboard/). Of 77 rows, 66 have migration evidence. Assess the remaining eleven without double counting.

- S01–S03 cover standalone opening disruption, spending and validation, results, continuation, completion and reset.
- O02–O06 and O09 cover four replay paths, previous and next steps, restart and completion, role views, workbook/results/debrief jumps, mismatched recorded choices, print and constrained displays.
- O07 and O08 need owner scope decisions. Recommend preserving historical demos and the unrelated playthrough untouched unless specifically authorized.

## References and constraints

Compare the [022 replay](../docs/demo/qualityedge-sprint-022-offline.html), its generator, participant and pilot views with [architecture](../docs/ARCHITECTURE.md), [validation](../docs/VALIDATION.md), [API](../docs/API.md), [workbook](../docs/INSTRUCTOR_WORKBOOK.md), [rehearsal](../docs/FACILITATED_REHEARSAL.md) and [UI specification](../references/sprint-019/QualityEdge-UI-UX.md) including companion visuals. Preserve scoring, precision, timing, credentials, APIs, storage and simulation rules. No deployment or invitations.

## Verification expectations

Start from 50 passing Node tests and eleven Chrome suites. Add direct tests for all three expansion states, individual toggles, independent panes and keyboard operation. Check the toolbar at the top and bottom of the workbook in Full and focused views, including narrow layouts, zoom, focus, restart and stale or unauthorized access. Inspect actual screens for controls obscuring content. Exercise A01–A08, both palettes, System, blocked storage, 320/768/1280/1920 widths, doubled text and native 400% zoom. Compare all four recordings with 022 and verify reproducible generation. Record human keyboard, screen-reader and rehearsal results separately. Provide an owner walkthrough that distinguishes current state from the next recorded action.
