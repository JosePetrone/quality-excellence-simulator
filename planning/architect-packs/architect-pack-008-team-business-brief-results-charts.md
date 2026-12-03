# Architect Pack 008 — Team business brief and results charts

============================================================
FILE: planning/sprints/008-team-business-brief-results-charts/requirements.md
============================================================

# Sprint 008 requirements

Before Q1 submission, show both teams an opening brief in the authenticated pilot. Explain the approved starting business performance, current delivery and quality problems, Q1 disruption, and goals so teams can explain their first investment priority.

After each instructor publication, show interactive on-time delivery, customer satisfaction and operating profit trends plus selected-quarter investments, effect timing and observed outcomes. Retain all six published quarters after completion. Follow existing disclosures.

Update the facilitator runbook for the owner-led private HTTPS timed rehearsal after both features are verified. Capture individual team evidence, trade-off reasoning and actual pacing against 120 minutes. Pilot readiness remains pending until the owner reviews live evidence.

============================================================
FILE: planning/sprints/008-team-business-brief-results-charts/blueprint.md
============================================================

# Sprint 008 blueprint

Use the Decision Center and Participant Results images and overview in references/ for layout. Present the approved pre-disruption baseline near Q1 decisions: 85% on time, 70/100 satisfaction and $60,000 operating profit before improvement spend. Explain 400 nonconforming transactions of 10,000, the Q1 disruption of 400 fewer on-time and 100 more nonconforming transactions, and goals of improving delivery, satisfaction and service quality while protecting profitability and cash. Distinguish $100,000 opening cash from $50,000 Q1 authority. Keep the brief available while Q1 decisions are open, including refresh.

Use the existing dependency-free pilot UI and role-filtered state. Place results outside the decision form. Show separately scaled and unit-labeled trend charts from baseline through each published quarter, with one native quarter selector and readable exact selected values. Default to latest published on entry, preserve a valid historical selection while browsing, and reset on sign-out. Reuse existing investment explanation and display logic where practical. For the selected quarter show submitted block counts, immediate and applied effects with source quarter, scheduled effects with destination quarter or beyond session for Q6, and distinctly labeled observed results. Keep the existing latest published feedback available for the runbook task.

## Flight evidence

Critical because an incorrect projection or stale UI could disclose private records. Verified clean git baseline f5ace50. Approved figures derive from the Sprint 002 blueprint and src/simulation.ts. Quarterly engine results persist in SQLite and src/pilot-store.mjs snapshot filters published rounds and selects the authenticated team; scripts/serve-pilot.mjs serves the role snapshot and src/pilot-view.js renders it. The instructor can see resolved rounds and both parties share published alias/QES and final standings under current rules. Presentation consumes only own published rounds; no schema, wire contract, engine or authorization changes are needed. Sign-out and invalid credentials clear private UI. Existing checkpoints already contain the needed values.

Discriminators: different Cedar and Maple investments and KPI values expose competitor leaks; inspect full team payloads and UI while Q1 and Q6 are resolved and after publication. Two or three Q1 process blocks versus one Q2 process block distinguish a Q1-source applied effect from the Q2-source scheduled Q3 effect in the Q2 view. A negative operating profit distinguishes an actual dollar series from margin, cash, or a zero-clamped chart. Baseline is approved pre-disruption scenario data; there is no approved historical series. Live pacing and participant performance remain unobserved for this version.

============================================================
FILE: planning/sprints/008-team-business-brief-results-charts/acceptance.md
============================================================

# Sprint 008 acceptance

1. Both teams can read the brief on entry and refresh before Q1 submission. Verify the approved performance, disruption, goals, cash and authority figures and their labels.
2. Each trend adds the correct own-team point only on publication. Verify units, readable exact values, negative profit, and keyboard and touch quarter selection at a narrow viewport. On initial entry default to the latest publication. After Q6 and refresh, select every quarter in chronological history.
3. The selected detail shows submitted investments, source and timing of applied and immediate effects, later scheduled effects including beyond session in Q6, and separately labeled actual outcomes. Verify the Q1/Q2 process fixture in the blueprint and reconcile chart values to the published result.
4. With distinct teams and an instructor, inspect state payload and UI before and after publishing Q1 and Q6. Verify only own published details and approved shared disclosures, plus role switch, sign-out and expired/invalid access cleanup. Existing instructor controls, latest feedback, standings and debrief remain functional.
5. Extend the existing runbook and evidence sheet for both teams: Q1 brief use and investment rationale; Q2 chart/quarter use and attribution followed by a reasoned Q3 decision; Q6 earlier-quarter review and a trade-off linked to observed trends. Preserve independent budget recovery, separate per-team scoring, private HTTPS access and isolation checks, confidentiality, and elapsed timing including interruptions against the 120-minute target. Owner and instructor conduct the run and decide readiness; report it pending until evidence exists.
6. Run the full Node suites, local pilot browser verification and git diff check. Record actual results and obtain independent inspection.

============================================================
FILE: planning/sprints/008-team-business-brief-results-charts/handoff-prompt.md
============================================================

# Sprint 008 Builder handoff

- objective: Deliver team business context and private published results charts, and prepare the timed rehearsal evidence capture.
- owns: Pilot frontend and targeted automated tests, docs/FACILITATED_REHEARSAL.md and docs/VALIDATION.md, plus authorized sprint close-out files.
- must_not: Change rules, authorization, publication timing, stored data model or shared disclosures; schedule or claim a human rehearsal; commit, push, merge or deploy.
- acceptance: Meet criteria 1–6 and preserve current feedback and instructor flow.
- verification: Run node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts on the documented Node runtime, run git diff --check and exercise the three-role pilot browser checks in acceptance. Record environment limits and actual evidence.
