# QualityEdge pilot architecture

## Pilot boundary

One invite-only session serves one instructor and exactly two teams on separate computers. Team-facing identity uses aliases. The session record needs a session ID, two team IDs and their aliases, the instructor role, and round state. Keep participant names and emails out of simulation records. Decide how invitations, instructor credentials and retention work before live access. Public signup, commercial billing, organization management and concurrent sessions are outside this pilot.

## Session workflow

The instructor sets up the session and admits the two teams. After a ten-minute introduction, each team privately reviews its history, allocates funds, makes operational choices and responds to session events. The instructor coordinates submissions, round closure and release of results. Each of six 15-minute rounds represents one quarter. The 20-minute debrief uses published rankings, KPI trends, rule-based decision explanations, ISO 9001 learning links and lessons learned. Verify clause mappings against authorized standard text before use.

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

Teams poll role-scoped snapshots. A team sees its own decision, opening budget and published detailed results. Resolve requires two valid submissions and saves both outcomes in one transaction. The instructor publishes in a separate transaction. Publishing releases the quarter's alias and QES for both teams, exposes each team's own details, and opens the next quarter or completes Q6. See [pilot API and operation](API.md).

Only after Q6 publication, the snapshot derives final standings from the six persisted, replay-validated engine results. Financial eligibility requires positive Q6 closing cash and nonnegative cumulative operating profit. Standings compare the exact mean of official quarterly QES scores before display rounding and break ties on cumulative operating profit. Both teams share first place when both criteria tie, and there is no winner when both teams are ineligible. The shared projection has the outcome and alias-based scores, ranks and eligibility. The instructor debrief uses the existing instructor-only records for both teams' six KPI trends and rule-based decision effects. Existing checkpoints supply all inputs without a persistence change.

Sprint 010 extends the browser review using those same responses. The team view joins stored effect explanations to the source-quarter decision, shows effect timing and pairs the results with static ISO 9001:2015 teaching links and a selected decision reflection. The instructor view uses Q6 completion and the existing role check, pairs both aliases' official Q1–Q6 performance, and selects example decisions using the rule in the [Sprint 010 blueprint](../planning/sprints/010-quarterly-learning-and-final-debrief/blueprint.md). Publications and standings continue to come from the service. Quarterly learning content and example selection are view logic.

Sprint 012 adds presentation derived from the existing round records. The editable team form places the preceding own-team published decision alongside the current inputs. In the selected Q2–Q6 results review, the browser uses previous closing cash, closing authority and delayed blocks to replay the published quarter with one effect omitted. The difference from the actual published result describes the modeled contribution with other investments held fixed. Satisfaction and productivity use labeled marginal comparisons. Costs are assigned to the purchase quarter, while the observed KPI table compares official publications. The browser also shows Q7 schedules without resolving a seventh quarter.

The instructor's Final Debrief reuses the team Learning Insights renderer, using published quarter and stable team ID to select the inputs. The selector is created under the instructor's existing Q6 publication gate. Leaving the instructor view clears the selector state and rendered insights. The simulation, persistence and role projections supply the same inputs as before.
