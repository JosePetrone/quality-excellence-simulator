import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { finalStandings } from "../src/pilot-standings.mjs";

function recordings(version) {
  const html = readFileSync(new URL(`../docs/demo/qualityedge-sprint-${version}-offline.html`, import.meta.url), "utf8");
  return JSON.parse(html.match(/id="offline-data">([\s\S]*?)<\/script>/)[1]).replays;
}

test("all four replay paths retain every 022 snapshot, choice and action", () => {
  const current = recordings("023");
  assert.deepEqual(current, recordings("022"));
  assert.deepEqual(Object.keys(current).sort(), ["foundational-3", "foundational-6", "professional-3", "professional-6"]);
});

test("team snapshots contain only published rounds and standings follow terminal publication", () => {
  const current = recordings("023");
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
