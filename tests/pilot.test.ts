import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { test, type TestContext } from "node:test";
import { startPilot } from "../scripts/serve-pilot.mjs";
import { provisionPilot, rotateInstructor } from "../src/pilot-store.mjs";
import { finalStandings } from "../src/pilot-standings.mjs";

const zero = { training: 0, process: 0, complaints: 0, technology: 0, risk: 0 };
const teamA = { ...zero, complaints: 3 };
const teamB = { ...zero, training: 1, process: 2, technology: 1, risk: 1 };

function scoredRounds(
  cedar: { qes: number[], profit: number, cash: number },
  maple: { qes: number[], profit: number, cash: number },
) {
  return Array.from({ length: 6 }, (_, index) => ({
    teams: [cedar, maple].map(({ qes, profit, cash }, slot) => ({
      alias: slot === 0 ? "Cedar" : "Maple",
      result: {
        qes: qes[index],
        finances: {
          operatingProfit: index === 0 ? profit + 1 : index === 5 ? -1 : 0,
          closingCash: index === 5 ? cash : 100,
        },
      },
    })),
  }));
}

test("final standings gate winning on positive cash and nonnegative total profit", () => {
  const high = { qes: Array(6).fill(99), profit: 100, cash: 0 };
  const low = { qes: Array(6).fill(60), profit: 0, cash: 1 };
  assert.deepEqual(finalStandings(scoredRounds(high, low)), {
    outcome: "single-winner",
    teams: [
      { alias: "Maple", qes: 60, eligible: true, rank: 1 },
      { alias: "Cedar", qes: 99, eligible: false, rank: null },
    ],
  });
  assert.deepEqual(finalStandings(scoredRounds(high, { ...low, profit: -1 })), {
    outcome: "no-winner",
    teams: [
      { alias: "Cedar", qes: 99, eligible: false, rank: null },
      { alias: "Maple", qes: 60, eligible: false, rank: null },
    ],
  });
});

test("final standings compare exact means before display rounding or profit", () => {
  const cedar = { qes: [80.01, 80, 80, 80, 80, 80], profit: 1, cash: 100 };
  const maple = { qes: Array(6).fill(80), profit: 200, cash: 300 };
  assert.deepEqual(finalStandings(scoredRounds(cedar, maple)), {
    outcome: "single-winner",
    teams: [
      { alias: "Cedar", qes: 80, eligible: true, rank: 1 },
      { alias: "Maple", qes: 80, eligible: true, rank: 2 },
    ],
  });
});

test("equal exact QES averages use total profit and share the win on an exact tie", () => {
  const cedar = { qes: [79, 81, 80, 80, 80, 80], profit: 100, cash: 1000 };
  const maple = { qes: Array(6).fill(80), profit: 150, cash: 150 };
  assert.deepEqual(finalStandings(scoredRounds(cedar, maple)), {
    outcome: "single-winner",
    teams: [
      { alias: "Maple", qes: 80, eligible: true, rank: 1 },
      { alias: "Cedar", qes: 80, eligible: true, rank: 2 },
    ],
  });
  assert.deepEqual(finalStandings(scoredRounds(cedar, { ...maple, profit: 100 })), {
    outcome: "shared-winners",
    teams: [
      { alias: "Cedar", qes: 80, eligible: true, rank: 1 },
      { alias: "Maple", qes: 80, eligible: true, rank: 1 },
    ],
  });
});

async function setup(t: TestContext) {
  const directory = mkdtempSync(join(tmpdir(), "qualityedge-pilot-"));
  const path = join(directory, "pilot.sqlite");
  let server: Awaited<ReturnType<typeof startPilot>> | undefined;
  async function stop() {
    if (!server) return;
    const current = server;
    server = undefined;
    await new Promise<void>((resolve, reject) => {
      current.close((error) => error ? reject(error) : resolve());
    });
  }
  t.after(async () => {
    await stop();
    rmSync(directory, { recursive: true, force: true });
  });
  const credentials = provisionPilot(path, ["Cedar", "Maple"]);
  async function restart() {
    await stop();
    server = await startPilot(path, 0);
  }
  await restart();

  function inspect<T>(read: (db: DatabaseSync) => T): T {
    const db = new DatabaseSync(path);
    try {
      return read(db);
    } finally {
      db.close();
    }
  }
  async function call(credential: string | undefined, route = "session", input?: object) {
    const address = server?.address();
    assert.ok(address && typeof address === "object");
    const headers: Record<string, string> = {};
    if (credential) headers.Authorization = "Bearer " + credential;
    if (input) headers["Content-Type"] = "application/json";
    const response = await fetch("http://127.0.0.1:" + address.port + "/api/" + route, {
      method: input ? "POST" : "GET",
      headers,
      body: input ? JSON.stringify(input) : undefined,
    });
    assert.match(response.headers.get("cache-control") ?? "", /no-store/);
    return { status: response.status, body: await response.json() };
  }
  async function ok(credential: string, route?: string, input?: object) {
    const response = await call(credential, route, input);
    assert.equal(response.status, 200, JSON.stringify(response.body));
    return response.body;
  }
  const origin = () => {
    const address = server?.address();
    assert.ok(address && typeof address === "object");
    return "http://127.0.0.1:" + address.port;
  };
  return { path, credentials, inspect, restart, call, ok, origin };
}

test("provisioning, credential expiry and both rotation paths enforce distinct access", async (t) => {
  const { credentials: { instructor, a, b }, path, inspect, call, ok } = await setup(t);
  assert.equal(new Set([instructor, a, b]).size, 3);
  assert.equal((await call(undefined)).status, 401);
  assert.equal((await call("not-a-valid-credential")).status, 401);
  assert.equal((await ok(instructor)).role, "instructor");
  assert.equal((await ok(a)).alias, "Cedar");
  assert.equal((await ok(b)).alias, "Maple");
  const rows = inspect((db) => db.prepare("SELECT role, digest, expires_at FROM pilot_credentials").all());
  assert.equal(rows.length, 3);
  const now = Date.now();
  for (const row of rows) {
    assert.ok(![instructor, a, b].includes(row.digest as string));
    assert.ok(Number(row.expires_at) > now + 23 * 60 * 60 * 1000);
    assert.ok(Number(row.expires_at) <= now + 24 * 60 * 60 * 1000);
  }
  inspect((db) => db.prepare("UPDATE pilot_credentials SET expires_at = ? WHERE role = 'a'").run(0));
  assert.equal((await call(a)).status, 401);
  const { credential: newB } = await ok(instructor, "rotate-team", { teamId: "b" });
  assert.equal((await call(b)).status, 401);
  assert.equal((await ok(newB)).alias, "Maple");
  const newInstructor = rotateInstructor(path);
  assert.equal((await call(instructor)).status, 401);
  assert.equal((await ok(newInstructor)).role, "instructor");
});

test("team API responses enforce server-side isolation before and after publication", async (t) => {
  const { credentials: { instructor, a, b }, call, ok } = await setup(t);
  for (const [route, input] of [
    ["resolve", { quarter: 1 }],
    ["publish", { quarter: 1 }],
    ["rotate-team", { teamId: "b" }],
  ] as const) {
    assert.equal((await call(a, route, input)).status, 403);
  }
  assert.ok([400, 404].includes((await call(a, "session?teamId=b")).status));
  assert.equal((await call(a, "submit", { quarter: 1, teamId: "b", decision: teamA })).status, 400);
  assert.equal((await ok(b)).decision, null);
  await ok(a, "submit", { quarter: 1, decision: teamA });
  await ok(b, "submit", { quarter: 1, decision: teamB });
  const resolved = await ok(instructor, "resolve", { quarter: 1 });
  assert.equal(resolved.rounds[0].teams.length, 2);
  assert.deepEqual(resolved.rounds[0].teams[0].decision, teamA);
  assert.deepEqual(resolved.rounds[0].teams[1].decision, teamB);
  const [aResult, bResult] = resolved.rounds[0].teams.map(({ result }) => result);
  assert.notEqual(aResult.qes, bResult.qes);
  const parties = [[a, teamA, aResult], [b, teamB, bResult]];
  for (const [credential, decision] of parties) {
    const snapshot = await ok(credential);
    assert.deepEqual(Object.keys(snapshot).sort(), ["alias", "budget", "decision", "phase", "published", "quarter", "role", "rounds"]);
    assert.deepEqual(snapshot.decision, decision);
    assert.deepEqual(snapshot.budget, { cash: 100_000, authority: 50_000 });
    assert.deepEqual(snapshot.rounds, []);
    assert.deepEqual(snapshot.published, []);
  }
  await ok(instructor, "publish", { quarter: 1 });
  for (const [credential, decision, result] of parties) {
    const snapshot = await ok(credential);
    assert.deepEqual(Object.keys(snapshot).sort(), ["alias", "budget", "decision", "phase", "published", "quarter", "role", "rounds"]);
    assert.deepEqual(snapshot.rounds, [{ quarter: 1, decision, result }]);
    assert.deepEqual(snapshot.published, [{
      quarter: 1,
      teams: [{ alias: "Cedar", qes: aResult.qes }, { alias: "Maple", qes: bResult.qes }],
    }]);
  }
});

test("validation, immutable decisions and concurrent commands progress each team once", async (t) => {
  const { credentials: { instructor, a, b }, inspect, call, ok } = await setup(t);
  assert.deepEqual((await ok(a)).budget, { cash: 100_000, authority: 50_000 });
  assert.equal((await call(a, "submit", { quarter: 1, decision: { ...zero, training: 5, process: 1 } })).status, 400);
  assert.equal((await call(a, "submit", { quarter: 1, decision: { training: 0 } })).status, 400);
  assert.equal((await ok(a)).decision, null);
  assert.equal((await call(instructor, "publish", { quarter: 1 })).status, 409);
  await ok(a, "submit", { quarter: 1, decision: teamA });
  assert.ok([200, 409].includes((await call(a, "submit", { quarter: 1, decision: teamA })).status));
  assert.equal((await call(a, "submit", { quarter: 1, decision: zero })).status, 409);
  assert.deepEqual((await ok(a)).decision, teamA);
  assert.equal((await call(instructor, "resolve", { quarter: 1 })).status, 409);
  await ok(b, "submit", { quarter: 1, decision: teamB });
  const resolutions = await Promise.all([
    call(instructor, "resolve", { quarter: 1 }),
    call(instructor, "resolve", { quarter: 1 }),
  ]);
  assert.deepEqual(resolutions.map(({ status }) => status).sort(), [200, 409]);
  const state = inspect((db) => JSON.parse(db.prepare("SELECT state FROM pilot_session").get()?.state as string));
  assert.equal(state.rounds.length, 1);
  assert.equal(state.rounds[0].quarter, 1);
  assert.equal(state.rounds[0].teams.length, 2);
  assert.deepEqual(state.teams.map(({ state }) => state.nextQuarter), [2, 2]);
  await ok(instructor, "publish", { quarter: 1 });
  const after = await ok(b);
  assert.equal(after.quarter, 2);
  assert.equal((await call(instructor, "publish", { quarter: 1 })).status, 409);
  assert.equal((await call(a, "submit", { quarter: 1, decision: zero })).status, 409);
  assert.equal((await call(instructor, "resolve", { quarter: 1 })).status, 409);
  assert.deepEqual(await ok(b), after);
  await ok(a, "submit", { quarter: 2, decision: zero });
  await ok(b, "submit", { quarter: 2, decision: zero });
  const q2 = (await ok(instructor, "resolve", { quarter: 2 })).rounds[1].teams[1].result;
  assert.equal(q2.finances.closingCash, 175_000);
  assert.equal(q2.kpis.onTimePercent, 91);
  assert.equal(q2.qes, 79.41);
});

test("restart retains lone acceptance, resolved protection, published history and terminal quarter", async (t) => {
  const { credentials: { instructor, a, b }, inspect, restart, call, ok } = await setup(t);
  async function rejectCorruptCheckpoint(jsonPath: string) {
    const checkpoint = inspect((db) => {
      const row = db.prepare("SELECT state FROM pilot_session WHERE id = 1").get();
      assert.equal(typeof row?.state, "string");
      db.prepare("UPDATE pilot_session SET state = json_remove(state, ?) WHERE id = 1").run(jsonPath);
      return row!.state;
    });
    try {
      await assert.rejects(restart(), /Unreadable or unsupported pilot state/);
    } finally {
      inspect((db) => db.prepare("UPDATE pilot_session SET state = ? WHERE id = 1").run(checkpoint));
    }
    await restart();
  }

  await ok(a, "submit", { quarter: 1, decision: teamA });
  await rejectCorruptCheckpoint("$.teams[0].decision");
  assert.deepEqual((await ok(a)).decision, teamA);
  assert.equal((await ok(b)).decision, null);
  assert.equal((await call(instructor, "resolve", { quarter: 1 })).status, 409);
  await ok(b, "submit", { quarter: 1, decision: teamB });
  const resolved = await ok(instructor, "resolve", { quarter: 1 });
  await rejectCorruptCheckpoint("$.teams[1].state.pending");
  await rejectCorruptCheckpoint("$.rounds[0].teams[1].result.finances");
  assert.deepEqual(await ok(instructor), resolved);
  assert.deepEqual((await ok(a)).rounds, []);
  assert.deepEqual((await ok(b)).published, []);
  await ok(instructor, "publish", { quarter: 1 });
  const afterRelease = await ok(b);
  await restart();
  assert.deepEqual(await ok(b), afterRelease);
  assert.equal(Object.hasOwn(afterRelease, "finalStandings"), false);
  assert.equal(afterRelease.quarter, 2);
  assert.equal(afterRelease.published.length, 1);
  for (let quarter = 2; quarter <= 6; quarter++) {
    const beforeQ6 = quarter === 6 ? [await ok(a), await ok(b)] : [];
    await ok(a, "submit", { quarter, decision: zero });
    await ok(b, "submit", { quarter, decision: zero });
    const snapshot = await ok(instructor, "resolve", { quarter });
    if (quarter === 2) {
      const q2 = snapshot.rounds[1].teams[1].result;
      assert.equal(q2.finances.closingCash, 175_000);
      assert.equal(q2.kpis.onTimePercent, 91);
      assert.equal(q2.qes, 79.41);
    }
    if (quarter === 6) {
      assert.equal(Object.hasOwn(snapshot, "finalStandings"), false);
      const [cedarQ6, mapleQ6] = snapshot.rounds[5].teams;
      assert.notEqual(cedarQ6.result.finances.closingCash, mapleQ6.result.finances.closingCash);
      for (const [index, team] of [a, b].entries()) {
        const waiting = await ok(team);
        assert.equal(Object.hasOwn(waiting, "finalStandings"), false);
        assert.equal(beforeQ6[index].rounds.length, 5);
        assert.deepEqual(waiting.rounds, beforeQ6[index].rounds);
        assert.deepEqual(waiting.published, beforeQ6[index].published);
      }
      await restart();
      for (const role of [instructor, a, b]) {
        assert.equal(Object.hasOwn(await ok(role), "finalStandings"), false);
      }
    }
    await ok(instructor, "publish", { quarter });
  }
  const complete = await ok(b);
  assert.equal(complete.phase, "complete");
  assert.equal(complete.quarter, 6);
  assert.equal(complete.budget, null);
  assert.deepEqual(complete.published.map(({ quarter }) => quarter), [1, 2, 3, 4, 5, 6]);
  const expected = {
    outcome: "single-winner",
    teams: [
      { alias: "Maple", qes: 67.26, eligible: true, rank: 1 },
      { alias: "Cedar", qes: 66.44, eligible: true, rank: 2 },
    ],
  };
  const finishedInstructor = await ok(instructor);
  const cedar = await ok(a);
  for (const view of [finishedInstructor, cedar, complete]) {
    assert.deepEqual(view.finalStandings, expected);
  }
  for (const [view, slot] of [[cedar, 0], [complete, 1]] as const) {
    assert.deepEqual(Object.keys(view).sort(), [
      "alias", "budget", "decision", "finalStandings", "phase", "published", "quarter", "role", "rounds",
    ]);
    assert.deepEqual(view.rounds, finishedInstructor.rounds.map(({ quarter, teams }) => ({
      quarter, decision: teams[slot].decision, result: teams[slot].result,
    })));
    assert.deepEqual(view.published, finishedInstructor.rounds.map(({ quarter, teams }) => ({
      quarter, teams: teams.map(({ alias, result }) => ({ alias, qes: result.qes })),
    })));
  }
  await restart();
  assert.deepEqual(await ok(instructor), finishedInstructor);
  assert.deepEqual(await ok(a), cedar);
  assert.deepEqual(await ok(b), complete);
  for (const invalid of [undefined, "invalid"]) {
    const denied = await call(invalid);
    assert.equal(denied.status, 401);
    assert.equal(Object.hasOwn(denied.body, "finalStandings"), false);
  }
  assert.equal((await call(b, "submit", { quarter: 7, decision: zero })).status, 409);
});

test("database failure after a resolution write rolls back all state before a clean retry", async (t) => {
  const { credentials: { instructor, a, b }, inspect, call, ok } = await setup(t);
  await ok(a, "submit", { quarter: 1, decision: teamA });
  await ok(b, "submit", { quarter: 1, decision: teamB });
  const before = await ok(instructor);
  inspect((db) => db.exec(`
    CREATE TRIGGER reject_resolution AFTER UPDATE ON pilot_session
    BEGIN
      SELECT RAISE(ABORT, 'injected transaction failure');
    END;
  `));
  assert.equal((await call(instructor, "resolve", { quarter: 1 })).status, 500);
  assert.deepEqual(await ok(instructor), before);
  assert.deepEqual((await ok(b)).rounds, []);
  inspect((db) => db.exec("DROP TRIGGER reject_resolution"));
  const recovered = await ok(instructor, "resolve", { quarter: 1 });
  assert.equal(recovered.phase, "resolved");
  assert.equal(recovered.rounds.length, 1);
  assert.equal(recovered.rounds[0].teams.length, 2);
});

test("workbook answers reach only a current instructor through the private API", async (t) => {
  const { credentials, path, call, ok, origin } = await setup(t);
  const marker = "What happens to each cell if you move one more shift?";
  const workbook = await ok(credentials.instructor, "workbook");
  assert.equal(workbook.coverage.question, marker);
  assert.deepEqual(workbook.coverage.examples.map(([, rows]) => rows.map((row) => row[3])), [
    ["81%", "83%", "84%"], ["83%", "84%", "83%"],
  ]);
  for (const credential of [undefined, "x".repeat(43)]) {
    assert.equal((await call(credential, "workbook")).status, 401);
  }
  for (const team of [credentials.a, credentials.b]) {
    assert.equal((await call(team, "workbook")).status, 403);
    assert.ok(!JSON.stringify(await ok(team)).includes(marker));
  }
  for (const asset of ["/", "/pilot.css", "/pilot-view.js", "/participant.ts", "/simulation.ts"]) {
    const response = await fetch(origin() + asset);
    assert.equal(response.status, 200, asset);
    assert.ok(!(await response.text()).includes(marker), asset);
  }
  for (const asset of ["/pilot-workbook.mjs", "/src/pilot-workbook.mjs", "/docs/INSTRUCTOR_WORKBOOK.md"]) {
    assert.equal((await fetch(origin() + asset)).status, 404, asset);
  }
  const replacement = rotateInstructor(path);
  assert.equal((await call(credentials.instructor, "workbook")).status, 401);
  assert.equal((await ok(replacement, "workbook")).coverage.question, marker);
});
