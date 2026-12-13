# Sprint 021 handoff-prompt

objective — Deliver accessible participant navigation and learning with protected coaching.
owns — src/pilot.html, pilot.css, pilot-view.js, only the stale worked-answer return assertion in tests/sprint-017-browser.mjs (require closed after Final Debrief), new 021 generator, replay and tests, required docs and planning close.
must_not — No changes outside handoff boundaries, commits, deployment or invitations.
acceptance — Meet numbered acceptance and mandatory handoff matrix.
verification — From repository root with Chrome and Playwright configured
```bash
export CHROME_PATH=/usr/bin/google-chrome CODEX_PLAYWRIGHT_CORE=$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core/index.mjs;
for i in 1 2; do node scripts/generate-sprint-021-demo.mjs && sha256sum docs/demo/qualityedge-sprint-021-offline.html || exit 1; done
node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts tests/sprint-{016,018,019,020,021}.test.ts
node --test --test-isolation=none tests/sprint-015-workbook.test.ts
for n in 021 020 019 018 017 016 015 012 011 010; do node tests/sprint-$n-browser.mjs || exit 1; done
for f in src/pilot-view.js scripts/generate-sprint-021-demo.mjs tests/sprint-021{.test.ts,-browser.mjs}; do node --check "$f" || exit 1; done
git diff --check
```
