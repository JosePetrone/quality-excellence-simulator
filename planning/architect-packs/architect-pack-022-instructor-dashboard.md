============================================================
FILE: planning/sprints/022-instructor-dashboard/requirements.md
============================================================

# Sprint 022 requirements

Deliver planning/sprint-022-architect-handoff.md in full, including its verification matrix. Apply references/sprint-019/QualityEdge-UI-UX.md and visuals 01–07, especially 05 and 07. Existing authorized behavior governs. Preserve historical replay files and unrelated work.

============================================================
FILE: planning/sprints/022-instructor-dashboard/blueprint.md
============================================================

# Sprint 022 blueprint

Use shared pilot markup, styles and renderers in pilot and generated offline 022. Wide dashboard uses state and counts, scenario, team cards with history and credential controls, comparison and quarter actions. Compact stacks in reading order. Lead debrief with standings, comparisons, consequences and timed learning. Use responsive grids and accessible tables. Scope the chart exception to local trend disclosures. Use a prominent leading return button with explicit focus.

## Flight evidence

Critical because protected credentials, private results and coaching cross role boundaries. main and upstream d192ca2, unrelated untracked playthrough. Source paths verified at discovery.

- src/pilot-store.mjs read projections through scripts/serve-pilot.mjs /api/session to src/pilot-view.js showInstructor and showStandings. Partial submissions cannot resolve. Resolved final Q3 of three shows instructor detail but no standings or new team result until publish, then complete without Q4. Contrast Q3 of six. Reject wrong roles, duplicate and stale commands, revoke rotated credentials. No secret in shared detail.
- src/pilot-standings.mjs ranks eligible positive closing cash and nonnegative total profit by summed QES hundredths then profit. Use projected order even when rounded averages match. Equal totals and profit can share first, both ineligible means no winner. showDebrief and debriefLearningReview receive instructor final rounds only. Cedar Q3 observed profit increase $20,000 differs from $5,000 modeled process effect.
- refreshPins collects details including chart-* under trends. Keep seven local tables and seven KPI pins but zero chart pins. Q2 30 to 23 and Q3 32 to 25 subject to inventory check. Verify retained destination after refresh and fallback on rewind.
- /api/workbook requires instructor. setWorkbookOpen and clearWorkbook must close answers on return and Final Debrief, preserve same-instructor staffing hints only and ignore revoked or late requests. Synthetic replay intercepts session requests using recorded role states. Compare four recordings to 021. Human accessibility and rehearsal remain unproven.

============================================================
FILE: planning/sprints/022-instructor-dashboard/acceptance.md
============================================================

# Sprint 022 acceptance

1. I04–I10 dashboard and all handoff setup, control, privacy, recovery and configured/legacy states work.
2. F01–F05 final release, role projections, exact standings, trend tables, consequences, detailed review, seven references and existing 20 minute discussion plus action, owner and measure prompts work.
3. Both pilot and 022 replay meet the pinned navigation exception and all retained behavior in the handoff.
4. Both meet the top Return to Session Control button, focus and protected workbook lifecycle requirements.
5. Run full handoff evidence matrix and A01–08, inspect rendered surfaces, distinguish unavailable human checks. Verify recording parity, reproducibility and regression suite.
6. After inspection update coverage once per row, correct general Q6 wording, document evidence and owner walkthrough and finish AGENTS and Fly close-out.

============================================================
FILE: planning/sprints/022-instructor-dashboard/handoff-prompt.md
============================================================

# Sprint 022 handoff-prompt

objective — Facilitate safe publication and final discussion with both owner corrections.
owns — src/pilot.html, src/pilot.css, src/pilot-view.js, new 022 generator, offline replay, Node and browser tests, affected existing tests only for changed UI contracts preserving historical checks, planning and documentation close.
must_not — Preserve all handoff constraints. No commits or changes to playthrough, historical demos, engine, server, API or storage.
acceptance — Meet 1–6 and mandatory handoff evidence.
verification — From repository root with Chrome and Playwright configured
```bash
export CHROME_PATH=/usr/bin/google-chrome CODEX_PLAYWRIGHT_CORE=$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core/index.mjs;
for i in 1 2; do node scripts/generate-sprint-022-demo.mjs && sha256sum docs/demo/qualityedge-sprint-022-offline.html || exit 1; done
node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts tests/sprint-{016,018,019,020,021,022}.test.ts
node --test --test-isolation=none tests/sprint-015-workbook.test.ts
for n in 022 021 020 019 018 017 016 015 012 011 010; do node tests/sprint-$n-browser.mjs || exit 1; done
for f in src/pilot-view.js scripts/generate-sprint-022-demo.mjs tests/sprint-022{.test.ts,-browser.mjs}; do node --check "$f" || exit 1; done
git diff --check
```
