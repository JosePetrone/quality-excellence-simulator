============================================================
FILE: planning/sprints/024-offline-navigation/requirements.md
============================================================

# Sprint 024 requirements

Deliver planning/sprint-024-architect-handoff.md in full. Keep playback, appearance and role selection in every view. Give teams persistent access to their own sections and instructors one navigation toolbar. Follow planning/UI-COVERAGE.md and references/sprint-019/QualityEdge-UI-UX.md.

============================================================
FILE: planning/sprints/024-offline-navigation/blueprint.md
============================================================

# Sprint 024 blueprint

Derive a new self-contained 024 generator and replay from 023. Limit frame adaptations to offline use. Toggle the whole action strip in focusView. Suppress redundant instructor navigation including compact controls. Provide direct Session Control focus and scroll independent of hidden links. Track debrief navigation and reset stale return state on step, role and destination changes. Keep workbook cleanup and result jumps. Move the original team button into sticky navigation outside session-links. Account for both outer and inner scroll offsets and compact heights.

## Flight evidence

Local flight at 0883434 with unrelated untracked playthrough. Only presentation changes. No data trace needed because recordings, permissions and simulation are unchanged. Source of truth is scripts/generate-sprint-023-demo.mjs (frame adapter, focusView, draw, syncReturn) and embedded src/pilot.html, pilot.css and pilot-view.js. Return currently depends on an open workbook and simulated link click. At step 26 debrief must return with the workbook closed. At step 10 a single closed Cedar purchase must produce Expand while Maple remains independent. Check actual short viewport overlap and focus in Chrome. Human assistive technology evidence remains open.

============================================================
FILE: planning/sprints/024-offline-navigation/acceptance.md
============================================================

# Sprint 024 acceptance

1. Focused Cedar and Maple omit all four actions visually, from tab order and accessibility tree even when disabled. Playback, role and appearance remain usable.
2. Instructor and Full retain only the four ordered toolbar actions specified in the handoff, with correct availability and no duplicate dashboard navigation or compact menu.
3. Keyboard return from workbook and debrief focuses visible Session Control at the same step. Preserve hints, answer closure, safe stale state, results jumps and drafts.
4. Both teams in Full and focused views retain independent pinned Expand/Collapse with menu closed, mixed and nested states, drafts and quarter selection.
5. Run the full handoff verification matrix including actual top, middle and bottom inspection, native zoom, themes and blocked storage. No obscured controls or inaccessible content.
6. Compare all four recordings to 023, verify repeat generation and preserve historical and live regressions. After Architect diff pass record evidence, walkthrough, human checks and standard Fly close-out.

============================================================
FILE: planning/sprints/024-offline-navigation/handoff-prompt.md
============================================================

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
