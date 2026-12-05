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
const directory = await mkdtemp(join(tmpdir(), "qualityedge-sprint-012-"));
const categories = ["training", "process", "complaints", "technology", "risk"];
const allocation = (...counts) => Object.fromEntries(categories.map((name, index) => [name, counts[index] ?? 0]));
const histories = [
  [allocation(1, 2, 0, 1, 1), allocation(0, 1, 1), allocation(3, 5), allocation(0, 0, 5), allocation(), allocation(0, 0, 0, 1)],
  [allocation(0, 0, 1), allocation(), allocation(0, 0, 0, 0, 1), allocation(), allocation(), allocation()],
];
const teamSelect = "#debrief-learning-team";
const quarterSelect = "#debrief-learning-quarter";
const teamQuarter = "#results-quarter";
const review = "#selected-result";
const instructorLearning = "#debrief .learning-insights";

async function signIn(page, credential) {
  await page.locator("#credential").fill(credential);
  await page.locator("#sign-in button").click();
  await page.locator("#session").waitFor();
}

async function screenshot(locator, filename) {
  const target = process.env.QUALITYEDGE_SCREENSHOTS_DIR;
  if (target) await locator.screenshot({ path: join(target, filename) });
}

async function checkAllocations(page, prior, quarter) {
  await page.getByText(`Q${quarter} current`, { exact: true }).waitFor();
  assert.deepEqual(await page.locator(".allocation-headings span").allTextContents(),
    ["Investment", `Q${quarter - 1} published`, `Q${quarter} current`]);
  assert.deepEqual(await page.locator(".previous-allocation").allTextContents(),
    categories.map((category) => `${prior[category]} block${prior[category] === 1 ? "" : "s"}`));
  const columns = await page.locator(".input-row").evaluateAll((rows) =>
    rows.map((row) => [...row.children].map((child) => child.getBoundingClientRect().left)));
  assert.equal(columns.length, 6);
  assert.ok(columns.every(([label, previous, current]) => label < previous && previous < current));
  assert.ok(columns.every((row) => row.every((left, index) => left === columns[0][index])));
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
}

const checkEffect = async (page, item, ...copies) => {
  const content = await page.locator(`${review} li`).filter({ has: page.getByText(item, { exact: true }) }).innerText();
  for (const copy of copies) assert.ok(content.includes(copy), `${copy} missing from ${content}`);
};

let browser;
let server;
try {
  const db = join(directory, "session.sqlite");
  const credentials = provisionPilot(db, ["Cedar", "Maple"]);
  const teamCredentials = [credentials.a, credentials.b];
  server = await startPilot(db, 0);
  const origin = `http://127.0.0.1:${server.address().port}`;
  const api = async (key, action = "session", body) => {
    const response = await fetch(`${origin}/api/${action}`, {
      method: body ? "POST" : "GET",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: body && JSON.stringify(body),
    });
    assert.equal(response.status, 200, action);
    return response.json();
  };

  browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH ?? "/usr/bin/google-chrome", args: ["--no-sandbox"],
  });
  const desktop = { viewport: { width: 1440, height: 1000 } };
  const contexts = await Promise.all([
    browser.newContext(desktop),
    browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }),
    browser.newContext(desktop),
  ]);
  const [teacher, cedar, maple] = await Promise.all(contexts.map((context) => context.newPage()));
  const teams = [cedar, maple];
  const pages = [teacher, ...teams];
  const errors = [];
  for (const page of pages) page.on("pageerror", (error) => errors.push(error.message));
  await Promise.all(pages.map(async (page, index) => {
    await page.goto(origin);
    await signIn(page, [credentials.instructor, ...teamCredentials][index]);
  }));

  let final;
  for (let quarter = 1; quarter <= 6; quarter += 1) {
    if (quarter === 1) {
      for (const team of teams) {
        assert.equal(await team.locator(".allocation-headings").isVisible(), false);
        assert.equal(await team.locator(".previous-allocation").allTextContents().then((counts) => counts.join("")), "");
      }
    } else {
      await Promise.all(teams.map((page, index) => checkAllocations(page, histories[index][quarter - 2], quarter)));
    }

    if (quarter === 2) {
      const training = cedar.getByRole("spinbutton", { name: "Employee training" });
      await training.tap();
      await training.press("ArrowUp");
      assert.equal(await training.inputValue(), "1");
      await checkAllocations(cedar, histories[0][0], 2);
      await cedar.reload();
      await checkAllocations(cedar, histories[0][0], 2);
      assert.equal(await training.inputValue(), "0");
      await screenshot(cedar.locator("#decision-form"), "qualityedge-s012-allocation-mobile.png");
      await screenshot(maple.locator("#decision-form"), "qualityedge-s012-allocation-desktop.png");
    }

    await Promise.all(teamCredentials.map((key, index) => api(key, "submit", { quarter, decision: histories[index][quarter - 1] })));
    await api(credentials.instructor, "resolve", { quarter });
    const resolved = await api(credentials.instructor);
    assert.equal(resolved.rounds.at(-1).published, false);
    assert.equal(resolved.finalStandings, undefined);
    for (const [index, page] of teams.entries()) {
      const { rounds, published, finalStandings, ...state } = await api(teamCredentials[index]);
      assert.deepEqual(Object.keys(state).sort(), ["alias", "budget", "decision", "phase", "quarter", "role"]);
      assert.deepEqual(rounds, resolved.rounds.slice(0, -1).map(({ quarter, teams }) => {
        const { decision, result } = teams[index];
        return { quarter, decision, result };
      }));
      assert.deepEqual(published, resolved.rounds.slice(0, -1).map(({ quarter, teams }) => ({
        quarter, teams: teams.map(({ alias, result }) => ({ alias, qes: result.qes })),
      })));
      assert.equal(finalStandings, undefined);
      await page.waitForFunction((count) => document.querySelector("#results-quarter").options.length === count, quarter - 1);
      assert.equal(await page.locator(teamSelect).count(), 0);
    }
    if (quarter === 6) await teacher.reload();
    await teacher.getByText(`Quarter ${quarter} of 6 · Awaiting publication`, { exact: true }).waitFor();
    assert.equal(await teacher.locator(teamSelect).count(), 0);

    await api(credentials.instructor, "publish", { quarter });
    final = await api(credentials.instructor);
    assert.equal(final.rounds.at(-1).published, true);
    for (const [index, page] of teams.entries()) {
      const { rounds, published, finalStandings, ...state } = await api(teamCredentials[index]);
      assert.deepEqual(Object.keys(state).sort(), ["alias", "budget", "decision", "phase", "quarter", "role"]);
      assert.deepEqual(rounds, final.rounds.map(({ quarter, teams }) => {
        const { decision, result } = teams[index];
        return { quarter, decision, result };
      }));
      assert.deepEqual(published, final.rounds.map(({ quarter, teams }) => ({
        quarter, teams: teams.map(({ alias, result }) => ({ alias, qes: result.qes })),
      })));
      assert.deepEqual(finalStandings, final.finalStandings);
      await page.waitForFunction((count) => document.querySelector("#results-quarter").options.length === count, quarter);
      assert.equal(await page.locator(teamSelect).count(), 0);
    }
  }

  await cedar.locator(teamQuarter).selectOption("2");
  await checkEffect(cedar, "Q1 · Employee training · 1 block", "$10,000 spent in Q1", "On-time delivery +1.00 percentage points", "Nonconforming transactions -2,500 PPM", "Employee productivity +0.05 transactions/hour (marginal comparison)");
  await checkEffect(cedar, "Q1 · Process improvement · 2 blocks", "$20,000 spent in Q1", "On-time delivery +4.00 percentage points", "Nonconforming transactions -10,000 PPM", "Cost of poor quality -$10,000");
  await checkEffect(cedar, "Q1 · Technology and infrastructure · 1 block", "$10,000 spent in Q1", "Employee productivity +0.09 transactions/hour (marginal comparison)");
  await checkEffect(cedar, "Q1 · Risk prevention · 1 block", "$10,000 spent in Q1", "Nonconforming transactions -2,500 PPM");
  await checkEffect(cedar, "Q2 · Complaint management · 1 block", "$10,000 spent in Q2", "Applies in Q2", "Customer satisfaction +3.00 points (marginal comparison)");
  await checkEffect(cedar, "Q2 · Process improvement · 1 block", "$10,000 spent in Q2", "Scheduled for Q3");
  const actual = cedar.getByRole("table", { name: "Observed quarter outcomes" });
  const delivery = await actual.getByRole("row", { name: /On-time delivery/ }).locator("th,td").allTextContents();
  assert.deepEqual(delivery, ["On-time delivery", "91.00%", "85.00%", "+6.00 percentage points", "81.00%", "+10.00 percentage points"]);
  await screenshot(cedar.locator(review), "qualityedge-s012-quantified-review-mobile.png");
  await cedar.locator(teamQuarter).selectOption("3");
  await checkEffect(cedar, "Q2 · Process improvement · 1 block", "Applies in Q3", "On-time delivery +2.00 percentage points");
  await cedar.locator(teamQuarter).selectOption("4");
  await checkEffect(cedar, "Q4 · Complaint management · 5 blocks", "Customer satisfaction +10.50 points (marginal comparison)", "$50,000 spent in Q4");
  assert.match(await actual.getByRole("row", { name: /Customer satisfaction/ }).innerText(), /100\.00 \/ 100/);
  await cedar.locator(teamQuarter).selectOption("5");
  assert.ok(await cedar.locator(review).getByText("No investment effects were recorded for this quarter.").isVisible());
  await cedar.locator(teamQuarter).selectOption("6");
  await checkEffect(cedar, "Q6 · Technology and infrastructure · 1 block", "$10,000 spent in Q6", "Scheduled for Q7 (beyond the end of this session)");
  await cedar.locator(teamQuarter).selectOption("1");
  assert.ok(await cedar.getByRole("table", { name: "Q1 outcome breakdown" }).isVisible());
  assert.equal(await cedar.getByText(/Each modeled amount compares/).count(), 0);

  await teacher.locator(teamSelect).waitFor();
  assert.deepEqual(await teacher.locator(`${quarterSelect} option`).allTextContents(), ["Q1", "Q2", "Q3", "Q4", "Q5", "Q6"]);
  assert.equal(await teacher.locator(".debrief-chart").count(), 8);
  assert.equal(await teacher.locator(".debrief-comparison table").count(), 2);
  assert.equal(await teacher.getByText(/Have each team open its published Learning Insights/).count(), 1);
  const compareLearning = async (index, quarter, expected) => {
    await teacher.locator(teamSelect).selectOption(final.rounds[0].teams[index].id);
    await teacher.locator(quarterSelect).selectOption(String(quarter));
    await teams[index].locator(teamQuarter).selectOption(String(quarter));
    const instructorCopy = await teacher.locator(instructorLearning).innerText();
    assert.equal(instructorCopy, await teams[index].locator(`${review} .learning-insights`).innerText());
    assert.match(instructorCopy, expected);
    assert.equal(await teacher.locator(`${instructorLearning} .learning-links li`).count(), 7);
  };
  await compareLearning(0, 1, /Employee training/);
  await compareLearning(1, 1, /Complaint management/);
  await compareLearning(1, 2, /No investment blocks were purchased/);
  await compareLearning(0, 6, /Q7 \(beyond the session\)/);
  await screenshot(teacher.locator(".debrief-step").nth(3), "qualityedge-s012-instructor-learning-desktop.png");
  await teacher.setViewportSize({ width: 390, height: 844 });
  assert.ok(await teacher.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await screenshot(teacher.locator(".debrief-step").nth(3), "qualityedge-s012-instructor-learning-mobile.png");

  await teacher.reload();
  await teacher.locator(teamSelect).waitFor();
  assert.equal(await teacher.locator(quarterSelect).inputValue(), "1");
  await compareLearning(1, 6, /No investment blocks were purchased/);
  const rotated = await api(credentials.instructor, "rotate-team", { teamId: final.rounds[0].teams[1].id });
  await maple.locator("#admission").waitFor();
  assert.equal(await maple.locator(".learning-insights").count(), 0);
  await signIn(maple, rotated.credential);
  await compareLearning(1, 6, /No investment blocks were purchased/);
  await teacher.locator("#sign-out").click();
  assert.equal(await teacher.locator(teamSelect).count(), 0);
  assert.equal(await teacher.locator(".learning-insights").count(), 0);
  await signIn(teacher, credentials.a);
  assert.equal(await teacher.locator(teamSelect).count(), 0);
  await teacher.locator(teamQuarter).selectOption("6");
  assert.match(await teacher.locator(`${review} .learning-reflection`).innerText(), /Q7 \(beyond the session\)/);
  assert.deepEqual(errors, []);
  console.log("Sprint 012 browser acceptance passed: allocation columns, modeled effect amounts, publication and role boundaries, and instructor Learning Insights parity.");
} finally {
  await browser?.close();
  if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  await rm(directory, { recursive: true, force: true });
}
