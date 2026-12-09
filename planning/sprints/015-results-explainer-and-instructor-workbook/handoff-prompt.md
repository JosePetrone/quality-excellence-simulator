# Sprint 015 handoff-prompt

- **objective**: Deliver the participant explainer and instructor workbook.
- **owns**: Pilot Results rendering and scoped styles, workbook and runbook link, focused tests and standard planning and validation close-out.
- **must_not**: Modify engine, scoring, API, persistence, gates, scenario behavior, demos or standalone participant prototype.
- **acceptance**: Satisfy the four numbered criteria.
- **verification**: Run node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts; node --check src/pilot-view.js; run tests/sprint-010-browser.mjs, tests/sprint-011-browser.mjs and tests/sprint-012-browser.mjs sequentially with documented settings; run focused Sprint 015 fixtures and git diff --check. Inspect Results at 1440 and 390 px.
