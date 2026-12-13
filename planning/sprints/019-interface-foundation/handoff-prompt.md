# Sprint 019 handoff-prompt

- objective — Deliver Sprint 019 interface foundation, decision and setup workflows.
- owns — Pilot UI and asset serving, replay generator and new replay, relevant regression tests, coverage register and required close-out documentation.
- must_not — Change engine, API contracts, credentials, database, historical HTML, standalone behavior, owner resources or release status. No commit, push or deployment.
- acceptance — All numbered criteria in acceptance.md. Read all four applied files and specification. Return exact plan for fresh review before implementation.
- verification — Run the following with local Chrome and playwright-core configured, record counts, exit codes and inspection evidence. Check changed JS syntax with node --check per file.

```sh
node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts tests/sprint-016.test.ts tests/sprint-018.test.ts tests/sprint-019.test.ts
node --test --test-isolation=none tests/sprint-015-workbook.test.ts
node scripts/generate-sprint-019-demo.mjs
sha256sum docs/demo/qualityedge-sprint-019-offline.html
for n in 010 011 012 015 016 017 018 019; do node tests/sprint-$n-browser.mjs || exit 1; done
git diff --check
```
