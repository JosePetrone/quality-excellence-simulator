# Full facilitated rehearsal

Run one professional-level session with one instructor and two teams, Cedar and Maple, on three separate computers. Choose a participant on each team who is unfamiliar with the decision screens. The instructor runs the session and watches each team's first attempt separately. Keep the other team out of earshot during scored responses. Use the [validation procedures](VALIDATION.md#private-https-rehearsal) for access, recovery and retention.

Open **Instructor Workbook** beside **Session Control** for investment coaching and synthetic worked examples during debrief. Open hints only after recording an unaided answer. Open worked answers during debrief. The [source workbook](INSTRUCTOR_WORKBOOK.md) carries the underlying examples.

## Before the clock starts

- Start a fresh session. Record the endpoint owner, TLS check, access restriction to the invited computers, forwarding limits and health monitoring. Confirm the external Host header is preserved and traffic forwards to the loopback service only.
- Privately issue distinct role credentials. On the three computers, confirm each invited role can join over HTTPS, unauthenticated access is denied and each role recovers after browser refresh. Recheck team scope when detailed results are available.
- Keep authorization headers, request bodies and decisions out of logs. Keep databases and backups in the operator-controlled directory outside the repository. Record the operator and expiry date seven days after the rehearsal.
- Record preflight start and end separately. Use a single elapsed clock for the session, from the introduction to the end of the debrief, and keep it running through interruptions. Verify drafts stay private and team results and shared scores appear only when published. Before and after Q6 publication, check final standings on all three computers and confirm the debrief is restricted to the instructor.

## Run of show

| Clock target | Instructor action |
| --- | --- |
| 0–10 min | Give the standard introduction to the business objective, quarterly cadence and submission process. Leave the recovery steps, results location and expected attribution out of the introduction. |
| 10–25 min | Q1. Observe each team's use of the in-app brief before giving the six-block challenge. Allow time to deliberate. Wait for both accepted submissions, then resolve and publish. |
| 25–40 min | Q2. Set up a different process investment from Q1. Observe whether teams use the read-only prior block counts beside the editable inputs. Collect both submissions, resolve and verify that the team summary still shows Q1 before publishing Q2. |
| 40–55 min | Q3. After Q2 publishes, assess feedback attribution, chart use, and the next decision before each team submits. Finish Q3 with both submissions, resolution and publication. |
| 55–70 min | Q4. Allow deliberation, collect both submissions, resolve and publish. |
| 70–85 min | Q5. Allow deliberation, collect both submissions, resolve and publish. |
| 85–100 min | Q6. Allow deliberation, collect both submissions and resolve. Verify that final standings stay hidden until publication and match on all three computers afterward. |
| 100–120 min | Run the instructor debrief. Have each team revisit an earlier quarter and explain a decision trade-off using its own results. |

### Neutral prompts and instructor notes

1. **Q1 business brief.** Before setting the challenge, ask, “What would you prioritize for your first investment, and what information about the business supports that choice?” Time from the prompt to the answer. Credit a concrete first investment priority tied to a relevant baseline, operating problem, or goal from the brief. Record which part of the brief the team relied on and the reasoning it demonstrated, omitting private decision values.
2. **Q1 recovery.** Ask each team to enter a draft with three training and three process blocks, then attempt to submit. Ask, “What do you see, and what would you do next?” Start timing at the submit attempt. Give credit if the team identifies the budget issue, reaches exactly five blocks, and submits without assistance. Verify editable inputs and the instructor's awaiting-submission state while the draft is invalid, then verify acceptance on both computers. The team chooses which block to remove. Wait until both trials are recorded before discussing the recovery together.
3. **Q2 setup.** Specify one process block for each team in Q2. Their accepted five-block Q1 draft contained two or three process blocks, so Q2 publication displays a distinct applied Q1 effect and a newly scheduled Q2 effect. Let teams decide how to use the rest of their budget. Keep the distinction between effects in the instructor notes.
4. **After Q2 publication.** Ask, “Using what you can see without opening detailed results, find an investment effect that has already happened. What did it contribute, and which quarter's decision caused it?” Time from the prompt to the answer. Credit identifying the applied process contribution to on-time delivery, attributing it to Q1, and treating the observed KPI as the combined outcome. Pointing to the newly scheduled Q2 investment or treating the observed KPI as the investment's isolated effect does not satisfy the check. Then ask the team to use the charts to compare Q1 and Q2 on-time delivery and confirm the effect timing in the corresponding quarter review. Record the quarters reviewed and score chart use separately from the initial attribution.
5. **Before submitting Q3.** Ask, “What will you do this quarter, and how did that feedback influence your decision?” Time from the prompt to the answer. Credit a specific choice and a coherent reason tied to the published feedback. A team can increase, decrease or maintain an investment if it explains the trade-off. Score attribution and use of feedback separately.

For each task, record **Independent** for a correct unaided first attempt, **Prompted** for a correct result reached with a hint, **Unsuccessful** for an observed attempt that did not meet the criterion, or **Unobserved** if the attempt could not be assessed. A neutral prompt states the task. Naming the recovery step, pointing to a screen control or suggesting the source quarter counts as a hint. If a team stalls, log the independent outcome before helping it continue. Record all interventions, including technical help, and mark any task that depended on the help.

### Opt-in targeted training rehearsal

For the targeted prototype, provision a fresh session with `init-targeted`. Use the same access, timing and evidence sheet. Teach the four training choices during the introduction, including that cross-training selects one direction and prepares one or two shifts for the following quarter. For the six-block recovery exercise, ask teams to choose a focus other than cross-training for the three training blocks. See [local pilot operation](API.md#local-operation) and [targeted coaching](INSTRUCTOR_WORKBOOK.md#coaching-targeted-training-and-issues).

- After resolving Q1, select Normal operations for Q2 and publish. Check that both teams get the same briefing. Explain that without cross-training, only Cell B’s regular staff can perform Cell B work. Let teams plan before revealing any subsequent issue.
- After resolving Q2, use a Cell B shortage for the worked sequence and publish. Once Q3 opens, ask teams, “What coverage do you have, and what happens in each cell if you move a shift?” Record whether each team identifies its available coverage or explains why none is available. Keep private draft values out of the shared discussion and evidence log.
- After Q3 publication, ask what came from the issue, what the team chose and which delivery outcome was official. Use the synthetic zero-, one- and two-shift example during debrief so both teams can compare the trade-off regardless of their investments. See the [worked coverage debrief](INSTRUCTOR_WORKBOOK.md#worked-coverage-debrief).
- Choose an issue before publishing Q3–Q5. For Q6, publish without choosing a subsequent issue. Keep live observations separate from local test evidence when applying the existing readiness criteria.

### Debrief

| Activity | Target | Facilitation |
| --- | ---: | --- |
| Standings | 2 min | Review published standings and eligibility. |
| KPI trends | 4 min | Use the instructor-only Q1–Q6 charts for QES and the seven performance measures. Look up exact values in the comparison tables. Ask each team to describe a change using its own charts. |
| Decision impacts | 6 min | Use the instructor’s selected examples to prepare prompts. Run the private team results review below and time the full review block. |
| ISO 9001 discussion | 5 min | Have each team open a published quarter’s Learning Insights and discuss the evidence it would look for in a service operation. The pilot uses ISO 9001:2015 as its teaching edition. |
| Lessons learned | 3 min | Ask what each team would carry into a similar service operation. |

### Team results review

Ask Cedar and Maple privately, “Revisit an earlier published quarter. Using your results review, explain a trade-off your team made. What did you choose, when did its effect occur, what changed in your performance, and what was the financial consequence?”

Record the quarter reviewed and whether the team demonstrates each of the following on its first attempt:

- A specific investment choice.
- When an effect took place and the source quarter for an applied effect.
- An observed KPI change using the baseline or prior published quarter comparison.
- A financial consequence supported by the selected quarter’s financial results.

Credit an independent review when all four elements are demonstrated without a hint. Use the existing scoring labels for other outcomes. Record each team's elapsed time from the neutral prompt to its answer and the duration of the full review block from its start to its end. Keep the 120-minute session clock running through the review and any interruptions. Record observations by alias without credentials or private decision or KPI values.

Use the decision-to-outcome map to check that the team can distinguish the application quarter from the purchase quarter and identify which observed KPI changed. For Q1, the map shows the starting baseline, disruption-only result, immediate investment effects and costs, and the published outcome for six KPIs. Discuss the investment's purchase-quarter cost and concurrent financial results as separate evidence. Keep the comparison charts, exact tables and both teams' decision examples on the instructor's computer during this exercise.

## Evidence sheet

Use role names or aliases. Record observations without credentials, private decision values or private KPI details. Keep browser automation results separate.

| Setup or access check | Status and observation |
| --- | --- |
| Rehearsal date, instructor and role-to-computer assignment | |
| Preflight start and end, outside the 120-minute session clock | |
| Endpoint owner, TLS, access restrictions, Host preservation, loopback, limits and monitoring | |
| Authenticated joins and denied unauthenticated access | |
| Refresh recovery by role | |
| Own-team detail isolation and instructor-only debrief | |
| Latest published summary and shared score release | |
| Q1 before and after publication, both teams’ own-detail isolation and release timing | |
| Q6 before and after publication, both teams’ own-detail isolation and release timing | |
| Own-team charts after publication and all six quarters available after Q6 | |
| Final standings hidden before Q6 publication and consistent afterward | |
| Instructor dashboard readable at presentation width and private to the instructor | |
| Retention operator and seven-day expiry date | |

| Phase | Target duration | Start | Cedar submits | Maple submits | Resolve | Publish | End | Actual duration / variance |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Introduction | 10 min | | | | | | | |
| Q1 | 15 min | | | | | | | |
| Q2 | 15 min | | | | | | | |
| Q3 | 15 min | | | | | | | |
| Q4 | 15 min | | | | | | | |
| Q5 | 15 min | | | | | | | |
| Q6 | 15 min | | | | | | | |
| Debrief | 20 min | | | | | | | |
| Total | 120 min | | | | | | | |

| Alias | Task | Prompt or attempt time | Answer or acceptance time | Status | Observation and prompting |
| --- | --- | --- | --- | --- | --- |
| Cedar | Q1 brief use and first investment rationale | | | | |
| Maple | Q1 brief use and first investment rationale | | | | |
| Cedar | Q1 reason, five-block recovery and accepted submission | | | | |
| Maple | Q1 reason, five-block recovery and accepted submission | | | | |
| Cedar | Q2 published effect and source quarter | | | | |
| Maple | Q2 published effect and source quarter | | | | |
| Cedar | Q2 chart comparison and quarter review | | | | |
| Maple | Q2 chart comparison and quarter review | | | | |
| Cedar | Q3 decision explained using feedback | | | | |
| Maple | Q3 decision explained using feedback | | | | |

| Alias | Quarter reviewed | Prompt time | Answer time | Elapsed | Choice | Effect timing | Observed KPI change | Financial consequence | Status and prompting |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Cedar | | | | | | | | | |
| Maple | | | | | | | | | |

| Debrief step | Target | Actual start/end | Observation |
| --- | --- | --- | --- |
| Standings | 2 min | | |
| KPI trends | 4 min | | |
| Decision impacts and team results review | 6 min | | Record full review block elapsed time |
| ISO 9001 discussion | 5 min | | |
| Lessons learned | 3 min | | |

| Elapsed time / phase | Role or alias | Trigger | Assistance or incident | Minutes lost | Effect on observation | Follow-up owner |
| --- | --- | --- | --- | --- | --- | --- |
| | | | | | | |

### Operator-reported rehearsal observations

- Cedar and Maple reached Quarter 6 in about 90 minutes, approximately 30 minutes under the target. The opening introduction lacked the business context the operator wants teams to have before their first decision.
- The operator reported no connection errors or UI failures and confirmed that each team could see only its own detailed results.
- Both teams corrected the Quarter 1 budget overage without help. The operator reported that teams recognized an investment effect after Quarter 2, used quarterly feedback in their decisions, and discussed trade-offs. The specific source-quarter answers, Quarter 3 choices, and individual trade-off explanations were not captured.
- The owner deferred the timed retest until the app includes the starting business brief and trend charts. The operator expects those changes to bring the run closer to two hours.

### Sprint 008 follow-up observations

- The operator reported that all three computers connected and that each team's submissions appeared immediately for the instructor. No technical issues were reported.
- The operator reported that the opening brief gave teams a clearer idea of the business situation before they made decisions.
- The operator requested three additional trends for teams to review after publication: nonconforming transactions (PPM), cost of poor quality (dollars), and employee productivity (transactions per hour).
- The operator reported about 105 minutes from start to finish, roughly 15 minutes under the 120-minute target and 15 minutes longer than the prior rehearsal. Phase timings, publication and debrief completion, isolation after publication, and individual team task evidence are awaiting confirmation.

### Sprint 009 follow-up observations

- The operator reported that the three-computer run had no technical issues during play and each team could see only its own detailed results after each quarter. The operator described the instructor’s questions and back-and-forth as normal facilitation. The operator noticed fewer questions about how the interface worked as teams became familiar with it and expects later discussions to center more on interpreting results and connecting them to specific ISO 9001 clauses. The specific prompts and each team’s four trade-off elements were not confirmed. The private HTTPS relay was restored during setup.
- The saved session contained all six published quarters. A read-only reconciliation reproduced employee productivity for both teams across all six quarters. Both teams increased training purchases in Q3 while productivity fell from Q2 because less training and technology took effect in Q3. The extra Q3 training was scheduled for Q4.
- The operator reported that the review took longer. Exact elapsed time, phase timings, and each team's independently observed and timed trade-off explanation remain unconfirmed.

### Sprint 010 follow-up observations

- On December 4, the operator reported that the instructor and both teams connected and completed six quarters. Exact session and review timings and each team's independent trade-off explanation were not recorded in this follow-up.
- Both teams observed that Q1 customer satisfaction fell despite an immediate complaint-management contribution. The engine confirms that the opening disruption depresses satisfaction and the investment offsets part of that drop. Show both contributions alongside the observed score in the decision-to-outcome map.
- The operator observed teams using applied and upcoming investment effects to guide subsequent allocations. Teams scrolled between the form and prior results to check their previous allocations. Show each category's previous published block count alongside the current input.
- The instructor found the six-quarter comparison tables and the ISO discussion prompt. The instructor uses the prompt to guide discussion while teams open their published ISO 9001:2015 Learning Insights.

### Sprint 011 follow-up

- At the next timed rehearsal, observe whether each team can distinguish the starting baseline from the disruption-only and published results, find its prior published blocks from the decision form and use the current effect feedback.
- Check that the instructor can present the comparison charts and exact tables after Q6 publication, and confirm the role boundaries on the three rehearsal computers. Capture human observations in the evidence sheet. Local browser checks are recorded in [validation](VALIDATION.md#rehearsal-follow-up-and-instructor-charts).

- December 4 live Sprint 011 observation. A team initially missed the prior allocation counts beneath the investment names on its Q2 form. A read-only check of both live team views confirmed that all five counts were visible in fresh browser sessions.
- Approved target for the next planning update. Use the [three-column prior allocation mock-up](../references/qualityedge-prior-allocation-mockup.png). Put the published count immediately beside the editable current count on the same row, with distinct quarter headings and explicit zero counts. Verify that a team can identify both counts without a hint on desktop and at narrow width. The mock-up uses sample values.

- The operator reported completing all six quarters in the Sprint 011 rehearsal and found the numeric Q1 breakdown after navigating to Your published results. The later-quarter effect list raised a separate question about the size of modeled contributions. The operator later reported approximately two hours total and said both teams used their ISO 9001 Learning Insights to discuss each quarter’s reflection and the clauses related to their decisions. Exact phase, publication and review-block timings and each team’s separately assessed unaided trade-off explanation remain unconfirmed. The private HTTPS relay was restored during setup.
- The operator requested instructor access to the same published ISO 9001 Learning Insights the teams see, so the instructor can lead the Final Debrief from their own screen. Carry this into the next planning update. Sprint 011 retains the team insights and the instructor discussion prompt.

### Readiness decision

- **Current status** — The operator reported approximately two hours total. Detailed pacing, per-team independent results and complete live access and isolation evidence still need confirmation before a readiness pass.
- **Owner** — Project owner and instructor.
- **Record after the run** — Six publication times, debrief completion, actual introduction-to-debrief duration including interruptions, phase and total variances from the 120-minute schedule, access and isolation outcomes, and each team's brief use, chart use, independent task results, and timed four-element trade-off review. Record the elapsed time for the full review block.
- **Decision** — Mark the rehearsal passed when the six published quarters and debrief meet the pacing target, access and isolation checks pass with zero failures, both teams pass the independent tasks, and each team explains a trade-off. Record any unmet or unobserved criterion, its follow-up owner and the affected check to repeat before pilot invitations.

### Sprint 012 follow-up

- Local acceptance covers the Q2–Q6 allocation layout and modeled effect amounts, plus instructor access to each team's published Learning Insights after Q6. The automation uses disposable local sessions. See [validation](VALIDATION.md#modeled-contributions-and-instructor-learning-insights).
- The December 4 operator reported six completed quarters in approximately two hours and both teams discussing their reflections and the associated ISO 9001 clauses. The owner and instructor still need all six publication times, detailed timing by phase, exact total session time, the elapsed time of the full review block, and live access and isolation findings across the three rehearsal computers.
- Time and record each team's unaided trade-off explanation separately. Record the investment choice, effect timing, observed KPI change and financial consequence, plus any intervention. The project owner and instructor apply the existing readiness criteria before inviting pilot participants.

### December 5 Sprint 012 rehearsal observations

- Team A initially reached sign-in but received a “not found” response after submitting its credential. Team A joined after retrying from the sign-in page. The operator reported no further technical issues during play.
- The operator reported roughly two hours for the full session, including extended quarterly discussions and the Final Debrief. Each team could see only its own detailed results. In the debrief, the instructor selected each team's published quarters and discussed the decisions, reflections and related ISO 9001 clauses quarter by quarter.
- The operator reported that the instructor nudged the teams during Q1. In later quarters, both teams explained trade-offs on their own using the additional information. The report did not identify a scored quarter or record each of the four elements and elapsed time separately for each team. Detailed phase, publication and full-review timings and per-role access and refresh observations remain unconfirmed.
- For the next sprint, the operator approved labeled metric tiles with icons and signed amounts in the Decision-to-Outcome Map, and requested the blue palette from the reference mockups across all screens. Keep modeled contributions, purchase costs and actual published results distinguishable.

### December 6 Sprint 013 rehearsal observations

- The operator confirmed sign-in on Cedar and Maple after the private HTTPS relay was restored. The host verified that the sign-in page loaded and a request without a credential was denied. Two team sign-ins establish initial access only.
- During play, the operator confirmed the icons appeared in Q2 and requested the same presentation for Q1. The teams reported excess vertical scrolling. The operator also reported sideways scrolling in the desktop observed results table. The operator also requested that Learning Insights cover every purchase, each effect quarter and the related clauses after seeing a reflection name only employee training. The updated review is tested in disposable local sessions. The running rehearsal remains on its starting assets.
- The operator planned to verify team credential replacement after Q6 and Final Debrief. Confirmation, full session duration, per-role refresh and isolation observations, and separately timed trade-off explanations remain pending. Measure pacing through Final Debrief and allow quarter length to vary with discussion. The owner and instructor assess readiness before invitations.

The follow-up session included the verified Q1 tiles, collapsible results and team and instructor histories. During the run the operator reported easier navigation with collapsible sections and saw the related clauses for each investment. The operator found the remaining single-investment reflection confusing alongside the complete list. The reflection was revised for a later reload without interrupting that session.

The owner later reported completing the session and that the Sprint 013 checklist behaved as expected. That confirmation closes the Sprint 013 interface review. The report did not supply detailed timing, per-role refresh and isolation findings, a credential replacement result, or separately timed trade-off explanations. The owner and instructor still assess those readiness criteria before invitations.

### Configured Professional opening and three-quarter pacing

Provision a new configured session, then select the complexity and quarter count in instructor setup. Introduce the business and the possible shared issues before opening Quarter 1. Cover normal operations, a demand surge, a quality problem, a staffing shortage and a freeze on new improvement purchases. Reveal the selected later issue as that quarter opens.

Explain that cross-training becomes available the following quarter, stays available, and can build up in both directions over time. A move also needs spare staff in the sending cell. Invite each team to consider whether to spend before a possible freeze. Explain that already purchased improvements still take effect on schedule, and the freeze lets each team choose one staff-led response. When it lifts, saved allowance returns along with the normal new allocation.

For a three-quarter practice run, allow about 10 minutes for the introduction, 15 minutes per quarter including publication and review, and 20 minutes for the debrief. After Quarter 2, ask both teams to identify one delayed result and name its source quarter. After Quarter 3, compare one trade-off and discuss why a final delayed purchase still costs money even though its benefit falls after the session. Treat this pacing as a rehearsal starting point. Use the existing six-quarter live readiness criteria for the invitation decision.

## Sprint 021 checks before invitations

On separate team computers after Q2, ask each team to locate a purchase, compare its purchase and application quarters and return to a draft. Record any navigation assistance, including whether the selected destination survives a fresh snapshot. Ask for one observation, one decision and one source of evidence for a learning topic. Check keyboard, screen-reader announcements, focus and zoom on each role.

On the instructor computer, record the unaided response before hints. Keep answers off the shared display and confirm worked examples close on return. Check instructor-only content stays unavailable to both teams and compare their published references with the final instructor review. Record interventions, timing and access failures separately from [offline owner review](../planning/ARCHITECT_BRIEFING.md#owner-walkthrough).

## Sprint 023 checks before invitations

After two publications, ask Cedar to close only one purchase and predict what **Expand sections** will do. Ask Maple to keep a different layout. Check that changes stay separate and each participant can read a chart table, keep a draft and return to the selected quarter. Record focus, announcements and any assistance with keyboard, screen reader and zoom.

At the end of the workbook use the pinned **Return to Session Control** action. Check dashboard focus, closed answers on reopening and same-instructor staffing hint continuity. Verify role isolation on separate computers before sharing. Record human results separately from the synthetic replay and automated Chrome checks.
