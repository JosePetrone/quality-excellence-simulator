# QualityEdge | Application-wide UI/UX specification

**Architect and Builder handoff · v1.0 · 12 December 2026**  
[Project repository](https://github.com/JosePetrone/quality-excellence-simulator) · Visual baseline from the Sprint 018 offline replay and subsequent design review.

## 1. Scope and first deliverable

**Apply this redesign to the entire QualityEdge interface.** The screenshots are partial. The seven examples establish reusable patterns. Every existing view, nested section, role, interaction and reachable state inherits these requirements, including features absent from every image. Apply the same system to new UI as it is developed. An omission in a mockup never authorizes removal of a feature, field, teaching point, permission check or workflow.

Start by identifying the active branch and commit, reading project instructions, accepted decisions and current sprint records, and running the existing application and replay. This handoff does not certify the contents of the current codebase. Reconcile any differences against current project requirements. Preserve existing behavior while resolving conflicts and record any proposed functional changes separately.

### Build a UI coverage register before estimating work

1. Trace every entry point, route, view switch, role, shared layout, embedded panel, conditional render and feature flag. Inspect templates, styles, chart configuration, overlays mounted outside the app root and generated views. Cross-check the source inventory against runtime walkthroughs and existing tests.
2. Exercise supported session lengths, complexity settings, roles, team counts and lifecycle phases. Include setup, joining, navigation, help, settings, onboarding, authentication, administration, reports and exports wherever present. Include replay controls, restart, role switching, and any separate demonstration or presentation views. Preserve their original mode boundaries.
3. Expand all disclosures, menus, hints, filters, dialogs, drawers, tooltips, confirmations and detail views. Capture pending, empty, invalid, partial, stale, offline, retry, success, read-only, restricted and complete states where reachable. Include content below the fold.
4. Give each distinct surface and meaningful state a stable ID. Record the original actions and data, destination after redesign, shared component, implementation task and evidence. Update on discovery and rerun the inventory against the release candidate. Track inaccessible branches as unverified with a reason and owner.
5. Report discovered, migrated, tested, blocked and outstanding counts by role. Completion requires evidence for every applicable row. A missing screenshot is never a reason to exclude a row.

| ID | Role / mode | Entry path and source | State and trigger | Preserved behavior | Target pattern | Task / owner | Light / dark / system | Keyboard / reflow | Evidence / status |
|---|---|---|---|---|---|---|---|---|---|
| Example | Instructor / replay | Locate setup in source | Change complexity | Available options and session length | Form group | Assign | Pending | Pending | Unverified |

## 2. Shared visual system

Use one themed shell and component set across all application roots. Keep existing technology and offline support. Treat numeric design values below as implementation starting points. Validate the rendered results.

| Semantic token | Light | Dark |
|---|---|---|
| Canvas | #F3F6FB | #0B1424 |
| Card and dialog | #FFFFFF | #152238 |
| Raised or selected surface | #E5EFFC | #203552 |
| Primary text | #10243E | #F1F5FC |
| Secondary text | #435671 | #B8C9DF |
| Control outline | #64748B | #8297B4 |
| Link and focus on canvas | #0755B5 | #52D8FF |
| Primary action with white text | #1255C5 | #1658CB |
| Positive text | #096644 | #69E6AE |
| Warning text | #854400 | #FFD17B |
| Adverse text | #A91D37 | #FF9EAC |

- Use a navy header in both modes with off-white text and a cyan active underline. Keep the current role, team where relevant, and appearance control easy to locate. Use consistent outline icons with visible labels. Retain existing branding assets unless separately approved.
- Use a local Inter or system sans-serif stack. Start at 16 px body with 1.5 line height, 14 px supporting labels, 20–24 px section titles and 28–36 px page titles. Use relative units and tabular numerals. Align money and comparable figures to the right.
- Use a 4 px spacing scale, 16–24 px card padding, 12 px corners and restrained borders. Use available screen width. Limit prose line length independently of the dashboard grid. Avoid the replay's wide empty gutters and competing nested headers.
- At 1200 CSS px and above, use a fluid 12-column layout, up to six KPI tiles per row and an 8/4 decision-summary split. At 768–1199, wrap tiles and stack panels as needed. Below 768, collapse navigation into a labeled menu, prioritize the task and stack content. At 320, allow one card per row. Preserve values, units and labels. Only inherently wide tables may scroll within a labeled region.
- Share header, navigation, quarter selector, progress, KPI tile, chart and data table, budget meter, investment stepper, alert, status badge, expandable detail, clause reference, form, dialog and feedback patterns. Extend these patterns for uncovered workflows. Add new variants centrally with both themes, responsive examples and tests.

### Appearance behavior

Offer **Light, Dark and System** to each user. Default to System until a preference exists. Resolve it before first paint, including offline startup, to prevent a bright flash. Follow operating-system changes only in System. Persist explicit choices independently of the simulation, scoped to the current user where identity exists. Use a device preference for anonymous offline use and a session fallback if storage fails. Never transfer one participant's preference to the whole team.

Switch instantly without reload, focus loss, lost drafts, navigation or simulation events. Theme all native form controls, scrollable areas, charts, legends, tooltips, dialogs, notifications, loading placeholders, embedded and replay views. Check new windows and print previews where present. Preserve legible print output without permanently switching the UI. Both themes provide the same functionality.

## 3. Workflow patterns

Use role-appropriate top navigation. Preserve additional destinations, existing deep links and return paths. Mark the current destination programmatically. Keep the active simulation quarter distinct from the historical quarter under review. Preserve the review context when moving between related screens.

| Reference | Required experience and behavior |
|---|---|
| 01 Decision Center | Lead with current quarter and status, then latest published KPIs. Show the active disruption, staffing direction, capacity and uncovered shifts. Present every available investment with quantity, cost and effective period. Keep spending authority, opening cash, allocated amount and remaining authority distinct. Review summarizes changes before submission. Preserve valid edits on return. After submission show the recorded allocation and waiting state according to current rules. |
| 02 Participant Results | Offer published quarters, baseline and prior-quarter comparisons. Keep all KPI trends, financial breakdowns, operational details, explanations and detailed results reachable. Open a metric to review values, contributing events and relevant learning links. Clearly distinguish observed change from a modeled contribution. |
| 03 Investment History | Group purchases by quarter. Show quantity, unit cost, totals, effective timing, carryover and scheduled effects. Keep zero allocations accessible. Connect each purchase to the applicable results and explain the modeled comparison. Respect final-quarter and mode-specific timing rules. |
| 04 ISO 9001 Learning Insights | Selecting any learning topic reveals the edition, clause number and full title immediately below the topic heading, followed by the observed result, decision, evidence to examine and a reflection question. Keep every mapped topic including financial teaching examples. Preserve multiple applicable clauses. |
| 05 Instructor Dashboard | Keep session setup, team status, decisions, investment history and comparative performance accessible. Show scenario and submission counts. Explain why an action is disabled. Resolve and publish remain distinct actions governed by existing state and permissions. Adapt to all configured team counts. |
| 06 Instructor Workbook | Keep coaching prompts, timing guidance and worked comparisons available to authorized instructors. Lead with the neutral question, then the unaided response, optional hint and separately gated debrief material. Protect answers in shared displays. Preserve scored rehearsal behavior. |
| 07 Final Debrief | Honor existing release conditions, rankings, ties and scoring. Compare teams with consistent units, identify trade-offs and prompt a workplace action, owner and success measure. Preserve detailed review paths. All standings in the image are illustrative. |
| Additional surfaces | Choose the closest task pattern. For example, setup uses labeled form sections with contextual validation, replay uses a compact themed toolbar, and drill-downs use accessible disclosures or detail views. Record every additional surface in the same register with equal test coverage. |

### Learning content

Use the approved curriculum mapping for the configured edition. The replay uses ISO 9001:2015. For example, display **8.5.1 · Control of production and service provision** directly beneath On-time delivery. Keep this visible at narrow widths and zoom. Do not hide it behind hover or a collapsed panel. Use the same reference component in instructor and participant learning contexts. Flag missing mappings for content review and never guess a clause. Explain financial metrics as simulation teaching examples. A KPI alone cannot establish conformity or a required profit threshold.

### Data and interaction boundaries

- Bind to authoritative simulation state. Preserve calculation, scoring, precision, timing, team visibility, permission, publication, persistence and replay contracts. Never encode sample teams, prices, quarters, outcomes or standings as production rules.
- Present percentages, percentage-point differences, satisfaction points, PPM, transactions per hour and currency with explicit units. Pair direction with meaning. Lower defect rates may be favorable. Treat missing, zero, unchanged and unpublished distinctly.
- For modeled impact name the omitted effect and comparison quarter. Keep marginal effects separate when they interact. Do not sum them or present them as actual quarter-over-quarter change.
- Use existing validation for quantities, available funds and transfers. Explain limits beside the field. Show pending actions, prevent duplicate submissions and reconcile with authoritative state after an interruption. Preserve drafts on recoverable failures. Offer a retry only where safe.
- Mockup-only capabilities such as saving reflections or instructor responses require a check against existing storage, access and retention contracts. If absent, flag a separate functional proposal and retain the existing discussion flow. Never show a false save confirmation or expose instructor notes to participants.

## 4. Accessibility and verification

Target [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/) across complete workflows. This is a design target. Record actual measurements and manual results before claiming conformance.

| Test | Pass condition |
|---|---|
| A01 Contrast | In both themes, normal text reaches 4.5 to 1, large text 3 to 1, and meaningful graphics and control boundaries 3 to 1 against adjacent colors. Check actual fills, overlays and focus states. Pair status colors with text or symbols. |
| A02 Keyboard | Complete every action without a pointer. Include skip navigation, visible unobscured focus, logical tab order, named increment and decrement buttons, and keyboard theme selection. Modal focus stays inside, Escape dismisses cancellable dialogs and focus returns to the trigger. |
| A03 Assistive technology | Verify landmarks, heading order, field labels, units, selected and expanded states, table headers and error associations. Announce budget, submission and publication changes without moving focus. Provide chart summaries and equivalent data tables. Test with a screen reader. |
| A04 Reflow | Test 320, 768, 1280 and 1920 CSS px, 200% text size and 400% browser zoom at 1280. No clipped controls, overlap, lost clause titles or page-wide horizontal scrolling. Aim for 44 by 44 CSS px controls. Respect reduced motion and forced colors. |
| A05 Theme continuity | Test fresh launch under both OS settings, manual override, OS change, restart, blocked storage, open dialog and offline replay. No bright startup flash in dark mode, lost state or unthemed panel. |
| A06 Behavioral parity | Replay identical inputs before and after migration. Compare decisions, results, score, financials, event order, visibility and final state. Test each supported mode, first and final quarters, zero and maximum allocations, partial submissions, invalid actions and recovery. |
| A07 Coverage | Every discovered route, conditional state and nested control has a before/after mapping and evidence. Test roles separately. Verify unpublished content and protected instructor material stay inaccessible to unauthorized users. |
| A08 Learning | Traverse every topic and edition mapping in both themes. Confirm visible number and title, correct quarter, evidence prompt, keyboard access and no premature release of worked answers. |

### Worked replay checks

- Cedar Q3 on-time delivery is 85% versus 87% in Q2. Show a fall of 2 percentage points. The separate Q3 comparison without a trained transfer is 83%. Label the modeled transfer benefit as 2 percentage points. Keep the comparison basis explicit.
- Q3 operating profit is $55,000 versus $35,000 in Q2. The $20,000 increase and the $5,000 modeled contribution from Q2 process improvement are different measures.
- For the Q4 draft example, $130,000 spending authority less one $10,000 block leaves $120,000. Opening cash stays separately labeled at $210,000. One shift from B to A leaves one uncovered. In Q3 the direction was reversed.
- Before first publication show a clear empty state. After submission, display the recorded choice without exposing unpublished results. On restart, apply existing reset rules while preserving the appearance preference.

## 5. Architect delivery sequence

1. Return the commit-specific coverage register, baseline evidence, conflicts and dependencies. Map work into the current roadmap without assuming the next sprint number.
2. Build shared tokens, theme initialization, navigation, forms and feedback. Validate one end-to-end participant decision and one instructor action before broad rollout.
3. Migrate all remaining register rows, including setup, replay, secondary controls and exceptional states. Add coverage for newly discovered UI in the same plan.
4. Deliver the reconciled register, changed components, theme screenshots, accessibility findings, regression results and unresolved issues. Keep partial releases explicitly labeled. Close the redesign only when every applicable row passes with evidence.

**Future changes** add the surface or state to the register, reuse shared components, and run both-theme, System, accessibility and behavioral tests before release.

## Companion visual references

The ZIP contains eight PNGs in the references folder. The Decision Center illustrates both palettes. The remaining examples illustrate Dark. Apply both themes everywhere. Use the shared rules above to resolve visual differences among images.
