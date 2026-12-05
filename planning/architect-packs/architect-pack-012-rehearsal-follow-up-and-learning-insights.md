============================================================
FILE: planning/sprints/012-rehearsal-follow-up-and-learning-insights/requirements.md
============================================================

# Sprint 012 requirements

Follow the approved three-column allocation mock-up. Quantify supported modeled contributions in published Q2–Q6 Decision-to-Outcome Maps alongside actual quarter-over-quarter KPIs. Add an instructor-only team and published-quarter Learning Insights selector to Final Debrief. Preserve Q1, rules, persisted and role-projected data, standings, decision examples, charts, exact tables, and the instructor discussion prompt.

============================================================
FILE: planning/sprints/012-rehearsal-follow-up-and-learning-insights/blueprint.md
============================================================

# Sprint 012 blueprint

Use own-team quarter-minus-one publication and category keys in the editable form, with read-only explicit zero counts and distinct quarter headers. Preserve form behavior and accessible labels. Use the unchanged resolver and its authoritative rules to derive modeled contributions from the selected published round and prior decisions, including marginal comparisons for nonlinear or capped metrics. Separate source-quarter costs, due dates and published KPI changes. Do not allocate nonlinear interactions as additive effects. Use the existing learningReview renderer with stable team ID and published quarter in the final instructor gate. Keep valid selections across polling and clear on access loss.

## Flight evidence

Critical because reflections contain team-private decisions. Clean baseline HEAD and local origin/main e20f640. simulation.ts resolveQuarter produces rule-versioned operations, finance, KPIs and explanation IDs. pilot-store.mjs snapshot restricts team private rounds to published own results; instructor rounds include a published flag, and finalStandings is emitted only at completion. pilot-view.js showTeam uses quarter-minus-one own rounds, showSelectedRound uses published history, and showDebrief uses the instructor final gate. Distinct teams, adjacent quarters and zero counts distinguish stale or wrong allocations. Two Q1 process blocks and one Q2 process block distinguish +4 delivery points and −10,000 PPM applied in Q2 from $10,000 Q2 cost and Q3 schedule. Mixed labor reductions and capped satisfaction distinguish marginal and additive interpretations. Different reflections for the same quarter, including zero spend and Q6 delayed investment, plus before/after Q6 release and access changes distinguish incorrect mapping or leakage. Live detailed timings, access/isolation and unaided trade-off results remain unconfirmed.

============================================================
FILE: planning/sprints/012-rehearsal-follow-up-and-learning-insights/acceptance.md
============================================================

# Sprint 012 acceptance

1. All five Q2–Q6 categories use the approved three-column layout, with accurate own previous published counts including explicit zeros, distinct quarter headings, and an independent editable current count. Check Q1, differing teams and quarters, edits and refresh, and inspect desktop and 390 px keyboard/touch layouts without horizontal scrolling.
2. Q2–Q6 shows supported per-investment modeled amounts, purchase-quarter costs, actual published KPIs and previous-publication changes, and future schedule including Q7. Verify every category, the two-versus-one process fixture, immediate complaints, zero purchases, mixed training/technology, and satisfaction clipping. Label nonlinear marginal comparisons. Preserve Q1.
3. Only the instructor after Q6 publication can select a team and published quarter in Final Debrief. Team and instructor mappings/reflections match, including distinct teams, zero spend and beyond-session effect. Verify switching, refresh, and cleanup on access loss. Preserve discussion prompt, charts, exact tables, standings and decision examples.
4. Check complete role projections with three isolated Chrome roles through resolved/unpublished and released states, refresh, sign-out and credential switching. Run existing and focused coverage. Confirm the diff preserves rules, persisted records and release semantics.
5. Separate automation from operator reports. Record outstanding live phase and total timings, review-block elapsed time, live access and isolation, and both teams’ independently timed four-part trade-off explanations. Owner and instructor apply the existing readiness criteria.

============================================================
FILE: planning/sprints/012-rehearsal-follow-up-and-learning-insights/handoff-prompt.md
============================================================

# Sprint 012 handoff prompt

- **objective** — Make previous allocations, modeled contributions, and published learning reflections easier to use.
- **owns** — Pilot presentation, read-only modeling support as needed, targeted automated evidence and standard sprint close-out.
- **must_not** — Change simulation behavior, schemas, role projections, release gates, standings, example selection, teaching content, credentials or hosting.
- **acceptance** — Satisfy numbered acceptance and record pending live evidence separately.
- **verification** — Run node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts, Sprint 010 and 011 Chrome harnesses and focused Sprint 012 Chrome coverage, node --check for changed JavaScript, and git diff --check. Inspect the rendered layouts. Complete critical Fly review and inspection before close.
