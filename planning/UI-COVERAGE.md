# QualityEdge UI coverage from baseline bcf4f34

77 rows. A shared, D participant decisions, R participant review, I instructor, W workbook, F debrief, S standalone, O offline. Builder owns migration and evidence, Architect inspects. The owner excluded O07 and O08. Each row inherits specification A01–A08, both palettes, System, keyboard and reflow. Sprint 020 adds 15 participant rows to the original 32. Regression checks do not add rows. Baseline suites 010–012 and 015–018, 39 Node tests, standalone six quarters and four replay walkthroughs. Baseline checks do not certify every state.

| ID | Source | Trigger and behavior to preserve or add | Target task | Sprint | Evidence and status |
|---|---|---|---|---|---|
| A01 | pilot.html, pilot-view.js render/request | Join shell | Shell and feedback | 019 | Migrated · 012, 019 live · label, focus, skip and admission |
| A02 | pilot.html, pilot-view.js render/request | Credential submit pending | Shell and feedback | 019 | Migrated · 019 live · join path, busy and message via run/request source review |
| A03 | pilot.html, pilot-view.js render/request | Invalid expired revoked access | Shell and feedback | 019 | Migrated · 017 and 019 live · invalid, revoked, delayed workbook |
| A04 | pilot.html, pilot-view.js render/request | Refresh authorized session | Shell and feedback | 019 | Migrated · 019 live · reload and existing authorization |
| A05 | pilot.html, pilot-view.js render/request | Sign out and clear | Shell and feedback | 019 | Migrated · 010, 017 and 019 live · role change, workbook and recorded choice cleared |
| A06 | pilot.html, pilot-view.js render/request | Role anchors and compact menu | Shell and feedback | 019, 020, 021, 022, 023 | Migrated · 017 and 019 replay · return, menu keyboard, Results current · 020 Full and focused team links, resize and draft return · 021 named pins, keyboard traversal and snapshot refresh · 022 keyboard, 23 and 25 destinations · 023 per-team bulk and mixed states, pin independence |
| A07 | pilot.html, pilot-view.js render/request | Identity phase progress | Shell and feedback | 019 | Migrated · 010, 011, 018 and 019 · alias, quarter, phase and setup lock |
| A08 | pilot.html, pilot-view.js render/request | Poll pending duplicate guard | Shell and feedback | 019 | Migrated · 016 and 019 live · duplicate confirm during lost response |
| A09 | pilot.html, pilot-view.js render/request | Interruption reconnect | Shell and feedback | 019 | Migrated · 016 and 019 live · reconnect, no re-post after successful write |
| A10 | pilot.html, pilot-view.js render/request | Stale rejected commands | Shell and feedback | 019 | Migrated · 019 live · rejected write with draft, authoritative refresh |
| A11 | pilot.html, pilot-view.js render/request | First paint appearance | Shell and feedback | 019 | Migrated · 019 live and replay · theme at body insertion in fresh and restored documents |
| A12 | pilot.html, pilot-view.js render/request | Blocked storage OS restart | Shell and feedback | 019 | Migrated · 019 live and replay · OS, override, reload and blocked device storage |
| D01 | pilot-view.js showTeam/updateTrainingControls | Waiting | Decision Center | 019 | Migrated · 018 and 019 live · waiting before start |
| D02 | pilot-view.js showTeam/updateTrainingControls | Q1 brief | Decision Center | 019 | Migrated · 019 live · Q1 brief after authorized refresh |
| D03 | pilot-view.js showTeam/updateTrainingControls | Professional briefing | Decision Center | 019 | Migrated · 019 live and replay · Professional vs Foundational |
| D04 | pilot-view.js showTeam/updateTrainingControls | No publication | Decision Center | 019 | Migrated · 019 live · empty state and accepted before publication |
| D05 | pilot-view.js showTeam/updateTrainingControls | Latest KPIs and prior allocations | Decision Center | 019 | Migrated · 011, 012 and 019 replay · prior blocks and all six Q3 changes |
| D06 | pilot-view.js showTeam/updateTrainingControls | Disruptions and issues | Decision Center | 019 | Migrated · 016, 018 and 019 · opening, later issues and staffing shortage |
| D07 | pilot-view.js showTeam/updateTrainingControls | Cash authority spend remaining | Decision Center | 019 | Migrated · 019 replay and Node · Cedar Q4 authority, cash, block and balance |
| D08 | pilot-view.js showTeam/updateTrainingControls | Five investment inputs and timing | Decision Center | 019 | Migrated · 012, 016 and 019 · labeled quantities, stepper, period and spend |
| D09 | pilot-view.js showTeam/updateTrainingControls | Invalid quantity and budget recovery | Decision Center | 019 | Migrated · 012 and 019 live · fractional, overage, correction and exact limit |
| D10 | pilot-view.js showTeam/updateTrainingControls | Training focus | Decision Center | 019 | Migrated · 016 and 019 replay · focus and coverage direction |
| D11 | pilot-view.js showTeam/updateTrainingControls | Direction and accumulated capacity | Decision Center | 019 | Migrated · 016, 018 and 019 · legacy vs retained capacity |
| D12 | pilot-view.js showTeam/updateTrainingControls | Shortage transfers and uncovered shifts | Decision Center | 019 | Migrated · 016 and 019 replay · both directions and uncovered shifts |
| D13 | pilot-view.js showTeam/updateTrainingControls | Freeze three responses | Decision Center | 019 | Migrated · 018 live and 019 Node · review, follow-up and regular work |
| D14 | pilot-view.js showTeam/updateTrainingControls | Terminal timing | Decision Center | 019 | Migrated · 019 replay and Node · last training warning, terminal freeze and publication |
| D15 | pilot-view.js showTeam/updateTrainingControls | Editable review | Decision Center | 019 | Migrated · 019 live · keyboard review, edit, return, confirm and stale rejection |
| D16 | pilot-view.js showTeam/updateTrainingControls | Submit recorded and waiting | Decision Center | 019 | Migrated · 016, 018 and 019 live · recorded, waiting, unpublished and reconnect |
| R01 | pilot-view.js showSelectedRound/showTeamTrends | Unpublished empty | Results and history | 020, 021 | Migrated · 020 live · first resolution hidden · 021 named pins, keyboard traversal and snapshot refresh |
| R02 | pilot-view.js showSelectedRound/showTeamTrends | Review quarter | Results and history | 020 | Migrated · 020 replay · Q1 selection during Q3 |
| R03 | pilot-view.js showSelectedRound/showTeamTrends | Overview | Results and history | 020 | Migrated · 020 replay · KPI and profit details |
| R04 | pilot-view.js showSelectedRound/showTeamTrends | Plots and data | Results and history | 020, 022, 023 | Migrated · 011, 018, 020 · plotted values and tables · 022 seven keyboard tables, no chart pins · 023 local disclosure contrast and toggles |
| R05 | pilot-view.js showSelectedRound/showTeamTrends | Observed comparisons | Results and history | 020 | Migrated · 015, 020 · prior and baseline vs omissions |
| R06 | pilot-view.js showSelectedRound/showTeamTrends | Financial breakdown | Results and history | 020 | Migrated · 015, 020 · finance summary and profit |
| R07 | pilot-view.js showSelectedRound/showTeamTrends | Submitted blocks | Results and history | 020 | Migrated · 010, 012 · submitted choices and blocks |
| R08 | pilot-view.js showSelectedRound/showTeamTrends | Opening map | Results and history | 020 | Migrated · 011 · opening breakdown |
| R09 | pilot-view.js showSelectedRound/showTeamTrends | Later maps | Results and history | 020, 021 | Migrated · 012, 016, 020 · delayed effects and transfers · 021 named pins, keyboard traversal and snapshot refresh |
| R10 | pilot-view.js showSelectedRound/showTeamTrends | Latest feedback | Results and history | 020, 021 | Migrated · 012, 016 and showInvestmentFeedback source · latest published round · 021 named pins, keyboard traversal and snapshot refresh |
| R11 | pilot-view.js showTeamBlockHistory/purchaseEffects | Quarterly purchases | Results and history | 020, 021 | Migrated · 012, 020 · totals, unit cost, zero rows, linked quarters · 021 named pins, keyboard traversal and snapshot refresh |
| R12 | pilot-view.js showTeamBlockHistory/purchaseEffects | Scheduled retained unused | Results and history | 020 | Migrated · 018, 020 · retained coverage, freeze and session end, unused branch inspected |
| R13 | pilot-view.js showSelectedRound/showTeamTrends | Private nested results | Results and history | 020, 021 | Migrated · 010, 016, 020 · team-only rounds and sign-out · 021 named pins, keyboard traversal and snapshot refresh |
| R14 | pilot-view.js showSelectedRound/showTeamTrends | Shared scores | Results and history | 020, 021 | Migrated · 011, 020 · publication and shared alias/QES projection · 021 named pins, keyboard traversal and snapshot refresh |
| R15 | pilot-view.js showSelectedRound/showTeamTrends | Seven learning topics | Learning Insights | 021 | Migrated · 021 · seven topic buttons in participant Results and instructor debrief, both palettes and selected Q3 |
| R16 | pilot-view.js showSelectedRound/showTeamTrends | Clauses evidence and reflections | Learning Insights | 021 | Migrated · 021 · immediate edition, number, title, evidence and discussion, injected multiple mappings and gap |
| R17 | pilot-view.js showSelectedRound/showTeamTrends | Terminal review | Results and history | 020, 022 | Migrated · 018, 020 · terminal history and bounded selector · 022 terminal role projections |
| I01 | pilot-view.js showInstructor/render | Complexity and duration | Setup form | 019 | Migrated · 019 replay and 018 Node · all four combinations |
| I02 | pilot-view.js showInstructor/render | Professional setup guidance | Setup form | 019 | Migrated · 019 live · keyboard complexity selection and briefing |
| I03 | pilot-view.js showInstructor/render | Start and lock | Setup form | 019 | Migrated · 018 and 019 live · rejected start, retained setting, start and lock |
| I04 | pilot-view.js showInstructor/render | Submission counts | Dashboard | 022 | Migrated · 022 partial and complete counts |
| I05 | pilot-view.js showInstructor/render | Team history | Dashboard | 022 | Migrated · 017, 022 team investment history |
| I06 | pilot-view.js showInstructor/render | Replace and dismiss credential | Dashboard | 022 | Migrated · 022 rotation, old access denied and dismissal |
| I07 | pilot-view.js showInstructor/render | Issue and cell selection | Dashboard | 022 | Migrated · 016, 018 issue and affected cell lock |
| I08 | pilot-view.js showInstructor/render | Resolve eligibility | Dashboard | 022 | Migrated · 022 waiting and ready actions |
| I09 | pilot-view.js showInstructor/render | Unpublished detail | Dashboard | 022 | Migrated · 022 resolved state and published-only comparison |
| I10 | pilot-view.js showInstructor/render | Publish and terminal | Dashboard | 022 | Migrated · 018, 022 final release and configured duration |
| W01 | pilot-view.js loadWorkbook/renderWorkbook | Open and return | Protected lessons | 021, 022, 023 | Migrated · 017, 021 · instructor-only open and return · 022 leading button and return focus · 023 persistent return, focus, native zoom |
| W02 | pilot-view.js loadWorkbook/renderWorkbook | Loading retry expired stale | Protected lessons | 021, 022 | Migrated · 017, 021 · delayed response, revoked access, retry after 503 and server denials · 022 denial, retry and stale response regression |
| W03 | pilot-view.js loadWorkbook/renderWorkbook | Coaching timing diagrams | Protected lessons | 021 | Migrated · 017, 021 · protected questions, timing guidance, coverage diagram and comparisons |
| W04 | pilot-view.js loadWorkbook/renderWorkbook | Reveal hint | Protected lessons | 021, 022 | Migrated · 017, 021 · staffing coaching and optional worked-example hints · 022 staffing hint continuity |
| W05 | pilot-view.js loadWorkbook/renderWorkbook | Nested worked answers | Protected lessons | 021, 022, 023 | Migrated · 017, 021 · independent answer reveals, shared-display reset and role cleanup · 022 answer reset on both exits · 023 worked answers close while staffing hint stays |
| F01 | pilot-view.js showStandings/showDebrief | Eligibility rankings ties | Final review | 022 | Migrated · 022 exact ranking, eligibility and ties |
| F02 | pilot-view.js showStandings/showDebrief | Trends tables | Final review | 022 | Migrated · 011, 022 comparative series and tables |
| F03 | pilot-view.js showStandings/showDebrief | Consequences or empty | Final review | 022 | Migrated · 010, 022 decision review and empty fallback source inspection |
| F04 | pilot-view.js showStandings/showDebrief | Team quarter learning | Final review | 022 | Migrated · 012, 022 team and quarter learning |
| F05 | pilot-view.js showStandings/showDebrief | Timed discussion | Final review | 022 | Migrated · 022 timed prompts and workplace commitment |
| S01 | participant-view.js | Opening disruption | Standalone forms | 023 | Migrated · 023 Opening disruption in Q1 only, palettes and reload |
| S02 | participant-view.js | Spend and validation | Standalone forms | 023 | Migrated · 023 Named controls, invalid quantity, $60,000 rejected and $50,000 accepted |
| S03 | participant-view.js | Results continue completion reset | Standalone forms | 023 | Migrated · 023 Six engine scores, focus, completion and reload reset |
| O01 | generate-sprint-018-demo.mjs → generate-sprint-019-demo.mjs → generate-sprint-020-demo.mjs → generate-sprint-021-demo.mjs → generate-sprint-022-demo.mjs → generate-sprint-023-demo.mjs and docs/demo | Outer startup and frames | Shared appearance | 019, 020, 021, 022, 023 | Migrated · 019 replay · before paint, blocked storage, restart, three frames · 020 Full and focused team links, resize and draft return · 021 named pins, keyboard traversal and snapshot refresh · 022 Full and focused panes, theme and blocked storage · 023 System, blocked storage and restart |
| O02 | generate-sprint-023-demo.mjs and docs/demo | Four replay paths | Replay toolbar | 023 | Migrated · 023 Four recordings equal 022, all paths reach completion |
| O03 | generate-sprint-023-demo.mjs and docs/demo | Previous next restart and terminal | Replay toolbar | 023 | Migrated · 023 Current phase, next action, terminal, back and restart |
| O04 | generate-sprint-023-demo.mjs and docs/demo | Focus roles | Replay toolbar | 023 | Migrated · 023 Full and focused panes, independent team state |
| O05 | generate-sprint-023-demo.mjs and docs/demo | Workbook results debrief jumps | Replay toolbar | 023 | Migrated · 023 Pinned return, results, debrief, answer reset and focus |
| O06 | generate-sprint-023-demo.mjs and docs/demo | Recorded mismatch | Replay toolbar | 023 | Migrated · 023 Changed Foundational allocation, mismatch, no advance and Next recovery |
| O07 | generate-sprint-018-demo.mjs and docs/demo | Historical 014 016 017 | Replay toolbar | 023 | Excluded · 023 owner decision, untouched |
| O08 | generate-sprint-018-demo.mjs and docs/demo | Untracked playthrough | Replay toolbar | 023 | Excluded · 023 owner decision, untouched |
| O09 | generate-sprint-023-demo.mjs and docs/demo | Print and constrained displays | Replay toolbar | 023 | Migrated · 023 Print media, four widths, doubled text and native 400% zoom |

## Evidence through Sprint 024

Numbers refer to Chrome suites under tests. [010](../tests/sprint-010-browser.mjs), [011](../tests/sprint-011-browser.mjs), [012](../tests/sprint-012-browser.mjs), [015](../tests/sprint-015-browser.mjs), [016](../tests/sprint-016-browser.mjs), [017](../tests/sprint-017-browser.mjs), [018](../tests/sprint-018-browser.mjs) and [019](../tests/sprint-019-browser.mjs) use disposable local sessions or recorded synthetic scenarios. The new suite separates live and replay checks. Node evidence comes from [setup and scenario tests](../tests/sprint-018.test.ts) and [replay, freeze and comparison tests](../tests/sprint-019.test.ts). The migration count includes rows with a tested path and supplementary source inspection. It does not mean every permutation has been exercised.

| Role or mode | Discovered | Migrated | With verification evidence | Blocked migration | Excluded | Remaining |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Shared | 12 | 12 | 12 | 0 | 0 | 0 |
| Participant | 33 | 33 | 33 | 0 | 0 | 0 |
| Instructor including workbook and debrief | 20 | 20 | 20 | 0 | 0 | 0 |
| Standalone | 3 | 3 | 3 | 0 | 0 | 0 |
| Offline | 9 | 7 | 7 | 0 | 2 | 0 |
| Total | 77 | 75 | 75 | 0 | 2 | 0 |

The Builder used the shared appearance script, pilot styles, header, navigation, forms, status and disclosure patterns. The replay embeds these components. A01–A08 below refer to the accessibility specification, separately from the shared A rows above.

- **A01–A03.** Chrome sampled actual text and surface pairs, input boundaries, keyboard focus and KPI graphics in Light and Dark. Lowest sampled ratios were 6.37 text, 4.75 boundary, 7.05 focus and 6.56 graphic, rounded down. Checks include named steppers, skip, keyboard appearance, setup, review and edit, return focus, errors, accessible data tables, publication and role gating. Source review covers status announcements. A real screen reader has not verified them.
- **A04–A05.** Automated checks cover both palettes in the focused Cedar replay at 320, 768, 1280 and 1920 CSS pixels and 200% text. The 320 case approximates 400% zoom from 1280. Forced colors, reduced motion and print use media emulation. Startup checks observe theme at body insertion, opposite OS, explicit override, System, blocked storage and reload. Chart, selection, disclosure and input state stay in place. The suite writes qe019-opening and qe019-decision PNGs in both palettes under the system temporary directory.
- **A06–A08.** The four recorded scenario objects are compared with Sprint 018, including role snapshots and event order. Separate tests cover terminal freeze and omission effects. Chrome exercises the seven mapped topics in both palettes, clause text, questions, quarter context and protected workbook paths. Detailed secondary redesign is deferred.
- **Visual and release checks.** The Builder visually inspected generated Light and Dark Cedar Q4 captures. Native zoom, physical print, screen reader, independent human keyboard testing and the live facilitated rehearsal remain open for the owner and instructor. Automated evidence is sampled across states. It does not establish WCAG conformance. Historical scope remains with the owner.

## Sprint 020 evidence

[Chrome](../tests/sprint-020-browser.mjs) and [Node](../tests/sprint-020.test.ts) supplement the earlier suites. R15 and R16 remain planned for 021. A06 and O01 retain one count each.

- A01–03. Sampled text contrast at least 6.07 to 1 on new surfaces. Chrome used Enter, checked destination focus below the menu and verified seven chart tables. Real screen reader and human keyboard checks remain open.
- A04–05. Focused replay in both themes at 320, 768, 1280 and 1920 CSS pixels plus doubled text, blocked storage and theme continuity. Live resizing crossed 768 repeatedly. Narrow width approximates zoom. Native 400% remains open.
- A06–08. Four recordings equal 019. Real-server alternate omissions, role changes and unpublished states complement the replay. Seven topic destinations, clause mappings and protected workbook regressions remain covered. A later snapshot can reset the highlighted section.

## Sprint 021 evidence

[Chrome](../tests/sprint-021-browser.mjs) and [Node](../tests/sprint-021.test.ts) add two participant and five workbook rows. A06, O01 and the existing Results and history rows retain one count each. Of 23 remaining rows, 21 are pending and two await owner scope.

- Specification A01–A04. [Validation](../docs/VALIDATION.md#sprint-021-learning-insights) records measured contrasts, widths, keyboard focus, 200% text, 400% native zoom and outstanding human checks.
- A05–A07. Appearance, storage fallback and four unchanged recordings complement live authorization tests. A changed snapshot retains the last valid destination, including purchase and frame jumps. Rewind removes obsolete targets.
- A08. Both learning contexts show quarter-specific observations, decisions, evidence, questions and full references. Worked examples start closed and reset on exit. The instructor can use a hint independently of the answer.

## Sprint 022 evidence

[Chrome](../tests/sprint-022-browser.mjs), [Node](../tests/sprint-022.test.ts) and retained suites support I04–I10 and F01–F05. See [validation](../docs/VALIDATION.md#sprint-022-instructor-dashboard). Shared navigation, workbook, review and replay regressions earn no additional rows. Three standalone and eight offline rows remain, including two historical scope decisions.

## Sprint 023

[Chrome](../tests/sprint-023-browser.mjs) and [Node](../tests/sprint-023.test.ts) add nine rows. The two exclusions remain in the inventory. A06, R04, W01, W05 and O01 receive additional evidence only. [Validation](../docs/VALIDATION.md#sprint-023-standalone-and-replay) separates automated checks from human observations.

## Sprint 024

[Offline navigation checks](../docs/VALIDATION.md#sprint-024-offline-navigation) extend existing replay, team and instructor evidence. Coverage stays at 75 of 77 with O07 and O08 excluded.
