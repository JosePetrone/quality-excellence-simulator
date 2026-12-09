# Sprint 014 blueprint

Own src/pilot.html, src/pilot.css and src/pilot-view.js for presentation. Preserve existing controls, form state, snapshot renderers and underlying decisions. Use role-scoped in-page navigation to existing sections, a responsive desktop rail, and compact mobile navigation. Use existing result and formatting helpers for summary cards, reorder content without changing values, and retain scroll containers and accessible text. Inspect participant views at both widths before extending shared patterns to instructor views.

## Flight evidence

Local flight because the browser presentation is the sole affected layer. Existing role snapshots and official published round records are the source of truth. The invariant is that reorganizing the UI preserves action availability, published values, role isolation and selected-quarter context. render, showTeam, showSelectedRound, showInstructor and showDebrief are the verified presentation entry points. No new transformation or layer trace is needed. The existing regression fixture distinguishes the Q2 modeled delivery effect (+4 points) from observed change (+10 versus Q1; +6 versus opening baseline). Baseline HEAD is 69ee8aa. Existing owner changes to AGENTS, references and the demo are outside the flight. Remaining live pilot readiness evidence is open.
