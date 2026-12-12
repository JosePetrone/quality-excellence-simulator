============================================================
FILE: planning/sprints/016-targeted-training-and-quarter-issues/requirements.md
============================================================

# Sprint 016 requirements

Offer targeted employee training, shared instructor-selected issues, and directional cross-trained staffing in an opt-in pilot ruleset. Preserve original saved sessions, stand-alone prototype, credentials, result visibility and standings rules. Hiring, rosters, scheduling, difficulty, configurable starts, real invitations and deployment are outside scope.

============================================================
FILE: planning/sprints/016-targeted-training-and-quarter-issues/blueprint.md
============================================================

# Sprint 016 blueprint

Keep Q1 disruption. For the opt-in ruleset only, Q1 has fixed opening context, and the instructor explicitly selects Normal operations, Service demand surge, Quality problem or Staffing shortage for the next quarter in the resolved phase. For staffing shortages the instructor selects Cell A or B. The publish command atomically publishes, opens and locks the next issue. No selection for Q6 publication. No next issue in team snapshots before opening. Version each session at creation via explicit provisioning opt-in. Keep legacy init and shape, results, controls and checkpoint replay exact. Store locked issues including Normal operations with each resolved round and carry the current issue through restart. Validate issue shape, quarter/phase and roles server side, enforce existing same-origin checks and atomic transactions. Validate version-specific exact decisions and replay all stored results and next states. A stale or conflicting publish must fail. No migration.

Employee training selects one focus and 0–5 blocks, cross-training capped at 2, with canonical absence of focus/direction when zero. Cross-training uses one direction. All blocks cost $10,000 in purchase quarter and apply only in following quarter. Standard work and handoffs applies +100 on-time transactions per block, error prevention applies −25 nonconforming, tools and workflow applies −100 labor hours, and cross-training applies one backup shift per block, with no direct KPI delta. Existing other investments retain formulas. Demand surge is −300 on-time. Quality problem is +75 nonconforming. Normal operations adds nothing. Staffing shortage affects one cell with two shifts short and the other with one spare. A transfer is permitted only in a matching trained direction and capped at trained shifts and receiving shortage. Otherwise zero is the only valid transfer. The preview defaults to zero. Remaining shortage is 2 minus transfers at receiving and max(0, transfers − 1) at donor. On-time penalty is 100 transactions per uncovered A shift and 200 per uncovered B shift, applied before existing clamp and KPI calculation. No direct staffing effects on hours, expenses or defects. All existing denominators, cost, budget, KPI weights, rounding and standings formulas stay in effect.

Share one pure projection between browser preview and engine. Show both teams the same briefing and their own eligibility and choice, preserve a same-quarter draft across polling, restore accepted values on reload, and reset on quarter or identity change. Explain next-quarter backup training before investment with no future issue disclosure. Q2 Normal example coaches that only B regular staff can perform B work. Published results distinguish pressure, chosen transfer and observed outcomes. Replay omission using the selected published round's issue/version and prior round state. For omitted applied cross-training, zero dependent transfers and disclose this in the comparison. Keep explicit purchase cost in the adverse margin explanation and omit post-session scheduled claims. Adjust effect labels and affected measures to match focus. Update instructor workbook with neutral coaching and verified coverage example and link runbook. Label original workbook examples as original ruleset.

## Flight evidence

Critical because instructor-only issue locking is a new authority boundary and silent replay/scoring drift could affect saved sessions. HEAD 347ea2f and existing owner edits were inspected. Trace from authenticated publish in scripts/serve-pilot.mjs through command, publish, snapshot and checkpointMatches in src/pilot-store.mjs, then resolveQuarter in src/simulation.ts and Decision Center, Results, and resultWithoutInvestment in src/pilot-view.js. Each round has one immutable issue, both teams consume that issue, and only role-appropriate data reaches each view. Existing checkpointMatches uses exact replay and validates even outstanding decisions. Preserve legacy path. Reject wrong role, missing/invalid issue and stale phase without mutating state. Team snapshots never expose competing private records or unpublished details. Verify persistence across restart and rejection of inconsistent settled issue/outcome checkpoints.

Q2 normal, Q3 B shortage, prior A→B training two blocks, otherwise zero, yields 81%, 83%, 84% for zero, one and two transfers; A/B shortfalls (0,2), (0,1), (1,0). Reverse shortage yields 83%, 84%, 83% for zero, one and two, with the second transfer moving shortage to more time-sensitive B. Baseline on-time 85%, surge 82%, quality problem 47,500 PPM and $47,500 poor-quality cost, normal 40,000 PPM and $40,000. A standard work block in isolation yields 86% next quarter and preserves 40,000 PPM and 2.00 transactions/hour. Error prevention yields 37,500 PPM and leaves other direct measures at baseline. Workflow yields 2.04 transactions/hour and other direct measures at baseline. Two backup blocks cost $20,000 and alone add no KPI benefit. In the 84% example, omitting prior cross-training and its transfer yields 81%, with the same shortage. Sprint 015 workbook qualifies as a legacy replay fixture. Live rehearsal readiness and all calibration beyond the accepted prototype remain open.

============================================================
FILE: planning/sprints/016-targeted-training-and-quarter-issues/acceptance.md
============================================================

# Sprint 016 acceptance

1. Verify all four training focuses, both directions, cap, cost, activation after one quarter, expiry, and only the prescribed direct KPI deltas. Check zero, one and two blocks, invalid input and Q6.
2. Verify both roles' event visibility and all four issues, instructor-only locking on publish, correct terminal Q6, stale/duplicate/invalid command behavior and atomic rollback. Verify legacy interactive sessions and a pre-change persisted v1 checkpoint.
3. Verify exact B and reverse A shortage outcomes in Flight evidence, unmatched and no-shortage rules, both coverage directions, zero/one/two transfers, donor shortage, and rejection of invalid transfers. Verify deterministic replay and reconnect including persisted issue and accepted decisions.
4. Verify three isolated browser roles, editable drafts during polling, accepted decision on reconnect, default transfer, shared briefing, private coverage, unpublished and published boundaries, quarter switching, effect timing, and selected published Results. Verify omission replay holds event fixed and removes dependent transfer when training is omitted. Preserve Sprint 015 purchase cost explanation. Inspect desktop and narrow layouts.
5. Verify workbook and runbook examples against engine. Run targeted and existing checks, independent review and inspection, and standard planning and documentation close-out.

============================================================
FILE: planning/sprints/016-targeted-training-and-quarter-issues/handoff-prompt.md
============================================================

# Sprint 016 handoff-prompt

- **objective**: Deliver the opt-in targeted training, shared issues and cross-trained staffing prototype.
- **owns**: src/simulation.ts, src/pilot-store.mjs, scripts/serve-pilot.mjs, src/pilot-view.js, src/pilot.html, src/pilot.css, focused tests, API/architecture/validation docs, instructor workbook/runbook and standard close-out.
- **must_not**: Rewrite old sessions, change credential or disclosure rules, touch owner files, add deployment/invitations, change standalone participant behavior, change other investments, scoring rules or introduce scope outside the acceptance criteria.
- **acceptance**: Satisfy all five numbered criteria.
- **verification**: Run node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts tests/sprint-016.test.ts; node --test --test-isolation=none tests/sprint-015-workbook.test.ts; node --check src/pilot-view.js; run browser fixtures tests/sprint-010-browser.mjs, tests/sprint-011-browser.mjs, tests/sprint-012-browser.mjs, tests/sprint-015-browser.mjs and tests/sprint-016-browser.mjs sequentially with documented Chrome settings; inspect at 1440 and 390 px; git diff --check.
