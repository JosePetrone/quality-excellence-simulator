# QualityEdge instructor workbook

Use this workbook during the six-quarter professional pilot. Use the [facilitated rehearsal runbook](FACILITATED_REHEARSAL.md) for setup, pacing and recording observations.

## Coaching during decisions

Ask the neutral question first and let the team explain its reasoning. If the team is still stuck, use the rule-based hint. In a scored rehearsal, record the unaided attempt before offering the hint. Save exact allocations and worked comparisons for the debrief.

Each block costs $10,000 in the purchase quarter. Purchases use spending authority and opening cash, and lower operating profit in that quarter. Spending authority starts at $50,000 each quarter plus unused authority carried forward. Complaint management takes effect in the purchase quarter. The other four investments take effect in the following quarter only. A delayed investment bought in Q6 counts as spending and has no benefit within the six-quarter session.

| Investment | Affected measures and trade-off | Neutral question | Rule-based hint |
| --- | --- | --- | --- |
| Employee training | In the next quarter, more transactions arrive on time, fewer are nonconforming, and fewer labor hours are needed. Delivery and defects can lift satisfaction, and fewer defects can improve cost and margin. Spending comes first. | Where is your team seeing a capability gap, and how would you recognize improvement? | Compare published delivery, nonconformance, and productivity one quarter after purchase. |
| Process improvement | In the next quarter, delivery improves and defects fall, supporting satisfaction and lowering poor-quality cost. Margin can benefit from lower quality costs. Labor hours receive no direct change. | Which part of your process would you change first, and what measure would tell you it worked? | Look for delivery and defect movement in the following quarter, then examine the cost of poor quality. |
| Complaint management | Satisfaction benefits in the purchase quarter, subject to the score limit. Delivery, defects and hours receive no direct change. The purchase still reduces current profit and margin. | What do customers need from you this quarter, and what evidence would show your response helped? | Compare the published satisfaction change with the same-quarter modeled result with complaint management omitted. |
| Technology and infrastructure | In the next quarter, delivery improves and labor hours fall, supporting satisfaction and productivity. The pilot assigns no direct defect or labor-cost savings to the investment. | Where would technology change how the team delivers the service? | Start with delivery and transactions per hour in the quarter after purchase. |
| Risk prevention | In the next quarter, nonconformance falls, supporting satisfaction, poor-quality cost, and margin. Delivery and hours receive no direct change. | What failure would you prevent, and how would you detect a difference? | Look for fewer nonconforming transactions and lower poor-quality cost in the quarter after purchase. |

## Worked debrief

### Q1 satisfaction can fall even when complaint management helps

Start with the opening satisfaction baseline of **70.00 / 100**. With the Q1 disruption and no investment, the engine gives **64.00 / 100** and $50,000 operating profit. With one complaint management block and zero other blocks, it gives **67.00 / 100** and $40,000 operating profit. The published comparison to the opening baseline is a decline of three points. The same-quarter modeled comparison is a three-point contribution from the complaint management block. The purchase costs $10,000.

Ask the team to identify the comparison behind each three-point figure and explain the financial trade-off.

### Later purchases do not change productivity in the purchase quarter

Follow Strategy A below. Employee productivity is 2.04 transactions/hour in Q2, 2.00 in Q3 and 2.08 in Q4. Q2 reflects the Q1 training purchase. No Q2 training was bought to take effect in Q3. The two training blocks bought in Q3 cost $20,000 then, and take effect in Q4.

Ask which quarter's decision belongs next to each measured result.

### A strong quarter and the final standings

All unlisted allocations are zero. These strategies are synthetic teaching examples.

| Strategy | Nonzero allocations | Q1 QES | Q2 QES | Q3 QES | Q4 QES | Q5 QES | Q6 QES | Six-quarter QES | Total operating profit | Closing cash |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A | Q1 training 1 and complaints 1, Q3 training 2 | 57.90 | 70.19 | 64.25 | 72.13 | 68.25 | 68.25 | 66.83 | $317,500 | $417,500 |
| B | Q3 process 3, Q6 technology 5 | 61.15 | 68.25 | 62.25 | 78.90 | 68.25 | 58.25 | 66.18 | $285,000 | $385,000 |

Strategy B has the highest single quarter, helped by the three process blocks bought in Q3 that take effect in Q4. The five Q6 technology blocks cost $50,000 and deliver no benefit during the session. Both strategies qualify because they end with positive cash and nonnegative total operating profit. Strategy A ranks first on its average across all six published quarterly Quality Excellence Scores (QES). Total operating profit breaks ties in exact averages. An exact tie on both measures shares the win.

Ask which strategy had the strongest quarter, which ranks first across the session, and what the teams would change about purchase timing.

The examples use the professional pilot engine and standings calculation. Reproduce them from the repository root with `node --test --test-isolation=none tests/sprint-015-workbook.test.ts`.
