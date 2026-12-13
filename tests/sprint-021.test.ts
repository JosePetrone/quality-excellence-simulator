import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { test } from "node:test";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { startPilot } from "../scripts/serve-pilot.mjs";
import { provisionPilot } from "../src/pilot-store.mjs";
import { workbook } from "../src/pilot-workbook.mjs";

function scenarios(version) {
  const url = new URL(`../docs/demo/qualityedge-sprint-${version}-offline.html`, import.meta.url);
  const data = readFileSync(url, "utf8").match(/id="offline-data">([\s\S]*?)<\/script>/);
  assert.ok(data);
  return JSON.parse(data[1]).replays;
}

const current = scenarios("021");
test("all four recordings preserve 020 commands, event order and role-specific publication boundaries", () => {
  assert.equal(Object.keys(current).length, 4);
  assert.deepEqual(current, scenarios("020"));
  for (const { records, states } of Object.values(current)) {
    for (const { snapshots } of records) {
      const published = states[snapshots.instructor].rounds?.filter(round => round.published) ?? [];
      for (const id of ["a", "b"]) {
        assert.deepEqual(states[snapshots[id]].rounds ?? [], published.map(({ quarter, issue, teams }) => {
          const { result, decision } = teams.find(team => team.id === id);
          return { quarter, ...(issue ? { issue } : {}), decision, result };
        }));
      }
    }
  }
});

test("Cedar learning evidence is withheld during Q3 resolution and distinct from earlier decisions", () => {
  const { states, records } = current["professional-6"];
  const pending = records.find(({ snapshots }) => {
    const teacher = states[snapshots.instructor];
    return teacher.quarter === 3 && teacher.phase === "resolved";
  });
  assert.equal(states[pending.snapshots.a].rounds.length, 2);
  const [, q2, q3] = states[records.at(-1).snapshots.a].rounds;
  assert.equal(q2.decision.process, 1);
  assert.ok(q3.result.explanations.includes("applied.process"));
  assert.deepEqual([q2, q3].map(row => row.result.kpis.onTimePercent), [87, 85]);
  assert.deepEqual([q2, q3].map(row => row.result.finances.operatingProfit), [35000, 55000]);
});

test("only an instructor can retrieve the coaching prompts and answers", async () => {
  const directory = mkdtempSync(join(tmpdir(), "qe021-workbook-"));
  const db = join(directory, "local.sqlite");
  const keys = provisionPilot(db, ["Cedar", "Maple"], "configurable");
  const server = await startPilot(db, 0);
  const origin = "http://127.0.0.1:" + server.address().port;
  try {
    for (const [key, status] of [[null, 401], [keys.a, 403], [keys.b, 403], [keys.instructor, 200]]) {
      const response = await fetch(origin + "/api/workbook", { headers: key ? { Authorization: "Bearer " + key } : {} });
      assert.equal(response.status, status);
      if (response.ok) assert.deepEqual(await response.json(), workbook);
      else assert.ok(!(await response.text()).includes(workbook.coverage.question));
    }
    for (const file of ["/", "/pilot-view.js", "/pilot.css", "/pilot-theme.js", "/simulation.ts", "/participant.ts"]) {
      const asset = await (await fetch(origin + file)).text();
      for (const [, question, answer] of workbook.worked) {
        assert.ok(!asset.includes(answer) && !asset.includes(question));
      }
    }
  } finally {
    await new Promise(resolve => server.close(resolve));
    rmSync(directory, { recursive: true, force: true });
  }
});
