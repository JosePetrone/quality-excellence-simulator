============================================================
FILE: planning/sprints/015-results-explainer-and-instructor-workbook/requirements.md
============================================================

# Sprint 015 requirements

Explain selected published flat or worsening participant KPIs directly below the performance cards when supported by a modeled contribution, purchase cost, or delayed benefit. Provide a separate instructor Markdown workbook covering all five categories, cost, timing, trade-offs, neutral prompts and follow-up hints, with exact synthetic allocations reserved for debrief. Preserve official values, simulator, publication and role boundaries. Live readiness and scenario settings are outside scope.

============================================================
FILE: planning/sprints/015-results-explainer-and-instructor-workbook/blueprint.md
============================================================

# Sprint 015 blueprint

Use src/pilot-view.js and existing styles (add scoped CSS only as needed). Reuse a single omission replay with the existing effects map rather than duplicating rules. Match the six performance cards and use previous publication or Q1 opening values. Treat increases in PPM and poor-quality cost as adverse. Prefer a measurable favorable modeled contribution over timing or upfront cost for a given metric. Show concise evidence for eligible metrics in one section. Use margin for purchase cost; show total actual spend and avoid attributing the full change to spending. Only show schedules for playable quarters and affected metrics. Omit unsupported comparisons. Add docs/INSTRUCTOR_WORKBOOK.md, cross-reference it from the facilitator runbook, and add focused executable checks.

## Flight evidence

Cross-layer: simulation results flow through pilot-store snapshot (published own-team rounds) to showSelectedRound and a same-quarter omission replay via resolveQuarter; the workbook draws from resolveQuarter and finalStandings. The invariant is exact selected-quarter attribution and faithful documentation. HEAD 4ae3d03 and existing owner work are the baseline. Q1 opening 70, disruption-only 64, with one complaint block 67, spend $10,000. Training bought Q1 and Q3 yields 2.04 Q2, 2.00 Q3, 2.08 Q4 in a valid sequence with one then two blocks. Higher peak 78.90 can place behind 72.13 because averages are 66.18 and 66.83 respectively. Verify Q6 purchase cost with no in-session future benefit. Existing live rehearsal evidence remains open. Sandbox default blocks loopback. Independently inspect the diff and checks before close.

============================================================
FILE: planning/sprints/015-results-explainer-and-instructor-workbook/acceptance.md
============================================================

# Sprint 015 acceptance

1. Below the six KPI cards, supported flat or adverse results explain the selected quarter with official comparison plus evidence. Q1 fixture distinguishes 70, 67 and 64. Later fixture distinguishes actual decline from future benefit and uses the prior published quarter.
2. Show financial purchase cost explicitly for an affected flat or adverse margin and omit unsupported explanations and Q7 benefit claims. Preserve quarter switching, official values, release gates, role scoping, cleanup and readable desktop and narrow Results.
3. Workbook covers all five investment categories, affected measures, timing, costs, trade-offs, neutral questions and follow-up hints. Reproducible synthetic debrief shows Q1 comparison and eligible six-quarter peak versus average reversal. Link the facilitator runbook.
4. Run documented Node and sequential browser checks and focused fixtures, inspect both view widths, and complete standard close-out after independent inspection.

============================================================
FILE: planning/sprints/015-results-explainer-and-instructor-workbook/handoff-prompt.md
============================================================

# Sprint 015 handoff-prompt

- **objective**: Deliver the participant explainer and instructor workbook.
- **owns**: Pilot Results rendering and scoped styles, workbook and runbook link, focused tests and standard planning and validation close-out.
- **must_not**: Modify engine, scoring, API, persistence, gates, scenario behavior, demos or standalone participant prototype.
- **acceptance**: Satisfy the four numbered criteria.
- **verification**: Run node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts; node --check src/pilot-view.js; run tests/sprint-010-browser.mjs, tests/sprint-011-browser.mjs and tests/sprint-012-browser.mjs sequentially with documented settings; run focused Sprint 015 fixtures and git diff --check. Inspect Results at 1440 and 390 px.
