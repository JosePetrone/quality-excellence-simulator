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

async function checkEffect(page, investment, receipt, tiles) {
  const card = page.locator(`${review} .effect-cards > li`).filter({
    has: page.getByRole("heading", { name: investment, exact: true }),
  }).filter({ has: page.getByText(receipt, { exact: true }) });
  assert.equal(await card.locator("h4").innerText(), investment);
  const actual = await card.locator(".effect-tile").evaluateAll((entries) => entries.map((tile) => {
    const icon = tile.querySelector("svg");
    return [
      tile.querySelector("div > div").textContent,
      tile.querySelector(".effect-amount").textContent,
      tile.querySelector(".effect-marginal")?.textContent ?? null,
      icon.getAttribute("aria-hidden") === "true" && !!icon.querySelector("path").getAttribute("d"),
    ];
  }));
  assert.equal(actual.length, tiles.length);
  for (const [label, amount, marginal = null] of tiles) {
    assert.deepEqual(actual.find(([name]) => name === label), [label, amount, marginal, true]);
  }
  return card;
}

async function checkTileLayout(page, card, expectedRows) {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const { rows, contained } = await card.evaluate((item) => {
    const tiles = [...item.querySelectorAll(".effect-tile")];
    const bounds = item.getBoundingClientRect();
    const rects = tiles.map((tile) => tile.getBoundingClientRect());
    const rows = Object.values(Object.groupBy(rects, ({ top }) => top)).map((row) => row.length);
    const contained = rects.every(({ left, right }) => left >= bounds.left && right <= bounds.right)
      && tiles.every((tile) => tile.scrollWidth <= tile.clientWidth);
    return { rows, contained };
  });
  assert.ok(contained);
  assert.deepEqual(rows, expectedRows);
}

async function checkTextContrast(locator, minimum = 4.5) {
  const contrast = await locator.evaluate((element) => {
    const rgb = (color) => color.match(/\d+/g).map(Number);
    const luminance = (color) => rgb(color).slice(0, 3).reduce((total, channel, index) => {
      const s = channel / 255;
      const value = s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      return total + value * [0.2126, 0.7152, 0.0722][index];
    }, 0);
    const color = getComputedStyle(element).color;
    let surface = element;
    while (getComputedStyle(surface).backgroundColor === "rgba(0, 0, 0, 0)") surface = surface.parentElement;
    const light = [luminance(color), luminance(getComputedStyle(surface).backgroundColor)].sort((a, b) => b - a);
    return (light[0] + 0.05) / (light[1] + 0.05);
  });
  assert.ok(contrast >= minimum, `Text contrast ${contrast.toFixed(2)} is below ${minimum}`);
}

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
  const checkTeamHistory = async (page, index, publishedCount) => {
    const table = page.getByRole("table", { name: "Your investment blocks by quarter" });
    if (!publishedCount) {
      assert.equal(await table.count(), 0);
      return;
    }
    assert.deepEqual(await table.locator("thead th").allTextContents(), [
      "Investment", ...Array.from({ length: publishedCount }, (_, i) => `Q${i + 1}`),
    ]);
    assert.deepEqual(await table.locator("tbody td").allTextContents(),
      categories.flatMap((category) => histories[index].slice(0, publishedCount).map((decision) => String(decision[category]))));
  };
  const pages = [teacher, ...teams];
  const errors = [];
  for (const page of pages) page.on("pageerror", (error) => errors.push(error.message));
  await Promise.all(pages.map(async (page, index) => {
    await page.goto(origin);
    if (index < 2) {
      const join = page.locator("#sign-in button");
      await checkTextContrast(page.locator(".masthead strong"));
      await checkTextContrast(join);
      await page.keyboard.press("Tab");
      assert.ok(await page.locator(".skip-link").evaluate(link => link.matches(":focus-visible")));
      await page.keyboard.press("Tab");
      assert.ok(await page.locator("#appearance").evaluate(select => select.matches(":focus-visible")));
      await page.keyboard.press("Tab");
      const field = page.locator("#credential");
      assert.equal(await field.evaluate((input) => input.matches(":focus-visible") && getComputedStyle(input).outlineWidth === "3px"), true);
      assert.ok((await join.boundingBox()).height >= 44);
      await screenshot(page.locator("body"), index === 0 ? "qualityedge-s013-sign-in-desktop.png" : "qualityedge-s013-sign-in-mobile.png");
    }
    await signIn(page, [credentials.instructor, ...teamCredentials][index]);
  }));

  let final;
  for (let quarter = 1; quarter <= 6; quarter += 1) {
    if (quarter === 1) {
      const warning = cedar.locator("#pilot-budget-warning");
      const inputs = cedar.getByRole("spinbutton");
      await inputs.nth(0).fill("5");
      await inputs.nth(1).fill("1");
      assert.equal(await warning.innerText(), "$10,000 over the $50,000 spending allowance. Remove 1 block to submit.");
      await checkTextContrast(warning);
      await screenshot(cedar.locator("#decision-form"), "qualityedge-s013-warning-mobile.png");
      await inputs.nth(0).fill("0");
      await inputs.nth(1).fill("0");
      await screenshot(teacher.locator("body"), "qualityedge-s013-instructor-desktop.png");
      await teacher.setViewportSize({ width: 390, height: 844 });
      assert.ok(await teacher.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await screenshot(teacher.locator("body"), "qualityedge-s013-instructor-mobile.png");
      await teacher.setViewportSize(desktop.viewport);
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
      await maple.locator(`${review} summary`).filter({ hasText: /^Decision-to-outcome map$/ }).click();
    }

    const checkInstructorBlocks = async (index, submitted) => {
      const table = teacher.getByRole("table", { name: `${index === 0 ? "Cedar" : "Maple"} investment blocks by quarter` });
      const counts = categories.map((category) => Array.from({ length: quarter }, (_, i) =>
        i === quarter - 1 && !submitted ? "—" : String(histories[index][i][category])));
      await table.getByRole("columnheader", { name: `Q${quarter}`, exact: true }).waitFor();
      await table.locator("tbody tr").first().getByRole("cell", { name: counts[0].at(-1), exact: true })
        .and(table.locator("tbody tr").first().locator("td").last()).waitFor();
      assert.deepEqual(await table.locator("thead th").allTextContents(), [
        "Investment", ...Array.from({ length: quarter }, (_, i) => `Q${i + 1}`),
      ]);
      assert.deepEqual(await table.locator("tbody td").allTextContents(), counts.flat());
    };
    await checkInstructorBlocks(0, false);
    await checkInstructorBlocks(1, false);
    await api(teamCredentials[0], "submit", { quarter, decision: histories[0][quarter - 1] });
    await checkInstructorBlocks(0, true);
    await checkInstructorBlocks(1, false);
    await api(teamCredentials[1], "submit", { quarter, decision: histories[1][quarter - 1] });
    await checkInstructorBlocks(1, true);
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
      await checkTeamHistory(page, index, quarter - 1);
      assert.equal(await page.locator(teamSelect).count(), 0);
    }
    if (quarter === 6) await teacher.reload();
    await teacher.getByText(`Quarter ${quarter} of 6 · Awaiting publication`, { exact: true }).waitFor();
    await checkInstructorBlocks(0, true);
    await checkInstructorBlocks(1, true);
    for (const page of teams) assert.equal(await page.locator(".instructor-block-history").count(), 0);
    assert.equal(await teacher.locator(teamSelect).count(), 0);

    await api(credentials.instructor, "publish", { quarter });
    final = await api(credentials.instructor);
    assert.equal(final.rounds.at(-1).published, true);
    if (quarter === 6) {
      await teacher.getByText("Session complete", { exact: true }).first().waitFor();
      await checkInstructorBlocks(0, true);
      await checkInstructorBlocks(1, true);
      await screenshot(teacher.locator("#teams"), "qualityedge-s013-instructor-block-history.png");
    }
    if (quarter === 2) {
      await maple.waitForFunction(() => document.querySelector("#results-quarter").value === "2");
      const map = maple.locator(`${review} details`).filter({
        has: maple.locator("summary").filter({ hasText: /^Decision-to-outcome map$/ }),
      });
      assert.equal(await map.evaluate((details) => details.open), false);
      assert.ok(await maple.getByRole("table", { name: "Observed quarter outcomes" }).isVisible());
      await map.locator("summary").click();
    }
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
      await checkTeamHistory(page, index, quarter);
      assert.equal(await page.locator(teamSelect).count(), 0);
    }
  }

  assert.equal(await teacher.locator(".team-block-table").count(), 0);
  const teamHistory = cedar.locator("#team-block-history");
  assert.ok(await cedar.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await screenshot(teamHistory, "qualityedge-s013-team-history-mobile.png");
  await teamHistory.locator("summary").tap();
  assert.equal(await cedar.getByRole("table", { name: "Your investment blocks by quarter" }).isVisible(), false);
  await teamHistory.locator("summary").tap();
  assert.ok(await cedar.getByRole("table", { name: "Your investment blocks by quarter" }).isVisible());

  await cedar.locator(teamQuarter).selectOption("2");
  const marginal = "Marginal comparison";
  const processTiles = [
    ["On-time delivery", "+4.00 percentage points"],
    ["Customer satisfaction", "+6.00 points", marginal],
    ["Operating profit", "+$10,000"],
    ["Nonconforming transactions", "-10,000 PPM"],
    ["Cost of poor quality", "-$10,000"],
    ["Operating profit margin", "+2.00 percentage points"],
  ];
  const processReceipt = "Q1 purchase · 2 blocks · $20,000 · Applied in Q2";
  const processCard = await checkEffect(cedar, "Process improvement", processReceipt, processTiles);
  await checkTileLayout(cedar, processCard, [1, 1, 1, 1, 1, 1]);
  await checkTextContrast(processCard.locator(".effect-amount").first());
  await screenshot(processCard, "qualityedge-s013-six-tiles-mobile.png");
  await cedar.setViewportSize(desktop.viewport);
  await checkEffect(cedar, "Process improvement", processReceipt, processTiles);
  await checkTileLayout(cedar, processCard, [3, 3]);
  await screenshot(processCard, "qualityedge-s013-six-tiles-desktop.png");
  const observedRegion = cedar.getByRole("region", { name: "Observed quarter outcomes" });
  assert.ok(await observedRegion.evaluate((region) => region.scrollWidth <= region.clientWidth));
  await screenshot(observedRegion, "qualityedge-s013-observed-desktop.png");
  await screenshot(cedar.locator(review), "qualityedge-s013-published-review-desktop.png");
  await cedar.setViewportSize({ width: 390, height: 844 });
  await checkEffect(cedar, "Employee training", "Q1 purchase · 1 block · $10,000 · Applied in Q2", [
    ["On-time delivery", "+1.00 percentage points"],
    ["Customer satisfaction", "+1.50 points", marginal],
    ["Operating profit", "+$2,500"],
    ["Nonconforming transactions", "-2,500 PPM"],
    ["Cost of poor quality", "-$2,500"],
    ["Employee productivity", "+0.05 transactions/hour", marginal],
    ["Operating profit margin", "+0.50 percentage points"],
  ]);
  await checkEffect(cedar, "Technology and infrastructure", "Q1 purchase · 1 block · $10,000 · Applied in Q2", [
    ["On-time delivery", "+1.00 percentage points"],
    ["Customer satisfaction", "+1.00 points", marginal],
    ["Employee productivity", "+0.09 transactions/hour", marginal],
  ]);
  await checkEffect(cedar, "Risk prevention", "Q1 purchase · 1 block · $10,000 · Applied in Q2", [
    ["Customer satisfaction", "+0.50 points", marginal],
    ["Operating profit", "+$2,500"],
    ["Nonconforming transactions", "-2,500 PPM"],
    ["Cost of poor quality", "-$2,500"],
    ["Operating profit margin", "+0.50 percentage points"],
  ]);
  await checkEffect(cedar, "Complaint management", "Q2 purchase · 1 block · $10,000 · Applied in Q2", [
    ["Customer satisfaction", "+3.00 points", marginal],
  ]);
  await checkEffect(cedar, "Process improvement", "Q2 purchase · 1 block · $10,000 · Scheduled for Q3", []);
  assert.ok(await observedRegion.evaluate((region) => region.scrollWidth > region.clientWidth));
  assert.ok(await cedar.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const actual = cedar.getByRole("table", { name: "Observed quarter outcomes" });
  const delivery = await actual.getByRole("row", { name: /On-time delivery/ }).locator("th,td").allTextContents();
  assert.deepEqual(delivery, ["On-time delivery", "91.00%", "85.00%", "+6.00 percentage points", "81.00%", "+10.00 percentage points"]);
  await screenshot(cedar.locator(review), "qualityedge-s012-quantified-review-mobile.png");
  await cedar.locator(teamQuarter).selectOption("3");
  await checkEffect(cedar, "Process improvement", "Q2 purchase · 1 block · $10,000 · Applied in Q3", [
    ["On-time delivery", "+2.00 percentage points"],
    ["Customer satisfaction", "+3.00 points", marginal],
    ["Operating profit", "+$5,000"],
    ["Nonconforming transactions", "-5,000 PPM"],
    ["Cost of poor quality", "-$5,000"],
    ["Operating profit margin", "+1.00 percentage points"],
  ]);
  await cedar.locator(teamQuarter).selectOption("4");
  await checkEffect(cedar, "Complaint management", "Q4 purchase · 5 blocks · $50,000 · Applied in Q4", [
    ["Customer satisfaction", "+10.50 points", marginal],
  ]);
  assert.match(await actual.getByRole("row", { name: /Customer satisfaction/ }).innerText(), /100\.00 \/ 100/);
  await cedar.locator(teamQuarter).selectOption("5");
  assert.ok(await cedar.locator(review).getByText("No investment effects were recorded for this quarter.").isVisible());
  await cedar.locator(teamQuarter).selectOption("6");
  await checkEffect(cedar, "Technology and infrastructure", "Q6 purchase · 1 block · $10,000 · Scheduled for Q7 (beyond the end of this session)", []);
  await cedar.locator(teamQuarter).selectOption("1");
  assert.ok(await cedar.getByRole("table", { name: "Q1 outcome breakdown" }).isVisible());
  assert.equal(await cedar.getByText(/Each modeled amount compares/).count(), 0);
  await checkEffect(cedar, "Process improvement", "Q1 purchase · 2 blocks · $20,000 · Scheduled for Q2", []);
  const cedarMap = cedar.locator(`${review} details`).filter({
    has: cedar.locator("summary").filter({ hasText: /^Decision-to-outcome map$/ }),
  });
  await cedarMap.locator("summary").tap();
  assert.equal(await cedar.getByRole("table", { name: "Q1 outcome breakdown" }).isVisible(), false);
  await cedarMap.locator("summary").tap();
  assert.ok(await cedar.getByRole("table", { name: "Q1 outcome breakdown" }).isVisible());
  await maple.locator(teamQuarter).selectOption("1");
  assert.ok(await maple.getByRole("table", { name: "Q1 outcome breakdown" }).isVisible());
  const openingComplaint = await checkEffect(maple, "Complaint management", "Q1 purchase · 1 block · $10,000 · Applied in Q1", [
    ["Customer satisfaction", "+3.00 points", marginal],
  ]);
  await checkTileLayout(maple, openingComplaint, [1]);
  await screenshot(openingComplaint, "qualityedge-s013-q1-tile-desktop.png");
  await maple.setViewportSize({ width: 390, height: 844 });
  await checkTileLayout(maple, openingComplaint, [1]);
  await screenshot(openingComplaint, "qualityedge-s013-q1-tile-mobile.png");
  const mapDisclosure = maple.locator(`${review} details`).filter({
    has: maple.locator("summary").filter({ hasText: /^Decision-to-outcome map$/ }),
  });
  const mapSummary = mapDisclosure.locator("summary");
  await mapSummary.focus();
  await maple.keyboard.press("Enter");
  assert.equal(await openingComplaint.isVisible(), false);
  assert.ok(await maple.getByRole("table", { name: "Observed quarter outcomes" }).isVisible());
  await maple.locator(teamQuarter).selectOption("2");
  await maple.locator(teamQuarter).selectOption("1");
  assert.equal(await openingComplaint.isVisible(), false);
  await mapSummary.click();
  assert.ok(await openingComplaint.isVisible());
  const summaries = maple.locator(`${review} details > summary`);
  assert.deepEqual(await summaries.allTextContents(), [
    "Submitted investment blocks", "Decision-to-outcome map", "Observed outcomes",
    "Financial results", "ISO 9001 Learning Insights",
  ]);
  await screenshot(maple.locator(review), "qualityedge-s013-result-sections-mobile.png");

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
  const q1Reflection = teacher.locator(`${instructorLearning} .learning-reflection`);
  assert.match(await q1Reflection.innerText(), /Q1 reflection.*Looking at your investments together/s);
  assert.doesNotMatch(await q1Reflection.innerText(), /Employee training/);
  await compareLearning(0, 2, /Earlier investments that took effect this quarter/);
  const purchases = teacher.locator(`${instructorLearning} .learning-purchases li`);
  const carried = teacher.locator(`${instructorLearning} .learning-carried li`);
  assert.deepEqual(await purchases.locator("strong").allTextContents(), ["Process improvement", "Complaint management"]);
  assert.match(await purchases.nth(0).innerText(), /1 block purchased in Q2.*scheduled for Q3.*8\.5\.1.*8\.7/s);
  assert.match(await purchases.nth(1).innerText(), /1 block purchased in Q2.*applied in Q2.*9\.1\.2/s);
  assert.deepEqual(await carried.locator("strong").allTextContents(), [
    "Employee training", "Process improvement", "Technology and infrastructure", "Risk prevention",
  ]);
  assert.match(await carried.nth(0).innerText(), /1 block purchased in Q1.*applied in Q2.*7\.2/s);
  assert.match(await carried.nth(1).innerText(), /2 blocks purchased in Q1.*applied in Q2.*8\.7/s);
  assert.match(await carried.nth(2).innerText(), /1 block purchased in Q1.*applied in Q2.*8\.5\.1.*7\.2/s);
  assert.match(await carried.nth(3).innerText(), /1 block purchased in Q1.*applied in Q2.*8\.7/s);
  await compareLearning(1, 1, /Complaint management/);
  await compareLearning(1, 2, /No investment blocks were purchased/);
  await compareLearning(0, 6, /Q7 \(beyond the session\)/);
  const firstChart = teacher.locator(".debrief-chart").first();
  const series = await firstChart.locator("polyline").evaluateAll((lines) => lines.map((line) => {
    const style = getComputedStyle(line);
    return [style.stroke, style.strokeDasharray];
  }));
  assert.notEqual(series[0][0], series[1][0]);
  assert.notEqual(series[0][1], series[1][1]);
  await screenshot(teacher.locator("#final-standings"), "qualityedge-s013-standings-desktop.png");
  await screenshot(firstChart, "qualityedge-s013-chart-desktop.png");
  await screenshot(teacher.locator(".debrief-step").nth(3), "qualityedge-s012-instructor-learning-desktop.png");
  await teacher.setViewportSize({ width: 390, height: 844 });
  assert.ok(await teacher.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await screenshot(teacher.locator(".debrief-step").nth(3), "qualityedge-s012-instructor-learning-mobile.png");
  await screenshot(teacher.locator("#final-standings"), "qualityedge-s013-standings-mobile.png");
  await screenshot(firstChart, "qualityedge-s013-chart-mobile.png");

  await teacher.reload();
  await teacher.locator(teamSelect).waitFor();
  assert.equal(await teacher.locator(quarterSelect).inputValue(), "1");
  await compareLearning(1, 6, /No investment blocks were purchased/);
  const rotated = await api(credentials.instructor, "rotate-team", { teamId: final.rounds[0].teams[1].id });
  await maple.locator("#admission").waitFor();
  assert.equal(await maple.locator(".team-block-table").count(), 0);
  assert.equal(await maple.locator(".learning-insights").count(), 0);
  await signIn(maple, rotated.credential);
  await compareLearning(1, 6, /No investment blocks were purchased/);
  await teacher.locator("#sign-out").click();
  assert.equal(await teacher.locator(teamSelect).count(), 0);
  assert.equal(await teacher.locator(".learning-insights").count(), 0);
  await signIn(teacher, credentials.a);
  assert.equal(await teacher.locator(teamSelect).count(), 0);
  await teacher.locator(teamQuarter).selectOption("6");
  assert.match(await teacher.locator(`${review} .learning-purchases`).innerText(), /Q7 \(beyond the session\)/);
  assert.deepEqual(errors, []);
  console.log("Sprint 012 browser acceptance passed: allocation columns, six responsive modeled effect tiles, palette contrast, publication and role boundaries, and instructor Learning Insights parity.");
} finally {
  await browser?.close();
  if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  await rm(directory, { recursive: true, force: true });
}
