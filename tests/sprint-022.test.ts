import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { finalStandings } from "../src/pilot-standings.mjs";

function recordings(version) {
  const html = readFileSync(new URL(`../docs/demo/qualityedge-sprint-${version}-offline.html`, import.meta.url), "utf8");
  return JSON.parse(html.match(/id="offline-data">([\s\S]*?)<\/script>/)[1]).replays;
}

test("all four recordings match 021 and withhold final standings until terminal publication", () => {
  const current = recordings("022");
  assert.deepEqual(current, recordings("021"));
  assert.deepEqual(Object.keys(current).sort(), ["foundational-3", "foundational-6", "professional-3", "professional-6"]);
  for (const [key, { records, states }] of Object.entries(current)) {
    const length = Number(key.at(-1));
    for (const { snapshots } of records) {
      const teacher = states[snapshots.instructor];
      const published = teacher.rounds?.filter(round => round.published) ?? [];
      assert.equal(teacher.phase === "complete", published.length === length);
      assert.deepEqual(teacher.finalStandings, published.length === length ? finalStandings(published) : undefined);
      for (const id of ["a", "b"]) {
        const team = states[snapshots[id]];
        assert.deepEqual(team.finalStandings, teacher.finalStandings);
        assert.deepEqual(team.rounds ?? [], published.map(({ quarter, issue, teams }) => {
          const { decision, result } = teams.find(row => row.id === id);
          return { quarter, ...(issue ? { issue } : {}), decision, result };
        }));
      }
    }
  }
});

test("three quarters distinguish a rounded tie, profit tie-break, shared first, and no eligible team", () => {
  const standings = (extra, profit, cash) => finalStandings([1, 2, 3].map(q => ({
    teams: ["Cedar", "Maple"].map((alias, i) => ({
      alias, result: {
        qes: 80 + (i && q === 3 ? extra : 0),
        finances: { operatingProfit: i ? profit : 0, closingCash: i ? 1 : cash },
      },
    })),
  })));
  const rounded = standings(.01, 0, 1);
  assert.deepEqual(rounded.teams.map(({ alias, qes, rank }) => [alias, qes, rank]), [["Maple", 80, 1], ["Cedar", 80, 2]]);
  assert.equal(standings(0, 1, 1).teams[0].alias, "Maple");
  assert.equal(standings(0, 0, 1).outcome, "shared-winners");
  const none = standings(0, -1, 0);
  assert.equal(none.outcome, "no-winner");
  assert.ok(none.teams.every(team => !team.eligible && team.rank === null));
});
