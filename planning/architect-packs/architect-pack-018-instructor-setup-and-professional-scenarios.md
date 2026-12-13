============================================================
FILE: planning/sprints/018-instructor-setup-and-professional-scenarios/requirements.md
============================================================

# Sprint 018 requirements

Implement instructor setup for opt-in sessions with Foundational and Professional at 3 or 6 quarters, default Professional/6. Keep original provisioning and saved rules intact. Teams wait before start, and only the authenticated instructor may open Q1 and lock settings. New Professional play includes targeted training, shared issues, lasting directional coverage, a Professional opening brief, and a one-quarter freeze on new improvement spending. Preserve publication privacy, exact official results and existing workbook permissions. Bring the approved Sprint 017 offline demo presentation into the pilot and demonstrate the new setup in a credential-free replay. Live rehearsal, invitations, deployment, Executive, difficulty and starting conditions are outside this sprint.

============================================================
FILE: planning/sprints/018-instructor-setup-and-professional-scenarios/blueprint.md
============================================================

# Sprint 018 blueprint

Use a distinct versioned configured-session checkpoint with setup, open, resolved and complete phases. Reuse SQLite JSON and the existing transaction and credential model. Add opt-in CLI provisioning and an instructor-only start command accepting exactly complexity and quarter count. Apply the transition and lock atomically. Team waiting snapshots expose no private data. Preserve legacy checkpoint shapes, validation and results. Reject invalid configuration and impossible saved phase, rounds, issue or decision state. New Foundational reuses original mechanics. New Professional has a distinct ruleset so saved targeted runs replay with their original rules.

Pass the immutable configured length through engine resolution, checkpoint replay, preview and omission reconstruction, issue validation, publish, role snapshots, browser progress, all timing copy, histories, charts, standings and debrief. Legacy behavior and the standalone participant prototype keep six. Final publish requires no next issue and rejects one if supplied. Expose final purchase costs and distinguish immediate from unavailable delayed effects. Retain normal Q1 opening disruption.

New Professional uses the existing targeted choices and later issues. Add budget freeze to new Professional only. Brief both teams on all possible later issues before their first decision without revealing which issue is locked for a later quarter. Document instructor pacing for three quarters. Lasting cross-training activates next quarter and increments that direction's available capacity up to two, independent of the other direction. Preserve accumulated capacity through use and inactivity. One training direction per purchase quarter. For new Professional cap an actual transfer by matching capacity, shortage and the donor's spare shifts. Legacy staffing retains its existing donor trade-off. Use the durable derived state for preview, resolution and replay. Published coverage and omission explanations must account for qualifying earlier purchases, including after an unused quarter.

For a budget freeze use zero new improvement purchase authority, keep pre-freeze carried allowance intact, and resume normal allocation at the next non-freeze quarter. The freeze quarter itself grants no new allowance. Keep operating cash, scheduled effects and existing coverage independent of the purchase freeze. Require one choice from review risks, follow up on complaints and regular work in freeze quarters, with all purchased blocks zero. Reject freeze choices outside the applicable issue/ruleset. Apply risk review as up to ten fewer nonconforming transactions and complaint follow-up as a one-point satisfaction increase, bounded by existing KPI limits. Either adds 20 labor hours. Regular work adds neither. Resolve both within the existing operating and score formulas. Publish the actual choice, benefit and hours with the official results. Explain zero authority separately from operating cash and distinguish deferred effects from new actions.

Use docs/demo/qualityedge-sprint-017-offline.html as the approved presentation reference. Seven navy trend cards with white plots/text, measure-specific accents, prominent official value and baseline, sparse ticks and shallow readable plots. Match all seven shared Learning Insights cards and preserve exact clause/value mappings. Alternate two light-blue numeric row backgrounds on observed, submitted, financial and detailed participant results. Keep workbook out of the visible Session Control screen by default and on return. Explicit navigation reveals and fetches it. Pending responses, lifecycle events and polling cannot reopen it. Preserve credential checks and cleanup. Add a reproducible credential-free Sprint 018 offline replay using current role panes and calculated fixtures for offered configurations, without changing the owner’s untracked playthrough. One Full-to-Cedar selection must work.

## Flight evidence

Critical because instructor-only setup affects durable rules and official results. At baseline main 8ab9a96, scripts/serve-pilot.mjs dispatches bearer-authorized commands into src/pilot-store.mjs command transactions. The existing load/checkpointMatches replays all accepted rounds through src/simulation.ts. Store publish and view progress, publish payload, chart bounds and timing use six, while src/pilot-standings.mjs already averages supplied rounds. Trace the locked configuration to all those sinks, including omission replay, and keep legacy files readable. Prove setup authorization and single-winner start with two competing valid configurations, then restart. Assert wrong roles, bad input, premature submit, repeat start, and malformed saved state fail without accepted state changes.

For three-quarter Professional, buy one process block in Q2, verify Q3 gains 200 on-time transactions and reduces errors by 50 against the same-issue omission, and buy tech in Q3. Verify terminal cost, absence of Q4 and rejection of a supplied next issue. Independently reconcile non-flat standings against three rounds. Compare one Foundational training block and Professional standard-work block under normal Q2 conditions: both add 100 on-time transactions, only Foundational subtracts 25 errors and 100 labor hours.

For lasting training, buy A-to-B in Q1, have no shortage Q2 while buying B-to-A, and test shortages on both sides in later quarters. Include repeated same-direction purchases at capacity, restart and a shortage with one spare donor shift despite capacity two. For freeze, enter with nonzero carried allowance and a previous process purchase, verify zero new investment, retained balance and recovery with next normal grant. Compare identical inputs across regular work, risk review and complaint follow-up: ten fewer errors and 20 hours for risk, one satisfaction point and 20 hours for follow-up, with cost/QES/productivity computed by existing formulas. Verify these from published/replayed data and separate actual application from pending purchases. Freeze allocation interpretation is one grant fewer for each frozen quarter.

Workbook authority stays at the existing no-store server endpoint. Exercise both team credentials, signed-out and stale responses, including navigation away while the request is pending. The offline page embeds synthetic workbook and replay data; live public assets and team snapshots omit workbook answers. Independently inspect both app and offline at 1440 and 390 px, keeping local evidence distinct from human rehearsal.

============================================================
FILE: planning/sprints/018-instructor-setup-and-professional-scenarios/acceptance.md
============================================================

# Sprint 018 acceptance

1. Authorized opt-in instructor setup defaults correctly, supports all four combinations and locks on start. Waiting, wrong roles, invalid settings, repeat/concurrent starts and restart behave as specified. Both existing saved rulesets and CLI paths still work.
2. Verify actual Foundational versus Professional gameplay and briefing. Replay a configured Professional six-quarter path and alternate three-quarter path to Final Debrief. Verify issue boundaries, delayed timing, chart values/quarters and standings from exact published scores.
3. Verify lasting cross-training in both directions, cap, donor spare limit and usage after inactivity, with unchanged legacy rules. Published explanations and reload/replay reflect actual earlier qualifying purchases.
4. Verify freeze authority and rejection, allowance recovery, scheduled effects, exact action differences, disclosure only at quarter opening, and both teams' scoped and published outcomes. Reconcile costs, staff hours and scores. Cover terminal behavior.
5. Check all approved demo presentation changes and workbook open/return behavior at 1440 and 390 px for instructor and both teams, including delayed response and existing workbook access boundaries. Verify offline setup, derived results and Full-to-Cedar in one selection.
6. Run affected engine, store, workbook and browser regressions, plus focused Sprint 018 checks and real visual verification. Record actual evidence. Complete the critical flight inspection and standard close-out before declaring completion.

============================================================
FILE: planning/sprints/018-instructor-setup-and-professional-scenarios/handoff-prompt.md
============================================================

# Sprint 018 Builder handoff

- **objective** Deliver instructor-configured pilot sessions with the agreed Professional mechanics, pre-game briefing and approved offline refinements.
- **owns** Pilot engine, store, server, browser, workbook timing guidance, Sprint 018 offline replay, focused tests, affected pilot docs and method close-out files.
- **must_not** Reinterpret saved legacy sessions, broaden access or release boundaries, change unrelated prototype or owner playthrough, deploy, invite, commit or push.
- **acceptance** Meet all six numbered criteria from acceptance.md and document independently verifiable flight evidence.
- **verification** Run node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts tests/sprint-016.test.ts tests/sprint-018.test.ts; node --test --test-isolation=none tests/sprint-015-workbook.test.ts; run affected browser scripts tests/sprint-{010,011,012,015,016,017,018}-browser.mjs individually with CODEX_PLAYWRIGHT_CORE and CHROME_PATH configured; node --check on changed executable files and git diff --check. Record browser visual evidence and explicit counts. Follow critical Fly exact-plan review and independent inspection, then standard close-out and read-back.
