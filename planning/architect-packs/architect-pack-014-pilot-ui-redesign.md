============================================================
FILE: planning/sprints/014-pilot-ui-redesign/requirements.md
============================================================

# Sprint 014 requirements

Follow the four owner references listed in the kickoff handoff. Give the pilot a shared blue shell with role-specific navigation and cards. Lead Decision Center with briefing, event context and allocation. Lead Results with official KPI and financial summaries and keep the modeled map, trends and learning accessible. Lead Session Control with state, actions and submissions. Lead Final Debrief with standings and trends, followed by decision examples, learning and reflection.

Keep the existing simulated business, official values, private team results, release gates and facilitator workflow. Exclude reference-only countdown, forecasts, active event management, exports, and mock data. Leave the standalone prototype and demo outside scope.

============================================================
FILE: planning/sprints/014-pilot-ui-redesign/blueprint.md
============================================================

# Sprint 014 blueprint

Own src/pilot.html, src/pilot.css and src/pilot-view.js for presentation. Preserve existing controls, form state, snapshot renderers and underlying decisions. Use role-scoped in-page navigation to existing sections, a responsive desktop rail, and compact mobile navigation. Use existing result and formatting helpers for summary cards, reorder content without changing values, and retain scroll containers and accessible text. Inspect participant views at both widths before extending shared patterns to instructor views.

## Flight evidence

Local flight because the browser presentation is the sole affected layer. Existing role snapshots and official published round records are the source of truth. The invariant is that reorganizing the UI preserves action availability, published values, role isolation and selected-quarter context. render, showTeam, showSelectedRound, showInstructor and showDebrief are the verified presentation entry points. No new transformation or layer trace is needed. The existing regression fixture distinguishes the Q2 modeled delivery effect (+4 points) from observed change (+10 versus Q1; +6 versus opening baseline). Baseline HEAD is 69ee8aa. Existing owner changes to AGENTS, references and the demo are outside the flight. Remaining live pilot readiness evidence is open.

============================================================
FILE: planning/sprints/014-pilot-ui-redesign/acceptance.md
============================================================

# Sprint 014 acceptance

1. All four surfaces visibly share the blue shell, role navigation and card hierarchy. Inspect each in Chrome at 1440 and 390 px. Navigation works by keyboard, focus remains visible, and wide data scrolls within its region.
2. Teams retain briefing, event, budget, current and prior allocations, and existing submission behavior, including retention of an in-progress draft across same-quarter polling.
3. Published review leads with six KPIs and financial values from the selected official outcome. Retain modeled, observed and scheduled effects, quarter selection, disclosures, trends and Learning Insights.
4. Instructor can monitor both submissions, resolve and publish at the existing gates, and review histories. Only the instructor sees final teaching detail, after Q6 publication. Preserve shared official standings, separated role data and cleanup on access loss.
5. Run the existing Node and sequential Chrome suites, syntax and diff checks, and record actual evidence. Preserve the open live readiness criteria.

============================================================
FILE: planning/sprints/014-pilot-ui-redesign/handoff-prompt.md
============================================================

# Sprint 014 Builder handoff

- **objective**: Deliver the approved four-screen pilot UI redesign.
- **owns**: src/pilot.html, src/pilot.css, src/pilot-view.js, focused browser verification, and standard sprint close-out.
- **must_not**: Change API, engine, persistence, authorization, publication rules, standalone prototype, demo or add scenario features.
- **acceptance**: Meet all five numbered criteria; capture desktop and narrow evidence, starting with participant views.
- **verification**: Run node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts; node --check src/pilot-view.js; run node tests/sprint-010-browser.mjs, node tests/sprint-011-browser.mjs and node tests/sprint-012-browser.mjs sequentially with documented browser settings; inspect all four live views and run git diff --check.
