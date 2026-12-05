import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { startPilot } from "../scripts/serve-pilot.mjs";
import { provisionPilot } from "../src/pilot-store.mjs";
import { initialTeamState, resolveQuarter } from "../src/simulation.ts";

const playwrightPath = process.env.CODEX_PLAYWRIGHT_CORE;
assert.ok(playwrightPath, "Set CODEX_PLAYWRIGHT_CORE to the playwright-core index.mjs path");
const { chromium } = await import(pathToFileURL(playwrightPath).href);
const directory = await mkdtemp(join(tmpdir(), "qualityedge-sprint-011-"));
const categories = ["training", "process", "complaints", "technology", "risk"];
const allocation = (...counts) => Object.fromEntries(categories.map((name, index) => [name, counts[index] ?? 0]));
const money = (value) => dollars.format(value);
const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const fixed = (value) => value.toFixed(2);
const percent = (value) => `${fixed(value)}%`;
const locale = (value) => value.toLocaleString("en-US");
const score = (value) => `${fixed(value)} / 100`;
const ppm = (value) => `${locale(value)} PPM`;
const productivity = (value) => `${fixed(value)} transactions/hour`;
const metrics = [
  ["QES", ({ qes }) => qes, score, fixed],
  ["On-time delivery", ({ kpis }) => kpis.onTimePercent, percent],
  ["Customer satisfaction", ({ kpis }) => kpis.satisfaction, score, fixed],
  ["Operating profit", ({ finances }) => finances.operatingProfit, money],
  ["Nonconforming transactions", ({ kpis }) => kpis.nonconformingPpm, ppm, locale],
  ["Cost of poor quality", ({ kpis }) => kpis.poorQualityCost, money],
  ["Employee productivity", ({ kpis }) => kpis.transactionsPerHour, productivity, fixed],
  ["Operating profit margin", ({ kpis }) => kpis.operatingMarginPercent, percent],
];

const q1Table = (page) => page.getByRole("table", { name: "Q1 outcome breakdown" });
const charts = (page) => page.locator(".debrief-chart");
const descriptions = (page) => page.locator(".previous-allocation:not([hidden])");

async function signIn(page, credential) {
  await page.locator("#credential").fill(credential);
  await page.locator("#sign-in button").click();
  await page.locator("#session").waitFor({ state: "visible" });
}

async function screenshot(locator, filename) {
  if (process.env.QUALITYEDGE_SCREENSHOTS_DIR) {
    await locator.screenshot({ path: join(process.env.QUALITYEDGE_SCREENSHOTS_DIR, filename) });
  }
}

async function checkQ1(page, { decision, result }, satisfaction, margin, spend) {
  assert.deepEqual(result, resolveQuarter(initialTeamState(), decision).result);
  assert.equal(result.finances.improvementSpend, spend);
  await q1Table(page).waitFor({ state: "visible" });
  const rows = await q1Table(page).locator("tbody tr").evaluateAll((elements) =>
    elements.map((row) => [...row.cells].map((cell) => cell.textContent)));
  const opposite = "No immediate investment benefit.";
  const effect = decision.complaints ? `${decision.complaints} block${decision.complaints === 1 ? "" : "s"} in complaint management · ${fixed(satisfaction - 64)} points above the disruption-only score.` : opposite;
  const cost = spend ? `${money(spend)} spent in Q1 · ${fixed(margin - 10)} percentage points from the disruption-only margin.` : "No immediate investment cost or benefit.";
  assert.deepEqual(rows, [
    ["On-time delivery", "85.00%", "81.00%", opposite, "81.00%"],
    ["Customer satisfaction", "70.00 / 100", "64.00 / 100", effect, score(satisfaction)],
    ["Nonconforming transactions", "40,000 PPM", "50,000 PPM", opposite, "50,000 PPM"],
    ["Cost of poor quality", "$40,000", "$50,000", opposite, "$50,000"],
    ["Employee productivity", "2.00 transactions/hour", "2.00 transactions/hour", opposite, "2.00 transactions/hour"],
    ["Operating profit margin", "12.00%", "10.00%", cost, percent(margin)],
  ]);
  const review = await page.locator("#selected-result").innerText();
  if (result.explanations.some((id) => id.startsWith("scheduled."))) {
    assert.match(review, /purchased in Q1\. Their operational effects are scheduled for Q2\. The spending is included in Q1 margin/);
  } else {
    assert.doesNotMatch(review, /Their operational effects are scheduled/);
  }
}

async function checkPrevious(page, quarter, decision) {
  await page.getByText(`Quarter ${quarter + 1} of 6 · Open for decisions`, { exact: true }).waitFor();
  const expected = categories.map((name) => `${decision[name]} block${decision[name] === 1 ? "" : "s"}`);
  assert.deepEqual(await page.locator(".allocation-headings span").allTextContents(),
    ["Investment", `Q${quarter} published`, `Q${quarter + 1} current`]);
  assert.deepEqual(await descriptions(page).allTextContents(), expected);
  for (const [index, name] of categories.entries()) {
    assert.equal(await page.locator(`#${name}`).getAttribute("aria-describedby"), `previous-allocation-heading previous-${name}`);
    assert.equal(await page.locator(`#previous-${name}`).innerText(), expected[index]);
  }
}

async function checkCharts(instructor, rounds) {
  const teams = rounds[0].teams;
  const quarters = rounds.map(({ quarter }) => quarter);
  assert.deepEqual(quarters, [1, 2, 3, 4, 5, 6]);
  await charts(instructor).first().waitFor();
  assert.equal(await charts(instructor).count(), 8);
  let checked = 0;
  let verifiedFlat = false;
  let verifiedNegative = false;
  for (const [metricIndex, [label, value, format, tableFormat = format]] of metrics.entries()) {
    const chart = charts(instructor).nth(metricIndex);
    const caption = label === "Employee productivity" ? `${label} transactions/hour` : label;
    assert.equal(await chart.locator("figcaption").innerText(), caption);
    assert.ok(await chart.locator("svg text").evaluateAll((labels) => labels.every((label) => {
      const bounds = label.ownerSVGElement.getBoundingClientRect();
      const text = label.getBoundingClientRect();
      return text.left >= bounds.left && text.right <= bounds.right;
    })));
    assert.deepEqual(await chart.locator("svg text").allTextContents().then((text) => text.slice(-6)), quarters.map((quarter) => `Q${quarter}`));
    assert.deepEqual(await chart.locator(".debrief-legend li").allTextContents(), teams.map(({ alias }) => alias));
    const allValues = rounds.flatMap(({ teams }) => teams.map(({ result }) => value(result)));
    const low = Math.min(...allValues);
    const high = Math.max(...allValues);
    verifiedFlat ||= low === high;
    verifiedNegative ||= low < 0;
    const lines = await chart.locator("polyline").evaluateAll((elements) => elements.map((line) => ({
      stroke: getComputedStyle(line).stroke,
      dash: getComputedStyle(line).strokeDasharray,
    })));
    assert.notEqual(lines[0].stroke, lines[1].stroke);
    assert.equal(lines[0].dash, "none");
    assert.notEqual(lines[1].dash, "none");
    for (const [index, { id, alias }] of teams.entries()) {
      const series = chart.locator("svg g").nth(index);
      assert.equal(await series.getAttribute("aria-label"), alias);
      const markers = series.locator(index === 0 ? "circle" : "rect");
      const table = instructor.getByRole("table", { name: `${alias} Q1–Q6 performance` });
      const cells = await table.locator("tbody tr").nth(metricIndex).locator("td").allTextContents();
      const points = (await series.locator("polyline").getAttribute("points")).split(" ").map((point) => point.split(",").map(Number));
      assert.equal(points.length, 6);
      assert.equal(await markers.count(), 6);
      for (const [column, { quarter, teams }] of rounds.entries()) {
        const expected = value(teams.find((team) => team.id === id).result);
        const [x, y] = points[column];
        const marker = markers.nth(column);
        assert.equal(await marker.locator("title").textContent(), `${alias} · Q${quarter} · ${format(expected)}`);
        assert.equal(cells[column], tableFormat(expected));
        assert.equal(x, 112 + column * 53);
        assert.ok(y >= 13 && y <= 105);
        if (low === high) assert.equal(y, 59);
        else assert.ok(Math.abs(low + (105 - y) / 92 * (high - low) - expected) < 1e-7);
        assert.equal(Number(await marker.getAttribute(index === 0 ? "cy" : "y")) + (index === 0 ? 0 : 4), y);
        checked += 1;
      }
    }
  }
  assert.equal(checked, 96);
  assert.ok(verifiedFlat && verifiedNegative, "Fixtures must exercise flat and negative chart ranges");
}

async function withPilot(browser, name, histories, expectations, full) {
  const path = join(directory, `${name}.sqlite`);
  const credentials = provisionPilot(path, ["Cedar", "Maple"]);
  const server = await startPilot(path, 0);
  const origin = `http://127.0.0.1:${server.address().port}`;
  const contexts = await Promise.all([
    browser.newContext({ viewport: { width: 1440, height: 1000 } }),
    browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }),
    browser.newContext(),
  ]);
  const pages = await Promise.all(contexts.map((context) => context.newPage()));
  const [teacher, cedar, maple] = pages;
  const teams = [cedar, maple];
  const keys = [credentials.a, credentials.b];
  const errors = [];
  for (const page of pages) page.on("pageerror", (error) => errors.push(error.message));

  async function call(credential, action = "session", payload) {
    const response = await fetch(`${origin}/api/${action}`, {
      ...(payload === undefined ? {} : { method: "POST", body: JSON.stringify(payload) }),
      headers: { Authorization: `Bearer ${credential}`, "Content-Type": "application/json" },
    });
    const data = await response.json();
    assert.equal(response.status, 200, `${action}: ${data.error ?? "unexpected response"}`);
    return data;
  }

  async function checkBoundary(publishedCount, completed = false) {
    const instructor = await call(credentials.instructor);
    const published = instructor.rounds.filter(({ published }) => published);
    assert.equal(published.length, publishedCount);
    assert.equal(Boolean(instructor.finalStandings), completed);
    for (const [slot, key] of keys.entries()) {
      const { rounds, published: shared, finalStandings, ...team } = await call(key);
      assert.deepEqual(Object.keys(team).sort(), ["alias", "budget", "decision", "phase", "quarter", "role"]);
      assert.equal(team.role, "team");
      assert.deepEqual(rounds, published.map(({ quarter, teams }) =>
        ({ quarter, decision: teams[slot].decision, result: teams[slot].result })));
      assert.deepEqual(shared, published.map(({ quarter, teams }) =>
        ({ quarter, teams: teams.map(({ alias, result }) => ({ alias, qes: result.qes })) })));
      assert.deepEqual(finalStandings, completed ? instructor.finalStandings : undefined);
      await teams[slot].waitForFunction((count) => document.querySelector("#results-quarter").options.length === count, publishedCount);
      assert.equal(await charts(teams[slot]).count(), 0);
    }
    for (const page of pages) {
      await page.locator("#final-standings").waitFor({ state: completed ? "visible" : "hidden" });
      await page.locator("#debrief").waitFor({ state: page === teacher && completed ? "visible" : "hidden" });
    }
    assert.equal(await charts(teacher).count(), completed ? 8 : 0);
    return published;
  }

  try {
    await Promise.all(pages.map((page) => page.goto(origin)));
    await Promise.all(pages.map((page, index) => signIn(page, [credentials.instructor, ...keys][index])));
    assert.ok((await Promise.all(teams.map((page) => descriptions(page).count()))).every((count) => count === 0));
    for (let index = 0; index < histories[0].length; index += 1) {
      const quarter = index + 1;
      if (quarter > 1) {
        await Promise.all(teams.map((page, slot) => checkPrevious(page, quarter - 1, histories[slot][index - 1])));
      }
      if (quarter === 2 && full) {
        const training = cedar.getByRole("spinbutton", { name: "Employee training" });
        await training.tap();
        await training.press("ArrowUp");
        assert.equal(await training.inputValue(), "1");
        await checkPrevious(cedar, 1, histories[0][0]);
        await cedar.reload();
        await checkPrevious(cedar, 1, histories[0][0]);
        assert.equal(await training.inputValue(), "0");
        await screenshot(cedar.locator("#decision-form"), "qualityedge-s011-allocations-mobile.png");
      }
      await Promise.all(keys.map((key, slot) => call(key, "submit", { quarter, decision: histories[slot][index] })));
      await call(credentials.instructor, "resolve", { quarter });
      if ([1, 2, 6].includes(quarter)) {
        for (const page of pages) {
          await page.reload();
          await page.getByText(`Quarter ${quarter} of 6 · Awaiting publication`, { exact: true }).waitFor();
        }
        await checkBoundary(index);
        for (const page of teams) {
          assert.equal(await descriptions(page).count(), 0);
          if (quarter === 1) assert.equal(await q1Table(page).count(), 0);
        }
      }
      await call(credentials.instructor, "publish", { quarter });
      const published = await checkBoundary(quarter, quarter === 6);
      if (quarter === 1) {
        await Promise.all(teams.map((page, slot) => checkQ1(page, published[0].teams[slot], ...expectations[slot])));
        if (full) await screenshot(cedar.locator("#selected-result"), "qualityedge-s011-q1-mobile.png");
      }
      if (quarter === 6) {
        await teacher.reload();
        await checkCharts(teacher, published);
        await screenshot(teacher.locator(".debrief-charts"), "qualityedge-s011-instructor.png");
        await teacher.setViewportSize({ width: 390, height: 844 });
        assert.equal(await teacher.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
        await screenshot(teacher.locator(".debrief-charts"), "qualityedge-s011-instructor-mobile.png");
        await cedar.reload();
        await cedar.locator("#results-quarter").selectOption("1");
        await checkQ1(cedar, published[0].teams[0], ...expectations[0]);
        await teacher.locator("#sign-out").click();
        assert.equal(await charts(teacher).count(), 0);
        await signIn(teacher, keys[1]);
        assert.equal(await charts(teacher).count(), 0);
        await teacher.locator("#results-quarter").selectOption("1");
        await checkQ1(teacher, published[0].teams[1], ...expectations[1]);
      }
    }
    if (full) {
      await cedar.locator("#sign-out").click();
      assert.equal(await q1Table(cedar).count(), 0);
      assert.equal(await descriptions(cedar).count(), 0);
      assert.equal(await cedar.locator(".previous-allocation").allTextContents().then((text) => text.join("")), "");
    }
    assert.deepEqual(errors, []);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
}

let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] });
  await withPilot(browser, "opening", [[allocation()], [allocation(1, 0, 1)]], [[64, 10, 0], [67, 6, 20_000]], false);
  await withPilot(browser, "full", [
    [allocation(0, 0, 2), allocation(0, 0, 1), allocation(), allocation(0, 0, 5, 0, 5), allocation(), allocation(0, 0, 0, 0, 1)],
    [allocation(0, 0, 0, 0, 2), allocation(0, 1), allocation(), allocation(), allocation(), allocation(0, 0, 0, 0, 5)],
  ], [[70, 6, 20_000], [64, 6, 20_000]], true);
  console.log("Sprint 011 browser acceptance passed: four Q1 fixture decisions, prior allocations, role boundaries and 96 chart values.");
} finally {
  await browser?.close();
  await rm(directory, { recursive: true, force: true });
}
