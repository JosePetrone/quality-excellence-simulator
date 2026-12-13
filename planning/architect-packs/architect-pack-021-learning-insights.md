============================================================
FILE: planning/sprints/021-learning-insights/requirements.md
============================================================

# Sprint 021 requirements

Deliver planning/sprint-021-architect-handoff.md in full using references/sprint-019/QualityEdge-UI-UX.md and 01 light/dark, 02,03,04,06. Both documents are required scope and verification inputs. Respect existing behavior over mock data.

============================================================
FILE: planning/sprints/021-learning-insights/blueprint.md
============================================================

# Sprint 021 blueprint

## Flight evidence

Critical because instructor answers and private results must stay role-bound. main b3cada7 aligned upstream, unrelated untracked playthrough excluded. pilot-store snapshot filters published rounds for own team and projects shared scores. Drive pilot-view learningReview, showSelectedRound and pins from those authorized fields only. Resolved Q3 must expose Q2 only until publication. Share approved learningInsights references with instructor review, preserve mapped lists, flag gaps. Cedar Q3 delivery 85 vs Q2 87 vs omission 83. Profit +20000 vs modeled +5000. Keep original units and precision.
serve-pilot GET /api/workbook calls requireInstructor before sending pilot-workbook. Preserve loadWorkbook request, role and credential guards. Anonymous/team denial, revoked access and delayed success after logout must never render coaching. Use nested intentional reveals, reset on leaving, keep synthetic examples distinct from release-controlled debrief. Offline embedded data is synthetic and inspectable.
Use existing role anchors plus bounded horizontal pinned strip with visible scroll controls, focus tracking and individually named links derived from rendered available disclosures including custom toggles. Stable semantic identities, open ancestors, focus below bar, retain last valid destination over stale hash on refresh including purchase and frame jumps, safe visible fallback and role cleanup. Scope compact resets to team. Keep replay controls separate. Generate new 021 replay from 020 pattern. Live execution and native AT unverified at planning.

============================================================
FILE: planning/sprints/021-learning-insights/acceptance.md
============================================================

# Sprint 021 acceptance

1. All handoff navigation targets including nested and conditional individually reachable in pilot and replay. Both states, keyboard, refresh, resize, focus, context retention and disappearing targets verified.
2. R15–16 all seven selected-quarter topics in both learning contexts with immediate full references, evidence, decision, question, return, financial caveat, missing and multiple mappings.
3. W01–05 protected question-first discussion, optional hint, independent worked reveal, preserved coaching and scored rehearsal. Verify access and stale paths in blueprint, shared-display reset and debrief release.
4. No change to rules, API, storage, historical artifacts or credentials. Four recordings equal 020. Exercise full handoff verification matrix and A01–08. Report manual/unavailable evidence separately.
5. Reconcile coverage (47 to provisional 54/77, no duplicate credit), exact owner walkthrough per handoff, standard Fly close after inspection.

============================================================
FILE: planning/sprints/021-learning-insights/handoff-prompt.md
============================================================

# Sprint 021 handoff-prompt

objective — Deliver accessible participant navigation and learning with protected coaching.
owns — src/pilot.html, pilot.css, pilot-view.js, new 021 generator, replay and tests, required docs and planning close.
must_not — No changes outside handoff boundaries, commits, deployment or invitations.
acceptance — Meet numbered acceptance and mandatory handoff matrix.
verification — From repository root with Chrome and Playwright configured
```bash
export CHROME_PATH=/usr/bin/google-chrome CODEX_PLAYWRIGHT_CORE=$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core/index.mjs;
for i in 1 2; do node scripts/generate-sprint-021-demo.mjs && sha256sum docs/demo/qualityedge-sprint-021-offline.html || exit 1; done
node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts tests/sprint-{016,018,019,020,021}.test.ts
node --test --test-isolation=none tests/sprint-015-workbook.test.ts
for n in 021 020 019 018 017 016 015 012 011 010; do node tests/sprint-$n-browser.mjs || exit 1; done
for f in src/pilot-view.js scripts/generate-sprint-021-demo.mjs tests/sprint-021{.test.ts,-browser.mjs}; do node --check "$f" || exit 1; done
git diff --check
```
