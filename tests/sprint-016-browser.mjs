import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { startPilot } from "../scripts/serve-pilot.mjs";
import { provisionPilot } from "../src/pilot-store.mjs";
import { TARGETED_RULESET_VERSION } from "../src/simulation.ts";

const playwrightPath = process.env.CODEX_PLAYWRIGHT_CORE;
assert.ok(playwrightPath, "Set CODEX_PLAYWRIGHT_CORE to the playwright-core index.mjs path");
const { chromium } = await import(pathToFileURL(playwrightPath).href);
const directory = await mkdtemp(join(tmpdir(), "qualityedge-sprint-016-"));
const viewport = { width: 1440, height: 1000 };
const zero = {
  training: 0, process: 0, complaints: 0, technology: 0, risk: 0,
  trainingFocus: null, trainingDirection: null, transferShifts: 0,
};

let browser;
let server;
try {
  const path = join(directory, "pilot.sqlite");
  const credentials = provisionPilot(path, ["Cedar", "Maple"], TARGETED_RULESET_VERSION);
  server = await startPilot(path, 0);
  const origin = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH ?? "/usr/bin/google-chrome", args: ["--no-sandbox"],
  });
  async function joinRole(key) {
    const page = await browser.newPage({ viewport });
    await page.addInitScript(() => {
      const fillText = CanvasRenderingContext2D.prototype.fillText;
      const labels = new WeakMap();
      Object.defineProperty(window, "chartLabels", { value: labels });
      CanvasRenderingContext2D.prototype.fillText = function (label, ...args) {
        const existing = labels.get(this.canvas) ?? [];
        existing.push(label);
        labels.set(this.canvas, existing);
        return fillText.call(this, label, ...args);
      };
    });
    await page.goto(origin);
    await page.locator("#credential").fill(credentials[key]);
    await page.locator("#sign-in button").click();
    await page.locator("#session").waitFor();
    return page;
  }
  async function api(role, route = "session", body) {
    const response = await fetch(`${origin}/api/${route}`, {
      method: body ? "POST" : "GET",
      headers: { Authorization: `Bearer ${credentials[role]}`, "Content-Type": "application/json" },
      body: body && JSON.stringify(body),
    });
    assert.equal(response.status, 200, route);
    return response.json();
  }
  async function clickCommand(page, selector, command) {
    const response = page.waitForResponse((item) => item.url() === `${origin}/api/${command}`
      && item.request().method() === "POST");
    await page.locator(selector).click();
    if (command === "submit") await page.locator("#confirm-decision").click();
    const result = await response;
    assert.equal(result.status(), 200, `${command}: ${await result.text()}`);
    return result.json();
  }
  async function waitForPoll(page) {
    const poll = await page.waitForResponse((item) => item.url() === `${origin}/api/session`);
    assert.equal(poll.status(), 200);
    return poll.json();
  }
  async function waitForText(locator, pattern) {
    await locator.getByText(pattern).first().waitFor();
  }

  async function inspectWidths(page, section, label) {
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: viewport.height });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${label} at ${width}px`);
      if (process.env.QUALITYEDGE_SCREENSHOTS_DIR) {
        await page.locator(section).screenshot({
          path: join(process.env.QUALITYEDGE_SCREENSHOTS_DIR, `qualityedge-s016-${label}-${width}.png`),
          style: ".session-nav { position: static !important; }",
        });
      }
    }
    await page.setViewportSize(viewport);
  }

  const [instructor, cedar, maple] = await Promise.all(["instructor", "a", "b"].map(joinRole));
  for (const team of [cedar, maple]) {
    await team.locator("#decision-form").waitFor();
    assert.equal(await team.locator("#next-issue").isVisible(), false);
    assert.equal(await team.locator("#staffing-preview").isVisible(), false);
  }
  await api("a", "submit", { quarter: 1, decision: zero });
  await api("b", "submit", { quarter: 1, decision: zero });
  await clickCommand(instructor, "#resolve", "resolve");
  await instructor.locator("#next-issue").waitFor();
  assert.equal(await instructor.locator("#publish").isEnabled(), false);
  await instructor.locator("#next-issue").selectOption("normal");
  await clickCommand(instructor, "#publish", "publish");

  const briefing = (page) => page.locator("#quarter-issue");
  await Promise.all([cedar, maple].map((page) => waitForText(briefing(page), /Normal operations/i)));
  assert.equal(await briefing(cedar).innerText(), await briefing(maple).innerText());
  for (const team of [cedar, maple]) {
    assert.doesNotMatch(await briefing(team).innerText(), /staffing shortage/i);
  }

  const focus = cedar.locator("#training-focus");
  const direction = cedar.locator("#training-direction");
  const training = cedar.locator('#decision-form input[name="training"]');
  await training.fill("2");
  await focus.selectOption("cross-training");
  await direction.selectOption("a-to-b");
  assert.match(await cedar.locator("#training-coverage-preview").innerText(), /Q3: 2 backup shifts.*Cell A covers Cell B/);
  await waitForPoll(cedar);
  assert.equal(await focus.inputValue(), "cross-training");
  assert.equal(await direction.inputValue(), "a-to-b");
  assert.equal(await training.inputValue(), "2");

  const cedarQ2 = await clickCommand(cedar, '#decision-form button[type="submit"]', "submit");
  assert.equal(cedarQ2.decision.trainingFocus, "cross-training");
  assert.equal(cedarQ2.decision.trainingDirection, "a-to-b");
  assert.equal(cedarQ2.decision.training, 2);
  await cedar.reload();
  await cedar.locator("#accepted-decision").waitFor();
  assert.match(await cedar.locator("#accepted-decision").innerText(), /cross-training/i);
  assert.match(await cedar.locator("#accepted-decision").innerText(), /Cell A.*Cell B/s);
  assert.equal((await waitForPoll(maple)).decision, null);
  assert.equal(await maple.locator("#accepted-decision").isVisible(), false);
  await clickCommand(maple, '#decision-form button[type="submit"]', "submit");
  await clickCommand(instructor, "#resolve", "resolve");

  await instructor.locator("#next-issue").selectOption("staffing-shortage");
  await instructor.locator("#shortage-cell").selectOption("b");
  await waitForPoll(instructor);
  assert.equal(await instructor.locator("#next-issue").inputValue(), "staffing-shortage");
  assert.equal(await instructor.locator("#shortage-cell").inputValue(), "b");
  await inspectWidths(instructor, "#next-issue-controls", "instructor-issue-controls");
  const preOpen = await waitForPoll(cedar);
  assert.equal(preOpen.quarter, 2);
  assert.deepEqual(preOpen.issue, { kind: "normal" });
  assert.equal(preOpen.rounds.length, 1);
  await clickCommand(instructor, "#publish", "publish");

  await Promise.all([cedar, maple].map((page) => waitForText(briefing(page), /Staffing shortage/i)));
  assert.equal(await briefing(cedar).innerText(), await briefing(maple).innerText());
  const preview = cedar.locator("#staffing-preview");
  const transfer = cedar.locator("#transfer-shifts");
  await preview.waitFor();
  assert.equal(await transfer.inputValue(), "0");
  assert.match(await preview.innerText(), /Cell B/i);
  const mapleOpened = await waitForPoll(maple);
  assert.equal(mapleOpened.staffing.trainedShifts, 0);
  assert.equal(mapleOpened.staffing.maxTransfer, 0);
  assert.equal(await maple.locator("#transfer-shifts").isEnabled(), false);
  async function assertShortfalls(a, b) {
    const text = await preview.innerText();
    assert.match(text, new RegExp(`Cell A remaining shortfall\\s+${a} shift`));
    assert.match(text, new RegExp(`Cell B remaining shortfall\\s+${b} shift`));
  }
  await assertShortfalls(0, 2);
  await transfer.fill("1");
  await assertShortfalls(0, 1);
  await transfer.fill("2");
  await assertShortfalls(1, 0);
  await inspectWidths(cedar, "#decision-form", "cedar-decision-form");
  await inspectWidths(maple, "#staffing-controls", "maple-staffing-controls");
  await waitForPoll(cedar);
  assert.equal(await transfer.inputValue(), "2");

  await training.fill("2");
  await focus.selectOption("tools-workflow");
  const cedarQ3 = await clickCommand(cedar, '#decision-form button[type="submit"]', "submit");
  assert.equal(cedarQ3.decision.transferShifts, 2);
  await cedar.reload();
  await cedar.locator("#accepted-decision").waitFor();
  assert.match(await cedar.locator("#accepted-decision").innerText(), /Shifts moved\s+2/i);
  await maple.locator("#training").fill("2");
  await maple.locator("#training-focus").selectOption("cross-training");
  await maple.locator("#training-direction").selectOption("b-to-a");
  await clickCommand(maple, '#decision-form button[type="submit"]', "submit");
  await clickCommand(instructor, "#resolve", "resolve");
  for (const page of [cedar, maple]) assert.equal((await waitForPoll(page)).rounds.length, 2);
  await instructor.locator("#next-issue").selectOption("staffing-shortage");
  await instructor.locator("#shortage-cell").selectOption("a");
  await clickCommand(instructor, "#publish", "publish");

  for (const page of [cedar, maple]) {
    await page.waitForFunction(() => document.querySelector("#results-quarter").options.length === 3);
    await page.locator("#results-quarter").selectOption("3");
  }
  const cedarResults = cedar.locator("#selected-result");
  const mapleResults = maple.locator("#selected-result");
  const cedarQ3Text = await cedarResults.innerText();
  assert.match(cedarQ3Text, /Staffing shortage/i);
  assert.match(await cedarResults.locator(".coverage-outcome").innerText(), /On-time delivery\s+84\.00%/);
  assert.match(await cedarResults.locator(".coverage-source").innerText(), /Q2/);
  const cedarDeliveryExplanation = cedarResults.locator(".result-explainer li").filter({ hasText: /^On-time delivery\./ });
  assert.match(await cedarDeliveryExplanation.innerText(), /Published Q3: 84\.00%.*model gives 81\.00%.*staffing shortage stays fixed and the enabled transfer is removed/i);
  assert.match(cedarQ3Text, /Tools and workflow/i);
  assert.match(await cedarResults.locator(".result-explainer").innerText(), /Operating profit margin[^\n]*\$20,000/);
  assert.match(await mapleResults.innerText(), /81\.00%/);
  assert.doesNotMatch(await mapleResults.innerText(), /Tools and workflow|84\.00%|Coverage training purchased/i);
  await cedar.locator("#results-quarter").selectOption("2");
  assert.doesNotMatch(await cedarResults.innerText(), /Staffing shortage/i);
  await cedar.locator("#results-quarter").selectOption("3");

  for (const [role, page] of [["cedar", cedar], ["maple", maple]]) {
    await inspectWidths(page, "#selected-result .quarter-issue-result", `${role}-results`);
  }
  await Promise.all([cedar, maple].map((page) => waitForText(briefing(page), /Cell A is short/i)));
  assert.equal(await transfer.isEnabled(), false);
  assert.equal(await cedar.locator("#staffing-preview .coverage-card").count(), 2);
  const mapleTransfer = maple.locator("#transfer-shifts");
  const maplePreview = maple.locator("#staffing-preview");
  for (const [moves, a, b] of [[0, 2, 0], [1, 1, 0], [2, 0, 1]]) {
    await mapleTransfer.fill(String(moves));
    const text = await maplePreview.innerText();
    assert.match(text, new RegExp(`Cell A remaining shortfall\\s+${a} shift`));
    assert.match(text, new RegExp(`Cell B remaining shortfall\\s+${b} shift`));
    assert.match(text, new RegExp(`Shifts moved: ${moves}`));
    assert.doesNotMatch(text, /on-time delivery|%/i);
  }
  await inspectWidths(maple, "#staffing-controls", "maple-reverse-preview");
  await mapleTransfer.fill("1");
  await api("a", "submit", { quarter: 4, decision: zero });
  await clickCommand(maple, '#decision-form button[type="submit"]', "submit");
  await api("instructor", "resolve", { quarter: 4 });
  assert.equal((await waitForPoll(maple)).rounds.length, 3);
  await api("instructor", "publish", { quarter: 4, nextIssue: { kind: "normal" } });
  await maple.waitForFunction(() => document.querySelector("#results-quarter").options.length === 4);
  await maple.locator("#results-quarter").selectOption("4");
  assert.match(await mapleResults.locator(".coverage-outcome").innerText(), /On-time delivery\s+84\.00%/);
  assert.match(await mapleResults.locator(".coverage-source").innerText(), /Q3/);
  await inspectWidths(maple, "#selected-result .quarter-issue-result", "maple-reverse-results");

  for (let quarter = 5; quarter <= 6; quarter++) {
    await api("a", "submit", { quarter, decision: quarter === 6 ? {
      ...zero, training: 2, trainingFocus: "cross-training", trainingDirection: "b-to-a",
    } : zero });
    await api("b", "submit", { quarter, decision: quarter === 6 ? {
      ...zero, training: 5, process: 5, technology: 5, risk: 5, trainingFocus: "standard-work",
    } : zero });
    await api("instructor", "resolve", { quarter });
    await api("instructor", "publish", quarter < 6 ? { quarter, nextIssue: { kind: "normal" } } : { quarter });
  }
  await cedar.waitForFunction(() => document.querySelector("#results-quarter").options.length === 6);
  await cedar.locator("#results-quarter").selectOption("6");
  assert.match(await cedarResults.locator(".result-explainer").innerText(), /\$20,000/);
  assert.doesNotMatch(await cedarResults.innerText(), /\bQ7\b|\bquarter 7\b/i);
  await maple.waitForFunction(() => document.querySelector("#results-quarter").options.length === 6);
  await maple.locator("#results-quarter").selectOption("6");
  const cards = await maple.locator(".learning-links > li").all();
  const charts = await maple.locator(".trend-card").all();
  const clauses = [
    "8.5.1 Control of production and service provision", "9.1.2 Customer satisfaction",
    "9.1.3 Analysis and evaluation", "8.7 Control of nonconforming outputs",
    "9.1.3 Analysis and evaluation", "7.2 Competence", "9.1.3 Analysis and evaluation",
  ];
  assert.equal(cards.length, clauses.length);
  assert.equal(charts.length, clauses.length);
  for (const [index, card] of cards.entries()) {
    const chart = charts[index];
    assert.equal(await card.locator(".learning-clause").innerText(), clauses[index]);
    assert.equal(await card.locator("h4").innerText(), await chart.locator("h3").innerText());
    assert.equal(await card.locator("svg path").getAttribute("d"), await chart.locator("svg path").getAttribute("d"));
    assert.match(await card.locator(".learning-question").innerText(), /\?$/);
    assert.match(await card.innerText(), /Observed Q6:/);
    if (clauses[index].startsWith("9.1.3")) assert.match(await card.innerText(), /Financial teaching application/);
    const labels = await chart.locator("canvas").evaluate((canvas) => window.chartLabels.get(canvas));
    assert.deepEqual(labels.slice(-7), ["Base", "Q1", "Q2", "Q3", "Q4", "Q5", "Q6"]);
    const ticks = labels.slice(0, -7);
    assert.ok(ticks.length >= 2 && ticks.length <= 5, ticks.join(", "));
    assert.equal(new Set(ticks).size, ticks.length);
    if (index === 0) {
      assert.ok(ticks.every((tick) => Number.parseFloat(tick) % 5 === 0));
      await maple.locator("#results-quarter").selectOption("4");
      assert.match(await chart.locator(".trend-value").innerText(), /84\.00%/);
      await maple.locator("#results-quarter").selectOption("6");
    }
    if (index === 2) assert.ok(ticks.some((tick) => /^-/.test(tick)) && ticks.some((tick) => /^\$/.test(tick)));
    if (index === 5) assert.ok(ticks.every((tick) => /^\d+\.\d{2}$/.test(tick)));
  }
  await inspectWidths(maple, "#trend-charts", "maple-trends");
  await inspectWidths(maple, ".learning-links", "maple-learning");
  const latestDetail = maple.locator("#private-rounds > details").first();
  assert.ok(await latestDetail.evaluate(detail => detail.open));
  await latestDetail.locator("summary").click();
  await latestDetail.locator("summary").click();
  assert.deepEqual(await latestDetail.locator(".result-group > h3").allTextContents(),
    ["Submitted investment blocks", "Performance", "Financial results", "Decision effects"]);
  await inspectWidths(maple, "#private-rounds > details:first-child", "maple-detailed-results");
  console.log("Sprint 016 browser acceptance passed: instructor issue locking, isolated team drafts and coverage, reconnect, release gates, modeled comparison, cost and responsive views.");
} finally {
  await browser?.close();
  if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  await rm(directory, { recursive: true, force: true });
}
