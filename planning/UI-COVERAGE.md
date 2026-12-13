# QualityEdge UI coverage from baseline bcf4f34

77 rows. A shared, D participant decisions, R participant review, I instructor, W workbook, F debrief, S standalone, O offline. Builder owns migration and evidence, Architect inspects. Owner decides historical scope. Each row inherits specification A01–A08, both palettes, System, keyboard and reflow. Sprint 019 evidence below covers its first 32 rows. Later rows remain pending even where regression tests touch them. Baseline suites 010–012 and 015–018, 39 Node tests, standalone six quarters and four replay walkthroughs. Baseline checks do not certify every state.

| ID | Source | Trigger and behavior to preserve or add | Target task | Sprint | Evidence and status |
|---|---|---|---|---|---|
| A01 | pilot.html, pilot-view.js render/request | Join shell | Shell and feedback | 019 | Migrated · 012, 019 live · label, focus, skip and admission |
| A02 | pilot.html, pilot-view.js render/request | Credential submit pending | Shell and feedback | 019 | Migrated · 019 live · join path, busy and message via run/request source review |
| A03 | pilot.html, pilot-view.js render/request | Invalid expired revoked access | Shell and feedback | 019 | Migrated · 017 and 019 live · invalid, revoked, delayed workbook |
| A04 | pilot.html, pilot-view.js render/request | Refresh authorized session | Shell and feedback | 019 | Migrated · 019 live · reload and existing authorization |
| A05 | pilot.html, pilot-view.js render/request | Sign out and clear | Shell and feedback | 019 | Migrated · 010, 017 and 019 live · role change, workbook and recorded choice cleared |
| A06 | pilot.html, pilot-view.js render/request | Role anchors and compact menu | Shell and feedback | 019 | Migrated · 017 and 019 replay · return, menu keyboard, Results current |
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
| R01 | pilot-view.js showSelectedRound/showTeamTrends | Unpublished empty | Results and history | 020 | Pending |
| R02 | pilot-view.js showSelectedRound/showTeamTrends | Review quarter | Results and history | 020 | Pending |
| R03 | pilot-view.js showSelectedRound/showTeamTrends | Overview | Results and history | 020 | Pending |
| R04 | pilot-view.js showSelectedRound/showTeamTrends | Plots and data | Results and history | 020 | Pending |
| R05 | pilot-view.js showSelectedRound/showTeamTrends | Observed comparisons | Results and history | 020 | Pending |
| R06 | pilot-view.js showSelectedRound/showTeamTrends | Financial breakdown | Results and history | 020 | Pending |
| R07 | pilot-view.js showSelectedRound/showTeamTrends | Submitted blocks | Results and history | 020 | Pending |
| R08 | pilot-view.js showSelectedRound/showTeamTrends | Opening map | Results and history | 020 | Pending |
| R09 | pilot-view.js showSelectedRound/showTeamTrends | Later maps | Results and history | 020 | Pending |
| R10 | pilot-view.js showSelectedRound/showTeamTrends | Latest feedback | Results and history | 020 | Pending |
| R11 | pilot-view.js showSelectedRound/showTeamTrends | Quarterly purchases | Results and history | 020 | Pending |
| R12 | pilot-view.js showSelectedRound/showTeamTrends | Scheduled retained unused | Results and history | 020 | Pending |
| R13 | pilot-view.js showSelectedRound/showTeamTrends | Private nested results | Results and history | 020 | Pending |
| R14 | pilot-view.js showSelectedRound/showTeamTrends | Shared scores | Results and history | 020 | Pending |
| R15 | pilot-view.js showSelectedRound/showTeamTrends | Seven learning topics | Learning Insights | 021 | Pending |
| R16 | pilot-view.js showSelectedRound/showTeamTrends | Clauses evidence and reflections | Learning Insights | 021 | Pending |
| R17 | pilot-view.js showSelectedRound/showTeamTrends | Terminal review | Results and history | 020 | Pending |
| I01 | pilot-view.js showInstructor/render | Complexity and duration | Setup form | 019 | Migrated · 019 replay and 018 Node · all four combinations |
| I02 | pilot-view.js showInstructor/render | Professional setup guidance | Setup form | 019 | Migrated · 019 live · keyboard complexity selection and briefing |
| I03 | pilot-view.js showInstructor/render | Start and lock | Setup form | 019 | Migrated · 018 and 019 live · rejected start, retained setting, start and lock |
| I04 | pilot-view.js showInstructor/render | Submission counts | Dashboard | 022 | Pending |
| I05 | pilot-view.js showInstructor/render | Team history | Dashboard | 022 | Pending |
| I06 | pilot-view.js showInstructor/render | Replace and dismiss credential | Dashboard | 022 | Pending |
| I07 | pilot-view.js showInstructor/render | Issue and cell selection | Dashboard | 022 | Pending |
| I08 | pilot-view.js showInstructor/render | Resolve eligibility | Dashboard | 022 | Pending |
| I09 | pilot-view.js showInstructor/render | Unpublished detail | Dashboard | 022 | Pending |
| I10 | pilot-view.js showInstructor/render | Publish and terminal | Dashboard | 022 | Pending |
| W01 | pilot-view.js loadWorkbook/renderWorkbook | Open and return | Protected lessons | 021 | Pending |
| W02 | pilot-view.js loadWorkbook/renderWorkbook | Loading retry expired stale | Protected lessons | 021 | Pending |
| W03 | pilot-view.js loadWorkbook/renderWorkbook | Coaching timing diagrams | Protected lessons | 021 | Pending |
| W04 | pilot-view.js loadWorkbook/renderWorkbook | Reveal hint | Protected lessons | 021 | Pending |
| W05 | pilot-view.js loadWorkbook/renderWorkbook | Nested worked answers | Protected lessons | 021 | Pending |
| F01 | pilot-view.js showStandings/showDebrief | Eligibility rankings ties | Final review | 022 | Pending |
| F02 | pilot-view.js showStandings/showDebrief | Trends tables | Final review | 022 | Pending |
| F03 | pilot-view.js showStandings/showDebrief | Consequences or empty | Final review | 022 | Pending |
| F04 | pilot-view.js showStandings/showDebrief | Team quarter learning | Final review | 022 | Pending |
| F05 | pilot-view.js showStandings/showDebrief | Timed discussion | Final review | 022 | Pending |
| S01 | participant-view.js | Opening disruption | Standalone forms | 023 | Pending |
| S02 | participant-view.js | Spend and validation | Standalone forms | 023 | Pending |
| S03 | participant-view.js | Results continue completion reset | Standalone forms | 023 | Pending |
| O01 | generate-sprint-018-demo.mjs → generate-sprint-019-demo.mjs and docs/demo | Outer startup and frames | Shared appearance | 019 | Migrated · 019 replay · before paint, blocked storage, restart, three frames |
| O02 | generate-sprint-018-demo.mjs and docs/demo | Four replay paths | Replay toolbar | 023 | Pending |
| O03 | generate-sprint-018-demo.mjs and docs/demo | Previous next restart and terminal | Replay toolbar | 023 | Pending |
| O04 | generate-sprint-018-demo.mjs and docs/demo | Focus roles | Replay toolbar | 023 | Pending |
| O05 | generate-sprint-018-demo.mjs and docs/demo | Workbook results debrief jumps | Replay toolbar | 023 | Pending |
| O06 | generate-sprint-018-demo.mjs and docs/demo | Recorded mismatch | Replay toolbar | 023 | Pending |
| O07 | generate-sprint-018-demo.mjs and docs/demo | Historical 014 016 017 | Replay toolbar | 023 | Owner scope pending |
| O08 | generate-sprint-018-demo.mjs and docs/demo | Untracked playthrough | Replay toolbar | 023 | Owner scope pending |
| O09 | generate-sprint-018-demo.mjs and docs/demo | Print and constrained displays | Replay toolbar | 023 | Pending |

## Sprint 019 evidence key

Numbers refer to Chrome suites under tests. [010](../tests/sprint-010-browser.mjs), [011](../tests/sprint-011-browser.mjs), [012](../tests/sprint-012-browser.mjs), [015](../tests/sprint-015-browser.mjs), [016](../tests/sprint-016-browser.mjs), [017](../tests/sprint-017-browser.mjs), [018](../tests/sprint-018-browser.mjs) and [019](../tests/sprint-019-browser.mjs) use disposable local sessions or recorded synthetic scenarios. The new suite separates live and replay checks. Node evidence comes from [setup and scenario tests](../tests/sprint-018.test.ts) and [replay, freeze and comparison tests](../tests/sprint-019.test.ts). The migration count includes rows with a tested path and supplementary source inspection. It does not mean every permutation has been exercised.

| Role or mode | Discovered | Migrated | With 019 verification evidence | Blocked migration | Remaining |
| --- | ---: | ---: | ---: | ---: | ---: |
| Shared | 12 | 12 | 12 | 0 | 0 |
| Participant | 33 | 16 | 16 | 0 | 17 |
| Instructor including workbook and debrief | 20 | 3 | 3 | 0 | 17 |
| Standalone | 3 | 0 | 0 | 0 | 3 |
| Offline | 9 | 1 | 1 | 0 | 8 |
| Total | 77 | 32 | 32 | 0 | 45 |

The Builder used the shared appearance script, pilot styles, header, navigation, forms, status and disclosure patterns. The replay embeds these components. A01–A08 below refer to the accessibility specification, separately from the shared A rows above.

- **A01–A03.** Chrome sampled actual text and surface pairs, input boundaries, keyboard focus and KPI graphics in Light and Dark. Lowest sampled ratios were 6.37 text, 4.75 boundary, 7.05 focus and 6.56 graphic, rounded down. Checks include named steppers, skip, keyboard appearance, setup, review and edit, return focus, errors, accessible data tables, publication and role gating. Source review covers status announcements. A real screen reader has not verified them.
- **A04–A05.** Automated checks cover both palettes in the focused Cedar replay at 320, 768, 1280 and 1920 CSS pixels and 200% text. The 320 case approximates 400% zoom from 1280. Forced colors, reduced motion and print use media emulation. Startup checks observe theme at body insertion, opposite OS, explicit override, System, blocked storage and reload. Chart, selection, disclosure and input state stay in place. The suite writes qe019-opening and qe019-decision PNGs in both palettes under the system temporary directory.
- **A06–A08.** The four recorded scenario objects are compared with Sprint 018, including role snapshots and event order. Separate tests cover terminal freeze and omission effects. Chrome exercises the seven mapped topics in both palettes, clause text, questions, quarter context and protected workbook paths. Detailed secondary redesign is deferred.
- **Visual and release checks.** The Builder visually inspected generated Light and Dark Cedar Q4 captures. Native zoom, physical print, screen reader, independent human keyboard testing and the live facilitated rehearsal remain open for the owner and instructor. Automated evidence is sampled across states. It does not establish WCAG conformance. Historical scope remains with the owner.
