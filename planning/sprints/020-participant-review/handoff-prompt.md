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
