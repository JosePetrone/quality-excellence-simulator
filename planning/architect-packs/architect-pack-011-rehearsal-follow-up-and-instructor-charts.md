============================================================
FILE: planning/sprints/011-rehearsal-follow-up-and-instructor-charts/requirements.md
============================================================

# Sprint 011 requirements

Explain all six scored KPIs in each team's published Q1 Decision-to-Outcome Map, show the prior published block count beside each editable allocation from Q2, and chart both teams' Q1–Q6 results in the instructor's Final Debrief after Q6 publication. Keep exact tables, official standings, debrief example selection, team ISO learning insights and the instructor discussion prompt. Preserve rules, persistence, access and publication. Use PM-2 for the map pattern and PM-4 for comparative trends. Do not add an instructor ISO panel. The December 4 rehearsal completed six quarters and teams used effect feedback. Live timings and individual trade-off explanations remain pending.

============================================================
FILE: planning/sprints/011-rehearsal-follow-up-and-instructor-charts/blueprint.md
============================================================

# Sprint 011 blueprint

For the selected Q1 in pilot-view.js use the existing approved baselines and resolveQuarter(initialTeamState(), zero allocations) as the disrupted/no-investment comparison. Read actual results from the published record. Explain satisfaction from actual complaint blocks and the difference between actual and no-investment results. Explain margin from recorded spending and the actual-versus-counterfactual margin delta. Other metrics have no immediate benefit. Training, process, technology and risk purchases affect operations in Q2, with their spend incurred in Q1. Retain investment timing and published comparisons.

In the editable Q2–Q6 form, place labeled read-only prior counts next to the associated inputs using own-team rounds matched on quarter minus one and the category key. Include zero. Keep existing effect feedback and clear labels outside the editable state and on sign-out.

Within instructor showDebrief, plot QES and the existing seven performance measures in separate two-series charts with Q1–Q6 labels, native units and distinguishable colors and line styles. Build both chart and table values from the same published team-ID histories. Center flat ranges and support negative values. Present tables for exact and accessible lookup. Use the existing instructor plus final standings gate and DOM cleanup.

## Flight evidence

Critical because the views expose private team records and must honor role and publication boundaries. Baseline HEAD and local origin/main 6d7d1f6. simulation.ts resolveQuarter emits KPI, finance and explanation values. pilot-store.mjs stores resolved rounds and snapshot returns published own-team decisions/results, shared aliases/QES and eligible final standings to teams, with all rounds available only to the instructor. pilot-view.js showSelectedRound receives the scoped team rounds, showTeam manages the editable form, and render gates showDebrief to instructor with finalStandings (complete session). Resolved/unpublished Q1 and Q6, refresh, sign-out and credential switching discriminate accidental display or payload leaks. Equal spend with different complaint versus delayed allocations distinguishes margin cost from satisfaction effects. Distinct Q1/Q2 counts including zero distinguish previous publication from current draft or newly resolved decision. Distinct Q1–Q6 series and a negative financial value distinguish alias/quarter swaps and clipped ranges. The latest live rehearsal lacks exact timing and individual trade-off proof.

============================================================
FILE: planning/sprints/011-rehearsal-follow-up-and-instructor-charts/acceptance.md
============================================================

# Sprint 011 acceptance

1. Published Q1 map has baseline, disruption-only, immediate effects/costs and actual for delivery (85% to 81%), satisfaction (70 to 64 out of 100, one block gives 67), nonconforming transactions (40,000 to 50,000 PPM), poor quality cost ($40,000 to $50,000), productivity (2.00 transactions/hour throughout Q1), and operating margin (12% to 10% before investment, minus 2 percentage points per purchased block). State absent immediate benefit explicitly, and distinguish recorded Q1 spend from scheduled Q2 operations. Check all six with zero spend, one complaint plus one delayed block, and equal-spend two complaints versus two delayed blocks. Reconcile with engine and published results, including on revisiting Q1.
2. All five matched current inputs show the immediately preceding own published counts including zero from Q2 onward, with read-only counts and existing applied/scheduled feedback. Check Q1 absence, Q2 resolution before publication, transition to Q3, distinct teams and quarters, draft edits, refresh, and keyboard/touch usability at 390px.
3. Only instructor after Q6 publication sees eight two-team charts across Q1–Q6. Assert 96 values by team ID, quarter and metric against published results and tables. Use nonidentical trajectories and a negative financial result. Inspect distinguishable series and presentation width. Preserve exact tables, standings, decision examples, team ISO mappings and existing instructor discussion prompt.
4. Verify full role responses and UI before and after Q1/Q6 release, including resolved/unpublished, refresh, sign-out and credential switching. Preserve the existing team own-detail and shared scores projection. Re-run the existing regression and Sprint 010 browser checks.
5. Keep live rehearsal and automation separate in the facilitator runbook. Update outdated instructor ISO scope and describe new views. Keep the elapsed session/phase/full review block timings and separately timed unaided team choice, effect timing, KPI change and financial consequence pending until observed. Owner and instructor decide readiness against the runbook.

============================================================
FILE: planning/sprints/011-rehearsal-follow-up-and-instructor-charts/handoff-prompt.md
============================================================

# Sprint 011 Builder handoff

- **objective** — Ship the published Q1 breakdown, prior allocation labels and instructor-only final charts.
- **owns** — Existing pilot presentation, targeted acceptance coverage and standard sprint close-out/runbook updates.
- **must_not** — Change engine rules, persisted records, privacy/publication semantics, standings, decision-example selection, ISO mappings/prompt, hosting or credentials.
- **acceptance** — Fulfill all five acceptance items and record observed evidence and outstanding live readiness.
- **verification** — Run node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts, the documented Sprint 010 Chrome harness and Sprint 011 coverage, node --check on changed JavaScript, and git diff --check. Inspect the real rendered surfaces. Follow the critical Fly plan and inspection gates.
