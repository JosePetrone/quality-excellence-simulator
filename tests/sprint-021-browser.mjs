import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { startPilot } from "../scripts/serve-pilot.mjs";
import { provisionPilot } from "../src/pilot-store.mjs";

const { chromium } = await import(pathToFileURL(process.env.CODEX_PLAYWRIGHT_CORE).href);
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] });
const directory = await mkdtemp(join(tmpdir(), "qe021-"));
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

const active = ".session-nav [aria-current]";
async function navigate(team, id) {
  const menu = team.locator("#menu-toggle");
  if (await menu.getAttribute("aria-expanded") === "false" && await menu.isVisible()) await menu.press("Enter");
  const link = team.locator('.session-nav a[href="#' + id + '"]');
  await link.press("Enter");
  assert.equal(await team.getAttribute(active, "href"), "#" + id);
  const focused = await team.evaluate(key => {
    const target = document.getElementById(key);
    const focus = document.activeElement;
    const bottom = document.querySelector(".session-nav").getBoundingClientRect().bottom;
    const top = focus.getBoundingClientRect().top;
    return {
      correct: target.matches("[data-metric]") ? focus.id === "metric-detail" : target.contains(focus),
      expanded: !target.closest("details:not([open])") && target.getAttribute("aria-expanded") !== "false",
      visible: top >= bottom - 1 && top < innerHeight,
      top, bottom,
    };
  }, id);
  assert.ok(focused.correct && focused.expanded && focused.visible, id + " " + JSON.stringify(focused));
}

async function traverse(team, quarter, historical = true) {
  const pins = await team.evaluate(historical => {
    const links = [...document.querySelectorAll(".session-nav a:not([hidden])")];
    const targets = [...document.querySelectorAll(".session-workspace details, .purchase-toggle, [data-metric]")]
      .filter(target => !target.closest("[hidden]") && (historical || !target.id.startsWith("chart-")));
    for (const target of targets) {
      if (!links.some(link => link.hash === "#" + target.id)) throw Error("Missing pin " + target.outerHTML.slice(0, 100));
    }
    return links.map(link => [link.hash.slice(1), link.textContent]);
  }, historical);
  assert.equal(new Set(pins.map(([, label]) => label)).size, pins.length);
  assert.equal(pins.filter(([id]) => id.startsWith("metric-")).length, 7);
  assert.equal(pins.filter(([id]) => id.startsWith("chart-")).length, historical ? 7 : 0);
  for (const prefix of ["private-Q", "toggle-Q"]) {
    assert.equal(pins.filter(([id]) => id.startsWith(prefix)).length, quarter);
  }
  for (const [id] of pins) {
    await team.evaluate(key => {
      const target = document.getElementById(key);
      if (target.getAttribute("aria-expanded") === "true") target.click();
      for (let node = target; node; node = node.parentElement) {
        if (node.matches("details")) node.open = false;
      }
    }, id);
    await navigate(team, id);
    await navigate(team, id);
  }
  console.log("Traversed", pins.length, "pins closed and open");
}

async function topics(frame, root, quarter) {
  const review = frame.locator(root);
  const choices = review.locator(".topic-choices button");
  assert.equal(await choices.count(), 7);
  for (const [index, choice] of (await choices.all()).entries()) {
    await choice.press("Enter");
    const topic = review.locator(".learning-links > li").nth(index);
    assert.ok(await topic.evaluate(el => el === document.activeElement));
    const ref = topic.locator("h4 + .learning-reference");
    assert.match(await ref.innerText(), /ISO 9001:2015\s+\d+\.\d+.* [A-Z]/);
    const text = await topic.innerText();
    assert.match(text, new RegExp("Observed Q" + quarter + "[\\s\\S]+Decision ·[\\s\\S]+Evidence ·[\\s\\S]+\\?"));
    if (text.includes("9.1.3")) assert.match(text, /Financial teaching application/);
  }
}

async function workbook(page) {
  const link = page.locator('a[href="#instructor-workbook"]');
  let retry = true;
  await page.route("**/api/workbook", route => {
    if (!retry) return route.continue();
    retry = false;
    return route.fulfill({ status: 503, body: "{}" });
  });
  await link.press("Enter");
  await page.getByRole("button", { name: "Retry workbook" }).press("Enter");
  const examples = page.locator(".workbook-examples > details");
  await examples.first().waitFor();
  assert.equal(await examples.count(), 4);
  for (const example of await examples.all()) {
    const title = example.locator(":scope > summary");
    await title.press("Enter");
    const hint = example.getByText("Reveal optional hint");
    const answer = example.getByText("Reveal worked answer");
    assert.equal(await example.locator("details[open]").count(), 0);
    await hint.press("Enter");
    assert.equal(await answer.evaluate(el => el.parentElement.open), false);
    await hint.press("Enter");
    await answer.press("Enter");
    assert.equal(await hint.evaluate(el => el.parentElement.open), false);
    assert.equal(await answer.evaluate(el => el.parentElement.open), true);
  }
  await page.getByText("Return to Session Control").press("Enter");
  await link.press("Enter");
  assert.equal(await page.locator("#workbook-content details[open]").count(), 0);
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
    assert.equal(await team.locator(".session-nav [data-pin]").count(), 0);
    const zero = { training: 0, process: 0, complaints: 0, technology: 0, risk: 0,
      trainingFocus: null, trainingDirection: null, transferShifts: 0 };
    for (let quarter = 1; quarter <= 3; quarter++) {
      await command("a", "submit", { quarter, decision: { ...zero, process: 1 } });
      await command("b", "submit", { quarter, decision: zero });
      await command("instructor", "resolve", { quarter });
      await team.reload();
      await team.waitForSelector("#accepted-decision");
      assert.equal(await team.locator("#results-quarter option").count(), quarter - 1);
      assert.equal(await team.locator('[href="#private-Q' + quarter + '"]').count(), 0);
      if (quarter === 3) {
        await traverse(team, 2, false);
        await navigate(team, "team");
        await navigate(team, "toggle-Q2");
        await team.locator('#purchase-Q2-process [data-effect-quarter="2"]').press("Enter");
        await team.locator(back).first().press("Enter");
        assert.equal(await team.getAttribute(active, "href"), "#toggle-Q2");
      }
      await command("instructor", "publish", quarter === 3 ? { quarter } : { quarter, nextIssue: { kind: "normal" } });
      await team.waitForSelector("#toggle-Q" + quarter, { state: "attached" });
    }
    assert.equal(await team.getAttribute(active, "href"), "#toggle-Q2");
    assert.equal(await team.inputValue("#results-quarter"), "2");
    await team.click("#sign-out");
    assert.equal(await team.locator(".session-nav [data-pin]").count(), 0);
    await signIn("instructor", "#instructor");
    assert.equal(await team.locator(".session-nav [data-pin]").count(), 0);
    await workbook(team);
    await team.click("#sign-out");

    // Inject a second approved reference and a gap into the client only.
    await team.route("**/pilot-view.js", async route => {
      const response = await route.fetch();
      const body = (await response.text()).replace("const learningQuestions =", `
        learningInsights["On-time delivery"] = [learningInsights["On-time delivery"], learningInsights["Employee productivity"]];
        delete learningInsights["Customer satisfaction"];
        const learningQuestions =`);
      await route.fulfill({ response, body });
    });
    await team.reload();
    await signIn("b", "#team-trends");
    await navigate(team, "team-insights");
    const topics = team.locator(".learning-reference");
    assert.match(await topics.first().innerText(), /8\.5\.1[\s\S]*7\.2 Competence/);
    assert.match(await topics.nth(1).innerText(), /Mapping missing/);
    await team.close();
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
}

async function replay() {
  const page = await open(new URL("../docs/demo/qualityedge-sprint-021-offline.html", import.meta.url).href, true);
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
  await traverse(cedar, 2);
  for (const team of [cedar, maple]) {
    await page.selectOption("#focus-view", "all");
    await navigate(team, "team-insights");
    await page.selectOption("#focus-view", team.name());
    await team.fill("#process", "2");
    await team.selectOption("#results-quarter", "1");
    for (const width of [320, 768, 1280, 1920, 320, 1280]) {
      await page.setViewportSize({ width, height: 960 });
      await team.waitForFunction(() => matchMedia("(min-width:768px)").matches ===
        (document.querySelector("#menu-toggle").getAttribute("aria-expanded") === "true"));
      await navigate(team, "team-insights");
      assert.ok(await team.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    await navigate(team, "team");
    assert.equal(await team.inputValue("#process"), "2");
    assert.equal(await team.inputValue("#results-quarter"), "1");
    await team.selectOption("#results-quarter", "2");
  }
  await page.selectOption("#focus-view", "a");
  await navigate(cedar, "private-Q2");
  await page.click("#back");
  assert.equal(await cedar.getAttribute(active, "href"), "#team");
  await advance(1);
  await page.click("#team-results");
  await advance(1);
  assert.equal(await cedar.getAttribute(active, "href"), "#team-trends");
  await advance(3);
  await cedar.selectOption("#results-quarter", "3");
  for (const mode of ["light", "dark"]) {
    await page.selectOption("#appearance", mode);
    await navigate(cedar, "team-insights");
    await topics(cedar, "#team-insights", 3);
    await navigate(cedar, "team-insights");
    await page.locator('iframe[name="a"]').screenshot({ path: join(tmpdir(), "qe021-insights-" + mode + ".png") });
    await page.selectOption("#focus-view", "instructor");
    await page.click("#workbook-jump");
    await teacher.waitForSelector(".workbook-examples");
    await page.locator('iframe[name="instructor"]').screenshot({ path: join(tmpdir(), "qe021-workbook-" + mode + ".png") });
    await page.selectOption("#focus-view", "a");
  }
  await cedar.evaluate(() => document.documentElement.style.fontSize = "200%");
  await navigate(cedar, "chart-onTimePercent");
  assert.ok(await cedar.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await cedar.evaluate(() => document.documentElement.style.fontSize = "");
  await advance(12);
  await page.selectOption("#focus-view", "instructor");
  await page.click("#final-debrief");
  await teacher.selectOption("#debrief-learning-quarter", "3");
  for (const mode of ["light", "dark"]) {
    await page.selectOption("#appearance", mode);
    await topics(teacher, "#debrief", 3);
  }
  await page.click("#restart");
  assert.equal(await cedar.locator("[data-pin]").count(), 0);
  assert.equal(await teacher.locator(".workbook-examples").count(), 0);
  await page.close();
}

try {
  await live();
  await replay();
  assert.deepEqual(problems, []);
  console.log("Sprint 021 browser acceptance passed.");
} finally {
  await browser.close();
  await rm(directory, { recursive: true, force: true });
}
