# Sprint 024 handoff-prompt

objective — Deliver the offline navigation corrections in the referenced owner handoff.
owns — scripts/generate-sprint-024-demo.mjs, docs/demo/qualityedge-sprint-024-offline.html, tests/sprint-024.test.ts and tests/sprint-024-browser.mjs. Architect coordinates planning and docs close.
must_not — No live source, historical demo, playthrough, rule, recording, publication, auth, storage, API or unrelated changes. No commit, deployment or invitations.
acceptance — All six numbered criteria and owner handoff.
verification — From repository root with Chrome and Playwright configured
```bash
export CHROME_PATH=/usr/bin/google-chrome CODEX_PLAYWRIGHT_CORE=$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core/index.mjs;
for i in 1 2; do node scripts/generate-sprint-024-demo.mjs && sha256sum docs/demo/qualityedge-sprint-024-offline.html || exit 1; done
node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts tests/sprint-{016,018,019,020,021,022,023,024}.test.ts
node --test --test-isolation=none tests/sprint-015-workbook.test.ts
for n in 024 023 022 021 020 019 018 017 016 015 012 011 010; do node tests/sprint-$n-browser.mjs || exit 1; done
for f in src/participant-view.js src/pilot-view.js scripts/generate-sprint-024-demo.mjs tests/sprint-024{.test.ts,-browser.mjs}; do node --check "$f" || exit 1; done
git diff --check
```
