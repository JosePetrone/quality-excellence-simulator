// Instructor material adapted from docs/INSTRUCTOR_WORKBOOK.md. Serve only after role validation.
export const workbook = {
  introduction: "Ask the neutral question first. In a scored rehearsal, record the unaided answer before offering a hint. Save exact allocations and worked comparisons for debrief.",
  timing: [
    ["Purchase quarter", "Each block costs $10,000 and uses spending authority and opening cash. Complaint management takes effect this quarter."],
    ["Following quarter", "The other four investments start this quarter. Most last one quarter. In configured Professional sessions, cross-training lasts through the session. A delayed investment bought in the final quarter has no in-session benefit."],
  ],
  timingNote: "Each ordinary quarter adds $50,000 in spending authority to the unused balance. A Professional budget freeze holds that balance and adds no new grant. Purchases lower operating profit in the purchase quarter.",
  coverage: {
    question: "What happens to each cell if you move one more shift?",
    hint: "Compare spare capacity and the cost of leaving a shift uncovered in each cell. Cell A loses 100 on-time transactions per uncovered shift. Cell B loses 200, before limits.",
    cells: ["Cell A", "Cell B"],
    direction: "Backup shift",
    note: "Before moving staff, ask the team to check the sending cell’s spare capacity. These tables use the legacy targeted rules. In configured Professional play, transfers cannot exceed spare capacity.",
    examples: [
      ["A to B", [[0, 0, 2, "81%"], [1, 0, 1, "83%"], [2, 1, 0, "84%"]]],
      ["B to A", [[0, 2, 0, "83%"], [1, 1, 0, "84%"], [2, 0, 1, "83%"]]],
    ],
  },
  investments: [
    ["Employee training · original ruleset", "Next-quarter delivery, nonconformance and productivity.", "Where is your team seeing a capability gap, and how would you recognize improvement?", "Compare published delivery, nonconformance and productivity one quarter after purchase."],
    ["Process improvement", "Better delivery and fewer defects in the following quarter.", "Which part of your process would you change first, and what measure would tell you it worked?", "Look for delivery and defect movement in the following quarter, then examine the cost of poor quality."],
    ["Complaint management", "Same-quarter satisfaction benefit and purchase cost.", "What do customers need from you this quarter, and what evidence would show your response helped?", "Compare published satisfaction with the same-quarter modeled result with complaint management omitted."],
    ["Technology and infrastructure", "Better delivery and fewer labor hours in the following quarter.", "Where would technology change how the team delivers the service?", "Start with delivery and transactions per hour in the quarter after purchase."],
    ["Risk prevention", "Fewer nonconforming transactions in the following quarter.", "What failure would you prevent, and how would you detect a difference?", "Look for fewer nonconforming transactions and lower poor-quality cost in the quarter after purchase."],
  ],
  training: [
    ["Standard work and handoffs", "100 more on-time transactions per block before limits", "Where would a better handoff help you deliver on time?"],
    ["Error prevention", "25 fewer nonconforming transactions per block before limits", "Which recurring error would you address first?"],
    ["Tools and workflow", "100 fewer labor hours per block", "Where would better tools or workflow reduce the time required?"],
    ["Cross-training and coverage", "One eligible backup shift per block, up to two, in the chosen direction", "Which cell could cover the other, and what would you check before moving staff?"],
  ],
  issues: "Choose a shared issue after resolving each quarter before the final one and keep it private until the next quarter opens. Normal operations adds no issue pressure. A service demand surge reduces on-time transactions by 300 and a quality problem adds 75 nonconforming transactions, before limits. A staffing shortage starts the selected cell two shifts short and the other one shift spare. Configured Professional also supports a budget freeze with one staff-led response and no new purchases.",
  worked: [
    ["Targeted coverage and delivery", "A team bought two A-to-B blocks in Q2 Normal operations for $20,000. In Q3, the instructor selected a Cell B shortage and the team made no new purchases. Compare the eligible moves, then reverse the shortage and the prior training direction. Which transfer gives the best delivery in each case?", "A-to-B delivery peaks at 84% after two moves. B-to-A peaks at 84% after one move. In the first case, 84% is observed with both moves and 81% is modeled with the same shortage and no trained transfer. The $20,000 was spent in Q2."],
    ["Original ruleset · satisfaction and complaint management", "Compare a Q1 complaint-management purchase with opening satisfaction and with the same-quarter result if that purchase were omitted. Which comparison tells you what the investment contributed?", "Opening satisfaction is 70.00. The Q1 disruption yields 64.00 without purchases and 67.00 with one complaint block. The team observes a three-point decline and models a three-point contribution. Operating profit is $40,000 with the $10,000 purchase versus $50,000 without."],
    ["Original ruleset · productivity and purchase timing", "Compare Q2, Q3 and Q4 productivity when a team buys one training block in Q1 and two in Q3. Which decision belongs next to each result?", "Productivity is 2.04 in Q2, 2.00 in Q3 and 2.08 transactions/hour in Q4. The two Q3 training blocks cost $20,000 in Q3 and take effect in Q4."],
    ["Original ruleset · quarterly results and final standings", "Strategy A buys one training and one complaint block in Q1 and two training blocks in Q3. Strategy B buys three process blocks in Q3 and five technology blocks in Q6. Which strategy has the strongest quarter, and which wins across the session?", "Strategy B has the highest quarter at 78.90 in Q4. Its $50,000 Q6 technology purchase has no in-session benefit. Both strategies qualify. A ranks first on six-quarter average QES, 66.83 versus 66.18, with total operating profit of $317,500 versus $285,000. Total operating profit breaks an exact average tie. An exact tie on both shares the win."],
  ],
};
