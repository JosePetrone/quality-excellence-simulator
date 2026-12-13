import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { startPilot } from "../scripts/serve-pilot.mjs";
import { provisionPilot } from "../src/pilot-store.mjs";

const { chromium } = await import(pathToFileURL(process.env.CODEX_PLAYWRIGHT_CORE).href);
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] });
const directory = await mkdtemp(join(tmpdir(), "qe020-"));
const problems = [];
const viewport = { width: 1280, height: 960 };
const back = '#selected-result [data-return-purchase="Q2-process"]';

async function open(url, blocked = false) {
  const page = await browser.newPage({ viewport, colorScheme: "dark", reducedMotion: "reduce" });
  page.setDefaultTimeout(8000);
  page.on("pageerror", error => problems.push(error.message));
  if (blocked) await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get() { throw new Error("Storage disabled"); } });
  });
  await page.goto(url);
  return page;
}

async function navigate(team, id) {
  const menu = team.locator("#menu-toggle");
  if (await menu.isVisible()) {
    assert.match(await menu.innerText(), /Team navigation/i);
    if (await menu.getAttribute("aria-expanded") === "false") await menu.press("Enter");
  }
  const link = team.locator('.session-nav a[href="#' + id + '"]');
  await link.press("Enter");
  assert.equal(await link.getAttribute("aria-current"), "location");
  await team.waitForFunction(target => {
    const focused = document.activeElement;
    const nav = document.querySelector(".session-nav").getBoundingClientRect();
    const box = focused.getBoundingClientRect();
    return document.getElementById(target)?.contains(focused) && box.top >= nav.bottom - 1 && box.top < innerHeight;
  }, id);
}

async function metric(team, key) {
  await team.locator('#selected-result [data-metric="' + key + '"]').press("Enter");
  const detail = team.locator("#metric-detail");
  await detail.waitFor();
  assert.ok(await detail.locator("a").count() > 0, "metric learning link");
  return detail.innerText();
}

async function live() {
  const db = join(directory, "live.sqlite");
  const keys = provisionPilot(db, ["Cedar", "Maple"], "configurable");
  const server = await startPilot(db, 0);
  try {
    const origin = "http://127.0.0.1:" + server.address().port;
    async function command(role, action, body) {
      const response = await fetch(origin + "/api/" + action, {
        method: "POST", headers: { Authorization: "Bearer " + keys[role], "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      assert.equal(response.status, 200, action);
      return response.json();
    }
    await command("instructor", "start", { complexity: "professional", quarterCount: 3 });
    const team = await open(origin);
    async function signIn(role, selector) {
      await team.fill("#credential", keys[role]);
      await team.locator("#credential").press("Enter");
      await team.waitForSelector(selector);
    }
    await signIn("a", "#empty-performance");
    for (const width of [500, 1280, 500, 768, 320, 1920, 1280]) {
      await team.setViewportSize({ width, height: 960 });
      if (width < 768) {
        await team.waitForSelector('#menu-toggle[aria-expanded="false"]');
        await team.locator("#menu-toggle").press("Enter");
        assert.ok(await team.isVisible('.session-nav a[href="#team"]'));
      } else await team.waitForSelector('.session-nav a[href="#team"]');
    }
    const zero = { training: 0, process: 0, complaints: 0, technology: 0, risk: 0,
      trainingFocus: null, trainingDirection: null, transferShifts: 0 };
    for (let quarter = 1; quarter <= 3; quarter++) {
      const decision = quarter === 3 ? { ...zero, process: 1, transferShifts: 1 } : {
        ...zero, training: 2, process: quarter, trainingFocus: "cross-training",
        trainingDirection: quarter === 1 ? "a-to-b" : "b-to-a",
      };
      await command("a", "submit", { quarter, decision });
      await command("b", "submit", { quarter, decision: zero });
      await command("instructor", "resolve", { quarter });
      await team.reload();
      await team.waitForSelector("#accepted-decision");
      if (quarter > 1) await navigate(team, "team-trends");
      assert.equal(await team.locator("#results-quarter option").count(), quarter - 1);
      assert.equal(await team.locator('[data-effect-quarter="' + quarter + '"]').count(), 0);
      if (quarter === 1) assert.ok(await team.isHidden("#team-trends"));
      const nextIssue = quarter === 1 ? { kind: "normal" } : { kind: "staffing-shortage", cell: "b" };
      await command("instructor", "publish", quarter === 3 ? { quarter } : { quarter, nextIssue });
      await team.reload();
      await team.waitForSelector("#team-trends");
      assert.equal(await team.inputValue("#results-quarter"), String(quarter));
    }
    assert.ok(await team.isHidden("#team"));
    const delivery = await metric(team, "onTimePercent");
    assert.match(delivery, /transfer[^\n]*85(\.00)?%/i);
    assert.match(delivery, /process[^\n]*83(\.00)?%/i);
    assert.ok(await team.locator(back).count() > 0);
    await team.click("#sign-out");
    const privateNodes = "#metric-detail, [data-return-purchase], [data-effect-quarter], #results-quarter option";
    assert.equal(await team.locator(privateNodes).count(), 0);
    await signIn("instructor", "#instructor");
    assert.equal(await team.locator(privateNodes).count(), 0);
    assert.ok(await team.isHidden("#team-trends"));
    await team.click("#sign-out");
    await signIn("b", "#team-trends");
    assert.equal(await team.locator(back).count(), 0);
    assert.ok(await team.isHidden("#instructor-workbook"));
    await team.close();
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
}

async function revealQuarter(team, quarter) {
  const button = team.locator("#toggle-Q" + quarter);
  if (await button.getAttribute("aria-expanded") !== "true") await button.press("Enter");
  await team.waitForSelector("#purchases-Q" + quarter);
}

async function reviewLayout(page, team) {
  for (const width of [320, 768, 1280, 1920]) {
    await page.setViewportSize({ width, height: 960 });
    for (const surface of [page, team]) {
      assert.ok(await surface.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "overflow " + width);
    }
  }
  await page.setViewportSize(viewport);
  const zoom = await team.addStyleTag({ content: "html { font-size:200% !important }" });
  assert.ok(await team.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "200% text");
  await zoom.evaluate(el => el.remove());
  const contrast = await team.evaluate(() => {
    function luminance(color) {
      return color.match(/[\d.]+/g).slice(0, 3).reduce((sum, value, i) => {
        const n = value / 255;
        return sum + [.2126, .7152, .0722][i] * (n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4);
      }, 0);
    }
    return [".session-nav [aria-current]", "#toggle-Q2", "#metric-detail", "#purchase-Q2-process a"].map(selector => {
      const el = document.querySelector(selector);
      let surface = el;
      while (getComputedStyle(surface).backgroundColor === "rgba(0, 0, 0, 0)") surface = surface.parentElement;
      const [low, high] = [getComputedStyle(el).color, getComputedStyle(surface).backgroundColor]
        .map(luminance).sort((a, b) => a - b);
      return [selector, (high + .05) / (low + .05)];
    });
  });
  console.log("Review text contrast", contrast);
  for (const [selector, ratio] of contrast) assert.ok(ratio >= 4.5, selector);
}

async function replay() {
  const page = await open(new URL("../docs/demo/qualityedge-sprint-020-offline.html", import.meta.url).href, true);
  const teacher = page.frame({ name: "instructor" });
  const cedar = page.frame({ name: "a" });
  const maple = page.frame({ name: "b" });
  const advance = steps => page.evaluate(n => {
    for (let i = 0; i < n; i++) document.getElementById("next").click();
  }, steps);
  await teacher.selectOption("#setup-complexity", "professional");
  await teacher.selectOption("#setup-quarter-count", "6");
  await page.click("#next");
  await cedar.waitForSelector("#decision-form");
  await advance(8);
  assert.equal(await page.inputValue("#focus-view"), "all");
  const position = await page.innerText("#position");
  for (const team of [cedar, maple]) {
    await team.waitForSelector("#menu-toggle");
    await team.fill("#process", "2");
    await navigate(team, "team-trends");
    await team.selectOption("#results-quarter", "1");
    await navigate(team, "team-block-history");
    await revealQuarter(team, 2);
    assert.equal(await team.locator('[data-effect-quarter="3"]').count(), 0);
    await team.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await team.waitForFunction(() => {
      const bounds = document.querySelector(".session-nav").getBoundingClientRect();
      return bounds.top >= 0 && bounds.bottom < innerHeight;
    });
    await navigate(team, "team-insights");
    assert.equal(await team.locator("#team-insights .learning-links > li").count(), 7);
    await navigate(team, "team");
    assert.equal(await team.inputValue("#process"), "2");
  }
  for (const team of [maple, cedar]) {
    await page.selectOption("#focus-view", team.name());
    await team.waitForSelector('.session-nav a[href="#team-trends"]');
    await navigate(team, "team-trends");
    assert.equal(await team.inputValue("#results-quarter"), "1");
    await team.selectOption("#results-quarter", "2");
    await navigate(team, "team-block-history");
    await navigate(team, "team");
    assert.equal(await team.inputValue("#process"), "2");
  }
  assert.equal(await page.innerText("#position"), position);
  await advance(4);
  await cedar.selectOption("#results-quarter", "2");
  await navigate(cedar, "team-block-history");
  await revealQuarter(cedar, 2);
  const purchase = cedar.locator("#purchase-Q2-process");
  assert.match(await purchase.innerText(), /\$10,000/);
  await purchase.locator('[data-effect-quarter="3"]').press("Enter");
  assert.equal(await cedar.inputValue("#results-quarter"), "3");
  await cedar.locator(back).first().press("Enter");
  assert.ok(await purchase.isVisible());
  assert.ok(await purchase.evaluate(el => el.contains(document.activeElement)));
  await navigate(cedar, "team-block-history");
  await page.locator('iframe[name="a"]').screenshot({ path: "/tmp/qe020-history.png" });
  await navigate(cedar, "team-trends");
  await page.locator('iframe[name="a"]').screenshot({ path: "/tmp/qe020-results.png" });
  const delivery = await metric(cedar, "onTimePercent");
  for (const pattern of [/85(\.00)?%/, /87(\.00)?%/, /-2(?:\.00)? percentage points/, /transfer[^\n]*83(\.00)?%/i]) {
    assert.match(delivery, pattern);
  }
  const profit = await metric(cedar, "operatingProfit");
  for (const amount of ["$35,000", "$55,000", "$20,000", "$5,000"]) assert.ok(profit.includes(amount), profit);
  assert.match(await metric(cedar, "operatingMarginPercent"), /\+4(?:\.00)? percentage points/);
  assert.equal(await cedar.locator(".trend-card table").count(), 7);
  assert.equal(await cedar.locator(".trend-card table tbody tr").count(), 28);
  for (const mode of ["light", "dark"]) {
    await page.selectOption("#appearance", mode);
    for (const frame of page.frames()) await frame.waitForFunction(v => document.documentElement.dataset.theme === v, mode);
    await reviewLayout(page, cedar);
    assert.equal(await cedar.inputValue("#results-quarter"), "3");
    assert.equal(await cedar.inputValue("#process"), "1");
  }
  await advance(12);
  await navigate(cedar, "team-block-history");
  await revealQuarter(cedar, 5);
  assert.match(await cedar.innerText("#purchases-Q5"), /freeze|frozen/i);
  await revealQuarter(cedar, 6);
  assert.match(await cedar.innerText("#purchase-Q6-technology"), /beyond|no effect|after|outside/i);
  assert.equal(await cedar.locator('[data-effect-quarter="7"]').count(), 0);
  await page.click("#restart");
  await cedar.waitForSelector("#team-waiting");
  assert.equal(await cedar.locator("#metric-detail, [data-return-purchase], [data-effect-quarter]").count(), 0);
  await page.close();
}

try {
  await live();
  await replay();
  assert.deepEqual(problems, []);
  console.log("Sprint 020 browser acceptance passed.");
} finally {
  await browser.close();
  await rm(directory, { force: true, recursive: true });
}
