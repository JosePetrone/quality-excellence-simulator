import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { startPilot } from "../scripts/serve-pilot.mjs";
import { provisionPilot } from "../src/pilot-store.mjs";

const playwrightPath = process.env.CODEX_PLAYWRIGHT_CORE;
assert.ok(playwrightPath, "Set CODEX_PLAYWRIGHT_CORE to the playwright-core index.mjs path");
const { chromium } = await import(pathToFileURL(playwrightPath).href);
const directory = await mkdtemp(join(tmpdir(), "qualityedge-sprint-015-"));
const zero = { training: 0, process: 0, complaints: 0, technology: 0, risk: 0 };
const plan = [{ training: 1, complaints: 1 }, { risk: 1 }, { training: 2 }, {}, {}, { technology: 1 }];
const viewport = { width: 1440, height: 1000 };

let browser;
let server;
try {
  const db = join(directory, "session.sqlite");
  const credentials = provisionPilot(db, ["Cedar", "Maple"]);
  server = await startPilot(db, 0);
  const origin = `http://127.0.0.1:${server.address().port}`;
  async function api(key, action, body) {
    const response = await fetch(`${origin}/api/${action}`, {
      method: body ? "POST" : "GET",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: body && JSON.stringify(body),
    });
    assert.equal(response.status, 200, action);
    return response.json();
  }

  browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH ?? "/usr/bin/google-chrome", args: ["--no-sandbox"],
  });
  async function joinTeam(credential) {
    const page = await browser.newPage({ viewport });
    await page.goto(origin);
    await page.locator("#credential").fill(credential);
    await page.locator("#sign-in button").click();
    await page.locator("#session").waitFor();
    return page;
  }

  const [cedar, maple] = await Promise.all([joinTeam(credentials.a), joinTeam(credentials.b)]);
  const explainerFor = (page) => page.locator("#selected-result .result-explainer");
  const cedarExplanation = explainerFor(cedar);
  const quarterPicker = cedar.locator("#results-quarter");

  for (const [index, purchase] of plan.entries()) {
    const quarter = index + 1;
    await api(credentials.a, "submit", { quarter, decision: { ...zero, ...purchase } });
    await api(credentials.b, "submit", { quarter, decision: zero });
    await api(credentials.instructor, "resolve", { quarter });
    const resolved = await api(credentials.a, "session");
    assert.equal(resolved.rounds.length, index);
    if (quarter === 1) assert.equal(await cedarExplanation.count(), 0);
    await api(credentials.instructor, "publish", { quarter });
  }

  for (const page of [cedar, maple]) {
    await page.waitForFunction(() => document.querySelector("#results-quarter").options.length === 6);
  }
  await maple.locator("#results-quarter").selectOption("1");
  assert.equal(await explainerFor(maple).count(), 0);

  await quarterPicker.selectOption("1");
  const satisfaction = cedarExplanation.getByText(/Customer satisfaction.*Published Q1/);
  assert.match(await satisfaction.innerText(), /67\.00 \/ 100.*opening baseline: 70\.00 \/ 100.*Q1 model gives 64\.00 \/ 100.*Q1 complaint management effect omitted/);
  assert.match(await cedarExplanation.innerText(), /Operating profit margin.*6\.00%.*12\.00%.*\$20,000/s);
  assert.match(await cedarExplanation.innerText(), /Employee training.*Bought in Q1, scheduled for Q2.*employee productivity \(2\.00 transactions\/hour vs 2\.00 transactions\/hour\)/s);
  assert.equal(await cedarExplanation.evaluate((section) => section.previousElementSibling.matches(".overview-cards")), true);

  for (const width of [1440, 390]) {
    await cedar.setViewportSize({ width, height: viewport.height });
    assert.equal(await cedarExplanation.evaluate((section) => section.scrollWidth <= section.clientWidth
      && document.documentElement.scrollWidth <= innerWidth), true);
    if (process.env.QUALITYEDGE_SCREENSHOTS_DIR) {
      await cedar.locator("#selected-result").screenshot({
        path: join(process.env.QUALITYEDGE_SCREENSHOTS_DIR, `qualityedge-s015-results-${width}.png`),
      });
    }
  }

  await quarterPicker.selectOption("3");
  const q3 = await cedarExplanation.innerText();
  assert.match(q3, /Employee training[^\n]*Bought in Q3, scheduled for Q4.*Q3 vs published Q2.*employee productivity \(2\.00 transactions\/hour vs 2\.04 transactions\/hour\)/);
  assert.match(q3, /Nonconforming transactions[^\n]*Published Q3: 37,500 PPM.*published Q2: 37,500 PPM.*Q3 model gives 40,000 PPM.*Q2 risk prevention effect omitted/);
  assert.match(q3, /Operating profit margin[^\n]*Published Q3: 8\.50%.*published Q2: 10\.50%.*Q3 model gives 8\.00%.*Q2 risk prevention effect omitted.*Q3 investment purchases cost \$20,000/);
  await quarterPicker.selectOption("4");
  assert.equal(await cedarExplanation.getByText(/employee productivity/i).count(), 0);
  await quarterPicker.selectOption("5");
  assert.equal(await cedarExplanation.count(), 0);
  await quarterPicker.selectOption("6");
  const q6 = await cedarExplanation.innerText();
  assert.match(q6, /Operating profit margin.*10\.00%.*12\.00%.*\$10,000/s);
  assert.doesNotMatch(q6, /Q7|scheduled/);
  await cedar.locator("#sign-out").click();
  assert.equal(await cedarExplanation.count(), 0);
  console.log("Sprint 015 browser acceptance passed: published-quarter comparison, modeled contribution, schedule, costs, team isolation, sign-out cleanup and responsive placement.");
} finally {
  await browser?.close();
  if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  await rm(directory, { recursive: true, force: true });
}
