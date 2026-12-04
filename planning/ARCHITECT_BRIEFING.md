# Sprint 009 Architect briefing

## Executive summary

- **Business outcome** — Teams can review seven published trends, compare a selected quarter with starting performance and the prior published quarter, trace investment timing, and explain a financial trade-off using that quarter's results.
- **Current focus** — Run the next timed private HTTPS rehearsal with an instructor and two teams on separate computers. Capture live isolation and individual trade-off evidence.
- **What is proven** — Local Chrome verified seven own-team chart series, exact comparisons, reconciled finances and six-quarter history, with role and publication boundaries. All 23 Node tests passed.
- **What is not live** — The Sprint 009 three-computer rehearsal and pilot invitations remain pending. The roughly 105-minute observation was from the Sprint 008 rehearsal.

## Readiness signals

| Signal | Status | Evidence |
| --- | --- | --- |
| Published results review | passed | Both team histories reconciled across six quarters, including a Q4 loss and Q2 applied and scheduled effects. |
| Team isolation and publication | passed | Local checks covered three distinct contexts, both Q1 and Q6 release boundaries, and credential cleanup. |
| Timed private HTTPS rehearsal | attention | The operator reported successful team isolation during play. All six quarters were published. Exact session and review timings and individual trade-off observations remain pending. |

## Validation

**Tests:** 23 passing, 0 failing.

- `node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts` exited 0 with zero skipped and cancelled on Node v24.22.3. The documented Node 26.13.1 runtime was unavailable. Local loopback used approved sandbox escalation.
- `node --check src/pilot-view.js` and `git diff --check` exited 0. The project has no configured build, static type check or lint command.
- `node /tmp/qualityedge-s009-browser.mjs` exited 0 on Chrome 158.0.8127.88 using a disposable loopback pilot. The Builder, flight controller and independent inspector ran the checks.

## Evidence

- The browser verified all seven series and exact selected values against the simulation results for both teams, through six published quarters and refresh. Cedar's Q2 profit was $62,500 and margin was 12.50%, with 27,500 PPM, $27,500 cost of poor quality and 2.04 transactions per hour. Its $162,500 closing cash and $40,000 remaining spending authority reconciled with the published inputs. Q2 profit increased by $2,500 from baseline and $62,500 from Q1. Q4 showed a $40,000 loss and −8.00% margin.
- Cedar's Q2 review attributed two applied process blocks to Q1 and one scheduled block to Q2 for Q3. The Q6 review labeled the delayed effect beyond the session. Observed outcome comparisons were distinct from the investment effects.
- Different team decisions distinguished payload and UI boundaries before and after Q1 and Q6 publication. Three independent browser contexts confirmed role-specific access and final standings. At 390 pixels, keyboard selection reopened Q1 and a touch tap selected Q4 with matching results. Sign-out, team switching and credential revocation cleared the prior review.
- The [facilitator runbook](../docs/FACILITATED_REHEARSAL.md#team-results-review) records each team's choice, effect timing, observed KPI change and financial consequence, along with prompting and elapsed time. The timed session and private HTTPS observations remain to be collected by the owner and instructor.

- Operator follow-up confirmed own-team details after publication and reported no technical issues during play. A read-only comparison reconciled all 12 published team-quarter productivity values. See the [rehearsal observations](../docs/FACILITATED_REHEARSAL.md#sprint-009-follow-up-observations).

## Plan corrections

PLAN-001 expanded the exact Builder plan to credit and record all four trade-off elements per team. It also made separate publication and isolation evidence, confidentiality, the running clock and the owner and instructor readiness decision explicit. The corrected plan passed independent review before implementation.

## Flight record

**Class** — Critical. Published simulation results pass through the SQLite checkpoint and the role-filtered snapshot to the team charts and review. The invariant is that private details come only from the authenticated team's published quarters. Baseline git state was `de9dc88`. Distinct team decisions and unpublished Q1 and Q6 states exercised isolation. Q2 baseline and prior-quarter comparisons, different source and scheduled process blocks, and a Q4 loss exercised numeric and attribution boundaries.

**Plan decisions** — 2 of 3, fix then pass.

**Inspection decisions** — 1 of 3, pass.

| ID | Phase and round | Severity | Signature | Evidence | Required correction | Status |
| --- | --- | --- | --- | --- | --- | --- |
| PLAN-001 | Plan review 1 | blocking | Acceptance 5, approved trade-off check to rehearsal evidence | The exact plan did not make evidence and scoring for each required trade-off element explicit. | Require all four elements per team and preserve the publication, privacy, timing and readiness conditions. | resolved in plan review 2 |

No deferred advisories or accepted residual risk.

## Recommended next Architect action

- **Do** — Conduct the timed three-computer rehearsal and record published-results isolation, each team's independent trade-off review, review duration and total elapsed time.
- **Owner** — Project owner and instructor.
- **Decision** — Review the observations against the rehearsal criteria before inviting pilot participants.
