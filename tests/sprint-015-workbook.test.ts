import assert from "node:assert/strict";
import { test } from "node:test";
import { finalStandings } from "../src/pilot-standings.mjs";
import { initialTeamState, resolveQuarter, type Decision } from "../src/simulation.ts";

const zero: Decision = { training: 0, process: 0, complaints: 0, technology: 0, risk: 0 };

function resolve(state: ReturnType<typeof initialTeamState>, changes: Partial<Decision> = {}) {
  const output = resolveQuarter(state, { ...zero, ...changes });
  assert.ok(output.ok);
  return output;
}

test("workbook category rules match purchase-quarter costs and applied effects", () => {
  const opening = initialTeamState();
  const disrupted = resolve(opening);
  const complaint = resolve(opening, { complaints: 1 });
  assert.equal(disrupted.result.kpis.satisfaction, 64);
  assert.equal(complaint.result.kpis.satisfaction, 67);
  assert.equal(disrupted.result.finances.operatingProfit, 50_000);
  assert.equal(complaint.result.finances.operatingProfit, 40_000);
  assert.equal(complaint.result.finances.improvementSpend, 10_000);
  assert.equal(resolve(complaint.nextState).result.kpis.satisfaction, 70);

  const nextBaseline = resolve(disrupted.nextState).result;
  const delayed = [
    ["training", [86, 37_500, 2.04, 71.5, 37_500, 12.5]],
    ["process", [87, 35_000, 2, 73, 35_000, 13]],
    ["technology", [86, 40_000, 2.08, 71, 40_000, 12]],
    ["risk", [85, 37_500, 2, 70.5, 37_500, 12.5]],
  ] as const;
  for (const [category, expected] of delayed) {
    const purchase = resolve(opening, { [category]: 1 });
    const { operatingMarginPercent, ...purchaseKpis } = purchase.result.kpis;
    const { operatingMarginPercent: baselineMargin, ...disruptedKpis } = disrupted.result.kpis;
    assert.deepEqual(purchaseKpis, disruptedKpis, category);
    assert.equal(baselineMargin - operatingMarginPercent, 2, category);
    assert.equal(purchase.result.finances.improvementSpend, 10_000, category);
    const applied = resolve(purchase.nextState);
    const kpi = applied.result.kpis;
    assert.deepEqual([kpi.onTimePercent, kpi.nonconformingPpm, kpi.transactionsPerHour,
      kpi.satisfaction, kpi.poorQualityCost, kpi.operatingMarginPercent], expected, category);
    assert.deepEqual(resolve(applied.nextState).result.kpis, nextBaseline.kpis, category);
  }
});

test("workbook strategies distinguish delayed productivity and a high quarter from the final ranking", () => {
  const plans = [
    { alias: "A", decisions: [{ training: 1, complaints: 1 }, {}, { training: 2 }, {}, {}, {}] },
    { alias: "B", decisions: [{}, {}, { process: 3 }, {}, {}, { technology: 5 }] },
  ];
  const [a, b] = plans.map(({ alias, decisions }) => {
    let state = initialTeamState();
    return decisions.map((decision) => {
      const { result, nextState } = resolve(state, decision);
      state = nextState;
      return { alias, result };
    });
  });
  assert.deepEqual(a.slice(1, 4).map(({ result }) => result.kpis.transactionsPerHour), [2.04, 2, 2.08]);
  assert.equal(a[2].result.finances.improvementSpend, 20_000);
  assert.equal(b[5].result.finances.improvementSpend, 50_000);
  assert.deepEqual(a.map(({ result }) => result.qes), [57.90, 70.19, 64.25, 72.13, 68.25, 68.25]);
  assert.deepEqual(b.map(({ result }) => result.qes), [61.15, 68.25, 62.25, 78.90, 68.25, 58.25]);
  for (const [run, profit, cash] of [[a, 317_500, 417_500], [b, 285_000, 385_000]] as const) {
    assert.equal(run.reduce((sum, { result }) => sum + result.finances.operatingProfit, 0), profit);
    assert.equal(run.at(-1)?.result.finances.closingCash, cash);
  }
  assert.deepEqual(finalStandings(a.map((team, index) => ({ teams: [team, b[index]] }))), {
    outcome: "single-winner",
    teams: [
      { alias: "A", qes: 66.83, eligible: true, rank: 1 },
      { alias: "B", qes: 66.18, eligible: true, rank: 2 },
    ],
  });
});
