============================================================
FILE: planning/sprints/010-quarterly-learning-and-final-debrief/requirements.md
============================================================

# Sprint 010 requirements

Extend the authenticated pilot's published quarterly review with a decision-to-outcome map and ISO 9001 learning links for all seven existing measures. Highlight one reflection tied to an actual decision each quarter. Extend the instructor's final debrief with official standings, side-by-side six-quarter performance, and evidence-backed examples of benefits and trade-offs. Keep the existing engine, persistence, role disclosures, publication and standings rules. Exclude exports, new navigation, scoring of decision impact, and changes to hosting or credentials.

============================================================
FILE: planning/sprints/010-quarterly-learning-and-final-debrief/blueprint.md
============================================================

# Sprint 010 blueprint

Use the existing selected-quarter team review and instructor debrief. Derive read-only content from the existing snapshots. Join effect explanations to the recorded source decision using the current rules: immediate and scheduled originate in the selected quarter, applied originates in the preceding quarter. Show category, blocks, source quarter, effect quarter, modeled KPI direction and actual published observations with their existing baseline and prior-quarter comparisons. Scheduled effects show expected directions without implying realization. Mark delays beyond Q6.

Use ISO 9001:2015 as the labeled pilot teaching edition. Proposed map: delivery 8.5.1 Control of production and service provision, satisfaction 9.1.2 Customer satisfaction, nonconforming transactions 8.7 Control of nonconforming outputs, productivity 7.2 Competence, quality cost and both profit measures 9.1.3 Analysis and evaluation. Verify every title, number and paraphrase against authorized ISO edition material before rendering as verified. Record sources and reviewer. Financial measures are teaching applications of reviewing performance and are not ISO requirements. Select the first nonzero allocation in the order training, complaints, process, risk, technology for reflection. Link it respectively to productivity, satisfaction, on-time delivery, nonconforming transactions and on-time delivery. Tie the prompt to the recorded decision and its modeled timing. For zero allocations ask how the team evaluated existing competence before choosing zero training.

Use official final standings and eligibility. Render side-by-side exact Q1–Q6 values for both aliases for QES and the seven team review measures, with consistent units. Per team, key examples by source quarter and investment category. Select the earliest immediate contribution, then earliest confirmed delayed contribution, then largest individual investment cost, excluding examples already selected at each step. Break ties by source quarter and existing decision category order. Omit empty slots. Present in discussion order without impact scores. Cite purchase-quarter spend and effect-quarter published observations, and label beyond-session pending effects. Distinguish cost or concurrent financial outcome from any claimed effect.

## Flight evidence

Critical because the views combine private decisions with both teams' results in an instructor-only presentation. Git baseline a047006. Engine resolveQuarter produces decisions' result and effect explanations, SQLite rounds persist results, pilot-store.mjs snapshot scopes team details to published own-team rounds and instructor rounds to the instructor. pilot-view.js renders the review and enables the final debrief only with instructor role and official final standings. Preserve these boundaries and the shared alias/QES projection. Inspect full responses and UI with distinct allocations, resolved-unpublished Q1/Q6, refresh, credential switching and revocation. For timing use distinct Q2/Q3 purchases and Q3 productivity falling despite Q3 training purchases, then Q4 application. Check immediate and beyond-session effects. Verify exact official standings and all 12 team-quarter performance pairs. Use repeats, equal costs, a loss and beyond-session decisions to discriminate example selection. Verify each clause against authorized material. The rehearsal confirmed six publications and 12 productivity values, but exact session duration and each team's timed trade-off explanation are pending.

============================================================
FILE: planning/sprints/010-quarterly-learning-and-final-debrief/acceptance.md
============================================================

# Sprint 010 acceptance

1. Across all six published quarters show submitted investments, spending, source and effect quarter, and modeled KPI direction. Distinguish immediate, prior-quarter applied, scheduled and beyond-session effects. Preserve observed results with baseline and prior-quarter deltas and existing financial detail. Verify immediate complaints, the Q3/Q4 delayed-training pattern, zero investments, and Q6 delay. Reconcile all 12 test productivity points.
2. All seven measures have edition, number, title, plain-language description and relevant teaching rationale. Verify all mappings against authorized ISO material. Record the source and reviewer. Test distinct positive allocations and a zero-spend reflection. Verify the selected quarter drives the insight after refresh. No unpublished data.
3. Only after Q6 publication, the instructor dashboard presents official standings and eligibility, side-by-side Q1–Q6 QES and seven measures, and up to three evidence-backed decisions per team in discussion order. Verify exact values, units, selection ties, duplicates, missing categories, a loss and a Q6 delayed purchase. Retain existing eligibility, exact standings order and ties.
4. Verify three separate role contexts, raw responses and UI before and after Q1 and Q6 publication, including resolved but unpublished states, refresh, sign-out, credential switching and revocation. Team payloads have published own-team details and existing shared scores/standings. No team debrief or competitor detail.
5. Verify keyboard and touch selection at narrow width and instructor readability at presentation width. Update the facilitator runbook to record decision, timing, observed KPI movement, financial consequence, prompting, individual and block timing, and the full running 120-minute session clock. Record operator observations separately from automation and leave live readiness with the owner and instructor.
6. Run real regression, syntax, diff and three-role browser checks. Record results and secure fresh inspection before close.

============================================================
FILE: planning/sprints/010-quarterly-learning-and-final-debrief/handoff-prompt.md
============================================================

# Sprint 010 Builder handoff

- objective: Deliver the published team learning review and instructor-only final debrief.
- owns: Pilot frontend and targeted verification, facilitator runbook, validation and standard sprint close-out.
- must_not: Change rules, persistence, access, publication, standings, shared disclosures or hosting. No export, deployment, commit or push. Keep pilot readiness pending.
- acceptance: Satisfy acceptance criteria 1–6.
- verification: Run node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts, node --check src/pilot-view.js, syntax checks for added modules, git diff --check and the three-role browser verification specified in the acceptance criteria. Record actual counts and browser evidence.
