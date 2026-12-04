============================================================
FILE: planning/sprints/009-deeper-team-results-review/requirements.md
============================================================

# Sprint 009 requirements

Give teams seven trends and a selected-quarter review of baseline and prior published quarter changes, submitted investments, effect timing and financial trade-offs. Preserve the existing pilot rules and release boundaries. Update the facilitator runbook for a timed three-computer rehearsal. Pilot readiness requires owner and instructor review of live evidence.

============================================================
FILE: planning/sprints/009-deeper-team-results-review/blueprint.md
============================================================

# Sprint 009 blueprint

Extend the existing team results selector, canvas charts and accessible exact values. Use the Sprint 002 pre-disruption baseline, including 40,000 PPM, $40,000 poor quality cost, 2.00 transactions/hour and 12.00% margin. Use a compact comparison table with selected values and signed changes, in percentage points for rates. Q1 has only a baseline comparison. Reuse investment feedback and finance formatting where practical. In selected results, keep observed outcomes separate from investment effects and show the source and destination quarter as appropriate. Display engine finance fields directly.

## Flight evidence

Critical because the review presents private results. Baseline de9dc88. Engine resolveQuarter produces KPIs, financial results and effect IDs. SQLite checkpoints store the results, pilot-store.mjs snapshot filters published rounds and projects only the authenticated team's details, and pilot-view.js renders those details. Keep this contract unchanged. Check full payloads and UI with different team decisions before and after Q1 and Q6 publication, including resolved but unpublished Q6, refresh, role switch, sign-out, and invalidated access.

Use Q1 two process, one training and two complaint blocks, then Q2 one process block. Q1 profit is zero. Q2 profit is $62,500, margin 12.50%, PPM 27,500, quality cost $27,500, productivity 2.04, cash $162,500 and remaining authority $40,000. Q2 applies the two Q1 process blocks and schedules one Q2 block for Q3. Add a distinct loss quarter and Q6 delayed decision. Compare initial Q1 to the pre-disruption baseline, and Q2 to both baseline and Q1 so selecting the wrong comparison source changes the output. Live participant performance and pacing are pending.

============================================================
FILE: planning/sprints/009-deeper-team-results-review/acceptance.md
============================================================

# Sprint 009 acceptance

1. Seven charts show only published own-team points, with units and readable selected values. Maintain dollar profit and verify a loss in dollars and percent. Verify exact values and chronological Q1–Q6 after publication and refresh, with narrow viewport keyboard and touch selection.
2. Selected results show all seven values and signed deltas from baseline and prior published quarter when present. Percentage deltas use percentage points. Submitted blocks and total spending, immediate and applied effects with source quarter, later effects including after Q6, and observed outcomes are clear. Verify discriminators in blueprint.
3. Show revenue, base expenses, quality cost, improvement spending, profit, closing cash and remaining authority from published finances. Reconcile profit, closing cash and remaining authority against engine fields.
4. Verify team payloads and UI before and after Q1 and Q6 publication with distinct teams and instructor. Preserve existing shared scores, standings and instructor controls. Verify no unpublished or competing details, and cleanup on sign-out, role switch and invalidated access.
5. Update the three-computer runbook and evidence sheet with separate team trade-off observations, timing from prompt to response and whole review block duration. Credit choice, timing, KPI change and financial consequence. Preserve isolation checks, privacy, running clock through interruptions and the 120-minute target. The owner and instructor conduct the rehearsal and decide readiness.
6. Run Node suites, syntax checks, git diff check and local three-role browser verification. Record results and obtain fresh inspection.

============================================================
FILE: planning/sprints/009-deeper-team-results-review/handoff-prompt.md
============================================================

# Sprint 009 Builder handoff

- objective: Deliver the deeper private team results review and timed rehearsal evidence capture.
- owns: Pilot frontend, targeted verification, facilitator runbook, validation and standard sprint close-out.
- must_not: Change simulation, persistence, authorization, publication or shared disclosures. No unapproved commit, push, merge or deployment. Leave live rehearsal evidence pending.
- acceptance: Satisfy criteria 1–6.
- verification: Run node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts, node --check src/pilot-view.js, git diff --check and the acceptance three-role browser checks. Record actual results.
