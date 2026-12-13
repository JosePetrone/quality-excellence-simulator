# Sprint 019 Architect briefing

## Executive summary

- **Business outcome** — Teams can check allocations, spending authority and staffing before submitting a decision. The pilot and offline replay support Light, Dark and System appearance.
- **Current focus** — The [coverage register](UI-COVERAGE.md) records 32 of 77 rows migrated. Results and Investment History are the next planned slice.
- **What is proven** — Local checks covered all four configurations, legacy behavior, role restrictions, recovery, review and deterministic replay. Independent inspection passed.
- **What is not live** — There was no deployment or invitation. Screen reader, native zoom, human keyboard and facilitated rehearsal evidence remain open.

## Readiness signals

| Signal | Status | Evidence |
| --- | --- | --- |
| Decision and setup workflows | passed | Chrome exercised setup rejection, locked settings, decision edits, accepted and interrupted submissions. |
| Role boundaries and replay | passed | Both teams denied workbook access, delayed responses cleared, publication separate from resolution, four scenario records unchanged. |
| Appearance and accessibility | attention | Sampled contrast and reflow passed. Native zoom, a real screen reader, human keyboard testing and the compact menu advisory remain open. |
| Live invitation decision | attention | Owner and instructor still need the facilitated rehearsal evidence. |

## Validation / test status

**Tests:** 42 passing, 0 failing.

Node v24.22.3. Both test commands exited 0 with zero skips and cancellations. Chrome suites are counted separately. The project has no configured compile, static type or lint scripts.

- `node --test tests/simulation.test.ts tests/participant.test.ts tests/pilot.test.ts tests/sprint-016.test.ts tests/sprint-018.test.ts tests/sprint-019.test.ts` passed 40 cases.
- `node --test --test-isolation=none tests/sprint-015-workbook.test.ts` passed two cases.
- `node scripts/generate-sprint-019-demo.mjs` and `sha256sum docs/demo/qualityedge-sprint-019-offline.html` each exited 0 twice. Both hashes were `14feee114cadfbafdb6b5be4aa316b01c9fc4839959e0e11753f843794ffe55f`.
- `for n in 010 011 012 015 016 017 018 019; do node tests/sprint-$n-browser.mjs || exit 1; done` ran with local Chrome, Playwright Core and approved loopback access. The shell received SIGTERM, exit 143, during 012 after 010 and 011 passed. The Builder ran 012, 015, 016, 017, 018 and 019 sequentially as separate commands. All eight scripts individually exited 0. Initial simultaneous Chrome checks had timed out on 011, 012, 017 and 018. The original sandbox denied loopback binding.
- `node --check` on each changed JS and MJS file and the new TS test exited 0. `git diff --check` exited 0. See [reproduction commands](../docs/VALIDATION.md#sprint-019-interface-foundation).

## Evidence

The [019 replay](../docs/demo/qualityedge-sprint-019-offline.html) reproduces the 018 scenario snapshots, event order and outcomes. The [new tests](../tests/sprint-019.test.ts) prove due effects during a final freeze and publication without another issue. Cedar Q3 delivery fell from 87% to 85%. Without the trained transfer it would have been 83%. A separate fixture distinguishes omission of the process effect. The Q4 draft keeps $210,000 in opening cash separate from $130,000 of authority, with $120,000 remaining and one uncovered shift after the transfer.

The [Chrome suite](../tests/sprint-019-browser.mjs) checks startup and override, blocked preference storage, review, role isolation, learning, chart data and simulated failures. Sampled contrast minima rounded down were 6.37 for text, 4.75 for a control boundary, 7.05 for focus and 6.56 for a graphic. Browser tests used 320, 768, 1280 and 1920 CSS pixels, 200% text, a 320-pixel equivalent for 400% zoom, and print, forced color and reduced motion emulation. The Builder visually reviewed both Q4 captures. These checks do not establish WCAG conformance.

## Plan corrections

The operator visual review caught the margin tile displaying the profit change in dollars. The view now matches full metric names. All six Q3 tile changes have assertions, including +4.00 percentage points for margin. Timing labels distinguish one-quarter effects from lasting configured cross-training. The previous terminal-freeze advisory has a direct test. No Pack correction or roadmap drift.

## Flight evidence

Critical flight from main `bcf4f34`. The server supplies authorized store snapshots and separately gates the workbook. The request and render paths preserve the distinction between private team history, shared published scores and instructor-only content. Checks included both team denials, revoked credentials, delayed workbook responses, stale decisions, lost responses after successful submission, duplicate activation and unpublished results. The Builder verified the integrated code and replay after independent CSS, replay and Node test contributions.

Plan review 1 of 3 passed with no findings. Fresh inspection 1 of 3 passed with no blockers. No residual risk was explicitly accepted.

| ID | Phase | Severity | Signature and evidence | Follow-up | Status |
| --- | --- | --- | --- | --- | --- |
| INSPECT-001 | Inspection 1 | advisory | Criterion 1, compact menu on desktop-to-mobile resize. The view initializes the expanded state once. The menu can stay expanded below 768 px and its toggle works. | Consider collapsing on entry to the compact breakpoint and add a resize test in a future approved scope. | deferred-advisory |

## Recommended next Architect action

- **Do** — Plan Results and Investment History with persistent team navigation. The owner found the replay controls easier to spot than Cedar’s section links after Q2.
- **Owner** — Project owner and Architect.
- **Decision** — Agree on the next scope before a new flight. Keep the invitation decision separate.

Use the [Sprint 020 Architect handoff](sprint-020-architect-handoff.md) and coverage register. Retain [live rehearsal requirements](../docs/FACILITATED_REHEARSAL.md).
