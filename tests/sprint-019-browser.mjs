import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { startPilot } from "../scripts/serve-pilot.mjs";
import { provisionPilot } from "../src/pilot-store.mjs";
import { workbook } from "../src/pilot-workbook.mjs";

const { chromium } = await import(pathToFileURL(process.env.CODEX_PLAYWRIGHT_CORE).href);
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] });
const directory = await mkdtemp(join(tmpdir(), "qualityedge-019-"));
const viewport = { width: 1280, height: 960 };
const problems = [];
const offline = new URL("../docs/demo/qualityedge-sprint-019-offline.html", import.meta.url).href;

async function openPage(url, colorScheme, block = false) {
  const page = await browser.newPage({ viewport, colorScheme });
  page.setDefaultTimeout(10000);
  page.on("pageerror", e => problems.push(e.message));
  await page.addInitScript(blocked => {
    if (blocked) Object.defineProperty(window, "localStorage", { get() { throw new Error("Storage disabled"); } });
    // Observe the head before content can paint, even on reload and srcdoc navigation.
    const observer = new MutationObserver(() => {
      if (!document.body) return;
      window.startupTheme = document.documentElement.dataset.theme;
      observer.disconnect();
    });
    observer.observe(document, { childList: true, subtree: true });
  }, block);
  await page.goto(url);
  assert.equal(await page.evaluate(() => window.startupTheme), colorScheme);
  return page;
}

async function theme(page, value) {
  await page.waitForFunction(v => document.documentElement.dataset.theme === v, value);
}

async function layout(page, surface = page) {
  for (const width of [320, 768, 1280, 1920]) {
    await page.setViewportSize({ width, height: 960 });
    assert.ok(await surface.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "overflow " + width);
  }
  await page.setViewportSize(viewport);
  const zoom = await surface.addStyleTag({ content: "html { font-size:200% !important }" });
  assert.ok(await surface.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "200% text");
  await zoom.evaluate(el => el.remove());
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
    for (const selector of [".masthead strong", "#appearance", "#team-title", "#guidance", "#review-decision",
      "#pilot-spend", "#process", "#decision-performance-values dd", ".trend-card", ".learning-clause"]) {
      const el = document.querySelector(selector);
      if (el?.getClientRects().length) results[selector] = ratio(getComputedStyle(el).color, background(el));
    }
    const input = document.getElementById("process");
    const style = getComputedStyle(input);
    results.boundary = ratio(style.borderTopColor, background(input.parentElement));
    results.focus = ratio(style.outlineColor, background(input.parentElement));
    const graphic = document.querySelector("#decision-performance-values svg");
    if (graphic) results.graphic = ratio(getComputedStyle(graphic).color, background(graphic));
    return results;
  });
  console.log("Contrast", ratios);
  for (const [name, value] of Object.entries(ratios)) {
    assert.ok(value >= (["boundary", "focus", "graphic"].includes(name) ? 3 : 4.5), name);
  }
}

async function live() {
  const path = join(directory, "live.sqlite");
  const keys = provisionPilot(path, ["Cedar", "Maple"], "configurable");
  const server = await startPilot(path, 0);
  const origin = "http://127.0.0.1:" + server.address().port;
  try {
    for (const key of [keys.a, keys.b]) {
      const res = await fetch(origin + "/api/workbook", { headers: { Authorization: "Bearer " + key } });
      assert.equal(res.status, 403);
    }
    for (const asset of ["/", "/pilot.css", "/pilot-view.js", "/pilot-theme.js", "/participant.ts", "/simulation.ts"]) {
      const res = await fetch(origin + asset);
      assert.equal(res.status, 200);
      assert.ok(!(await res.text()).includes(workbook.coverage.question));
    }
    const team = await openPage(origin, "light");
    const teacher = await openPage(origin, "dark", true);
    await teacher.selectOption("#appearance", "light");
    await theme(teacher, "light");
    await team.keyboard.press("Tab");
    await team.keyboard.press("Enter");
    assert.equal(await team.evaluate(() => document.activeElement.id), "main");
    await team.emulateMedia({ colorScheme: "dark" });
    await theme(team, "dark");
    await team.locator("#appearance").press("End");
    await team.emulateMedia({ colorScheme: "light" });
    await theme(team, "dark");
    await team.reload();
    assert.equal(await team.evaluate(() => window.startupTheme), "dark");
    const joinSession = async (page, key) => {
      await page.fill("#credential", key);
      await page.locator("#credential").press("Enter");
    };
    await joinSession(team, "invalid");
    await team.getByText(/invalid or expired/).waitFor();
    await joinSession(team, keys.a);
    await team.waitForSelector("#team-waiting");
    await joinSession(teacher, keys.instructor);
    await teacher.waitForSelector("#setup-form");
    await teacher.keyboard.press("Tab");
    assert.equal(await teacher.evaluate(() => document.activeElement.id), "appearance");
    await teacher.locator("#setup-complexity").press("Home");
    assert.ok(await teacher.isHidden(".setup-brief"));
    await teacher.locator("#setup-complexity").press("End");
    await teacher.locator("#setup-quarter-count").press("Home");
    await teacher.route("**/api/start", route => route.fulfill({ status: 400, json: { error: "invalid-setup" } }), { times: 1 });
    await teacher.locator("#setup-form button").press("Enter");
    await teacher.getByText(/could not be completed/).waitFor();
    assert.equal(await teacher.inputValue("#setup-quarter-count"), "3");
    await teacher.locator("#setup-form button").press("Enter");
    await teacher.waitForSelector("#instructor");
    assert.ok(await teacher.isHidden("#setup-form"));
    await team.waitForSelector("#business-brief");
    await team.reload();
    await team.waitForSelector("#professional-brief");
    assert.ok(await team.isVisible("#empty-performance"));
    const posts = [];
    team.on("request", request => { if (request.method() === "POST") posts.push(request.url()); });
    await team.fill("#process", "1.5");
    await team.locator("#review-decision").press("Enter");
    assert.equal(await team.getAttribute("#process", "aria-invalid"), "true");
    await team.fill("#process", "5");
    await team.getByRole("button", { name: /Increase Complaint/i }).press("Enter");
    assert.match(await team.innerText("#pilot-budget-warning"), /over/);
    await team.getByRole("button", { name: /Decrease Complaint/i }).press("Enter");
    assert.match(await team.innerText("#pilot-allowance-balance"), /^\$0 remaining/);
    await team.locator("#review-decision").press("Enter");
    assert.equal(await team.evaluate(() => document.activeElement.id), "review-title");
    await team.locator("#edit-decision").press("Enter");
    assert.equal(await team.evaluate(() => document.activeElement.id), "review-decision");
    assert.equal(await team.inputValue("#process"), "5");
    for (const color of ["dark", "light"]) {
      await team.selectOption("#appearance", color);
      await team.locator("#process").press("Tab");
      await team.keyboard.press("Shift+Tab");
      assert.ok(await team.locator("#process").evaluate(input => input.matches(":focus-visible")));
      await contrast(team);
      await team.screenshot({ path: join(tmpdir(), "qe019-opening-" + color + ".png") });
    }
    assert.equal(posts.length, 0);
    await team.route("**/api/submit", route => route.fulfill({ status: 409, json: { error: "stale" } }), { times: 1 });
    await team.keyboard.press("Tab");
    await team.locator("#review-decision").press("Enter");
    await team.keyboard.press("Tab");
    await team.keyboard.press("Tab");
    assert.equal(await team.evaluate(() => document.activeElement.id), "confirm-decision");
    await team.keyboard.press("Enter");
    await team.waitForSelector("#decision-form");
    await team.waitForFunction(() => !document.getElementById("session").hasAttribute("aria-busy"));
    assert.equal(await team.inputValue("#process"), "5");
    await team.route("**/api/submit", async route => {
      const success = await route.fetch();
      assert.equal(success.status(), 200);
      await route.abort();
    }, { times: 1 });
    await team.click("#review-decision");
    await team.evaluate(() => {
      const confirm = document.getElementById("confirm-decision");
      confirm.click();
      confirm.click();
    });
    await team.waitForSelector("#accepted-decision");
    assert.equal(posts.length, 2);
    assert.ok(await team.isHidden("#team-trends"));
    await team.click("#sign-out");
    assert.equal(await team.textContent("#accepted-decision"), "");
    await Promise.all([teacher.close(), team.close()]);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
}

async function replay() {
  const page = await openPage(offline, "light");
  const cedar = page.frame({ name: "a" });
  await cedar.waitForSelector("#team-waiting");
  await page.selectOption("#appearance", "dark");
  await page.reload();
  await page.frame({ name: "a" }).waitForSelector("#team-waiting");
  for (const frame of page.frames()) assert.equal(await frame.evaluate(() => window.startupTheme), "dark");
  const team = page.frame({ name: "a" });
  const teacher = page.frame({ name: "instructor" });
  for (const complexity of ["foundational", "professional"]) {
    for (const length of ["3", "6"]) {
      await teacher.selectOption("#setup-complexity", complexity);
      await teacher.selectOption("#setup-quarter-count", length);
      await page.click("#next");
      await team.waitForSelector("#decision-form");
      assert.match(await team.innerText("#phase"), new RegExp("of " + length));
      assert.equal(await team.isVisible("#professional-brief"), complexity === "professional");
      if (complexity === "professional" && length === "6") break;
      await page.click("#restart");
    }
  }
  await page.selectOption("#focus-view", "a");
  await team.waitForSelector("#training-direction");
  assert.equal(await team.inputValue("#training-direction"), "a-to-b");
  assert.equal(await team.innerText("#process-period"), "Q2 only");
  assert.equal(await team.innerText("#training-period"), "Q2 through Q6");
  await page.evaluate(() => {
    for (let i = 0; i < 12; i++) document.getElementById("next").click();
  });
  await team.waitForSelector("#staffing-preview");
  assert.match(await team.innerText("#staffing-preview"), /Cell B to Cell A.*1 shift uncovered/);
  assert.match(await team.innerText("#pilot-budget"), /130,000[\s\S]+210,000/);
  assert.equal(await team.innerText("#pilot-allowance-balance"), "$120,000 remaining");
  assert.deepEqual(await team.locator("#decision-performance-values small").allTextContents(), [
    "Worse · -2.00 points vs Q2", "Improved · +4.00 percentage points vs Q2",
    "Worse · -2.00 percentage points vs Q2", "Unchanged · 0 PPM vs Q2",
    "Unchanged · $0 vs Q2", "Unchanged · 0.00 transactions/hour vs Q2",
  ]);
  await team.selectOption("#results-quarter", "2");
  const learning = team.locator("#selected-result summary").filter({ hasText: "ISO 9001 Learning Insights" });
  if (!await learning.evaluate(el => el.parentElement.open)) await learning.press("Enter");
  const position = await page.innerText("#position");
  for (const mode of ["dark", "light"]) {
    await team.locator("#process").press("Tab");
    await page.keyboard.press("Shift+Tab");
    await team.evaluate(value => window.pilotAppearance.choose(value), mode);
    for (const frame of page.frames()) await theme(frame, mode);
    assert.equal(await team.evaluate(() => document.activeElement.id), "process");
    assert.equal(await team.inputValue("#process"), "1");
    assert.equal(await team.inputValue("#results-quarter"), "2");
    assert.equal(await page.innerText("#position"), position);
    const topics = team.locator("#selected-result .learning-links > li");
    assert.equal(await topics.count(), 7);
    for (const topic of await topics.all()) {
      assert.ok(await topic.locator(".learning-clause").isVisible());
      assert.match(await topic.locator(".learning-clause").innerText(), /^\d+\.\d+.* [A-Z]/);
      assert.match(await topic.locator(".learning-question").innerText(), /\?/);
      assert.match(await topic.innerText(), /Observed Q2/);
    }
    assert.equal(await team.locator(".trend-card table").count(), 7);
    assert.equal(await team.locator(".trend-card table tbody tr").count(), 28);
    await contrast(team);
    await layout(page, team);
    await team.evaluate(() => scrollTo(0, 0));
    await page.setViewportSize({ width: 1536, height: 3000 });
    await team.locator("#team").screenshot({ path: join(tmpdir(), "qe019-decision-" + mode + ".png") });
  }
  await page.setViewportSize({ width: 320, height: 920 });
  const menu = team.locator("#menu-toggle");
  if (await menu.getAttribute("aria-expanded") === "true") await menu.press("Enter");
  await menu.press("Enter");
  await team.locator('a[href="#team-trends"]').press("Enter");
  assert.equal(await team.getAttribute(".session-links [aria-current]", "href"), "#team-trends");
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
  assert.ok(await team.evaluate(() => matchMedia("(forced-colors:active) and (prefers-reduced-motion:reduce)").matches));
  await page.emulateMedia({ media: "print", forcedColors: "none" });
  assert.ok(await team.isHidden(".session-nav"));
  await page.emulateMedia({ media: "screen" });
  await page.evaluate(() => { for (let i = 0; i < 8; i++) document.getElementById("next").click(); });
  assert.match(await team.innerText("#training-timing"), /no effect/);
  await page.click("#restart");
  await team.waitForSelector("#team-waiting");
  assert.equal(await page.inputValue("#appearance"), "light");
  await page.close();

  const blocked = await openPage(offline, "dark", true);
  await blocked.frame({ name: "instructor" }).waitForSelector("#setup-form");
  await blocked.selectOption("#appearance", "light");
  for (const frame of blocked.frames()) await theme(frame, "light");
  await blocked.selectOption("#appearance", "system");
  for (const frame of blocked.frames()) await theme(frame, "dark");
  await blocked.close();
}

try {
  await live();
  await replay();
  assert.deepEqual(problems, []);
  console.log("Sprint 019 browser acceptance passed.");
} finally {
  await browser.close();
  await rm(directory, { force: true, recursive: true });
}
