import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { test, type TestContext } from "node:test";
import { startPilot } from "../scripts/serve-pilot.mjs";
import { openPilot, provisionPilot } from "../src/pilot-store.mjs";
import { initialTeamState, resolveQuarter, TARGETED_RULESET_VERSION } from "../src/simulation.ts";

const blocks = { training: 0, process: 0, complaints: 0, technology: 0, risk: 0 };
const zero = { ...blocks, trainingFocus: null, trainingDirection: null, transferShifts: 0 };
const opening = { kind: "opening-disruption" } as const;
const normal = { kind: "normal" } as const;
const surge = { kind: "demand-surge" } as const;
const quality = { kind: "quality-problem" } as const;
const shortageA = { kind: "staffing-shortage", cell: "a" } as const;
const shortageB = { kind: "staffing-shortage", cell: "b" } as const;
const start = () => initialTeamState(TARGETED_RULESET_VERSION);
type Issue = typeof opening | typeof normal | typeof surge | typeof quality | typeof shortageA | typeof shortageB;
type State = ReturnType<typeof start>;

function trained(direction: "a-to-b" | "b-to-a", training = 2) {
  return { ...zero, training, trainingFocus: "cross-training", trainingDirection: direction };
}
function run(state: State, decision: unknown, issue: Issue) {
  const outcome = resolveQuarter(state, decision, issue);
  assert.equal(outcome.ok, true, JSON.stringify(outcome));
  if (!outcome.ok) throw new Error("Expected a valid decision");
  return outcome;
}
function metrics(outcome: ReturnType<typeof run>) {
  const { onTimePercent, nonconformingPpm, transactionsPerHour } = outcome.result.kpis;
  return [onTimePercent, nonconformingPpm, transactionsPerHour];
}

test("focus affects one direct measure in the following quarter and incurs cost in the purchase quarter", () => {
  const baselineQ1 = run(start(), zero, opening);
  for (const [focus, expected] of [
    ["standard-work", [86, 40000, 2]],
    ["error-prevention", [85, 37500, 2]],
    ["tools-workflow", [85, 40000, 2.04]],
  ] as const) {
    const bought = run(start(), { ...zero, training: 1, trainingFocus: focus }, opening);
    assert.deepEqual(metrics(bought), metrics(baselineQ1));
    assert.equal(bought.result.finances.improvementSpend, 10000);
    const effect = run(bought.nextState, zero, normal);
    assert.deepEqual(metrics(effect), expected);
    assert.equal(effect.result.finances.improvementSpend, 0);
    assert.deepEqual(metrics(run(effect.nextState, zero, normal)), [85, 40000, 2]);
  }
  const bought = run(start(), trained("a-to-b"), opening);
  assert.equal(bought.result.finances.improvementSpend, 20000);
  assert.deepEqual(metrics(run(bought.nextState, zero, normal)), [85, 40000, 2]);
  let beforeFinal = baselineQ1.nextState;
  for (let quarter = 2; quarter < 6; quarter++) beforeFinal = run(beforeFinal, zero, normal).nextState;
  const final = run(beforeFinal, trained("b-to-a"), normal);
  assert.equal(final.result.finances.improvementSpend, 20000);
  assert.deepEqual(metrics(final), [85, 40000, 2]);
  assert.equal(resolveQuarter(final.nextState, zero, shortageA).ok, false);
});

test("targeted rules reject malformed decisions, inactive metadata, over-cap training and wrong-quarter issues", () => {
  for (const decision of [
    blocks, { ...zero, extra: true }, { ...zero, training: 1 }, { ...zero, trainingFocus: "standard-work" },
    { ...zero, training: 1, trainingFocus: "wrong-focus" },
    { ...zero, training: 1, trainingFocus: ["standard-work"] },
    { ...zero, training: 1, trainingFocus: "standard-work", trainingDirection: "a-to-b" },
    { ...zero, training: 1, trainingFocus: "cross-training" }, trained("a-to-b", 3),
    trained("b-to-a", 1.5), { ...zero, transferShifts: -1 }, { ...zero, transferShifts: 0.5 },
  ]) assert.equal(resolveQuarter(start(), decision, opening).ok, false, JSON.stringify(decision));
  assert.equal(resolveQuarter(start(), zero, normal).ok, false);
  assert.equal(resolveQuarter(run(start(), zero, opening).nextState, zero, opening).ok, false);
});

test("locked issues produce distinct direct KPI deltas against the same normal quarter", () => {
  const q2 = run(start(), zero, opening).nextState;
  const baseline = run(q2, zero, normal);
  const demand = run(q2, zero, surge);
  const defects = run(q2, zero, quality);
  assert.deepEqual(metrics(baseline), [85, 40000, 2]);
  assert.deepEqual(metrics(demand), [82, 40000, 2]);
  assert.deepEqual(metrics(defects), [85, 47500, 2]);
  assert.equal(defects.result.finances.poorQualityCost, 47500);
  assert.equal(defects.result.finances.operatingProfit, 52500);
  assert.equal(demand.result.finances.poorQualityCost, baseline.result.finances.poorQualityCost);
  assert.equal(demand.result.kpis.satisfaction, 67);
  assert.equal(defects.result.kpis.satisfaction, 68.5);
});

test("both staffing directions apply weighted uncovered shifts and reject unsupported transfers", () => {
  const q2 = run(start(), zero, opening).nextState;
  for (const [direction, matching, mismatched, delivery] of [
    ["a-to-b", shortageB, shortageA, [81, 83, 84]],
    ["b-to-a", shortageA, shortageB, [83, 84, 83]],
  ] as const) {
    const purchased = run(q2, trained(direction), normal);
    assert.equal(purchased.result.finances.improvementSpend, 20000);
    assert.equal(resolveQuarter(q2, { ...trained(direction), transferShifts: 1 }, matching).ok, false);
    for (const transferShifts of [0, 1, 2]) {
      const { result } = run(purchased.nextState, { ...zero, transferShifts }, matching);
      assert.equal(result.kpis.onTimePercent, delivery[transferShifts]);
      const receiver = 2 - transferShifts;
      const donor = Math.max(0, transferShifts - 1);
      assert.deepEqual(result.staffing?.shortfalls, direction === "a-to-b"
        ? { a: donor, b: receiver } : { a: receiver, b: donor });
      assert.equal(result.kpis.nonconformingPpm, 40000);
      assert.equal(result.kpis.transactionsPerHour, 2);
      assert.equal(result.finances.operatingProfit, 60000);
    }
    for (const issue of [normal, mismatched]) {
      assert.equal(resolveQuarter(purchased.nextState, { ...zero, transferShifts: 1 }, issue).ok, false);
    }
    assert.equal(resolveQuarter(purchased.nextState, { ...zero, transferShifts: 3 }, matching).ok, false);
    const one = run(q2, trained(direction, 1), normal).nextState;
    assert.equal(run(one, { ...zero, transferShifts: 1 }, matching).result.kpis.onTimePercent, delivery[1]);
    assert.equal(resolveQuarter(one, { ...zero, transferShifts: 2 }, matching).ok, false);
    const expired = run(purchased.nextState, zero, matching).nextState;
    assert.equal(resolveQuarter(expired, { ...zero, transferShifts: 1 }, matching).ok, false);
  }
  const coach = readFileSync(new URL("../docs/INSTRUCTOR_WORKBOOK.md", import.meta.url), "utf8");
  for (const rate of [81, 83, 84]) assert.match(coach, new RegExp(`\\b${rate}(?:\\.00)?%`));
  const runbook = readFileSync(new URL("../docs/FACILITATED_REHEARSAL.md", import.meta.url), "utf8");
  assert.match(runbook, /INSTRUCTOR_WORKBOOK\.md/);
});

function fixture(t: TestContext, version?: string) {
  const directory = mkdtempSync(join(tmpdir(), "qualityedge-s016-"));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const path = join(directory, "pilot.sqlite");
  const credentials = provisionPilot(path, ["Cedar", "Maple"], version);
  function db<T>(action: (db: DatabaseSync) => T): T {
    const handle = new DatabaseSync(path);
    try {
      return action(handle);
    } finally {
      handle.close();
    }
  }
  function saved() {
    return db((handle) => JSON.parse(String(handle.prepare("SELECT state FROM pilot_session").get()?.state)));
  }
  function replace(state: unknown) {
    db((handle) => handle.prepare("UPDATE pilot_session SET state = ?").run(JSON.stringify(state)));
  }
  return { path, credentials, db, saved, replace };
}

async function httpFixture(t: TestContext) {
  const pilot = fixture(t, TARGETED_RULESET_VERSION);
  const server = await startPilot(pilot.path, 0);
  t.after(() => new Promise<void>((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));
  const address = server.address();
  assert.ok(address && typeof address === "object");
  async function call(role: keyof typeof pilot.credentials, route = "session", body?: object, status: number | null = 200) {
    const response = await fetch(`http://127.0.0.1:${address.port}/api/${route}`, {
      method: body ? "POST" : "GET",
      headers: { Authorization: `Bearer ${pilot.credentials[role]}`, "Content-Type": "application/json" },
      body: body && JSON.stringify(body),
    });
    const data = await response.json();
    if (status === null) return { status: response.status, data };
    assert.equal(response.status, status, `${role} ${route}: ${JSON.stringify(data)}`);
    return data;
  }
  return { ...pilot, call };
}

test("only the instructor can atomically lock the explicit next issue, shared by both teams", async (t) => {
  const { call, saved } = await httpFixture(t);
  assert.deepEqual((await call("a")).issue, opening);
  assert.deepEqual((await call("b")).issue, opening);
  await call("instructor", "publish", { quarter: 1, nextIssue: normal }, 409);
  for (const [index, nextIssue] of [normal, shortageB, surge, quality, normal, undefined].entries()) {
    const quarter = index + 1;
    const decision = quarter === 2 ? trained("a-to-b") : zero;
    await call("instructor", "submit", { quarter, decision }, 403);
    await call("a", "submit", { quarter, decision });
    await call("a", "submit", { quarter, decision });
    if (quarter === 2) {
      await call("a", "submit", { quarter, decision: trained("b-to-a") }, 409);
      assert.equal((await call("b")).decision, null);
    }
    await call("b", "submit", { quarter, decision: zero });
    await call("instructor", "resolve", { quarter });
    const before = saved();
    const team = await call("a");
    assert.equal(team.rounds.length, index);
    assert.equal(Object.hasOwn(team, "nextIssue"), false);
    assert.equal(Object.hasOwn(team, "finalStandings"), false);
    await call("a", "publish", { quarter, nextIssue: normal }, 403);
    if (nextIssue) {
      await call("instructor", "publish", { quarter }, 400);
      for (const malformed of [opening, { kind: "staffing-shortage" }, { kind: "normal", cell: "b" }, { kind: "unknown" }]) {
        await call("instructor", "publish", { quarter, nextIssue: malformed }, 400);
      }
    } else {
      await call("instructor", "publish", { quarter, nextIssue: normal }, 400);
    }
    assert.deepEqual(saved(), before);
    const input = nextIssue ? { quarter, nextIssue } : { quarter };
    const replies = await Promise.all([
      call("instructor", "publish", input, null),
      call("instructor", "publish", input, null),
    ]);
    assert.deepEqual(replies.map(({ status }) => status).sort(), [200, 409]);
    const published = replies.find(({ status }) => status === 200).data;
    const [a, b] = await Promise.all([call("a"), call("b")]);
    assert.equal(a.rounds.length, quarter);
    assert.equal(b.rounds.length, quarter);
    assert.deepEqual(a.published, b.published);
    if (nextIssue) {
      assert.deepEqual(a.issue, nextIssue);
      assert.deepEqual(b.issue, nextIssue);
      assert.equal(a.phase, "open");
      assert.equal(b.phase, "open");
    } else {
      assert.equal(a.phase, "complete");
      assert.equal(b.phase, "complete");
      assert.deepEqual(a.finalStandings, published.finalStandings);
      assert.deepEqual(b.finalStandings, published.finalStandings);
    }
  }
});

test("reopening validates replayed rounds, active issues and outstanding decisions independently", (t) => {
  const { path, credentials: { instructor, a, b }, saved, replace } = fixture(t, TARGETED_RULESET_VERSION);
  const command = (store: ReturnType<typeof openPilot>, key: string, action: string, body: object) => store.command(key, action, body);
  let pilot = openPilot(path);
  try {
    for (const [quarter, nextIssue] of [[1, normal], [2, shortageB]] as const) {
      command(pilot, a, "submit", { quarter, decision: quarter === 2 ? trained("a-to-b") : zero });
      command(pilot, b, "submit", { quarter, decision: zero });
      command(pilot, instructor, "resolve", { quarter });
      command(pilot, instructor, "publish", { quarter, nextIssue });
    }
    command(pilot, a, "submit", { quarter: 3, decision: { ...zero, transferShifts: 2 } });
  } finally {
    pilot.close();
  }
  const outstanding = saved();
  const rejected = (original: any, change: (checkpoint: any) => void) => {
    const modified = structuredClone(original);
    change(modified);
    replace(modified);
    assert.throws(() => openPilot(path));
    replace(original);
  };
  rejected(outstanding, (state) => { state.teams[0].decision.transferShifts = 3; });
  pilot = openPilot(path);
  try {
    const reconnected = pilot.read(a);
    assert.deepEqual(reconnected.issue, shortageB);
    assert.equal(reconnected.decision.transferShifts, 2);
    assert.equal(pilot.read(b).decision, null);
    command(pilot, b, "submit", { quarter: 3, decision: zero });
    command(pilot, instructor, "resolve", { quarter: 3 });
  } finally {
    pilot.close();
  }
  const resolved = saved();
  assert.equal(resolved.rounds[2].teams[0].result.kpis.onTimePercent, 84);
  assert.equal(resolved.rounds[2].teams[1].result.kpis.onTimePercent, 81);
  rejected(resolved, (state) => { state.rounds[1].issue = surge; });
  rejected(resolved, (state) => { state.issue = shortageA; });
  pilot = openPilot(path);
  try {
    const reopened = pilot.read(instructor);
    assert.deepEqual(reopened.rounds, resolved.rounds);
    assert.equal(pilot.read(a).rounds.length, 2);
    for (let quarter = 3; quarter <= 6; quarter++) {
      if (quarter > 3) {
        command(pilot, a, "submit", { quarter, decision: zero });
        command(pilot, b, "submit", { quarter, decision: zero });
        command(pilot, instructor, "resolve", { quarter });
      }
      command(pilot, instructor, "publish", quarter < 6 ? { quarter, nextIssue: normal } : { quarter });
    }
  } finally {
    pilot.close();
  }
  rejected(saved(), (state) => { state.issue = surge; });
});

test("failed publish leaves both release and next issue uncommitted, and a retry can lock both", async (t) => {
  const { call, db, saved } = await httpFixture(t);
  await call("a", "submit", { quarter: 1, decision: zero });
  await call("b", "submit", { quarter: 1, decision: zero });
  await call("instructor", "resolve", { quarter: 1 });
  const before = saved();
  db((handle) => handle.exec(`
    CREATE TRIGGER reject_publish AFTER UPDATE ON pilot_session
    BEGIN
      SELECT RAISE(ABORT, 'injected transaction failure');
    END;
  `));
  await call("instructor", "publish", { quarter: 1, nextIssue: shortageB }, 500);
  assert.deepEqual(saved(), before);
  assert.equal((await call("a")).rounds.length, 0);
  db((handle) => handle.exec("DROP TRIGGER reject_publish"));
  const opened = await call("instructor", "publish", { quarter: 1, nextIssue: shortageA });
  assert.equal(opened.phase, "open");
  assert.deepEqual((await call("a")).issue, shortageA);
  assert.equal((await call("b")).rounds.length, 1);
});

test("a persisted pre-change v1 checkpoint reopens, remains private, and progresses using the old commands", (t) => {
  const { path, credentials: { instructor, a, b }, replace, saved } = fixture(t);
  const oldResult = {
    rulesetVersion: "professional-pilot-v1",
    quarter: 1,
    operations: { transactions: 10000, onTime: 8100, nonconforming: 500, laborHours: 5000 },
    finances: { revenue: 500000, baseExpense: 400000, poorQualityCost: 50000, improvementSpend: 0,
      operatingProfit: 50000, openingCash: 100000, closingCash: 150000, availableAllowance: 50000, closingAllowance: 50000 },
    kpis: { satisfaction: 64, operatingMarginPercent: 10, onTimePercent: 81,
      nonconformingPpm: 50000, poorQualityCost: 50000, transactionsPerHour: 2 },
    normalizedScores: { satisfaction: 64, operatingMargin: 50, onTime: 81, nonconformingPpm: 50, poorQualityCost: 50, productivity: 80 },
    qes: 61.15,
    explanations: ["disruption.service-delay"],
  };
  const teams = [{ id: "a", alias: "Cedar" }, { id: "b", alias: "Maple" }];
  const checkpoint = {
    version: 1, rulesetVersion: "professional-pilot-v1", quarter: 1, phase: "resolved",
    teams: teams.map((team) => ({ ...team, decision: blocks, state: {
      nextQuarter: 2, cash: 150000, carriedAllowance: 50000, pending: { training: 0, process: 0, technology: 0, risk: 0 },
    } })),
    rounds: [{ quarter: 1, published: false, teams: teams.map((team) => ({ ...team, decision: blocks, result: oldResult })) }],
  };
  replace(checkpoint);
  const pilot = openPilot(path);
  try {
    assert.deepEqual(saved(), checkpoint);
    assert.deepEqual(pilot.read(a).rounds, []);
    assert.deepEqual(pilot.read(instructor).rounds, checkpoint.rounds);
    assert.throws(() => pilot.command(instructor, "publish", { quarter: 1, nextIssue: normal }));
    pilot.command(instructor, "publish", { quarter: 1 });
    assert.deepEqual(pilot.read(b).rounds, [{ quarter: 1, decision: blocks, result: oldResult }]);
    assert.equal(Object.hasOwn(pilot.read(b), "issue"), false);
    assert.equal(Object.hasOwn(saved(), "issue"), false);
    assert.equal(pilot.command(a, "submit", { quarter: 2, decision: blocks }).quarter, 2);
  } finally {
    pilot.close();
  }
});
