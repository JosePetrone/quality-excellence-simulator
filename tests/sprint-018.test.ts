import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { test, type TestContext } from "node:test";
import { startPilot } from "../scripts/serve-pilot.mjs";
import { openPilot, provisionPilot } from "../src/pilot-store.mjs";
import { RULESET_VERSION, TARGETED_RULESET_VERSION } from "../src/simulation.ts";

const blocks = { training: 0, process: 0, complaints: 0, technology: 0, risk: 0 };
const zero = { ...blocks, trainingFocus: null, trainingDirection: null, transferShifts: 0 };
const normal = { kind: "normal" };
const freeze = { kind: "budget-freeze" };
const shortageA = { kind: "staffing-shortage", cell: "a" };
const shortageB = { kind: "staffing-shortage", cell: "b" };
const professional = { complexity: "professional", quarterCount: 3 };

function database(t: TestContext, rules = "configurable") {
  const folder = mkdtempSync(join(tmpdir(), "qualityedge-018-"));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  const path = join(folder, "pilot.sqlite");
  const keys = provisionPilot(path, ["Cedar", "Maple"], rules);
  function raw() {
    const db = new DatabaseSync(path, { readOnly: true });
    try {
      return db.prepare("SELECT state FROM pilot_session WHERE id = 1").get()!.state;
    } finally {
      db.close();
    }
  }
  function replace(state: unknown) {
    const db = new DatabaseSync(path);
    try {
      db.prepare("UPDATE pilot_session SET state = ? WHERE id = 1").run(JSON.stringify(state));
    } finally {
      db.close();
    }
  }
  return { path, keys, raw, replace };
}

function scenario(t: TestContext, settings = professional, rules = "configurable") {
  const fixture = database(t, rules);
  let pilot = openPilot(fixture.path);
  t.after(() => pilot.close());
  const command = (role: keyof typeof fixture.keys, action: string, payload: unknown) =>
    pilot.command(fixture.keys[role], action, payload);
  if (rules === "configurable") command("instructor", "start", settings);
  function rejected(role: keyof typeof fixture.keys, action: string, payload: unknown, status: number) {
    const before = fixture.raw();
    assert.throws(() => command(role, action, payload), { status });
    assert.equal(fixture.raw(), before);
  }
  return {
    ...fixture, command, rejected,
    read: (role: keyof typeof fixture.keys = "instructor") => pilot.read(fixture.keys[role]),
    restart() {
      pilot.close();
      pilot = openPilot(fixture.path);
    },
    resolve(quarter: number, cedar: unknown, maple: unknown) {
      command("a", "submit", { quarter, decision: cedar });
      command("b", "submit", { quarter, decision: maple });
      return command("instructor", "resolve", { quarter }).rounds.at(-1).teams;
    },
    publish(quarter: number, nextIssue?: { kind: string }) {
      return command("instructor", "publish", nextIssue ? { quarter, nextIssue } : { quarter });
    },
  };
}

test("configured setup is instructor-only, validated, durable, single-start and available for all four combinations", async (t) => {
  const { path, keys, raw } = database(t);
  const server = await startPilot(path, 0);
  t.after(() => new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve())));
  const origin = `http://127.0.0.1:${server.address()!.port}`;
  const request = (action: string, key: string | undefined, payload?: unknown) => fetch(`${origin}/api/${action}`, {
    method: payload ? "POST" : "GET",
    headers: { "Content-Type": "application/json", ...(key ? { Authorization: `Bearer ${key}` } : {}) },
    body: payload ? JSON.stringify(payload) : undefined,
  });
  for (const [key, alias] of [[keys.a, "Cedar"], [keys.b, "Maple"]]) {
    const waiting = await (await request("session", key)).json();
    assert.equal(waiting.phase, "setup");
    assert.equal(waiting.alias, alias);
    assert.equal(waiting.teams, undefined);
    assert.equal(waiting.issue, undefined);
  }
  for (const [key, status, payload] of [
    [keys.a, 403, professional], [keys.b, 403, professional],
    [undefined, 401, professional], ["x".repeat(43), 401, professional],
    [keys.instructor, 400, { ...professional, complexity: "executive" }],
    [keys.instructor, 400, { ...professional, quarterCount: 4 }],
    [keys.instructor, 400, { ...professional, extra: true }],
  ] as const) {
    const before = raw();
    const response = await request("start", key, payload);
    assert.equal(response.status, status);
    await response.text();
    assert.equal(raw(), before);
  }
  const waitingState = raw();
  assert.equal((await request("submit", keys.a, { quarter: 1, decision: blocks })).status, 409);
  assert.equal(raw(), waitingState);
  const combinations = [professional, { complexity: "foundational", quarterCount: 6 }];
  const starts = await Promise.all(combinations.map(settings => request("start", keys.instructor, settings)));
  assert.deepEqual(starts.map(response => response.status).sort(), [200, 409]);
  const winner = combinations[starts.findIndex(response => response.ok)];
  for (const response of starts) await response.text();
  const locked = raw();
  assert.equal((await request("start", keys.instructor, professional)).status, 409);
  assert.equal(raw(), locked);
  const reopened = openPilot(path);
  try {
    const read = reopened.read(keys.instructor);
    assert.equal(read.phase, "open");
    assert.equal(read.quarter, 1);
    assert.equal(read.complexity, winner.complexity);
    assert.equal(read.quarterCount, winner.quarterCount);
  } finally {
    reopened.close();
  }
  for (const complexity of ["foundational", "professional"]) {
    for (const quarterCount of [3, 6]) {
      const run = scenario(t, { complexity, quarterCount });
      assert.equal(run.read().complexity, complexity);
      assert.equal(run.read().quarterCount, quarterCount);
    }
  }
});

test("complexity changes actual training effects and three-quarter play publishes exact terminal results and standings", (t) => {
  const foundational = scenario(t, { complexity: "foundational", quarterCount: 3 });
  foundational.resolve(1, { ...blocks, training: 1 }, blocks);
  foundational.publish(1);
  const [fTrained, fZero] = foundational.resolve(2, blocks, blocks);
  const operationDelta = (a: typeof fTrained, b: typeof fZero) =>
    ["onTime", "nonconforming", "laborHours"].map(metric => a.result.operations[metric] - b.result.operations[metric]);
  assert.deepEqual(operationDelta(fTrained, fZero), [100, -25, -100]);

  const run = scenario(t);
  run.resolve(1, { ...zero, training: 1, trainingFocus: "standard-work" }, zero);
  assert.equal(run.read("a").issue.kind, "opening-disruption");
  assert.equal(run.read("a").rounds.length, 0);
  run.publish(1, normal);
  for (const role of ["a", "b"] as const) assert.deepEqual(run.read(role).issue, normal);
  const [pTrained, pZero] = run.resolve(2, { ...zero, process: 1 }, zero);
  assert.deepEqual(operationDelta(pTrained, pZero), [100, 0, 0]);
  run.publish(2, normal);
  const [withProcess, withoutProcess] = run.resolve(3, { ...zero, technology: 1 }, zero);
  assert.deepEqual(operationDelta(withProcess, withoutProcess), [200, -50, 0]);
  assert.equal(withProcess.result.finances.improvementSpend, 10_000);
  assert.equal(withProcess.result.quarterCount, 3);
  run.rejected("instructor", "publish", { quarter: 3, nextIssue: normal }, 400);
  const final = run.publish(3);
  assert.equal(final.phase, "complete");
  assert.equal(final.quarter, 3);
  assert.equal(final.rounds.length, 3);
  run.rejected("a", "submit", { quarter: 4, decision: zero }, 409);
  const ranked = ["Cedar", "Maple"].map((alias, slot) => {
    const quarters = final.rounds.map(round => round.teams[slot].result);
    assert.ok(new Set(quarters.map(result => result.qes)).size > 1);
    return {
      alias,
      qes: quarters.reduce((sum, result) => sum + Math.round(result.qes * 100), 0),
      profit: quarters.reduce((sum, result) => sum + result.finances.operatingProfit, 0),
    };
  }).sort((a, b) => b.qes - a.qes || b.profit - a.profit);
  assert.deepEqual(final.finalStandings.teams, ranked.map(({ alias, qes }, index) => ({
    alias, qes: Math.round(qes / 3) / 100, eligible: true, rank: index + 1,
  })));
  run.restart();
  assert.deepEqual(run.read(), final);
});

test("lasting training survives idle quarters, a purchase cap, restart and use in both directions", (t) => {
  const run = scenario(t, { ...professional, quarterCount: 6 });
  const train = (direction: string, training = 2) =>
    ({ ...zero, training, trainingFocus: "cross-training", trainingDirection: direction });
  run.resolve(1, train("a-to-b"), zero);
  run.publish(1, normal);
  run.resolve(2, train("b-to-a"), zero);
  run.publish(2, shortageB);
  run.restart();
  assert.equal(run.read("a").staffing.trainedShifts, 2);
  assert.equal(run.read("a").staffing.maxTransfer, 1);
  run.rejected("a", "submit", { quarter: 3, decision: { ...zero, transferShifts: 2 } }, 400);
  const [cedarB, mapleB] = run.resolve(3, { ...train("a-to-b"), transferShifts: 1 }, zero);
  assert.equal(cedarB.result.kpis.onTimePercent, 83);
  assert.equal(mapleB.result.kpis.onTimePercent, 81);
  run.publish(3, shortageA);
  assert.equal(run.read("a").staffing.trainedShifts, 2);
  assert.equal(run.read("a").staffing.maxTransfer, 1);
  const [cedarA] = run.resolve(4, { ...zero, transferShifts: 1 }, zero);
  assert.equal(cedarA.result.kpis.onTimePercent, 84);
  run.publish(4, shortageB);
  assert.equal(run.read("a").staffing.trainedShifts, 2);
  assert.equal(run.read("a").staffing.maxTransfer, 1);
  run.restart();
  assert.equal(run.read("a").rounds[2].result.staffing.transferShifts, 1);
});

test("a shared freeze blocks purchases and preserves carryover, due effects and exact zero-spend choices", (t) => {
  for (const [choice, expected] of [
    ["regular-work", [350, 5000, 73, 65000, 2]],
    ["review-risks", [340, 5020, 73.2, 66000, 1.99]],
    ["follow-up-complaints", [350, 5020, 74, 65000, 1.99]],
  ] as const) {
    const run = scenario(t, { ...professional, quarterCount: 6 });
    run.rejected("a", "submit", { quarter: 1, decision: { ...zero, freezeAction: choice } }, 400);
    run.resolve(1, { ...zero, process: 1 }, zero);
    assert.equal(run.read("a").issue.kind, "opening-disruption");
    assert.equal(run.read("b").issue.kind, "opening-disruption");
    run.publish(1, freeze);
    for (const role of ["a", "b"] as const) {
      assert.deepEqual(run.read(role).issue, freeze);
      assert.equal(run.read(role).budget.authority, 0);
      assert.ok(run.read(role).budget.cash > 0);
    }
    for (const decision of [zero, { ...zero, freezeAction: "bad" }, { ...zero, process: 1, freezeAction: choice }]) {
      run.rejected("a", "submit", { quarter: 2, decision }, 400);
    }
    const [team] = run.resolve(2, { ...zero, freezeAction: choice }, { ...zero, freezeAction: "regular-work" });
    const { result } = team;
    assert.equal(result.operations.onTime, 8700);
    assert.deepEqual([
      result.operations.nonconforming, result.operations.laborHours, result.kpis.satisfaction,
      result.finances.operatingProfit, result.kpis.transactionsPerHour,
    ], expected);
    assert.equal(result.finances.improvementSpend, 0);
    assert.equal(result.finances.availableAllowance, 0);
    assert.equal(result.finances.closingAllowance, 40_000);
    assert.equal(result.freezeAction.choice, choice);
    assert.equal(result.freezeAction.hours, expected[1] - 5000);
    assert.equal(result.freezeAction.errorsPrevented, 350 - expected[0]);
    assert.equal(result.freezeAction.satisfactionGain, choice === "follow-up-complaints" ? 1 : 0);
    const margin = expected[3] * 100 / 500_000;
    const qualityScore = 100 - expected[0] / 10;
    const expectedQes = expected[2] * .25 + margin * .20 * 5 + 87 * .15
      + qualityScore * .30 + (10_000 / expected[1]) * 40 * .10;
    assert.equal(result.qes, Math.round(expectedQes * 100) / 100);
    assert.equal(run.read("a").rounds.length, 1);
    assert.equal(run.read("b").rounds.length, 1);
    run.publish(2, normal);
    assert.equal(run.read("a").budget.authority, 90_000);
    assert.equal(run.read("b").budget.authority, 100_000);
    const cedar = run.read("a");
    const maple = run.read("b");
    assert.equal(cedar.rounds[1].result.freezeAction.choice, choice);
    assert.equal(maple.rounds[1].result.freezeAction.choice, "regular-work");
    for (const state of [cedar, maple]) {
      assert.equal(state.teams, undefined);
      assert.equal(state.rounds[1].teams, undefined);
      assert.deepEqual(Object.keys(state.published[1].teams[0]).sort(), ["alias", "qes"]);
    }
  }
});

test("legacy and Foundational reject freeze actions, and an impossible configured checkpoint cannot be resumed", (t) => {
  for (const rules of [RULESET_VERSION, TARGETED_RULESET_VERSION, "configurable"]) {
    const run = scenario(t, { complexity: "foundational", quarterCount: 3 }, rules);
    const decision = rules === TARGETED_RULESET_VERSION ? zero : blocks;
    run.rejected("a", "submit", { quarter: 1, decision: { ...decision, freezeAction: "review-risks" } }, 400);
    run.resolve(1, decision, decision);
    run.rejected("instructor", "publish", { quarter: 1, nextIssue: freeze }, 400);
    assert.equal(run.read().phase, "resolved");
  }
  const run = scenario(t);
  const tampered = JSON.parse(String(run.raw()));
  run.replace({ ...tampered, phase: "complete" });
  const before = run.raw();
  assert.throws(() => openPilot(run.path), /Unreadable or unsupported/);
  assert.equal(run.raw(), before);
});
