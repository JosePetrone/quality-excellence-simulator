# Sprint 018 Builder handoff

- **objective** Deliver instructor-configured pilot sessions with the agreed Professional mechanics, pre-game briefing and approved offline refinements.
- **owns** Pilot engine, store, server, browser, workbook timing guidance, Sprint 018 offline replay, focused tests, affected pilot docs and method close-out files.
- **must_not** Reinterpret saved legacy sessions, broaden access or release boundaries, change unrelated prototype or owner playthrough, deploy, invite, commit or push.
- **acceptance** Meet all six numbered criteria from acceptance.md and document independently verifiable flight evidence.
- **verification** Run node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts tests/sprint-016.test.ts tests/sprint-018.test.ts; node --test --test-isolation=none tests/sprint-015-workbook.test.ts; run affected browser scripts tests/sprint-{010,011,012,015,016,017,018}-browser.mjs individually with CODEX_PLAYWRIGHT_CORE and CHROME_PATH configured; node --check on changed executable files and git diff --check. Record browser visual evidence and explicit counts. Follow critical Fly exact-plan review and independent inspection, then standard close-out and read-back.
