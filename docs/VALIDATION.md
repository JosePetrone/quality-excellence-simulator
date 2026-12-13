# QualityEdge validation

Sprint 001 checked the planning artifacts through Pack import verification, Git diff and independent review. Sprint 002 adds engine checks. Run `node --test tests/simulation.test.ts` with a Node runtime that supports native TypeScript stripping. The close-out used Node 26.13.1. This command runs runtime tests. The repository has no configured static TypeScript check.

| Check | Evidence expected |
| --- | --- |
| Replay | Repeat the same rule version, start state and decisions. Compare all outputs and next state across runs. |
| Budget and cash | An unused allowance can carry forward under the adopted rules without increasing cash. Reconcile closing cash and verify overspend is rejected without changing state. |
| Delayed effects | Use different current and prior allocations. Compare before activation, when due and after expiry under approved rules. Retrying resolution produces the same result without reapplying effects. |
| Scoring | Check higher- and lower-is-better KPIs, caps, zero denominators, selected rounding and an ineligible team with high QES. Assert ties and final aggregation once defined. |
| Team isolation | In an authorized test environment use two independent team sessions and an instructor session. Assert access decisions for own-team reads and writes, cross-team requests, out-of-session callers, publications and live subscriptions. |
| Round integrity | Check duplicate submissions or close requests, incomplete decisions, reconnect and recovery, and consistent published results across the three operator surfaces. |
| Pilot rehearsal | On separate computers, run one instructor and exactly two alias-based teams through six rounds and the debrief. Record timings, facilitator interventions, access or recovery failures, and whether each team can explain a decision trade-off. Approve thresholds before the rehearsal. |

The approved Sprint 002 fixtures exercise two teams across three quarters, a loss and recovery branch, and a six-quarter transition and termination check. Team B reports 9,100 on-time transactions and 79.41 QES in Q2. Without its due effects, the results would be 8,500 and 68.25.

## Participant loop

Run `node --test tests/simulation.test.ts tests/participant.test.ts` on Node 26.13.1. Start `node scripts/serve-participant.mjs` and open the printed address. Verify invalid inputs and overspend leave Q1 open. Enter Team B's Q1 fixture and submit zero Q2 spend. Verify scheduled and applied effects and Q2 closing cash of $175,000, on-time delivery of 91.00% and QES of 79.41. Continue through Q6 and verify completion and refresh to Q1. In a separate run check that complaint investment produces an immediate explanation.

## Invite-only pilot

Run `node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts` with loopback access on Node 26.13.1. Sprint 004 passed 20 tests. The pilot tests use temporary SQLite files and exercise credential lifecycle, role-specific response fields, concurrent resolution, stale commands, restart, invalid checkpoint rejection and transaction rollback.

Run the [local pilot instructions](API.md) in three isolated browser contexts. Confirm that the instructor sees both submissions and can resolve and publish separately. Each team should recover its own view on refresh, have no shared scores before publication, and see both aliases and scores with only its own detailed results after release. Verify a separate-computer HTTPS run before inviting teams.

## Final standings and instructor debrief

The pilot suite also checks financial eligibility boundaries, ordering before display rounding, the profit tie-break, shared rank and no winner. The terminal-session test checks the Q6 publication boundary and reopened state for all roles. For a local browser fixture, give Cedar three complaint blocks in Q1 and Maple one training block, two process blocks, one technology block and one risk block. Use zero blocks in Q2–Q6. Before Q6 publication the final standings should be absent for each role. After publication Maple should rank first at 67.26 and Cedar second at 66.44. Open both instructor KPI tables and verify six labeled values per KPI. Verify that Cedar's Q1 complaint investment has an immediate explanation and that Maple's Q2 delayed effects link to its Q1 decisions. Each team should see the same standings and only its own detailed results.

## Private HTTPS rehearsal

Use the [full facilitator runbook and evidence sheet](FACILITATED_REHEARSAL.md) for the six-quarter rehearsal and independent participant observations.

1. The operator records ownership of the private HTTPS endpoint, how access is restricted to the three invited computers, the forwarding limits and health monitoring. Confirm it preserves the external Host header and forwards only to the loopback service. Keep authorization headers, request bodies and decisions out of logs. Use separate alias credentials issued privately for the instructor and both teams. Keep databases and backups in an operator-controlled directory outside the repository and retain them for seven days after the rehearsal.
2. On three separate computers, verify the instructor and two team aliases can join over HTTPS. Confirm access without a credential is denied and each team sees only its own detailed results. Give the 10-minute introduction, run six 15-minute rounds and record when each team submits and the instructor resolves and publishes. Check refresh recovery on each computer. Verify shared scores appear only when released and final standings appear only after Q6 publication. Record access or recovery problems and facilitator interventions as they happen.
3. Run the 20-minute instructor debrief with standings (2 minutes), KPI trends (4), decision impacts (6), ISO 9001 discussion (5), and lessons learned (3). Use general quality-management prompts until any quoted clause reference is verified against authorized text. Ask each team to explain one decision trade-off. Record whether the explanation was given and whether prompting was needed.
4. Mark the rehearsal passed after six published quarters and the debrief in about 120 minutes, zero access or isolation failures, and one explained trade-off per team. Record actual timings and any deviations. Keep unresolved incidents visible and repeat the affected verification before inviting pilot participants.

| Item | Evidence to record | Observed |
| --- | --- | --- |
| Environment | Date, endpoint owner, three device roles, TLS, access restriction, forwarding limits and monitoring | |
| Introduction and six quarters | Start and end, submit time for each team, instructor resolve and publication time per quarter | |
| Access and recovery | Sign-in, privacy and publication checks, refresh recovery, access and forwarding failures | |
| Instructor debrief | Start and end, observations for each of the five steps, each team's trade-off explained or missing | |
| Session outcome | Total duration, facilitator interventions by role, incidents, follow-up owner and overall pass or pending | |
| Retention | Operator and seven-day expiry date for database and backups | |

Use role names or aliases in the evidence sheet. Exclude credentials, decision values and private KPI details. The separate-computer run requires the endpoint and three computers.

### Operator rehearsal record

On 2026-11-27, the operator reported that one instructor, Cedar and Maple completed six published quarters over private HTTPS on three separate Windows 11 computers on a home network. Final standings stayed hidden until Q6 publication and then matched on all three computers. The debrief was visible only to the instructor, and each team explained one trade-off. The operator reported no access, refresh or privacy issues during the run.

The abbreviated technical rehearsal passed in about 60 minutes. The owner expects the full pilot to take about 120 minutes with the completed UI and time for teams to deliberate each quarter. The technical rehearsal did not measure that pacing. Cedar attempted to submit six blocks and received no clear budget warning. The submission succeeded after Cedar reduced the allocation to five blocks with facilitator help.

## Participant decision feedback

Use separate team and instructor browser contexts. In Q1, enter three training and three process blocks for Cedar and attempt submission. Verify the $60,000 plan, $10,000 overage, instruction to remove one block, editable inputs and awaiting submission on the instructor screen. Reduce process to two. Verify $50,000 planned and $0 remaining, then confirm submission on both screens.

Use one complaint and two process blocks for Maple in Q1 and one process block in Q2. After Q1 publication check the immediate customer satisfaction effect and the process effect scheduled for Q2. Resolve Q2 and confirm the old summary stays visible until publication. Then check that Maple sees Q1's two process blocks as applied, the observed 89.00% on-time delivery figure, and Q2's one process block scheduled for Q3. Verify that Cedar gets its own feedback. Check refresh, sign-out and role switching, plus a delayed Q6 decision scheduled beyond the session. After Cedar uses zero blocks in Q2, confirm a six-block draft can submit in Q3. To exercise opening-cash-only feedback, supply a test snapshot with $70,000 allowance and $55,000 cash and verify a $60,000 draft shows $10,000 allowance remaining and a $5,000 cash overage. The engine test covers authoritative cash enforcement separately.

During the full rehearsal, give an unfamiliar participant the standard introduction and ask them to enter a six-block Q1 draft and try to submit. Without budget hints, observe whether they identify the reason, reduce it to five, and submit. After a quarter with a delayed effect is released, ask the same or another unfamiliar participant to find what an investment contributed and identify its source quarter without opening the detailed results or receiving hints. Record success, prompting, review time, and whether the team used the feedback to explain a following-quarter choice. Record browser automation and participant observations separately.

## Team business brief and published charts

Use the local pilot instructions and three isolated browser contexts. Verify that both teams can read the brief before submitting Q1 and after a refresh. Compare its recent performance, disruption, cash, and authority with the approved professional scenario. Verify the instructor view has no team brief or charts.

Use different decisions for the two teams. For Cedar, enter three training and two process blocks in Q1, one process block in Q2, zero blocks in Q3, and five complaints plus five risk blocks in Q4. Verify that the Q2 review shows the two process blocks from Q1 as applied and the one Q2 block as scheduled for Q3. Check the chart’s on-time percentage, satisfaction score out of 100, and operating profit in dollars against the team’s published results, including the negative Q4 profit. Enter a delayed investment in Q6 and check that its effect is labeled beyond the session.

Inspect each team's scoped session response and visible charts before and after Q1 and Q6 publication. Before publication, verify that the latest resolved quarter is absent from the published rounds and charts. After Q6 publication, verify Q1 through Q6 are selectable on both teams’ screens, including after a refresh. Check selection by keyboard and touch at narrow width and verify the selected values and effects are readable without hover. Sign out, switch team credentials, and verify old results are cleared. Revoke one team credential and verify the expired or invalid credential path removes charts and resets the selection.

Once both app features are verified, the owner and instructor use the [full facilitated rehearsal](FACILITATED_REHEARSAL.md) to capture brief use, chart use, and decision reasoning per team, plus the actual introduction-to-debrief duration against 120 minutes.

## Deeper team results review

Use three isolated browser contexts with a disposable pilot session. Give Cedar one training, two process and two complaint blocks in Q1, one process block in Q2, and no blocks in Q3. In Q4, give Cedar five complaint and five risk blocks. Give Maple distinct decisions. In Q6, give Cedar one delayed investment.

After Q2 publication, check all seven charts and the observed outcomes table. Cedar's Q2 operating profit is $62,500 and its margin is 12.50%. The profit increased by $2,500 from baseline and by $62,500 from Q1. Check 27,500 PPM, $27,500 poor quality cost, and 2.04 transactions/hour. Check the two Q1 process blocks applied in Q2 and the one Q2 process block scheduled for Q3. Reconcile profit, closing cash of $162,500 and remaining authority of $40,000 against the published inputs. Check Q1 has only a baseline comparison and Q4 displays a loss in dollars and percent.

Compare each role's session payload and rendered review before and after Q1 and Q6 publication. Verify Q6 remains hidden until release, all six quarters remain selectable after refresh, and the delayed Q6 effect is scheduled beyond the session. Verify the selected values and comparisons with keyboard and touch at narrow width. Check the instructor can still resolve, publish and access the debrief. Verify that sign-out, changing teams, and revoked access clear the previous review.

Use the facilitator runbook to measure each team's private four-element trade-off review and the elapsed review block in the next timed three-computer rehearsal.

## Quarterly learning and final debrief

Run the Sprint 010 browser check with a local Chrome or Chromium executable and an installed Playwright Core module. The harness starts the pilot on a disposable loopback port with two test aliases and clears its temporary session data on exit.

```sh
CODEX_PLAYWRIGHT_CORE=/absolute/path/to/playwright-core/index.mjs \
  CHROME_PATH=/usr/bin/google-chrome node tests/sprint-010-browser.mjs
```

The harness checks Q1 and Q6 release boundaries in three separate authenticated browser contexts and their service responses. Its fixtures exercise immediate, applied and scheduled effects, lower Q3 productivity with higher Q3 training purchases, and Q6 spending with a pending Q7 effect. It checks exact observed values across both teams, private quarter selection by keyboard and touch, reference coverage, instructor standings and example selection, and access cleanup. Use the Node pilot tests for standings ties, ineligibility and access regression. Record browser findings separately from the [timed rehearsal](FACILITATED_REHEARSAL.md), which the owner and instructor assess before inviting pilot participants.

### ISO 9001:2015 teaching sources

Builder content review, December 3, 2026. The clause labels are checked against the [ANSI preview of ISO 9001:2015](https://webstore.ansi.org/preview-pages/ISO/preview_ISO%2B9001-2015.pdf). The pilot uses this edition as a teaching reference. The educational descriptions paraphrase the sources below. The simulated quality cost, profit, and margin are applications for discussion.

| Measure | Source for the clause description |
| --- | --- |
| On-time delivery and nonconforming transactions | [BSI ISO 9001:2015 pre-course reading, page 14](https://www.bsigroup.com/globalassets/localfiles/en-gb/iso-9001/training/BSI-pre-course-reading_QMS04104ENGX-EN-UK.pdf#page=14), for 8.5.1 controlled conditions and 8.7 identifying and controlling nonconforming outputs. |
| Customer satisfaction | [ISO/IAF Auditing Practices Group on customer feedback, section 2.3](https://committee.iso.org/files/live/sites/tc176/files/PDF%20APG%20New%20Disclaimer%2012-2023/ISO-TC%20176-TF_APG-CustomerFeedback.pdf#page=2), for 9.1.2 monitoring customer perceptions and choosing review methods. |
| Employee productivity | [ISO/IAF Auditing Practices Group on competence](https://committee.iso.org/files/live/sites/tc176/files/PDF%20APG%20New%20Disclaimer%2012-2023/ISO-TC%20176-TF_APG-Competence.pdf#page=2), for 7.2 determining and ensuring competence, reviewing the effectiveness of actions and retaining evidence. |
| Cost of poor quality, operating profit and operating profit margin | [ISO/TC 67 rationale for the ISO 29001 supplements to ISO 9001, page 5](https://committee.iso.org/files/live/sites/tc67/files/Workgroup2/Rationale%20ISO%2029001%20supplements%20to%20ISO%209001.pdf#page=5) and [ISO/IAF Auditing Practices Group on customer complaints, page 1](https://committee.iso.org/files/live/sites/tc176/files/PDF%20APG%20New%20Disclaimer%2012-2023/ISO-TC%20176-TF_APG-CustomerComplaints.pdf#page=1), for evaluation of quality management system performance and relevant data under 9.1.3. |

## Rehearsal follow-up and instructor charts

Use the same Chrome and Playwright Core setup as Sprint 010 to run the additional browser check.

```sh
CODEX_PLAYWRIGHT_CORE=/absolute/path/to/playwright-core/index.mjs \
  CHROME_PATH=/usr/bin/google-chrome node tests/sprint-011-browser.mjs
```

The harness compares all six Q1 map rows against four known allocation outcomes and the published engine results. The equal-spend decisions separate the complaint contribution from the margin cost. It checks all five prior counts and their association with the editable inputs, including zeros, separate teams and different quarters, a draft edit, refresh, keyboard and touch at 390px. It checks both teams' complete publication projections and the three role views before and after release, including resolved but unpublished quarters, and verifies cleanup on sign-out and credential switching.

The instructor chart check compares 96 plotted values with the published team and quarter records and the existing tables. The fixture includes nonidentical trajectories, a negative operating profit and margin, and a flat productivity range. Add `QUALITYEDGE_SCREENSHOTS_DIR=/absolute/path/to/existing/folder` to capture the local browser views at desktop and mobile widths. Record timed human observations and readiness separately in the [facilitator runbook](FACILITATED_REHEARSAL.md).

## Modeled contributions and instructor Learning Insights

Run the focused check in addition to the Sprint 010 and Sprint 011 checks.

```sh
CODEX_PLAYWRIGHT_CORE=/absolute/path/to/playwright-core/index.mjs \
  CHROME_PATH=/usr/bin/google-chrome node tests/sprint-012-browser.mjs
```

The harness verifies the three allocation columns for all five categories and each prior published quarter across both teams, including explicit zero counts, touch and keyboard input at 390 px, and refresh. Its numerical fixtures distinguish the two Q1 process blocks applied in Q2 from the one Q2 purchase scheduled for Q3, mixed training and technology productivity effects, clipped satisfaction, no purchases and a Q7 schedule. It checks published KPI values separately from modeled contributions and preserves the Q1 breakdown.

Three isolated Chrome roles verify that the instructor selector appears only after Q6 publication. The harness compares selected instructor Learning Insights with the matching team view, checks different reflections in the same quarter, and exercises reload, sign-out, credential switching and team access revocation. An active instructor selection surviving a changed polling response is covered by code inspection. The focused harness does not force that response. Set `QUALITYEDGE_SCREENSHOTS_DIR` to an existing directory to capture the local layouts. The 390 px instructor view wraps the published-quarter label and its field onto separate lines while keeping the label associated and the page within the viewport.

Local checks and [live rehearsal evidence](FACILITATED_REHEARSAL.md#sprint-012-follow-up) are recorded separately.

## Blue palette and collapsible results review

Run the Sprint 010–012 Chrome harnesses sequentially with the Playwright and Chrome settings above. The expanded Sprint 012 harness verifies all six Q2 process tiles, immediate Q1 and Q2 complaint tiles, Q1-to-Q2 and Q6-to-Q7 schedules, capped satisfaction, mixed productivity, and distinct published values. At 1440 px the observed results table fits all six columns. At 390 px its named scroll region contains the overflow. The harness exercises map collapse by keyboard and touch, retention through quarter selection and a new publication, and independent observed-table visibility. It also compares the full Learning Insights inventory across roles, including current purchases, prior applied blocks and related teaching clauses. The audited multi-purchase Q1 reflection addresses the quarter as a whole, with a different prompt for a quarter without purchases. It compares each instructor block-history cell with fixture counts before and after independent submissions, through resolution and final publication, and checks that instructor tables are absent for both teams. It also verifies both teams’ own published history through Q6, excludes resolved unpublished counts, exercises the narrow disclosure and checks cleanup on access loss. Set the screenshot directory to capture Q1 and Q2 tiles, the desktop table, narrow disclosures and instructor block history.

The standalone participant prototype was also checked locally at 1440 and 390 px through decisions and results, including focus and palette. Live observations are in the [rehearsal record](FACILITATED_REHEARSAL.md#december-6-sprint-013-rehearsal-observations).

## Four-screen pilot redesign

Run `node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts` with local loopback access. With Playwright and Chrome configured as above, run `node tests/sprint-010-browser.mjs`, `node tests/sprint-011-browser.mjs` and `node tests/sprint-012-browser.mjs` sequentially. Also run `node --check src/pilot-view.js` and `git diff --check`.

In a temporary pilot, inspect Decision Center, Participant Results, Instructor Session Control and Final Debrief at 1440 and 390 px. Use the keyboard to follow the Decision Center, Results and Final Debrief links. Confirm visible focus and that the navigation stays available after jumping. Keep a draft open across same-quarter polling and verify its value. Check that result cards use six KPIs from the selected publication and that narrow tables scroll within their own regions. Resolve and publish Q6 separately, confirm the instructor's debrief becomes available only after publication, then sign out and confirm private content and navigation clear. The live readiness process continues to follow the [facilitator runbook](FACILITATED_REHEARSAL.md#readiness-decision).

## Participant Results explainer and instructor workbook

Run the existing Node and sequential Sprint 010–012 Chrome checks above. Run the workbook and focused browser fixtures from the repository root.

```sh
node --test --test-isolation=none tests/sprint-015-workbook.test.ts
CODEX_PLAYWRIGHT_CORE=/absolute/path/to/playwright-core/index.mjs \
  CHROME_PATH=/usr/bin/google-chrome node tests/sprint-015-browser.mjs
```

The workbook tests replay the five categories in purchase and effect quarters, including the Q1 complaint comparison, delayed productivity and the differing single-quarter and six-quarter rankings. The browser fixture checks Q1 satisfaction against both the opening baseline and the omission replay, a Q3 flat measure helped by an earlier investment, delayed Q3 training and a Q3 margin decline that still reflects a modeled benefit and $20,000 of current purchases. The fixture also checks scope before publication and across teams, Q6 purchases without a later in-session benefit, quarter selection, cleanup and 1440 px and 390 px placement. Set `QUALITYEDGE_SCREENSHOTS_DIR` to an existing directory to capture both widths and inspect the explanation directly below the six cards.

## Targeted training and shared issues

Run the original engine, standalone participant and pilot suites together with the focused versioned checks. Run the original workbook separately. Run in a local environment that permits binding to loopback.

```sh
node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts tests/sprint-016.test.ts
node --test --test-isolation=none tests/sprint-015-workbook.test.ts
node --check src/pilot-view.js
node --check tests/sprint-016-browser.mjs
git diff --check
```

Use the Chrome and Playwright settings above. Run the browser fixtures sequentially.

```sh
node tests/sprint-010-browser.mjs
node tests/sprint-011-browser.mjs
node tests/sprint-012-browser.mjs
node tests/sprint-015-browser.mjs
node tests/sprint-016-browser.mjs
```

Use a disposable v2 pilot with separate instructor and team browser contexts. Verify that the instructor selects the next issue after resolution, both teams receive the same issue at opening, and their coverage and decisions remain private. Check editable drafts across polling, accepted values on reconnect, and zero default transfers on a new quarter. Inspect Decision Center, instructor controls and published Results at 1440 and 390 px. Verify that switching published quarters keeps each observed result and its modeled comparison attached to the correct issue. A Q6 purchase still costs money in Q6 and has no in-session delayed benefit.

For the workbook example, use Q2 Normal operations, buy two A-to-B cross-training blocks for $20,000 and select a Cell B shortage for Q3. With all other allocations zero, zero, one and two transfers should yield 81%, 83% and 84% on-time delivery. The corresponding A/B shortfalls are 0/2, 0/1 and 1/0. The two-transfer comparison that omits applied cross-training should hold the issue fixed, remove the dependent transfer and yield 81%. Repeat with the opposite direction and a Cell A shortage to verify 83%, 84% and 83%. See the [worked coverage debrief](INSTRUCTOR_WORKBOOK.md#worked-coverage-debrief).

Check invalid issue and transfer inputs, instructor-only publication, rejection of stale or conflicting commands, rollback, persisted replay and a saved v1 checkpoint. Record local verification separately from [facilitated rehearsal readiness](FACILITATED_REHEARSAL.md#readiness-decision).

Use the [facilitator runbook](FACILITATED_REHEARSAL.md#readiness-decision) to record live rehearsal evidence and assess invitation readiness.

## Instructor Workbook and participant design

Run the pilot API, original workbook and targeted staffing regressions. The workbook API test checks absent and invalid access, both team roles, instructor access, no-store responses and public asset separation. The Sprint 017 browser test checks both rulesets, phase availability, keyboard disclosures, navigation, revocation, stale responses and Final Debrief. Sprint 016 browser coverage checks the two-cell preview and published results in opposite directions, training provenance, official versus modeled results, seven insights and charts, and desktop and narrow layouts. The detailed commands and results are in the [Sprint 017 briefing](../planning/archive/sprint-017-architect-briefing.md). These are local checks. Use the facilitated rehearsal to assess live readiness.

## Configured instructor setup and Professional scenarios

Run the configured pilot cases alongside the original simulation and pilot regressions.

```sh
node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts tests/sprint-016.test.ts tests/sprint-018.test.ts
node --test --test-isolation=none tests/sprint-015-workbook.test.ts
node tests/sprint-010-browser.mjs
node tests/sprint-011-browser.mjs
node tests/sprint-012-browser.mjs
node tests/sprint-015-browser.mjs
node tests/sprint-016-browser.mjs
node tests/sprint-017-browser.mjs
node tests/sprint-018-browser.mjs
node scripts/generate-sprint-018-demo.mjs
```

The Sprint 018 fixtures check all four setup combinations, credential and phase boundaries, competing starts, reopen, legacy replay, impossible checkpoints, three-quarter standings, and terminal publication. Normal-quarter training comparisons distinguish Foundational and Professional. The persistent coverage fixture buys both directions in separate quarters and crosses an idle period before using them. A freeze with retained allowance and an earlier process purchase distinguishes preserved effects and allowance from the three zero-spend staff responses.

The browser check uses configured six- and three-quarter Professional sessions, scoped contexts for both teams and the instructor, and the generated credential-free replay. It verifies exact published trend values, visible quarter labels, linked Learning Insights accents, alternating outcomes rows, workbook navigation and request cleanup, both freeze response paths, and Full view to Cedar in one selection. Set `QUALITYEDGE_SCREENSHOTS_DIR` to an existing destination to capture the 1440 and 390 px views. The offline generator derives its fixtures from the store and simulation. Repeated builds from identical inputs should produce byte-identical HTML.

### Sprint 018 local outcome

With Node v24.22.3, the required Node commands exited 0 with 37 and 2 passes respectively, zero failures, skips or cancellations. All seven Chrome scripts exited 0 after the retained-coverage review correction. The Sprint 018 browser script checked both configured Professional lengths plus the offline replay at 1440 and 390 px, including a retained transfer with observed delivery of 83.00% and a modeled 81.00% without the transfer. A team that left matching coverage unused received no applied-effect claim. Syntax checks and `git diff --check` passed. Two demo builds produced byte-identical HTML. See the [Sprint 018 briefing](../planning/archive/sprint-018-architect-briefing.md) for evidence and the separate live-rehearsal decision.

## Sprint 019 interface foundation

Use Node with native TypeScript support, local loopback access, and `CHROME_PATH` and `CODEX_PLAYWRIGHT_CORE` pointing to Chrome and the Playwright Core module. Generate the new replay before running its parity test. Repeat generation and compare the hashes.

```sh
node scripts/generate-sprint-019-demo.mjs
sha256sum docs/demo/qualityedge-sprint-019-offline.html
node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts tests/sprint-016.test.ts tests/sprint-018.test.ts tests/sprint-019.test.ts
node --test --test-isolation=none tests/sprint-015-workbook.test.ts
for n in 010 011 012 015 016 017 018 019; do node tests/sprint-$n-browser.mjs || exit 1; done
for file in src/pilot-{theme,view}.js scripts/{serve-pilot,generate-sprint-019-demo}.mjs tests/sprint-{012,016,018,019}-browser.mjs tests/sprint-019.test.ts; do node --check "$file" || exit 1; done
git diff --check
```

The local run passed 40 simulation, pilot and interface cases plus two workbook cases. All eight browser scripts exited 0 when run sequentially, using individual shell sessions after the combined shell received SIGTERM. Check exact scenario parity, terminal freeze with prior effects, and separate modeled omissions. In Cedar Q4, the prior margin went from 7% to 11%, a four-percentage-point change. Operating profit rose by $20,000. The process contribution is $5,000. A $10,000 process block leaves $120,000 in authority with $210,000 opening cash. One shift from B to A leaves one uncovered.

The 019 Chrome script writes opening and decision captures for both palettes to the system temporary folder. See the [coverage register](../planning/UI-COVERAGE.md) for measured contrast, reflow, keyboard, appearance, recovery and disclosure checks. Screen reader, native zoom, human keyboard testing and live rehearsal are still open. The [Sprint 019 briefing](../planning/ARCHITECT_BRIEFING.md) records the independent review and outstanding compact menu advisory.

## Sprint 020 participant review

Use Node v24.22.3 with loopback access and CHROME_PATH and CODEX_PLAYWRIGHT_CORE set to local Chrome and the Playwright Core entry point. Run from the repository root under Bash. The browser scripts create temporary local sessions.

```sh
set -e
for i in 1 2; do node scripts/generate-sprint-020-demo.mjs && sha256sum docs/demo/qualityedge-sprint-020-offline.html || exit 1; done
node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts tests/sprint-{016,018,019,020}.test.ts
node --test --test-isolation=none tests/sprint-015-workbook.test.ts
for n in 017 018 019 020 010 011 012 015 016; do echo "Suite $n"; node tests/sprint-$n-browser.mjs || exit 1; done
for f in src/pilot-view.js scripts/generate-sprint-020-demo.mjs tests/sprint-020{.test.ts,-browser.mjs}; do node --check "$f" || exit 1; done
git diff --check
```

Compare both SHA-256 results. The [020 replay](demo/qualityedge-sprint-020-offline.html) should preserve all four 019 scenario records. The 020 browser suite produces qe020-results.png and qe020-history.png under /tmp. Inspect both. Verify a Q2 process purchase links to Q3, that the return link focuses the original purchase, and that an unsent edit survives navigating away and back.

For manual follow-up use a physical keyboard, screen reader and native 400% zoom at 1280. Check the compact menu, announced quarter, metric units, disclosure states, chart tables and return focus. Observe both teams after Q2 without prompting them where to click. Record interventions before any invitation decision.

## Sprint 021 Learning Insights

Run the [applied verification commands](../planning/sprints/021-learning-insights/handoff-prompt.md) from the repository root with Chrome, Playwright Core, local loopback and a Node runtime supporting TypeScript stripping. The [briefing](../planning/ARCHITECT_BRIEFING.md#evidence) records results.

- A01. Computed foreground against the nearest opaque background gave light/dark ratios of 6.71/6.38 for topic buttons, 8.47/8.47 for clause text, 9.98/11.09 for scroll controls and 16.59/18.45 for the first dynamic pin. These are samples.
- A02–A04. The live pilot and replay each exercised 30 available Q2 destinations twice, from closed and open states, with Enter, expanded ancestors, current link and focus below the bar. Additional checks covered Full and focused Cedar and Maple, 320/768/1280/1920 CSS pixels and doubled text. A temporary Chrome profile with native zoom level log(4)/log(1.2) at 1280 × 960 produced 320 CSS pixels and device pixel ratio 4. Each 294-pixel Q3 team frame had 32 links without page overflow. Insights focus landed at 65 pixels below the top with a 57-pixel bar. The 294-pixel instructor frame opened with examples closed. Human keyboard and screen-reader verification remain open.
- A05–A07. Test System, both palettes, blocked storage, restart, publication and role changes. Compare all four scenario records against 020. In live tests deny anonymous and team workbook access, simulate a 503 then retry, revoke access and delay a successful response across sign-out. Recheck legacy rules, terminal review and release gates.
- A08. Traverse the seven topics in participant and instructor contexts. Confirm the immediate reference, observation, decision, evidence, question and financial caveat. Inject additional and missing mappings only in the controlled browser fixture. Verify hint independence, reset of answers on return and retention of the authorized staffing hint.

The 021 Chrome suite writes light and dark Insights and Workbook screenshots to the system temporary directory. Automated checks and native zoom sampling do not establish accessibility conformance or classroom readiness.

## Sprint 022 instructor dashboard

Run the [exact commands](../planning/sprints/022-instructor-dashboard/handoff-prompt.md) with local loopback and Chrome available. Node v24.22.3. The sandbox denied loopback with EPERM during baseline discovery. With local access the baseline passed 46 + 2 Node and ten Chrome suites. The sprint block exited 0 with 48 + 2 Node, zero failures, skips or cancellations, eleven sequential Chrome suites, four syntax checks and git diff --check. No configured compilation, lint or static type scripts.

After visual review the compact table correction was checked with both generation runs, both Node commands and 022 Chrome again, all exit 0. Both final SHA-256 values were 9d77283abc1734174cbeb366208735411059e16d0068203ee16cd1af9a8d9281. The 022 Node comparison checks all four recordings against 021, including role-specific snapshots and event order.

- A01–A03. Light and dark dashboard and debrief text samples reached at least 6.30 to 1. The retained 019 suite samples graphics, control boundaries and focus. Chrome keyboard checks include local table headers and values, expanded state, return focus, detailed review and protected answer reset. Human keyboard tasks and real screen-reader announcements remain unverified.
- A04–A05. Checked 320, 768, 1280 and 1920 CSS pixels, doubled text, Light, Dark, System and blocked storage. Visual review found single-letter wrapping at 320. The corrected standings keep names readable and scroll within a labeled, focusable table region. To reproduce native zoom, use a fresh Chrome profile with default zoom level log(4)/log(1.2) at 1280 × 960. A first replay load timed out at five seconds. With a 30-second timeout the Professional six-quarter replay reported 320 CSS pixels and device pixel ratio 4. Dashboard, workbook, both Q3 team panes and Final Debrief each measured 294 pixels wide with matching document scroll width. Each team had 25 destinations and workbook return focused instructor.
- A06–A08. Retained checks cover setup, legacy sessions, invalid or duplicate actions, recovery, issue selection, revocation and private result boundaries. Sprint 022 checks partial submissions, latest published values during resolution, release to both teams, exact and rounded ties, financial ineligibility and local chart access. Live Q2 has 23 destinations while historical 021 retains 30. The new replay exercises both roles and pane modes, with seven KPI shortcuts and seven local chart tables. Learning and workbook regressions cover seven references, observed and modeled comparisons, retry and answer closure.

The offline file contains inspectable synthetic material. These samples do not establish WCAG conformance or replace a facilitated rehearsal.

## Sprint 023 standalone and replay

Run the [exact verification commands](../planning/sprints/023-standalone-and-replay/handoff-prompt.md) from the project root with Chrome, Playwright and permission to bind local loopback. The standalone app is available by running `node scripts/serve-participant.mjs` and following its local URL. Reload starts a new six-quarter run.

- Generation exited 0 twice with SHA-256 `d6035f33549831597e13b4d0fe7c670e4657e095030bedf82a7160e200d73459`. All four recorded paths deep-equal 022. The Node commands exited 0 with 50 and two passing, zero failed, skipped or cancelled. Syntax and diff checks exited 0. No configured build, lint or type scripts.
- All twelve Chrome suites passed across batches. An early 017 timeout exposed a compact menu regression, fixed by preserving menu state on opening the workbook. A repeated combined run ended with exit 143 during 015 after 023 through 016 passed. The remaining batch `for n in 015 012 011 010; do node tests/sprint-$n-browser.mjs || exit 1; done` exited 0. After the final local table color fix the 023 Node test file and 023 and 022 Chrome suites each exited 0.
- A01–03. Primary actions measured 6.71 to 1 in Light and 6.38 in Dark. Visual inspection caught white chart data text on a pale surface. After correction the summary measured 15.63 and 14.57, sampled table values at least 13.25 and 11.35. Keyboard checks cover named quantity controls, mixed and uniform disclosure states, purchases, chart tables, return focus and closed answers. The 017–018 suites cover delayed loading, revocation and access denial.
- A04–05. Chrome exercised 320, 768, 1280 and 1920 CSS pixels, doubled text, System, both palettes, blocked storage and print media. Native Chrome at 1280 × 960 with a temporary profile at log(4)/log(1.2) reported width 320 and device pixel ratio 4. Inspected screenshots in the temporary directory under `qe023-*.png`, including Full and focused workbook top and bottom at native zoom. The pinned return remained visible. Print media was sampled on screen.
- A06–08. The standalone simulation rejected a fractional input and $60,000 against $50,000 authority, accepted the exact limit and matched six engine scores. Replay checks include changed recorded choices, terminal gates, restart, independent teams and retained drafts. Live updates preserved closed Q1 purchases as Q2 became available and defaulted Q2 open. The retained learning suite covers seven topic mappings and protected answers. [Coverage](../planning/UI-COVERAGE.md) counts nine additional rows and two exclusions.
- Human keyboard and screen-reader tasks and private separate-computer rehearsal remain unverified. These checks do not establish accessibility conformance or readiness to invite participants.

## Sprint 024 offline navigation

Run the [verification commands](../planning/sprints/024-offline-navigation/handoff-prompt.md) with Chrome and local server permissions. Initial sandbox runs blocked Chrome sockets and four Node test files failed there. With permissions the main suite passed 51 and the isolated workbook suite passed two, exit 0 with no failures, skips or cancellations. The new test compares all four recordings to 023. Both final generations exited 0 with SHA-256 `0c2eb42b615586a0f121de763b17d6743618bd4a5f2aaa7e1eda0aaf0f767604`. Syntax and git diff checks passed. No configured lint, build or type scripts.

All 13 Chrome suites passed. Ran 024 separately twice successfully after correcting doubled-text overlap. The historical loop from 023 through 010 exited 143 during 011 after passing through 012. The remaining batch `for n in 011 010; do node tests/sprint-$n-browser.mjs || exit 1; done` exited 0.

- Criteria 1–3. Setup, Professional six quarters at steps 10, 25 and 26, restart and repeated view changes covered hidden and disabled actions, role queries, keyboard focus, stale workbook cleanup, hints, closed answers, results jumps and return from Final Debrief.
- Criteria 4–5. Checked independent mixed and nested states, drafts and quarter selection. Inspected Chrome screenshots at top, middle and bottom for both teams in Full and focused views at 320, 768, 1280 and 1920 pixels, doubled text and native 400% zoom (320 CSS pixels, device pixel ratio 4). Included System, Light, Dark and blocked storage. The test checks the pinned control inside each frame and hit tests the frame in the parent.
- Criterion 6. Historical suites and recording parity passed. See the [owner walkthrough](../planning/ARCHITECT_BRIEFING.md#owner-walkthrough). Human keyboard, screen reader and private rehearsal evidence remain pending.
