import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { startPilot } from "../scripts/serve-pilot.mjs";
import { provisionPilot } from "../src/pilot-store.mjs";

const { chromium } = await import(pathToFileURL(process.env.CODEX_PLAYWRIGHT_CORE).href);
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] });
const directory = await mkdtemp(join(tmpdir(), "qe022-"));
const problems = [];
const viewport = { width: 1280, height: 960 };

async function open(url, blocked = false) {
  const page = await browser.newPage({ viewport, colorScheme: "dark", reducedMotion: "reduce" });
  page.setDefaultTimeout(15000);
  page.on("pageerror", error => problems.push(error.message));
  if (blocked) await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get() { throw new Error("Storage disabled"); } });
  });
  await page.goto(url);
  return page;
}


async function workbook(frame) {
  const example = frame.locator(".workbook-examples > details").first();
  await example.locator(":scope > summary").press("Enter");
  await example.getByText("Reveal worked answer").press("Enter");
  assert.equal(await example.locator("details[open]").count(), 1);
  const button = frame.getByRole("button", { name: "Return to Session Control" });
  assert.ok(await button.evaluate(el => el === el.parentElement.firstElementChild));
  await button.press("Enter");
  assert.ok(await frame.isHidden("#instructor-workbook"));
  assert.equal(await frame.evaluate(() => document.activeElement.id), "instructor");
  assert.equal(await frame.locator(".workbook-examples details[open]").count(), 0);
}

async function charts(frame, quarter) {
  const links = frame.locator(".session-nav a:not([hidden])");
  const ids = await links.evaluateAll(items => items.map(link => link.hash));
  assert.equal(ids.length, quarter === 2 ? 23 : 25);
  assert.equal(ids.filter(id => id.startsWith("#metric-")).length, 7);
  assert.equal(ids.filter(id => id.startsWith("#chart-")).length, 0);
  const menu = frame.locator("#menu-toggle");
  if (await menu.isVisible() && await menu.getAttribute("aria-expanded") === "false") await menu.press("Enter");
  await links.filter({ hasText: "Trend charts" }).press("Enter");
  const cards = frame.locator("#trend-charts .trend-card");
  assert.equal(await cards.count(), 7);
  for (const card of await cards.all()) {
    const disclosure = card.getByText("Chart data", { exact: true });
    assert.equal(await disclosure.evaluate(el => el.parentElement.open), !frame.page);
    if (await disclosure.evaluate(el => el.parentElement.open)) await disclosure.press("Enter");
    await disclosure.press("Enter");
    const table = card.locator("table");
    assert.ok(await table.isVisible());
    assert.deepEqual(await table.locator("thead th").allTextContents(), ["Period", "Value"]);
    assert.equal(await table.locator("tbody tr").count(), quarter + 1);
    const value = await table.locator("tbody tr:last-child td").innerText();
    assert.equal(await card.locator(".trend-value").innerText(), `Q${quarter} · ${value}`);
    await disclosure.press("Enter");
  }
}

async function live() {
  const db = join(directory, "pilot.sqlite");
  const keys = provisionPilot(db, ["Cedar", "Maple"], "configurable");
  const server = await startPilot(db, 0);
  try {
    const origin = "http://127.0.0.1:" + server.address().port;
    const session = key => fetch(origin + "/api/session", { headers: { Authorization: "Bearer " + key } });
    const page = await open(origin);
    await page.fill("#credential", keys.instructor);
    await page.press("#credential", "Enter");
    await page.selectOption("#setup-quarter-count", "3");
    await page.click("#setup-form button");
    await page.waitForSelector("#dashboard-phase");
    assert.ok(await page.isDisabled("#resolve"));
    assert.match(await page.innerText("#control-guidance"), /Wait for every team/);
    await page.click("#rotate-a");
    await page.waitForSelector("#issued");
    const replacement = await page.innerText("#issued-credential");
    assert.equal((await session(keys.a)).status, 401);
    assert.equal((await session(replacement)).status, 200);
    await page.click("#dismiss-credential");
    assert.ok(await page.isHidden("#issued"));
    assert.ok(!await page.evaluate(key => document.body.textContent.includes(key), replacement));
    await page.locator('a[href="#instructor-workbook"]').press("Enter");
    await workbook(page);
    await page.close();

    const command = async (key, action, body) => {
      const response = await fetch(origin + "/api/" + action, {
        method: "POST", headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      assert.equal(response.status, 200, action);
    };
    const decision = { training: 0, process: 1, complaints: 0, technology: 0, risk: 0,
      trainingFocus: null, trainingDirection: null, transferShifts: 0 };
    for (const quarter of [1, 2]) {
      for (const key of [replacement, keys.b]) await command(key, "submit", { quarter, decision });
      await command(keys.instructor, "resolve", { quarter });
      await command(keys.instructor, "publish", { quarter, nextIssue: { kind: "normal" } });
    }
    for (const key of [replacement, keys.b]) {
      const team = await open(origin);
      await team.fill("#credential", key);
      await team.press("#credential", "Enter");
      await team.waitForSelector("#team-trends");
      await charts(team, 2);
      await team.close();
    }
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
}

async function contrast(surface) {
  const ratios = await surface.evaluate(() => {
    const luminance = color => color.match(/[\d.]+/g).slice(0, 3).reduce((sum, v, i) => {
      const n = v / 255;
      return sum + [.2126, .7152, .0722][i] * (n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4);
    }, 0);
    const ratio = (a, b) => {
      const [low, high] = [a, b].map(luminance).sort((x, y) => x - y);
      return (high + .05) / (low + .05);
    };
    function background(el) {
      while (getComputedStyle(el).backgroundColor === "rgba(0, 0, 0, 0)") el = el.parentElement;
      return getComputedStyle(el).backgroundColor;
    }
    const results = {};
    for (const selector of ["#dashboard-phase", "#submission-count", "#instructor-issue",
      "#control-guidance", "#standings-content > p", ".impact-note", ".debrief-step:last-child h4"]) {
      const el = document.querySelector(selector);
      if (el?.getClientRects().length) results[selector] = ratio(getComputedStyle(el).color, background(el));
    }
    return results;
  });
  assert.ok(Object.keys(ratios).length >= 4);
  assert.ok(Math.min(...Object.values(ratios)) >= 4.5);
  console.log(await surface.getAttribute("html", "data-theme"), ratios);
}

async function layout(page, teacher, screen) {
  for (const width of [320, 768, 1280, 1920]) {
    await page.setViewportSize({ width, height: 960 });
    await page.selectOption("#appearance", width === 320 || width === 1280 ? "dark" : "light");
    assert.ok(await teacher.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Width " + width);
    await teacher.locator(screen === "#debrief" ? "#debrief-heading" : screen).evaluate(el => el.scrollIntoView({ block: "start" }));
    await page.locator('iframe[name="instructor"]').evaluate(el => el.scrollIntoView({ block: "start" }));
    if (width <= 768) await contrast(teacher);
    if (width === 320) {
      const regions = teacher.locator(":is(#teams, #dashboard-comparison, #final-standings) .results-table");
      for (const region of await regions.all()) {
        assert.ok(await region.evaluate(el => el.tabIndex === 0 && el.getAttribute("aria-label")
          && getComputedStyle(el).overflowX === "auto"
          && [...el.querySelectorAll("th")].every(th => getComputedStyle(th).overflowWrap === "normal")));
      }
    }
    await page.screenshot({ path: join(tmpdir(), "qe022-" + screen.slice(1) + "-" + width + ".png") });
  }
  await teacher.evaluate(() => document.documentElement.style.fontSize = "200%");
  assert.ok(await teacher.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await teacher.evaluate(() => document.documentElement.style.fontSize = "");
  await page.setViewportSize(viewport);
  await page.selectOption("#appearance", "system");
}

async function replay() {
  const page = await open(new URL("../docs/demo/qualityedge-sprint-022-offline.html", import.meta.url).href, true);
  const teacher = page.frame({ name: "instructor" });
  const teams = ["a", "b"].map(name => page.frame({ name }));
  const advance = n => page.evaluate(n => {
    for (let i = 0; i < n; i++) document.getElementById("next").click();
  }, n);
  await teacher.selectOption("#setup-complexity", "professional");
  await teacher.selectOption("#setup-quarter-count", "6");
  await page.click("#next");
  await teacher.waitForSelector("#instructor");
  await advance(1);
  assert.equal(await teacher.innerText("#submission-count"), "1 of 2");
  assert.ok(await teacher.isDisabled("#resolve"));
  await advance(1);
  assert.ok(await teacher.isEnabled("#resolve"));
  assert.ok(await teacher.isDisabled("#publish"));
  await advance(1);
  assert.ok(await teacher.isEnabled("#publish"));
  assert.equal(await teacher.locator("#dashboard-comparison table").count(), 0);
  assert.match(await teacher.innerText("#dashboard-phase"), /Instructor only/);
  await advance(5);
  for (const team of teams) await charts(team, 2);
  await advance(4);
  for (const team of teams) {
    await page.selectOption("#focus-view", "all");
    await charts(team, 3);
    await page.selectOption("#focus-view", team.name());
    await charts(team, 3);
    assert.ok(await team.isHidden("#instructor"));
  }
  for (const mode of ["all", "instructor"]) {
    await page.selectOption("#focus-view", mode);
    await page.click("#workbook-jump");
    await workbook(teacher);
  }
  const row = teacher.locator("#dashboard-comparison tbody tr").first();
  assert.deepEqual((await row.locator("td").allTextContents()).filter((_, i) => i === 1 || i === 3), ["85.00%", "$55,000"]);
  await layout(page, teacher, "#instructor");
  await advance(11);
  assert.match(await teacher.innerText("#dashboard-comparison caption"), /Q5/);
  assert.ok(await teacher.isHidden("#debrief"));
  assert.match(await teacher.innerText("#control-guidance"), /ends the session/);
  for (const role of [teacher, ...teams]) assert.ok(await role.isHidden("#final-standings"));
  await advance(1);
  assert.ok(await teacher.isVisible("#debrief"));
  assert.equal(await teacher.locator(".debrief-chart").count(), 8);
  assert.match(await teacher.innerText("#debrief-content"), /Who will own it/);
  for (const team of teams) {
    assert.equal(await team.textContent("#final-standings"), await teacher.textContent("#final-standings"));
    assert.equal(await team.textContent("#debrief-content"), "");
  }
  await page.click("#workbook-jump");
  await teacher.locator(".workbook-examples > details > summary").first().press("Enter");
  await teacher.getByText("Reveal worked answer").first().press("Enter");
  await page.click("#final-debrief");
  assert.equal(await teacher.locator(".workbook-examples details[open]").count(), 0);
  await layout(page, teacher, "#debrief");
  await teacher.getByRole("button", { name: "Review detailed results" }).press("Enter");
  assert.equal(await teacher.evaluate(() => document.activeElement.id), "private-title");
  await page.click("#restart");
  assert.ok(await teacher.isHidden("#debrief"));
  await page.close();
}

try {
  await live();
  await replay();
  assert.deepEqual(problems, []);
  console.log("022 dashboard, private boundaries, chart inventory and tables, workbook return, final review and reflow passed");
} finally {
  await browser.close();
  await rm(directory, { recursive: true, force: true });
}
