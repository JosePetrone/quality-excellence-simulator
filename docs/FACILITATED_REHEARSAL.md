# Full facilitated rehearsal

Run one professional-level session with one instructor and two teams, Cedar and Maple, on three separate computers. Choose a participant on each team who is unfamiliar with the decision screens. The instructor runs the session and watches each team's first attempt separately. Keep the other team out of earshot during scored responses. Use the [validation procedures](VALIDATION.md#private-https-rehearsal) for access, recovery and retention.

## Before the clock starts

- Start a fresh session. Record the endpoint owner, TLS check, access restriction to the invited computers, forwarding limits and health monitoring. Confirm the external Host header is preserved and traffic forwards to the loopback service only.
- Privately issue distinct role credentials. On the three computers, confirm each invited role can join over HTTPS, unauthenticated access is denied and each role recovers after browser refresh. Recheck team scope when detailed results are available.
- Keep authorization headers, request bodies and decisions out of logs. Keep databases and backups in the operator-controlled directory outside the repository. Record the operator and expiry date seven days after the rehearsal.
- Record preflight start and end separately. Use a single elapsed clock for the session, from the introduction to the end of the debrief, and keep it running through interruptions. Verify drafts stay private and team results and shared scores appear only when published. Before and after Q6 publication, check final standings on all three computers and confirm the debrief is restricted to the instructor.

## Run of show

| Clock target | Instructor action |
| --- | --- |
| 0–10 min | Give the standard introduction to the business objective, quarterly cadence and submission process. Leave the recovery steps, results location and expected attribution out of the introduction. |
| 10–25 min | Q1. Run the six-block challenge with both teams. Allow time to deliberate. Wait for both accepted submissions, then resolve and publish. |
| 25–40 min | Q2. Set up a different process investment from Q1. Allow deliberation, collect both submissions, resolve and verify that the team summary still shows Q1 before publishing Q2. |
| 40–55 min | Q3. After Q2 publishes, assess feedback attribution and the next decision before each team submits. Finish Q3 with both submissions, resolution and publication. |
| 55–70 min | Q4. Allow deliberation, collect both submissions, resolve and publish. |
| 70–85 min | Q5. Allow deliberation, collect both submissions, resolve and publish. |
| 85–100 min | Q6. Allow deliberation, collect both submissions and resolve. Verify that final standings stay hidden until publication and match on all three computers afterward. |
| 100–120 min | Run the instructor debrief. Ask each team to explain a decision trade-off. |

### Neutral prompts and instructor notes

1. **Q1 recovery.** Ask each team to enter a draft with three training and three process blocks, then attempt to submit. Ask, “What do you see, and what would you do next?” Start timing at the submit attempt. Give credit if the team identifies the budget issue, reaches exactly five blocks, and submits without assistance. Verify editable inputs and the instructor's awaiting-submission state while the draft is invalid, then verify acceptance on both computers. The team chooses which block to remove. Wait until both trials are recorded before discussing the recovery together.
2. **Q2 setup.** Specify one process block for each team in Q2. Their accepted five-block Q1 draft contained two or three process blocks, so Q2 publication displays a distinct applied Q1 effect and a newly scheduled Q2 effect. Let teams decide how to use the rest of their budget. Keep the distinction between effects in the instructor notes.
3. **After Q2 publication.** Ask, “Using what you can see without opening detailed results, find an investment effect that has already happened. What did it contribute, and which quarter's decision caused it?” Time from the prompt to the answer. Credit identifying the applied process contribution to on-time delivery, attributing it to Q1, and treating the observed KPI as the combined outcome. Pointing to the newly scheduled Q2 investment or treating the observed KPI as the investment's isolated effect does not satisfy the check.
4. **Before submitting Q3.** Ask, “What will you do this quarter, and how did that feedback influence your decision?” Time from the prompt to the answer. Credit a specific choice and a coherent reason tied to the published feedback. A team can increase, decrease or maintain an investment if it explains the trade-off. Score attribution and use of feedback separately.

For each task, record **Independent** for a correct unaided first attempt, **Prompted** for a correct result reached with a hint, **Unsuccessful** for an observed attempt that did not meet the criterion, or **Unobserved** if the attempt could not be assessed. A neutral prompt states the task. Naming the recovery step, pointing to a screen control or suggesting the source quarter counts as a hint. If a team stalls, log the independent outcome before helping it continue. Record all interventions, including technical help, and mark any task that depended on the help.

### Debrief

| Activity | Target | Facilitation |
| --- | ---: | --- |
| Standings | 2 min | Review published standings and eligibility. |
| KPI trends | 4 min | Ask teams what changed across the six quarters. |
| Decision impacts | 6 min | Ask each team to explain one trade-off and the evidence behind it. Record whether prompting was needed. |
| ISO 9001 discussion | 5 min | Discuss links to general quality-management principles. Use clause references only after verification against authorized text. |
| Lessons learned | 3 min | Ask what each team would carry into a similar service operation. |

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
| Final standings hidden before Q6 publication and consistent afterward | |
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
| Cedar | Q1 reason, five-block recovery and accepted submission | | | | |
| Maple | Q1 reason, five-block recovery and accepted submission | | | | |
| Cedar | Q2 published effect and source quarter | | | | |
| Maple | Q2 published effect and source quarter | | | | |
| Cedar | Q3 decision explained using feedback | | | | |
| Maple | Q3 decision explained using feedback | | | | |
| Cedar | Debrief trade-off explanation | | | | |
| Maple | Debrief trade-off explanation | | | | |

| Debrief step | Target | Actual start/end | Observation |
| --- | --- | --- | --- |
| Standings | 2 min | | |
| KPI trends | 4 min | | |
| Decision impacts | 6 min | | |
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

### Readiness decision

- **Current status** — Operator observations recorded. Pacing and remaining per-team evidence need attention before a readiness pass.
- **Owner** — Project owner and instructor.
- **Record after the run** — Six publication times, debrief completion, actual duration and explanation of any deviation from about 120 minutes, access and isolation outcomes, and each team's independent task results and debrief trade-off.
- **Decision** — Mark the rehearsal passed when the six published quarters and debrief meet the pacing target, access and isolation checks pass with zero failures, both teams pass the independent tasks, and each team explains a trade-off. Record any unmet or unobserved criterion, its follow-up owner and the affected check to repeat before pilot invitations.
