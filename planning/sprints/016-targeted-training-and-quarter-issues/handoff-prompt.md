# Sprint 016 handoff-prompt

- **objective**: Deliver the opt-in targeted training, shared issues and cross-trained staffing prototype.
- **owns**: src/simulation.ts, src/pilot-store.mjs, scripts/serve-pilot.mjs, src/pilot-view.js, src/pilot.html, src/pilot.css, focused tests, API/architecture/validation docs, instructor workbook/runbook and standard close-out.
- **must_not**: Rewrite old sessions, change credential or disclosure rules, touch owner files, add deployment/invitations, change standalone participant behavior, change other investments, scoring rules or introduce scope outside the acceptance criteria.
- **acceptance**: Satisfy all five numbered criteria.
- **verification**: Run node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts tests/sprint-016.test.ts; node --test --test-isolation=none tests/sprint-015-workbook.test.ts; node --check src/pilot-view.js; run browser fixtures tests/sprint-010-browser.mjs, tests/sprint-011-browser.mjs, tests/sprint-012-browser.mjs, tests/sprint-015-browser.mjs and tests/sprint-016-browser.mjs sequentially with documented Chrome settings; inspect at 1440 and 390 px; git diff --check.
