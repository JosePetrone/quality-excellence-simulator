import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { initialTeamState, PROFESSIONAL_RULESET_VERSION, resolveQuarter } from "../src/simulation.ts";

function scenarios(version) {
  const url = new URL(`../docs/demo/qualityedge-sprint-${version}-offline.html`, import.meta.url);
  const data = readFileSync(url, "utf8").match(/id="offline-data">([\s\S]*?)<\/script>/);
  assert.ok(data);
  return JSON.parse(data[1]).replays;
}

const current = scenarios("020");
test("all four recordings preserve 019 commands, event order and role-specific publication boundaries", () => {
  assert.equal(Object.keys(current).length, 4);
  assert.deepEqual(current, scenarios("019"));
  for (const { records, states } of Object.values(current)) {
    for (const { snapshots } of records) {
      if (states[snapshots.instructor].phase === "setup") continue;
      const published = states[snapshots.instructor].rounds.filter(round => round.published);
      for (const id of ["a", "b"]) {
        const team = states[snapshots[id]];
        assert.deepEqual(team.rounds.map(round => round.result),
          published.map(round => round.teams.find(row => row.id === id).result));
        for (const shared of team.published) {
          for (const row of shared.teams) assert.deepEqual(Object.keys(row).sort(), ["alias", "qes"]);
        }
      }
    }
  }
});

function compare(processBlocks) {
  const { states, records } = current["professional-6"];
  const [first, second, third] = states[records.at(-1).snapshots.a].rounds;
  function play(...args) {
    const output = resolveQuarter(...args);
    assert.ok(output.ok);
    return output;
  }
  const q1 = play(initialTeamState(PROFESSIONAL_RULESET_VERSION, 6), first.decision, first.result.issue);
  const q2 = play(q1.nextState, { ...second.decision, process: processBlocks }, second.result.issue);
  const start = q2.nextState;
  const actual = play(start, third.decision, third.result.issue).result;
  const transfer = play(start, { ...third.decision, transferShifts: 0 }, third.result.issue).result;
  const process = play({ ...start, pending: { ...start.pending, process: 0 } }, third.decision, third.result.issue).result;
  return { previous: q2.result, actual, transfer, process };
}

test("Cedar Q3 separates observed change, margin points and same-quarter omissions", () => {
  const { previous, actual, transfer, process } = compare(1);
  assert.deepEqual([previous, actual, transfer].map(r => r.kpis.onTimePercent), [87, 85, 83]);
  assert.equal(actual.kpis.operatingMarginPercent - previous.kpis.operatingMarginPercent, 4);
  assert.deepEqual([previous, actual, process].map(r => r.finances.operatingProfit), [35000, 55000, 50000]);
});

test("two process blocks distinguish process omission from transfer omission", () => {
  const { actual, transfer, process } = compare(2);
  assert.deepEqual([actual, transfer, process].map(r => r.kpis.onTimePercent), [87, 85, 83]);
});
