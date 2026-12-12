============================================================
FILE: planning/sprints/017-in-app-workbook-and-participant-design/requirements.md
============================================================

# Sprint 017 requirements

Deliver an instructor-only workbook beside Session Control plus clearer participant staffing, Learning Insights, trend charts and blue results hierarchy. Use the owner-reviewed handoff and its mockups as design references. Existing labels, mechanics and official values govern. Preserve both pilot rulesets, privacy, publication, Final Debrief and simulation behavior. Live rehearsal, invitations and deployment remain outside the implementation scope.

============================================================
FILE: planning/sprints/017-in-app-workbook-and-participant-design/blueprint.md
============================================================

# Sprint 017 blueprint

Use docs/INSTRUCTOR_WORKBOOK.md as editorial source. Keep authored material server-side and return it via a read-only authenticated instructor endpoint using the existing credential lookup and response headers. Return 401 for missing/invalid authority and 403 for valid teams. Use semantic cards, timing graphic and a two-cell worked diagram, default-closed hints and worked answers, and a direct return to Session Control. Make the workbook available across instructor phases. Keep workbook DOM and local data scoped to the current authenticated instructor, guard in-flight responses against credential changes, and clear content on sign-out/revocation. Preserve disclosure state through polling while signed in.

Reuse one responsive two-cell renderer for open-draft and published views. Source draft shortfalls from the existing projectStaffing call and published facts from stored staffing and official KPI. Use the preceding published purchase record for matching applied training, with no purchase claim for unmatched or unavailable coverage. Preserve existing validation and omission explanations. Distinguish draft shift counts, observed values and modeled comparisons.

Reuse trendMetrics icon paths for seven Learning Insights cards and smaller chart icons. Preserve learningInsights mappings and teaching descriptions, link the selected round's decision/result without inferring unsupported causation, and add per-measure questions. Preserve the shared instructor learning renderer and purchase/carry lists. Keep exact selected values and quarter labels, with rounded sparse ticks independent of plotted values. Include flat, negative and small decimal ranges. Apply blue heading and light interior hierarchy with white gutters and legible contrast across participant sections, including submitted blocks and detailed results. Use responsive native controls.

## Flight evidence

Critical because instructor-only coaching and worked answers cross a new authorization boundary. At HEAD e7c4914, serve-pilot.mjs serves an unauthenticated static allowlist before credential processing. Keep workbook content out of that allowlist and public HTML/JS. Trace request through bearer parsing, pilot-store identify and instructor role guard to no-store JSON, then render only into current instructor view. A public-asset text search and role-matrix endpoint check must detect a hidden-client-only implementation. Cover returning to control, sign-out during a pending request and subsequent role entry.

Staffing trace goes from role-scoped snapshot and prior own-team decision through projectStaffing to draft shortfalls, and from stored result.staffing and result.kpis to selected publication. For two prior matching blocks, Q3 B shortage yields 81%, 83%, 84% at zero/one/two moves, with A/B shortfalls (0,2), (0,1), (1,0). Reverse A shortage yields 83%, 84%, 83%, with (2,0), (1,0), (0,1). Use Cedar and Maple across opposite issues. Exercise unmatched training and retrospective quarter switching. Distinguish official 84% from same-issue omission at 81%.

Learning and charts join learningInsights and trendMetrics by measure identity. Profit, margin and poor-quality cost share 9.1.3 yet require separate labels and icons. A selected non-tick value must stay exact when rounded ticks surround it. Live pacing, isolation, per-team unaided explanation and invitation readiness require separate rehearsal evidence.

============================================================
FILE: planning/sprints/017-in-app-workbook-and-participant-design/acceptance.md
============================================================

# Sprint 017 acceptance

1. Both valid pilot types expose the workbook to the instructor in open, resolved and complete phases. Missing and invalid credentials and both team roles are denied server-side. Public assets and team snapshots omit workbook content. Check return, collapsed hints/answers, keyboard use, polling, sign-out/revocation and existing Q6 Final Debrief.
2. At desktop and narrow widths, draft and published staffing both show sender, receiver, opening shortage, donor spare capacity, moved shifts and residual cell shortfalls. Verify both directions including zero/one/two moves, unmatched coverage, before/after publication, selected purchase quarter and exact actual delivery. Keep draft outcomes distinct from official and modeled values.
3. Check all seven clause/title/icon mappings, decision/result context, reflection and financial teaching framing. Exercise participant Results and instructor Final Debrief. Preserve current learning timing.
4. Check all seven chart cards, icon correspondence, sparse rounded ticks including flat/signed/decimal ranges, quarter labels, exact values and responsive layout. Verify blue contrast and hierarchy for submitted and detailed results plus remaining participant views.
5. Run affected Node and browser checks, document the desktop and narrow real-surface review, obtain independent inspection and complete standard close-out. Keep live rehearsal and pilot invitation status separate.

============================================================
FILE: planning/sprints/017-in-app-workbook-and-participant-design/handoff-prompt.md
============================================================

# Sprint 017 Builder handoff

- **objective**: Deliver the instructor workbook and five owner-reviewed presentation changes.
- **owns**: Pilot server, existing role lookup, server-only workbook content, pilot HTML/CSS/view, focused regressions and standard close-out documentation.
- **must_not**: Change simulation formulas, decision rules, persistence, provisioning, publication, credentials, role scope, standalone prototype, deployment or invitations.
- **acceptance**: Satisfy all numbered criteria. Prepare an exact implementation plan before code and wait for fresh Architect pass under Fly.
- **verification**: Run node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts tests/sprint-016.test.ts and node --test --test-isolation=none tests/sprint-015-workbook.test.ts. Run existing sprint-010, 011, 012, 015 and 016 browser scripts in tests plus focused Sprint 017 browser checks. Run node --check on changed JavaScript and git diff --check. Capture desktop and narrow evidence for three roles. Record outcomes and independent inspection in close-out.
