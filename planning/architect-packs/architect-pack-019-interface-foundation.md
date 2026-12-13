============================================================
FILE: planning/sprints/019-interface-foundation/requirements.md
============================================================

# Sprint 019 requirements

Implement the first slice of references/sprint-019/QualityEdge-UI-UX.md using all eight images as design references, especially both Decision Center palettes. Complete shared pilot shell, admission and recovery A01–12, participant decisions D01–16, configurable instructor setup I01–03 and offline appearance O01 per planning/UI-COVERAGE.md. Theme existing secondary pilot screens including plots for continuity. Preserve existing controls and navigation. Leave detailed secondary migrations, standalone redesign and full replay toolbar redesign to later sprints. No new notes, identity, simulation, persistence or release behavior beyond browser appearance. No deployment or invitation.

============================================================
FILE: planning/sprints/019-interface-foundation/blueprint.md
============================================================

# Sprint 019 blueprint

Keep existing HTML, CSS and JS. Share semantic tokens, typography, icons with labels, controls and responsive layout per specification. Use a pre-paint preference with System default, guarded device storage and memory fallback. Never key by credential or change authentication policy. Apply appearance in place across replay outer document and frames. Preserve archived demos and create a reproducible Sprint 019 replay from existing scenarios. Preserve live API isolation and workbook gate. Keep original form validation, add named steppers and editable review before final command. Display authoritative latest KPIs, timing, costs, authority, spending, cash, remaining balance and transfer impact. Guard stale reviews and duplicate commands. Keep original setup defaults and lock.

## Flight evidence

Critical because shared rendering can expose unauthorized results or answers. Baseline main bcf4f34, untracked owner references, handoff and playthrough. 39 Node tests and seven browser suites green. Trace scripts/serve-pilot.mjs to pilot-store snapshot/command through pilot-view request/render/showTeam/showInstructor/loadWorkbook. Only instructors get unresolved private details and protected workbook, teams get own published history and shared scores. Verify both teams denied workbook, revoked and delayed responses cleared, no publication on resolve. Reject stale or invalid decisions without loss of valid edits. Legacy targeted capacity differs from configured persistent coverage. Professional-6 Cedar Q4 $210000 cash, $130000 authority, one process block leaves $120000 and B to A leaves one uncovered. Q3 85 vs Q2 87 differs from modeled 83 without transfer. Process omission also gives 83, use a distinct fixture to separate causes. Freeze final quarter must resolve previous effects and publish without another issue. Check blocked storage and dark startup with contrary OS preference. Live rehearsal and human assistive technology signoff remain separate.

============================================================
FILE: planning/sprints/019-interface-foundation/acceptance.md
============================================================

# Sprint 019 acceptance

1. Visual system and navigation match specification across active pilot roles. Preserve anchors, skip link, current destination, compact labeled menu, status and existing protected paths.
2. Light, Dark, System work before paint, including offline frames. Check OS changes, explicit override, restart, blocked preference storage, no change to focus, draft, disclosure, quarter or command stream.
3. Complete participant waiting, opening briefs, issues, previous KPI and allocation context, normal investments, targeted focus, coverage, transfers, freeze, final timing, validation, review/edit, pending, accepted and unpublished states. Preserve valid drafts on recoverable errors and reconcile interruptions.
4. Instructor setup covers all four configurations, waiting, locked settings and rejected starts. Preserve separate resolve/publish, existing role restrictions and legacy saved sessions.
5. Verify deterministic parity including terminal freeze, distinct modeled comparisons and recorded Cedar example. Compare generated replay scenarios to 018 and re-run generation. No protected workbook in public live assets.
6. Apply specification A01–A08 to migrated workflows. Measure contrast, keyboard and accessible names, status and focus, chart alternatives, widths 320/768/1280/1920, 200% text, 400% zoom equivalent, forced colors, reduced motion, print and visual captures. Record actual manual and automated coverage separately. Unavailable real screen reader or native zoom tests remain explicit release gaps, never claim AA. Preserve learning mappings and disclosures.
7. Update coverage evidence and close-out per AGENTS.md and Fly after inspection. Preserve all prior regression assertions when adapting interactions to review or theme.

============================================================
FILE: planning/sprints/019-interface-foundation/handoff-prompt.md
============================================================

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
