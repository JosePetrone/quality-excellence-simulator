# Sprint 013 Architect handoff

## Start here

Use `$120x-fly` in the QualityEdge workspace. Prepare the written Sprint 013 plan, acceptance criteria and verification steps. Wait for the owner's explicit `go` in that flight before creating the Architect Pack or starting implementation. This document is the kickoff brief.

## Goal and source material

Make QualityEdge visually consistent across screens and make modeled contributions easier to scan in facilitated discussion.

- [Approved blue Decision-to-Outcome Map concept](../references/qualityedge-blue-decision-to-outcome-mockup.png)
- [Original QualityEdge UI and palette reference](../references/QualityEdge%20Simulation%20UI%20Mockups.png)
- [Sprint 012 close-out](ARCHITECT_BRIEFING.md) and [December 5 rehearsal notes](../docs/FACILITATED_REHEARSAL.md#december-5-sprint-012-rehearsal-observations)

## Scope

1. Apply the reference palette across QualityEdge screens, including sign-in, team decisions and results, instructor controls, standings and Final Debrief. Use navy for dark surfaces, blue for primary actions and icons, and pale blue for supporting surfaces. Preserve readable contrast, visible focus, recognizable warnings and distinguishable chart series.
2. Redesign the modeled contributions in the Decision-to-Outcome Map. Give each supported measure a labeled tile with an icon, signed amount and explicit unit. Keep the investment name, block count, purchase quarter, purchase cost and application quarter easy to locate. Clearly label marginal comparisons and scheduled effects, including effects beyond the session. Preserve the Q1 disruption breakdown and the separate comparison of actual published KPI changes. Use the approved Q2 example to verify a six-effect investment at desktop and narrow widths.
3. Preserve simulation rules, published outcomes, standings, decision-example selection, instructor Learning Insights, team privacy and publication boundaries. Exclude the separate playthrough demo.

## Acceptance and verification to detail in discovery

- The blue palette appears consistently across the existing screens and states. Check desktop and narrow layouts, label legibility, touch and keyboard controls, focus, warnings and chart series.
- Metric tiles agree with the existing verified figures, signs, units and timing. The Q2 fixture distinguishes the modeled contribution from purchase expense and the change between published quarters. Check Q1, same-quarter effects, later effects, zero purchases and Q7 scheduling.
- Rerun applicable Node regression and three-role Chrome checks. Verify instructor and team access and publication gates before and after final release. Keep automated results separate from live observations.

## Rehearsal follow-up

The December 5 operator reported approximately two hours through Final Debrief, own-team detail isolation, and instructor-led quarter-by-quarter ISO 9001 discussions. Team A joined after a sign-in retry. Both teams received a Q1 nudge and explained trade-offs independently in later quarters.

Use total elapsed time through Final Debrief as the pacing measure. Allow quarter lengths to vary with discussion. A light Q1 nudge is expected for newcomers. Observe later use of the map and record access or publication issues. The owner and instructor make the pilot readiness decision.
