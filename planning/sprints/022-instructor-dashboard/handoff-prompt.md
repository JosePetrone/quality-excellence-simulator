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
