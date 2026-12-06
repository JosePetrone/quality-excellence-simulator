============================================================
FILE: planning/sprints/013-blue-palette-and-outcome-tiles/requirements.md
============================================================

# Sprint 013 requirements

Apply the approved QualityEdge palette to all pilot role screens and the standalone participant prototype. Render existing quantified Decision-to-Outcome Map contributions as labeled icon tiles with signed amounts and units. Make investment name, block count, purchase quarter, purchase cost, and application quarter easy to scan. Label marginal effects and schedules, including Q7. Preserve the Q1 disruption breakdown and separate observed outcomes.

Preserve engine, stored results, role projections, release logic, standings, decision examples and instructor Learning Insights. Exclude the separate playthrough demo. Carry forward live rehearsal observations and readiness questions.
============================================================
FILE: planning/sprints/013-blue-palette-and-outcome-tiles/blueprint.md
============================================================

# Sprint 013 blueprint

Use the approved blue map reference for card hierarchy and the original UI reference for navy, blue and pale blue. Use shared palette properties within the stylesheets and keep recognizable warnings, visible focus, and labeled distinguishable chart series. Apply responsive tiles to the existing selected published round. Render structured labels, formatted signed amounts, units and marginal notes from the current comparison logic. Decorative icons accompany visible labels. Preserve existing unquantified views and Q1 breakdown. Keep schedules distinct from applied amounts, observed outcomes in their own table, and wide tables in local scroll containers.

## Flight evidence

Cross-layer because role-scoped published data flows through a browser replay into visible investment cards. The invariant is that each tile preserves the selected team's existing modeled value, timing, unit and sign. The pilot-store.mjs snapshot exposes own published rounds and finalStandings only at completion. In pilot-view.js, showSelectedRound and appendInvestmentEffects use the selected round and its contiguous predecessor. modeledContribution invokes the existing simulation.ts resolveQuarter with one current or pending investment omitted, holding other inputs fixed. Preserve that computation and the showDebrief gate.

The existing Sprint 012 Cedar fixture uses two Q1 process blocks costing $20,000 and one Q2 process block costing $10,000 scheduled for Q3. In Q2 the two prior blocks produce delivery +4 percentage points, satisfaction +6 points, operating profit +$10,000, nonconformities −10,000 PPM, poor quality cost −$10,000 and margin +2 percentage points. Observed delivery is 91% versus 85%, a +6-point change. Include same-quarter complaints (+3 points), capped Q4 satisfaction (+10.50 points), mixed training and technology productivity (+0.05 and +0.09 transactions/hour), no recorded effects, and Q6 purchase scheduled for Q7. Check separate teams and pre/post publication projections.

HEAD and local origin/main were 1e8ff1a. Preserve existing owner changes and untracked references, kickoff and demo. Exact live timings, separate scored explanations and access/refresh details remain open.
============================================================
FILE: planning/sprints/013-blue-palette-and-outcome-tiles/acceptance.md
============================================================

# Sprint 013 acceptance

1. Navy, blue and pale blue are consistent across existing sign-in, team, instructor, standings and Final Debrief screens and the standalone participant prototype. Inspect desktop and 390 px, readable contrast, focus, touch, warnings and distinguishable chart series. Keep the demo outside scope.
2. Verify all six Q2 process tiles, distinct Q1 and Q2 purchases and actual observed delivery values against the blueprint. Verify tile content, ordering context and containment on desktop and at 390 px. Exercise all supported investment categories, immediate effects, clipping, mixed productivity, zero effects, Q7, and the intact Q1 breakdown.
3. Rerun Node and three isolated-role Chrome harnesses through resolved/unpublished and published phases, final release, refresh and credential switching. Preserve publications, privacy, Learning Insights, standings, decision examples and existing simulation logic.
4. Record automated evidence separately from live rehearsal evidence. Pacing is measured through Final Debrief and can vary by quarter. Record map use, access and publication issues when observed, and carry forward unverified live evidence. Pilot readiness remains with the owner and instructor.
============================================================
FILE: planning/sprints/013-blue-palette-and-outcome-tiles/handoff-prompt.md
============================================================

# Sprint 013 Builder handoff

- **objective** — Deliver the approved blue palette and readable modeled contribution tiles.
- **owns** — Pilot view and styles, standalone participant palette, focused Chrome assertions and visual evidence, and standard close-out after independent inspection.
- **must_not** — Change simulation, persistence, authentication, release or role projections, published outcomes, standings, example selection, Learning Insights or the demo. Preserve unrelated owner work.
- **acceptance** — Meet every numbered criterion and record outstanding live observations separately.
- **verification** — Run node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts, then node tests/sprint-010-browser.mjs, node tests/sprint-011-browser.mjs and node tests/sprint-012-browser.mjs sequentially with the documented Chrome and Playwright environment. Run node --check on changed JavaScript and git diff --check. Inspect layouts and capture desktop and narrow screenshots. Obtain independent cross-layer inspection before close.
