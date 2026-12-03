# Sprint 008 Architect briefing

## Executive summary

- **Business outcome** — Teams can explain their first investment using an in-app business brief and revisit investment timing and outcomes through six published quarters.
- **Current focus** — Prepare the deeper team results review and confirm the remaining evidence from the timed rehearsal.
- **What is proven** — Local Chrome checks confirmed the opening figures, team and publication boundaries, Q6 history, quarter selection by keyboard and touch, and credential cleanup. All 23 Node tests passed.
- **What is not live** — Pilot invitations. Published-results isolation and individual team task outcomes remain to be confirmed for the follow-up run.

## Readiness signals

| Signal | Status | Evidence |
| --- | --- | --- |
| Brief and results history | passed | Both team views showed the approved Q1 brief and the correct published chart values and investment effects across all six quarters. |
| Local access and isolation | passed | Three independent browser contexts and scoped API checks verified Q1 and Q6 release boundaries, own-team details, sign-out and revoked access. |
| Timed private HTTPS rehearsal | attention | The operator reported about 105 minutes, successful access on all three computers, immediate submission visibility, and no technical issues. Phase timings and per-team evidence remain open. |

## Validation

**Tests:** 23 passing, 0 failing.

- `node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts` exited 0 with zero skipped and cancelled. The installed Node v24.22.3 ran the checks. The separately documented Node 26.13.1 runtime was unavailable in this workspace.
- `node --check src/pilot-view.js` and `git diff --check` exited 0. The project has no configured build, static type check, or lint command.
- `node /tmp/qualityedge-s008-browser.mjs` exited 0 against a disposable loopback pilot in headless Chrome 158. The Builder and flight controller independently ran it. Local loopback checks used the tool's approved sandbox escalation.

## Evidence

- The brief survived refresh for both teams and was absent from instructor controls. It used the approved pre-disruption baseline and distinguished opening cash from spending authority and the Q1 disruption.
- Different team fixtures verified the server's scoped snapshots and the rendered history before and after Q1 and Q6 publication. All six quarters were selectable after Q6 and refresh. Q2 showed the applied effect from two Q1 process blocks and the newly scheduled effect from one Q2 process block. Cedar's Q4 chart showed operating profit of −$40,000. Q6 delay was labeled beyond the session.
- At 390 pixels, keyboard input selected Q1. Touch taps opened the native picker and chose the Q4 option, then all three chart values and the detail panel matched the Q4 snapshot. Sign-out, a team switch, and credential revocation cleared prior results.
- The [rehearsal evidence sheet](../docs/FACILITATED_REHEARSAL.md) records brief use, chart use, individual trade-off reasoning and timing. The Sprint 007 observations are preserved.

## Plan corrections

The first inspection found that the initial touch check opened the picker but demonstrated the quarter change with keyboard input. The correction added a support-gated native picker appearance and 44-pixel option targets in Chromium, with the existing native control in other browsers. The revised check selects a different quarter by touch and verifies all three chart values and the detail panel. The temporary harness also waits for the pilot page and module to finish loading before sign-in or refresh checks.

## Flight record

**Class** — Critical. Published chart data crosses the deterministic engine, the SQLite checkpoint, the role-filtered pilot snapshot and the browser. The acceptance invariant is that each chart and its selected detail consume only the authenticated team's published quarters. Baseline git state was `f5ace50`. Distinct decisions, Q1 and Q6 resolve/publish checkpoints, a Q4 loss and the different Q1/Q2 process allocations supplied discriminating cases.

**Plan decisions** — 2 of 3, both pass. No plan findings.

**Inspection decisions** — 2 of 3, fix then pass.

| ID | Phase and round | Severity | Signature | Evidence | Required correction | Status |
| --- | --- | --- | --- | --- | --- | --- |
| INSPECT-001 | Inspection 1 | blocking | Acceptance 2, touch input through the quarter selector to the selected chart values and investment detail | The first browser check tapped to activate the picker but used keyboard input to select a quarter. | Select a different quarter by touch at narrow width and verify the resulting chart values and detail. | resolved in inspection 2 |

No deferred advisories or accepted residual risk.

## Recommended next Architect action

- **Do** — Prepare the agreed deeper results review for the next sprint and confirm the outstanding rehearsal observations before a readiness decision.
- **Owner** — Project owner and instructor.
- **Decision** — Review the rehearsal evidence and decide pilot readiness before invitations.
