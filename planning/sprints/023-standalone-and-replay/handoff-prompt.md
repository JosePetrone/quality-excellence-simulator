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
