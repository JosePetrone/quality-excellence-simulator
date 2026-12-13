============================================================
FILE: planning/sprints/023-standalone-and-replay/requirements.md
============================================================

# Sprint 023 requirements

Deliver planning/sprint-023-architect-handoff.md in full, with references/sprint-019/QualityEdge-UI-UX.md and companion visuals. Owner approved excluding O07 and O08 unchanged. Keep KPI selectors independent. No new simulation behavior.

============================================================
FILE: planning/sprints/023-standalone-and-replay/blueprint.md
============================================================

# Sprint 023 blueprint

Use the shared appearance across standalone and pilot, with existing standalone actions. Generate a new self-contained 023 replay from 022. Show current state separately from next action. Keep compact pinned actions reachable without obscuring content or keyboard focus. Print readable content.

## Flight evidence

Critical because instructor information and publication boundaries could leak. Verified main 07742c4 plus unrelated untracked playthrough. Preserve identical recorded choices, precision and access.
- src/participant-view.js displaySpend → participant.submit → showResult. Reject excess spending without advancing. Compare exact budget with one block over, cash distinct from authority.
- src/pilot-view.js showTeam, showTeamTrends and refreshPins rebuild nested details and purchase buttons. Maintain per-pane semantic open states across polling and rerender, including hidden descendants of collapsed parents. New eligible items start open. Do not include hidden gated sections. A closed purchase under an open History means Expand, even when every other section is open. Cedar toggles cannot change Maple. Reset on new identity or restart.
- scripts/generate-sprint-022-demo.mjs draw → showReplay and focusView → leaveWorkbook. Connect outer toolbar to instructor frame only, using live workbook state. Use shared return behavior in pilot navigation and replay. setWorkbookOpen(false) resets answers while preserving allowed staffing hints. clearWorkbook must invalidate stale access. Test delayed response after sign-out and denied team access. At Professional six step 25 Q5 remains published, step 26 releases Q6. Compare all four record sets to frozen 022.
- Human accessibility and rehearsal evidence remain separate and pending unless observed.

============================================================
FILE: planning/sprints/023-standalone-and-replay/acceptance.md
============================================================

# Sprint 023 acceptance

1. Migrate S01–03 with disruption, spending, validation, results, continuation, completion and existing reset behavior.
2. Migrate O02–06 and O09 including all paths, previous/next, restart, terminal, role views, jumps, mismatch, print and constrained layouts. Preserve O01.
3. One top button per eligible participant pane. Collapse sections only when all open, Expand sections otherwise. Synchronize after individual and keyboard changes. Include feedback, insights, map, blocks, outcomes, finances, trends with local tables, history with purchases, authorized detailed results and published scores with rounds. Exclude KPI selectors, menus, inputs and instructor content. Preserve pins without seven chart shortcuts, team independence, drafts, quarter selection and access.
4. Move return into pinned replay toolbar in handoff order, disabled when closed. Equivalent persistent live instructor action. Verify focus, hint and answer lifecycle, no step change, stale and unauthorized paths.
5. Complete handoff matrix, A01–08, actual visual inspection including narrow wrapping, recording parity and reproducibility. Separate human checks.
6. After inspection reconcile coverage once per row (target 75 migrated plus two excluded), document evidence, owner walkthrough and complete Fly and AGENTS close including archive verification.

============================================================
FILE: planning/sprints/023-standalone-and-replay/handoff-prompt.md
============================================================

# Sprint 023 handoff-prompt

objective — Complete standalone and replay usability with safe participant and instructor controls.
owns — src/participant.html, participant.css, participant-view.js, pilot.html, pilot.css, pilot-view.js, new 023 generator and offline HTML, 023 tests, existing tests only for changed live contracts retaining historical assertions, planning and docs close.
must_not — No changes to historical demos, playthrough, engine, rules, timing, precision, credentials, APIs, storage, servers. No commit, deployment or invitations.
acceptance — All six criteria and referenced handoff.
verification — From repository root with Chrome and Playwright configured
```bash
export CHROME_PATH=/usr/bin/google-chrome CODEX_PLAYWRIGHT_CORE=$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core/index.mjs;
for i in 1 2; do node scripts/generate-sprint-023-demo.mjs && sha256sum docs/demo/qualityedge-sprint-023-offline.html || exit 1; done
node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts tests/sprint-{016,018,019,020,021,022,023}.test.ts
node --test --test-isolation=none tests/sprint-015-workbook.test.ts
for n in 023 022 021 020 019 018 017 016 015 012 011 010; do node tests/sprint-$n-browser.mjs || exit 1; done
for f in src/participant-view.js src/pilot-view.js scripts/generate-sprint-023-demo.mjs tests/sprint-023{.test.ts,-browser.mjs}; do node --check "$f" || exit 1; done
git diff --check
```
