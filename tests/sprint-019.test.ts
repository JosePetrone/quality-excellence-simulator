import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { openPilot, provisionPilot } from "../src/pilot-store.mjs";
import { initialTeamState, PROFESSIONAL_RULESET_VERSION, resolveQuarter } from "../src/simulation.ts";

function scenarios(sprint) {
  const file = new URL(`../docs/demo/qualityedge-sprint-${sprint}-offline.html`, import.meta.url);
  const data = readFileSync(file, "utf8").match(/<script type="application\/json" id="offline-data">([\s\S]*?)<\/script>/);
  assert.ok(data, `Missing recorded data for ${sprint}`);
  return JSON.parse(data[1]).replays;
}

test("all four replays preserve Sprint 018 commands, role snapshots, results and event order", () => {
  const current = scenarios("019");
  assert.deepEqual(Object.keys(current).sort(), ["foundational-3", "foundational-6", "professional-3", "professional-6"]);
  assert.deepEqual(current, scenarios("018"));
});

test("a terminal Professional freeze applies prior purchases and publishes without a next issue", () => {
  const directory = mkdtempSync(join(tmpdir(), "qualityedge-019-"));
  const path = join(directory, "pilot.sqlite");
  const keys = provisionPilot(path, ["Cedar", "Maple"], "configurable");
  const pilot = openPilot(path);
  const zero = {
    training: 0, process: 0, complaints: 0, technology: 0, risk: 0,
    trainingFocus: null, trainingDirection: null, transferShifts: 0,
  };
  try {
    pilot.command(keys.instructor, "start", { complexity: "professional", quarterCount: 3 });
    for (const quarter of [1, 2, 3]) {
      for (const key of [keys.a, keys.b]) {
        const decision = quarter === 3 ? { ...zero, freezeAction: "regular-work" }
          : { ...zero, process: Number(quarter === 2 && key === keys.a) };
        pilot.command(key, "submit", { quarter, decision });
      }
      const resolved = pilot.command(keys.instructor, "resolve", { quarter });
      if (quarter < 3) {
        pilot.command(keys.instructor, "publish", { quarter, nextIssue: { kind: quarter === 1 ? "normal" : "budget-freeze" } });
        continue;
      }
      const [cedar, maple] = resolved.rounds[2].teams;
      assert.deepEqual(cedar.result.explanations, ["applied.process"]);
      assert.equal(cedar.result.finances.availableAllowance, 0);
      assert.equal(cedar.result.finances.improvementSpend, 0);
      assert.equal(cedar.result.operations.onTime - maple.result.operations.onTime, 200);
      assert.equal(cedar.result.finances.operatingProfit - maple.result.finances.operatingProfit, 5_000);
      for (const key of [keys.a, keys.b]) {
        assert.equal(pilot.read(key).rounds.length, 2);
        assert.equal(pilot.read(key).finalStandings, undefined);
      }
      assert.throws(() => pilot.command(keys.instructor, "publish", { quarter, nextIssue: { kind: "normal" } }), { status: 400 });
      const complete = pilot.command(keys.instructor, "publish", { quarter });
      for (const key of [keys.a, keys.b]) {
        const team = pilot.read(key);
        assert.equal(team.phase, "complete");
        assert.equal(team.quarter, 3);
        assert.equal(team.rounds.length, 3);
        assert.deepEqual(team.rounds[2].result, key === keys.a ? cedar.result : maple.result);
        assert.deepEqual(team.finalStandings, complete.finalStandings);
      }
    }
  } finally {
    pilot.close();
    rmSync(directory, { recursive: true, force: true });
  }
});

function resolve(state, decision, issue) {
  const outcome = resolveQuarter(state, decision, issue);
  assert.ok(outcome.ok);
  return outcome;
}

test("Cedar actual changes differ from modeled contributions and transfer direction reverses in Q4", () => {
  const { records, states } = scenarios("019")["professional-6"];
  const cedar = states[records.at(-1).snapshots.a];
  assert.equal(cedar.alias, "Cedar");
  const [first, second, third, fourth] = cedar.rounds;
  const q1 = resolve(initialTeamState(PROFESSIONAL_RULESET_VERSION, 6), first.decision, first.result.issue);
  const q2 = resolve(q1.nextState, second.decision, second.result.issue);
  const q3 = resolve(q2.nextState, third.decision, third.result.issue);
  const q4 = resolve(q3.nextState, fourth.decision, fourth.result.issue);
  assert.deepEqual([q1.result, q2.result, q3.result, q4.result], [first.result, second.result, third.result, fourth.result]);

  const withoutTransfer = resolve(q2.nextState, { ...third.decision, transferShifts: 0 }, third.result.issue).result;
  const withoutProcess = resolve({ ...q2.nextState, pending: { ...q2.nextState.pending, process: 0 } },
    third.decision, third.result.issue).result;
  assert.deepEqual([q2.result, q3.result, withoutTransfer, withoutProcess].map(result => result.kpis.onTimePercent),
    [87, 85, 83, 83]);
  assert.deepEqual([q2.result, q3.result, withoutTransfer, withoutProcess].map(result => result.finances.operatingProfit),
    [35_000, 55_000, 55_000, 50_000]);

  // A second process block separates the two Q3 delivery counterfactuals.
  const alternate = resolve(q1.nextState, { ...second.decision, process: 2 }, second.result.issue).nextState;
  const noProcess = { ...alternate, pending: { ...alternate.pending, process: 0 } };
  assert.equal(resolve(alternate, third.decision, third.result.issue).result.kpis.onTimePercent, 87);
  assert.equal(resolve(alternate, { ...third.decision, transferShifts: 0 }, third.result.issue).result.kpis.onTimePercent, 85);
  assert.equal(resolve(noProcess, third.decision, third.result.issue).result.kpis.onTimePercent, 83);

  const { openingCash, availableAllowance, improvementSpend, closingAllowance } = q4.result.finances;
  assert.equal(fourth.decision.process, 1);
  assert.deepEqual([openingCash, availableAllowance, improvementSpend, closingAllowance], [210_000, 130_000, 10_000, 120_000]);
  assert.equal(q3.result.staffing?.donorCell, "a");
  assert.equal(q3.result.staffing?.affectedCell, "b");
  assert.equal(q4.result.staffing?.donorCell, "b");
  assert.equal(q4.result.staffing?.affectedCell, "a");
  assert.equal(q4.result.staffing?.transferShifts, 1);
  assert.deepEqual(q4.result.staffing?.shortfalls, { a: 1, b: 0 });
});
