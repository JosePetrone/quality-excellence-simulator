# Sprint 017 Builder handoff

- **objective**: Deliver the instructor workbook and five owner-reviewed presentation changes.
- **owns**: Pilot server, existing role lookup, server-only workbook content, pilot HTML/CSS/view, focused regressions and standard close-out documentation.
- **must_not**: Change simulation formulas, decision rules, persistence, provisioning, publication, credentials, role scope, standalone prototype, deployment or invitations.
- **acceptance**: Satisfy all numbered criteria. Prepare an exact implementation plan before code and wait for fresh Architect pass under Fly.
- **verification**: Run node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts tests/sprint-016.test.ts and node --test --test-isolation=none tests/sprint-015-workbook.test.ts. Run existing sprint-010, 011, 012, 015 and 016 browser scripts in tests plus focused Sprint 017 browser checks. Run node --check on changed JavaScript and git diff --check. Capture desktop and narrow evidence for three roles. Record outcomes and independent inspection in close-out.
