============================================================
FILE: planning/sprints/020-participant-review/requirements.md
============================================================

# Sprint 020 requirements

Deliver the approved Sprint 020 handoff (planning/sprint-020-architect-handoff.md) and specification references/sprint-019/QualityEdge-UI-UX.md using images 01 Light/Dark, 02 and 03. Help teams find published outcomes, explain changes and follow purchases to effective quarters in pilot and new replay. Cover R01–14, R17 and revisit A06/O01. Preserve historical artifacts.

============================================================
FILE: planning/sprints/020-participant-review/blueprint.md
============================================================

# Sprint 020 blueprint

Use shared pilot assets, semantic links, disclosures, existing simulation and authorized data. Keep selected review and purchase context in memory separate from decisions. Extend the 019 generator into 020, retaining recordings and distinguishing outer controls.

## Flight evidence
Critical. Private results and instructor content must remain gated. main 7ac025b at origin/main with unrelated untracked playthrough. serve-pilot.mjs → pilot-store.mjs snapshot filters published rounds by role, projects own decision/result and shared alias/qes → pilot-view.js showSelectedRound, showTeamBlockHistory and learningReview → DOM and replay frames. Resolved but unpublished must show no new result even after navigation. Clear state on signout, preserve workbook denial and stale response guards. Match trendMetrics by identity, use resolveQuarter via resultWithoutInvestment and coverageOmission with historical decisions and issue. Never add omissions. Verify examples in acceptance. Static nav in 400px Full frame and startup-only matchMedia leave menu expanded after pilot resize 1280→500. Listen across breakpoint, account for sticky height and focused targets. Discovery used recorded pilot responses, verify real server separately. Human accessibility and rehearsal remain open.

============================================================
FILE: planning/sprints/020-participant-review/acceptance.md
============================================================

# Sprint 020 acceptance

1. Sticky tab-like team links for Decision Center, Results, Investment History and published ISO Insights, preserve anchors, current state, keyboard, focus and return paths. Team navigation below 768, collapse on entry. Exercise Full, focused Cedar/Maple after Q2, scroll, resize repeatedly, intact draft.
2. Published selector independent of play, six KPI tiles, profit trend and finance summary, all chart tables and metric details with events and learning links. Keep baseline/prior, submitted blocks, opening/later maps, feedback, private details, shared scores, empty and terminal states.
3. History totals by category and quarter, quantities, unit costs, zeros, immediate/scheduled/lasting and unused effects, freezes and beyond-session, bidirectional context links to published effects. Label omitted effect and quarter. Cedar Q3 87→85% vs 83 without transfer, second fixture without transfer 85 vs without process 83. Profit $35k→55k vs $5k process benefit, margin +4 percentage points.
4. Preserve both teams, instructor isolation, publication, workbook/debrief, seven topics, legacy and configured modes, first/final, freeze, recovery and deterministic four-scenario parity with 019.
5. Evidence per specification A01–08 including palettes, contrast, keyboard, chart alternatives, 320/768/1280/1920, text 200%, zoom 400%, blocked storage, assistive tech. Record unavailable checks honestly. Update coverage with evidence and standard close-out after inspection.

============================================================
FILE: planning/sprints/020-participant-review/handoff-prompt.md
============================================================

# Sprint 020 handoff-prompt

- objective — Trace published performance to investments without losing the draft.
- owns — src/pilot.html, pilot.css and pilot-view.js in src, new scripts/generate-sprint-020-demo.mjs and docs/demo/qualityedge-sprint-020-offline.html, tests/sprint-020.test.ts and tests/sprint-020-browser.mjs, coverage and standard method docs.
- must_not — Change engine, permissions, storage, API, historical demos, prior tests, standalone, deeper learning or instructor workflows. No deployment, invitations, commit or push.
- acceptance — All five numbered criteria.
- verification — Node 24, Chrome with CHROME_PATH and CODEX_PLAYWRIGHT_CORE set. Run sequentially.

```sh
for i in 1 2; do node scripts/generate-sprint-020-demo.mjs && sha256sum docs/demo/qualityedge-sprint-020-offline.html || exit 1; done
node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts tests/sprint-{016,018,019,020}.test.ts
node --test --test-isolation=none tests/sprint-015-workbook.test.ts
for n in 010 011 012 015 016 017 018 019 020; do node tests/sprint-$n-browser.mjs || exit 1; done
for f in src/pilot-view.js scripts/generate-sprint-020-demo.mjs tests/sprint-020{.test.ts,-browser.mjs}; do node --check "$f" || exit 1; done
git diff --check
```
