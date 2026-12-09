# Sprint 014 Builder handoff

- **objective**: Deliver the approved four-screen pilot UI redesign.
- **owns**: src/pilot.html, src/pilot.css, src/pilot-view.js, focused browser verification, and standard sprint close-out.
- **must_not**: Change API, engine, persistence, authorization, publication rules, standalone prototype, demo or add scenario features.
- **acceptance**: Meet all five numbered criteria; capture desktop and narrow evidence, starting with participant views.
- **verification**: Run node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts; node --check src/pilot-view.js; run node tests/sprint-010-browser.mjs, node tests/sprint-011-browser.mjs and node tests/sprint-012-browser.mjs sequentially with documented browser settings; inspect all four live views and run git diff --check.
