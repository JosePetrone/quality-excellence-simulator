# Sprint 016 Architect kickoff

Plan the first QualityEdge prototype for targeted employee training, instructor-selected quarter issues, and cross-trained coverage. Read the Sprint 015 briefing, open questions, instructor workbook, facilitator runbook, and current engine, session store, and pilot browser code. Review the existing working tree before planning. Sprint 015 and owner work may be present as local changes.

## Agreed design

- Within Employee Training, offer standard work and handoffs (delivery), error prevention (defects), tools and workflow (productivity), and cross-training and coverage (backup staffing). Teams choose a focus and number of blocks. Keep the existing $10,000 block price and next-quarter timing for the prototype.
- Before opening a subsequent quarter, let the instructor select a shared issue from service demand surge, quality problem, staffing shortage, or normal operations. Both teams receive the same event briefing before decisions. Lock the selection when the quarter opens.
- For cross-training, add a choice of Cell A covers Cell B or Cell B covers Cell A, one direction per team per quarter. Cap cross-training at two blocks for the prototype. One block unlocks one shift of backup coverage in the following quarter. Show the available coverage as a calculated preview.
- If a staffing shortage matches a team's trained direction, show the affected cell, shortage, donor cell's spare capacity, and trained coverage. Default to moving zero shifts. Let the team choose how many shifts to move within the shortage and trained capacity. A transfer beyond spare capacity creates a shortfall in the donor cell. Preview the remaining shortfall at each cell. Show the delivery consequences in published Results.
- Teach cross-training as a way to reduce the impact of future absences. Explain it before investments without revealing the next event. Update instructor coaching material accordingly.

## Prototype example and scope

Use two cells. In Q2, run normal operations and flag that only Cell B's regular staff can do its work. In Q3, run a Cell B shortage of two shifts while Cell A can spare one. Zero transfers leave B two shifts short. One transfer leaves B one shift short with A on plan. Two cover B and leave A one shift short. Make B's work more time-sensitive in the example so there is a plausible reason to move the second shift.

No hiring, individual rosters, scheduling system, difficulty setting, configurable opening scenario, or live pilot invitation decision is in scope. Preserve access and publication boundaries.

## Architect decisions and verification

Set precise effects for each training focus and each event, the capacity-to-delivery calculation and other KPI interactions, and the supported versioning or compatibility approach for existing sessions and decisions. Bring any material ambiguity to discovery instead of having the Builder invent a rule.

Verify both training directions, zero/one/two blocks and transfers, next-quarter activation, mismatched shortages, no-event quarters, draft and publication behavior, instructor-only selection and lock, reconnect, deterministic replay, and the original session behavior under the agreed compatibility contract. Verify that moving the second shift can improve delivery in a discriminating example even as it moves the capacity shortfall to the other cell. Verify that Results distinguish event pressure, chosen coverage and outcomes. Use browser examples for both teams and instructor.

Prepare the plan in discovery. Wait for the owner's explicit go before creating an Architect Pack or starting implementation.
