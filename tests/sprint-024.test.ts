import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

function recordings(version) {
  const html = readFileSync(new URL(`../docs/demo/qualityedge-sprint-${version}-offline.html`, import.meta.url), "utf8");
  return JSON.parse(html.match(/id="offline-data">([\s\S]*?)<\/script>/)[1]).replays;
}

test("all four replay paths retain every 023 snapshot, choice and action", () => {
  const current = recordings("024");
  assert.deepEqual(current, recordings("023"));
  assert.deepEqual(Object.keys(current).sort(), ["foundational-3", "foundational-6", "professional-3", "professional-6"]);
});
