# QualityEdge pilot architecture

## Pilot boundary

One invite-only session serves one instructor and exactly two teams on separate computers. Team-facing identity uses aliases. The session record needs a session ID, two team IDs and their aliases, the instructor role, and round state. Keep participant names and emails out of simulation records. Decide how invitations, instructor credentials and retention work before live access. Public signup, commercial billing, organization management and concurrent sessions are outside this pilot.

## Session workflow

The instructor sets up the session and admits the two teams. After a ten-minute introduction, each team privately reviews its history, allocates funds, makes operational choices and responds to session events. The instructor coordinates submissions, round closure and release of results. In the six-quarter rehearsal, each of six 15-minute rounds represents one quarter. The 20-minute debrief uses published rankings, KPI trends, rule-based decision explanations, ISO 9001 learning links and lessons learned. Verify clause mappings against authorized standard text before use.

The participant decision center and results view form the first usable loop. Instructor session controls and a debrief view follow. A trusted service owns session transitions and validates caller role, session and team before accepting decisions or returning private data. Each team can see its own choices and team results. Competitors see only the instructor-approved published projection keyed by alias. The instructor can inspect both teams within the session. Apply the same authorization to live updates as to reads. Define publishing fields and timing before the shared workflow ships.

## Engine boundary

Use a pure transition from versioned scenario rules, prior team state, round conditions and checked decisions to next state and a result. Keep wall clock, connection state, database operations and implicit randomness outside that transition. Record the effective ruleset version, scenario and round inputs with resolved results so a replay can reproduce them. Both teams receive the same external conditions in the baseline scenario. Resolve duplicate submission and round-close requests at the service boundary so each round advances once. Admission credentials and transport metadata stay outside engine inputs.

Engine state needs the previous financial position, available improvement budget and pending effects. Resolve current and due effects, then produce updated finances, six raw KPIs, normalized scores, QES where defined and traceable explanation rule IDs. Treat budget authorization and cash as distinct quantities. The provisional $50,000 quarterly allowance and carryover are calibration inputs. The six provisional QES weights are CSAT 25%, profit margin 20%, on-time delivery 15%, nonconforming PPM 15%, cost of poor quality 15% and productivity 10%. Financial viability gates winning. Exact cash accounting, thresholds, normalization, bases and rounding, delay durations, aggregation and ties require written rules before implementation of those behaviors.

Sprint 002 implements `professional-pilot-v1` in `src/simulation.ts`. `initialTeamState` provides the starting state and `resolveQuarter` takes that state or a previous next state plus a decision. Success returns finances, operations, raw and normalized KPIs, QES, explanation IDs and next state. Failure returns an error without a state transition. The approved scenario and calibration are in the Sprint 002 blueprint and acceptance fixtures. The caller owns state and records the effective inputs for replay.

The engine uses dependency-free TypeScript. React, Node.js, PostgreSQL, Supabase and hosted deployment are candidates for later application layers. Reassess cost, access controls, recovery and deployment options before selecting live pilot infrastructure. The prototype cash expenditure ceiling in intake is $500.

## Illustrative sources

- `board-game-rules.md` supplied by the owner. Its plan–operate–evaluate–improve loop and delayed-service complaint scenario inform the workflow. The reconstructed physical components, dice, five-round format and historical weighting do not govern the digital prototype.
- `worked-simulation-example.md` supplied by the owner. Its two-quarter example illustrates immediate complaint recovery versus delayed operational improvement. Its coefficients, bounds, accounting simplifications, one-quarter effects and cash-only eligibility are candidate material for review.

## Local participant prototype

Run `node scripts/serve-participant.mjs` and open the printed loopback address. The server serves fixed assets and strips TypeScript for the browser. The page holds one local run for Team Cedar. The participant controller uses the engine for budget authority and round resolution and gates the next decision on the participant continuing from results. The view renders the returned result. Refresh starts quarter one. Sprint 004 owns shared session state and its access and recovery rules.

## Invite-only pilot service

Sprint 004 adds a separate Node service and browser entry point. Each database holds one instructor and two team aliases for one session. The service binds to loopback and uses an operator-supplied SQLite file outside the repository. It stores accepted decisions, engine results, next states and publication markers. It validates persisted checkpoints by replaying the fixed ruleset from the initial state. Role credentials are issued separately, expire after 24 hours and are stored as digests. Team rotation requires the instructor role. Instructor renewal requires operator access to the database.

Teams poll role-scoped snapshots. A team sees its own decision, opening budget and published detailed results. Resolve requires two valid submissions and saves both outcomes in one transaction. The instructor publishes in a separate transaction. Publishing releases the quarter's alias and QES for both teams, exposes each team's own details, and opens the next quarter or completes the configured session. See [pilot API and operation](API.md).

Only after final publication (configured Q3 or Q6, legacy Q6), the snapshot derives final standings from all persisted, replay-validated engine results. Financial eligibility requires positive final closing cash and nonnegative cumulative operating profit. Standings compare the exact mean of official quarterly QES scores before display rounding and break ties on cumulative operating profit. Both teams share first place when both criteria tie, and there is no winner when both teams are ineligible. The shared projection has the outcome and alias-based scores, ranks and eligibility. The instructor debrief uses the existing instructor-only records for both teams’ QES and seven performance trends and rule-based decision effects. Existing checkpoints supply all inputs without a persistence change.

Sprint 010 extends the browser review using those same responses. The team view joins stored effect explanations to the source-quarter decision, shows effect timing and pairs the results with static ISO 9001:2015 teaching links and a selected decision reflection. The instructor view uses session completion and the existing role check, pairs both aliases' official performance across all played quarters, and selects example decisions using the rule in the [Sprint 010 blueprint](../planning/sprints/010-quarterly-learning-and-final-debrief/blueprint.md). Publications and standings continue to come from the service. Quarterly learning content and example selection are view logic.

Sprint 012 adds presentation derived from the existing round records. The editable team form places the preceding own-team published decision alongside the current inputs. In the selected Q2 through final quarter results review, the browser uses previous closing cash, closing authority and delayed blocks to replay the published quarter with one effect omitted. The difference from the actual published result describes the modeled contribution with other investments held fixed. Satisfaction and productivity use labeled marginal comparisons. Costs are assigned to the purchase quarter, while the observed KPI table compares official publications. The browser also shows Q7 schedules without resolving a seventh quarter.

The instructor's Final Debrief reuses the team Learning Insights renderer, using published quarter and stable team ID to select the inputs. The selector is created under the instructor's existing final publication gate. Leaving the instructor view clears the selector state and rendered insights. The simulation, persistence and role projections supply the same inputs as before.

Sprint 013 presents per-investment comparisons as metric tiles in the team quarter review. Quarter 1 replays the original opening state with the immediate investment omitted and retains the disruption breakdown. Later quarters replay from the preceding publication. Purchase cost, applied amounts, future schedules and observed published outcomes have distinct presentation. Team results disclosures preserve their state while the team switches quarters or receives changed data. Sign-out clears the review and resets the disclosure defaults. The shared Learning Insights view lists all purchases and uses applied effect IDs with the preceding published decision to list carried investments. It links existing teaching clauses through the measures each investment is modeled to affect. The instructor submission cards use the existing instructor snapshot to show team block counts by quarter. Each historical column comes from the matching team by stable ID. Before resolve, the current column comes from the live team submission. The team view uses the same presentation with that team’s published history only, while the decision form retains the immediately preceding published allocation alongside current inputs. Its reflection asks about the quarter as a whole, with a separate prompt for teams that made no new purchases.

Sprint 014 organizes the pilot browser into a shared session shell with a navigation rail on desktop and wrapped links on narrow screens. Each link follows the availability of its existing role-scoped section. Participant summary cards read the latest preceding own-team publication in Decision Center and the selected official result in Results. The instructor overview summarizes the submission state already returned in the instructor snapshot. The Final Debrief link follows the same instructor and final publication gate as the existing learning review. The engine, storage, API and release rules continue to supply the same records.

## Targeted training and shared issues

Sprint 016 introduces `professional-pilot-v2` through explicit provisioning. Each session retains its original ruleset for submission, resolution, restart and results review. V1 uses the existing decision, checkpoint and response shapes. The standalone participant loop also continues on v1. Both versions use the existing database tables, role credentials, scoring formulas and publication boundaries.

Q1 retains the fixed opening disruption. An instructor publication in Q1–Q5 releases the current results and locks a common issue for the next quarter in the same transaction. The service persists the current issue and the issue for each resolved round, including Normal operations. On restart it checks saved team states, results and outstanding decisions by replaying their versioned inputs. Before the next quarter opens, the instructor’s issue draft stays in the instructor view. Team snapshots give both teams the same current issue and scope staffing coverage and detailed results to the owning team.

V2 carries each team’s training focus, direction where applicable and block count from the purchase quarter to the following quarter. The engine and browser use a shared staffing calculation for transfer eligibility, receiver and donor shortfalls, and the delivery penalty. The engine uses the locked issue and submitted transfer when calculating official results. The Results comparison holds the selected quarter’s issue fixed. If the comparison removes applied cross-training, it also removes the transfer that training made possible and identifies that change. See the [Sprint 016 blueprint](../planning/sprints/016-targeted-training-and-quarter-issues/blueprint.md) for the numerical contract and [pilot API](API.md#versioned-decisions-and-issues) for the request shape.

## In-app Instructor Workbook and participant review

The pilot server returns the workbook separately after identifying a current instructor credential. The workbook module is outside the public asset allowlist. The browser retains authored content only in the current instructor view and invalidates pending loads when access ends. Both pilot rulesets use the same workbook. Its sample results come from the teaching material in the [instructor workbook](INSTRUCTOR_WORKBOOK.md).

Decision Center and Results share a two-cell staffing renderer. Draft coverage comes from the existing staffing projection and the publication uses the official recorded staffing and delivery results. Learning and chart cards reuse the same measure icons and the reviewed clause map. Sparse chart axes leave selected quarter values intact.

## Configured pilot setup and Professional scenarios

Opt-in provisioning stores a version 2 checkpoint in the existing SQLite JSON column. The instructor-only start command validates complexity and quarter count inside an immediate transaction, then initializes both teams and their Quarter 1 state. Checkpoint loading validates settings and replays each saved round using the locked ruleset, issue and length. Existing version 1 checkpoints continue to replay under their original rules. Standings use the published rounds through the selected terminal quarter.

Configured Foundational reuses the original five-category engine with general training. Configured Professional uses a distinct version so it can preserve trained A-to-B and B-to-A backup capacity independently throughout the session. A new purchase activates next quarter and can raise one direction to two shifts. Each transfer is bounded by matching training, the shortage and the donor's spare staff. Stored results and their replay inputs let the view distinguish earlier training, an actual transfer and its modeled contribution.

The Professional budget freeze sets purchase authority to zero for the selected quarter. It carries forward the prior unused balance and grants no new allocation for the frozen quarter. The next normal allocation restores purchasing authority. Existing delayed effects and operations still run. The chosen staff action applies before the usual finance and score calculations. Risk review prevents up to ten nonconforming transactions, complaint follow-up adds up to one satisfaction point, and either adds twenty labor hours. Regular work adds zero hours.

## Sprint 019 pilot interface

The server allowlists the same-origin classic script `/pilot-theme.js`. It runs before the stylesheet and application module. The browser stores only the appearance choice in `qualityedge-appearance`. System follows the OS, explicit choices override it, and the current document retains its choice in memory when storage fails. Appearance updates the root theme and native color scheme without rendering another simulation snapshot. No credential or team identifier participates.

The participant form uses the current authorized snapshot. Named steppers and direct entry use the same inputs. Review captures the validated decision, quarter and snapshot. Editing returns to the draft. Confirmation revalidates and checks that the review still matches. A pending command prevents duplicate activation. An uncertain write triggers a session read before retry. Sign-out invalidates outstanding responses and clears private content. The instructor workbook keeps its separate protected endpoint. Resolution and publication remain separate server commands.

The [019 generator](../scripts/generate-sprint-019-demo.mjs) embeds the shared theme script in the outer replay and its three same-origin frames. The outer page coordinates appearance. Synthetic replay data and workbook answers belong to the offline demonstration. The live server serves neither the demonstration nor its embedded data. Rebuild the [019 replay](demo/qualityedge-sprint-019-offline.html) from source and compare its scenario records with the archived 018 replay.

## Sprint 020 participant review

The team pane uses the existing role-filtered snapshot. Only published own-team rounds feed the quarter selector, metric details, dynamic learning targets and History. The shared comparison retains alias and QES only. No command, permission, database or calculation contract changed. Explicit review selections stay in memory across updates while valid. Sign-out or an empty history clears them.

The menu observes its own viewport and reserves scroll space for the sticky bar. History links select the applicable published quarter and Results links reopen the source group and focus the purchase. The active link can reset from the URL fragment on a later snapshot. The 020 replay uses the shared assets inside its role frames and labels the outer controls separately.

Metric comparisons use the historical opening state, original issue and one omission. A trained transfer comparison keeps the shortage fixed. Retained training follows direction and available capacity across quarters. Modeled effects may interact and are never added together.

## Sprint 021 learning and review

Each team pane discovers eligible native disclosures and custom metric and purchase controls in its authorized workspace. It keys links by section, metric or quarter. When a snapshot replaces content, the most recent valid destination in memory takes precedence over a stale fragment. Missing targets fall back to a visible destination. Sign-out discards team links and selection. The sticky bar measures its own height for keyboard positioning.

The same learning renderer uses a selected published round and history through that quarter for the team and instructor debrief. Clause references come from the edition mapping. Missing entries are flagged for content review. No response is stored. Workbook content still requires instructor authorization on the server and a current request, role and credential in the client. Worked examples close on exit. The [021 replay](demo/qualityedge-sprint-021-offline.html) embeds inspectable synthetic examples and unchanged 020 scenario records.

## Sprint 022 instructor review

The Dashboard derives counts from the current instructor snapshot. It compares the latest published round while private details can include the resolved round. Publication releases standings to both roles only at session completion. The instructor alone receives all rounds for the timed review. The workplace commitment is a discussion prompt with no stored response.

The shared navigation inventory excludes local chart disclosures only. Trend charts and individual KPI links remain available. Workbook return closes worked answers and focuses Session Control. Wide tables scroll within named keyboard-focusable regions. The [022 replay](demo/qualityedge-sprint-022-offline.html) uses inspectable synthetic data.

## Sprint 023 standalone and replay

The standalone participant page keeps its existing asset routes, engine and reload reset. It initializes the same device appearance preference before paint and falls back to memory if storage fails. The spending review subtracts planned spend from authority, independently of opening cash.

Each pilot document owns its participant section state. Capture available disclosures and purchase buttons by semantic ID before replacing them. Restore them after pin generation, defaulting new items to open. Closed parents retain eligible children. Hidden gated regions, KPI selectors and instructor material are separate. Sign-out and replay setup clear the review. Local chart tables use the theme's text color independently of their navy chart.

The [023 generator](../scripts/generate-sprint-023-demo.mjs) embeds the pilot in three frames. Destination jumps preserve drafts at the same step. The instructor frame reports workbook visibility to the replay and handles guarded return through the live instructor focus and answer-reset path. The live button stays outside the compact menu. On constrained replay screens only the active return needs to stick. The [offline replay](demo/qualityedge-sprint-023-offline.html) contains inspectable synthetic data. Live credentials, role checks, storage and publication still belong to the existing service.

## Sprint 024 offline navigation

The [024 generator](../scripts/generate-sprint-024-demo.mjs) adapts only the embedded replay. The parent hides the destination group for focused teams and measures its height for scrolling. Each team moves its existing section control into its own sticky navigation outside the menu. The instructor frame hides its redundant navigation while retaining internal link references. Return closes the workbook and scrolls and focuses the instructor section directly. The parent tracks debrief jumps separately and clears that state on return, step, destination or view changes. The synthetic replay remains freely switchable.
