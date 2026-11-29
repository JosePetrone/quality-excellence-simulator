# Architect Pack 007 — Full facilitated rehearsal

============================================================
FILE: planning/sprints/007-full-facilitated-rehearsal/requirements.md
============================================================

# Sprint 007 requirements

Prepare a facilitator runbook and blank evidence sheet for one private HTTPS rehearsal with an instructor and two teams on three separate computers. Cover the standard introduction, six published quarters and instructor debrief. Measure independent budget recovery, investment attribution, use of feedback in the next decision, and actual pacing against approximately 120 minutes.

The owner and instructor conduct the live session and decide pilot readiness from observed evidence. Keep live acceptance pending until the run is recorded. Preserve the existing rules, product behavior and private rehearsal boundary.

============================================================
FILE: planning/sprints/007-full-facilitated-rehearsal/blueprint.md
============================================================

# Sprint 007 blueprint

Put the operator-ready runbook and reusable evidence sheet in docs/FACILITATED_REHEARSAL.md. Link it from the private HTTPS validation section. Use one elapsed clock and role aliases. Give the instructor neutral prompts and explicit criteria for independent, prompted, unsuccessful and unobserved attempts. Capture actual stage durations and interventions while continuing the run where possible.

Use a six-block Q1 challenge for both teams and score recovery to accepted five-block submissions. Plan a delayed process effect in Q1 and a different same-category allocation in Q2. After Q2 publication, ask both teams to trace an applied effect to its source before they submit Q3 and explain a concrete choice based on the feedback. Keep expected answers in instructor notes. Use existing endpoint, disclosure, retention and recovery procedures.

## Flight evidence

Local. This sprint prepares documentation for a human rehearsal. The acceptance invariant is that each readiness claim has direct, separately scored evidence per team and that pacing reflects elapsed time including interruptions. The sources of truth at clean main ddc17ca are docs/VALIDATION.md (Private HTTPS rehearsal and Participant decision feedback) and planning/ARCHITECT_BRIEFING.md (Sprint 006). No implementation trace is required because the sprint changes documentation. The briefing establishes the prior 60-minute technical run and browser checks. Availability, independent human outcomes and full pacing remain unverified.

============================================================
FILE: planning/sprints/007-full-facilitated-rehearsal/acceptance.md
============================================================

# Sprint 007 acceptance

1. The runbook covers the existing private HTTPS preflight, three separate computers, role access and isolation, refresh, publication and Q6 standings.
2. The runbook and sheet cover the 10-minute introduction, six 15-minute rounds, and 20-minute debrief with the five existing activities. Record actual phase timing, per-team submissions, resolve and publish, variances and facilitator interventions.
3. Each team can be assessed independently on Q1 recovery and accepted five-block submission, Q1-source attribution after Q2 and before Q3, and a Q3 choice that uses the feedback. The sheet captures time, prompting and observable outcomes, plus one debrief trade-off per team.
4. The record omits credentials, private decisions and private KPIs, and tracks seven-day retention, incidents and follow-up. Human outcomes stay pending until observed. Live readiness requires the six published quarters, debrief, pacing review, successful independent tasks and no access or isolation failures.
5. Verify the documentation against this contract and the existing validation sections, inspect the actual diff in the Architect context, and run git diff --check. No app tests are required for documentation-only changes.

============================================================
FILE: planning/sprints/007-full-facilitated-rehearsal/handoff-prompt.md
============================================================

# Sprint 007 Builder handoff

- objective: Deliver the facilitator runbook and evidence sheet for the full private HTTPS rehearsal.
- owns: docs/FACILITATED_REHEARSAL.md, its link in docs/VALIDATION.md, and authorized state and briefing updates.
- must_not: Change product behavior or access configuration, schedule or claim a live run, record private values, commit, push or deploy.
- acceptance: Satisfy the numbered documentation criteria. Report live readiness as pending without operator evidence.
- verification: Inspect the runbook and evidence sheet against all numbered criteria and docs/VALIDATION.md, run git diff --check, and return the actual diff for Architect review.
