import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { createParticipant } from "../src/participant.ts";
import { provisionPilot } from "../src/pilot-store.mjs";
import { startPilot } from "../scripts/serve-pilot.mjs";

const { chromium } = await import(pathToFileURL(process.env.CODEX_PLAYWRIGHT_CORE).href);
const config = { executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] };
const browser = await chromium.launch(config);
const directory = await mkdtemp(join(tmpdir(), "qe023-"));
const replayUrl = new URL("../docs/demo/qualityedge-sprint-023-offline.html", import.meta.url).href;
const viewport = { width: 1280, height: 960 };
const errors = [];
async function capture(page, name) {
  const session = await page.context().newCDPSession(page);
  const { data } = await session.send("Page.captureScreenshot", { captureBeyondViewport: false });
  await writeFile(join(tmpdir(), "qe023-" + name + ".png"), Buffer.from(data, "base64"));
  await session.detach();
}

async function open(url, blocked = false, context = browser) {
  const page = await context.newPage({ viewport, colorScheme: "dark" });
  page.on("pageerror", error => errors.push(error.message));
  if (blocked) await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get() { throw new Error("Blocked"); } });
  });
  await page.goto(url);
  return page;
}

async function fits(surface) {
  const [width, content] = await surface.evaluate(() => [innerWidth, document.documentElement.scrollWidth]);
  assert.ok(width >= content, surface.url().slice(0, 50) + " " + width + " / " + content);
}

async function contrast(surface, selector) {
  const ratio = await surface.locator(selector).first().evaluate(el => {
    const luma = color => color.match(/[\d.]+/g).slice(0, 3).reduce((sum, value, i) => {
      const n = value / 255;
      return sum + [.2126, .7152, .0722][i] * (n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4);
    }, 0);
    const style = getComputedStyle(el);
    let parent = el;
    while (getComputedStyle(parent).backgroundColor === "rgba(0, 0, 0, 0)") parent = parent.parentElement;
    const [low, high] = [style.color, getComputedStyle(parent).backgroundColor].map(luma).sort((a, b) => a - b);
    return (high + .05) / (low + .05);
  });
  assert.ok(ratio >= 4.5, selector + " " + ratio);
  console.log(selector, ratio.toFixed(2));
}

async function standalone(url) {
  const page = await open(url, true);
  const participant = createParticipant();
  const decision = { training: 0, process: 0, complaints: 0, technology: 0, risk: 0 };
  for (const theme of ["dark", "light"]) {
    await page.emulateMedia({ colorScheme: theme });
    await page.waitForFunction(value => document.documentElement.dataset.theme === value, theme);
    assert.equal(await page.getAttribute("html", "data-theme"), theme);
    await contrast(page, "button[type=submit]");
    await capture(page, "decision-" + theme);
  }
  await page.selectOption("#appearance", "dark");
  for (const width of [320, 768, 1280, 1920]) {
    await page.setViewportSize({ ...viewport, width });
    await fits(page);
  }
  await page.setViewportSize({ ...viewport, width: 320 });
  await page.evaluate(() => document.documentElement.style.fontSize = "200%");
  await fits(page);
  await page.getByLabel("Increase Employee training").press("Enter");
  assert.equal(await page.innerText("#total"), "$10,000");
  await page.getByLabel("Decrease Employee training").press("Space");
  assert.equal(await page.innerText("#total"), "$0");
  await page.fill("#training", "1.5");
  await page.press("#training", "Enter");
  assert.equal(await page.evaluate(() => document.activeElement.id), "training");
  assert.match(await page.innerText("#error"), /whole/);
  await page.fill("#training", "5");
  await page.fill("#process", "1");
  await page.press("#process", "Enter");
  assert.match(await page.innerText("#error"), /authority/);
  assert.equal(await page.innerText("#remaining"), "-$10,000");
  await page.fill("#process", "0");
  assert.equal(await page.innerText("#remaining"), "$0");
  for (let quarter = 1; quarter <= 6; quarter++) {
    assert.equal(await page.isVisible("#disruption"), quarter === 1);
    const outcome = participant.submit({ ...decision, training: quarter === 1 ? 5 : 0 });
    assert.ok(outcome.ok);
    await page.press("button[type=submit]", "Enter");
    assert.equal(await page.innerText("#qes"), outcome.result.qes.toFixed(2) + " / 100");
    assert.equal(await page.evaluate(() => document.activeElement.id), "title");
    await fits(page);
    if (quarter < 6) {
      assert.ok(participant.continue());
      await page.press("#continue", "Enter");
    }
  }
  assert.ok(await page.isVisible("#complete"));
  await page.reload();
  assert.ok(await page.isVisible("#disruption"));
  assert.equal(await page.innerText("#total"), "$0");
  await page.close();
}

const advance = (page, count) => page.evaluate(n => {
  for (let i = 0; i < n; i++) document.getElementById("next").click();
}, count);

async function start(page, level, quarters) {
  const teacher = page.frame({ name: "instructor" });
  await page.selectOption("#focus-view", "all");
  await teacher.selectOption("#setup-complexity", level);
  await teacher.selectOption("#setup-quarter-count", String(quarters));
  await page.click("#next");
  await teacher.waitForSelector("#instructor");
  await page.waitForFunction(() => document.getElementById("position").textContent.startsWith("Step 2 "));
  return teacher;
}

async function sections(team, other) {
  const button = team.locator("#team-sections");
  const open = () => team.evaluate(() => [...document.querySelectorAll(
    ".session-workspace > details, #team-trends details, #private-rounds details, .purchase-toggle"
  )].filter(el => !el.closest("[hidden]")).map(el => el.open ?? el.getAttribute("aria-expanded") === "true"));
  const label = async text => {
    await team.waitForFunction(value => document.getElementById("team-sections").textContent === value, text);
  };
  assert.ok((await open()).length >= 20);
  assert.ok((await open()).every(Boolean));
  assert.equal(await button.innerText(), "Collapse sections");
  await team.selectOption("#results-quarter", "1");
  const draft = await team.inputValue("#process");
  await button.press("Enter");
  assert.ok((await open()).every(value => !value));
  await label("Expand sections");
  assert.equal(await other.innerText("#team-sections"), "Collapse sections");
  await button.press("Space");
  assert.ok((await open()).every(Boolean));
  await team.press("#toggle-Q1", "Enter");
  await label("Expand sections");
  assert.equal((await open()).filter(value => !value).length, 1);
  await button.press("Enter");
  assert.ok((await open()).every(Boolean));
  const chart = team.locator(".local-chart-data summary").first();
  await chart.press("Enter");
  await label("Expand sections");
  await team.selectOption("#results-quarter", "2");
  assert.equal(await chart.evaluate(el => el.parentElement.open), false);
  await chart.press("Enter");
  await label("Collapse sections");
  assert.equal(await team.inputValue("#process"), draft);
  assert.equal(await team.inputValue("#results-quarter"), "2");
  assert.equal(await team.locator('.session-nav a[href^="#chart-"]').count(), 0);
  assert.equal(await team.locator('[data-metric][aria-expanded=true]').count(), 0);
}

async function visibleControl(surface, id) {
  const box = await surface.locator(id).evaluate(el => {
    const { top, bottom, left, right } = el.getBoundingClientRect();
    return { top, bottom, height: innerHeight, visible: document.elementFromPoint((left + right) / 2, (top + bottom) / 2) === el };
  });
  assert.ok(box.top >= -1 && box.bottom <= box.height + 1 && box.visible, JSON.stringify(box));
}

async function workbook(page, teacher, name) {
  const before = await page.innerText("#position");
  await page.click("#workbook-jump");
  await teacher.waitForSelector(".workbook-examples");
  await visibleControl(page, "#return-control");
  if (name.includes("zoom")) await capture(page, name + "-top");
  const hint = teacher.locator(".workbook-card details").first();
  if (!await hint.evaluate(el => el.open)) await hint.locator("summary").press("Enter");
  const example = teacher.locator(".workbook-examples > details").first();
  await example.locator(":scope > summary").press("Enter");
  await example.getByText("Reveal worked answer").press("Enter");
  await teacher.locator("#instructor-workbook").evaluate(el => el.scrollIntoView({ block: "end" }));
  await teacher.evaluate(() => scrollBy(0, 6));
  await visibleControl(page, "#return-control");
  await capture(page, name);
  await page.press("#return-control", "Enter");
  assert.ok(await page.isDisabled("#return-control"));
  assert.equal(await teacher.evaluate(() => document.activeElement.id), "instructor");
  assert.ok(await teacher.isHidden("#instructor-workbook"));
  assert.equal(await teacher.locator(".workbook-examples details[open]").count(), 0);
  assert.equal(await hint.evaluate(el => el.open), true);
  assert.equal(await page.innerText("#position"), before);
}

async function replay() {
  const page = await open(replayUrl, true);
  const a = page.frame({ name: "a" });
  const b = page.frame({ name: "b" });
  for (const level of ["foundational", "professional"]) {
    for (const length of [3, 6]) {
      const teacher = await start(page, level, length);
      if (level === "foundational" && length === 3) {
        await a.fill("#process", "1");
        await a.click("#review-decision");
        await a.click("#confirm-decision");
        await page.getByText(/Choice differs from the recording/).waitFor();
        assert.match(await page.innerText("#position"), /^Step 2 /);
      }
      await advance(page, 8);
      assert.match(await page.innerText("#position"), /^Step 10 /);
      if (level === "professional" && length === 6) {
        await a.fill("#process", "2");
        await sections(a, b);
        for (const theme of ["light", "dark"]) {
          await page.selectOption("#appearance", theme);
          await contrast(a, "#team-sections");
          await contrast(a, ".local-chart-data summary");
          await contrast(a, ".local-chart-data tbody tr:first-child td");
          await contrast(a, ".local-chart-data tbody tr:nth-child(2) td");
          await contrast(page, "#next");
          await capture(page, "replay-" + theme);
        }
        for (const width of [320, 768, 1280, 1920]) {
          await page.setViewportSize({ ...viewport, width });
          for (const view of ["all", "instructor"]) {
            await page.selectOption("#focus-view", view);
            await workbook(page, teacher, "workbook-" + view + width);
            await fits(page);
            await fits(teacher);
          }
        }
        await page.setViewportSize(viewport);
        await page.evaluate(() => document.documentElement.style.fontSize = "200%");
        await teacher.evaluate(() => document.documentElement.style.fontSize = "200%");
        await workbook(page, teacher, "double");
        await fits(page);
        await fits(teacher);
        await page.evaluate(() => document.documentElement.style.fontSize = "");
        await teacher.evaluate(() => document.documentElement.style.fontSize = "");
        await page.click("#workbook-jump");
        assert.equal(await a.inputValue("#process"), "2");
        await page.selectOption("#focus-view", "b");
        assert.ok(await page.isDisabled("#return-control"));
        await page.click("#team-results");
        assert.ok(await b.isVisible("#team-trends"));
        await page.selectOption("#focus-view", "all");
        await page.emulateMedia({ media: "print" });
        assert.ok(await page.isHidden(".jump"));
        await capture(page, "print");
        await page.emulateMedia({ media: "screen" });
      }
      await advance(page, length * 4 - 9);
      assert.match(await page.innerText("#position"), /Resolved privately/);
      assert.equal(await a.locator("#results-quarter option").count(), length - 1);
      assert.ok(await page.isDisabled("#final-debrief"));
      await page.click("#next");
      assert.ok(await page.isDisabled("#next"));
      await page.click("#final-debrief");
      assert.ok(await teacher.isVisible("#debrief-heading"));
      await page.click("#back");
      assert.ok(await page.isDisabled("#final-debrief"));
      await page.click("#workbook-jump");
      await page.click("#restart");
      assert.ok(await page.isDisabled("#return-control"));
      assert.ok(await teacher.isHidden("#instructor-workbook"));
      assert.ok(await a.isHidden("#team-sections"));
    }
  }
  await page.close();
}

async function live() {
  const db = join(directory, "pilot.sqlite");
  const keys = provisionPilot(db, ["Cedar", "Maple"]);
  const server = await startPilot(db, 0);
  const origin = "http://127.0.0.1:" + server.address().port;
  try {
    const page = await open(origin);
    const joinAs = async key => {
      await page.fill("#credential", key);
      await page.press("#credential", "Enter");
      await page.waitForSelector("#session");
    };
    await joinAs(keys.instructor);
    await page.click('a[href="#instructor-workbook"]');
    await page.waitForSelector(".workbook-examples");
    for (const width of [1280, 320]) {
      await page.setViewportSize({ ...viewport, width });
      await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
      await visibleControl(page, "#workbook-return");
      await capture(page, "live-" + width);
    }
    await page.press("#workbook-return", "Enter");
    assert.equal(await page.evaluate(() => document.activeElement.id), "instructor");
    await page.click("#sign-out");
    const post = async (key, action, body) => {
      const response = await fetch(origin + "/api/" + action, {
        method: "POST", headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      assert.equal(response.status, 200);
    };
    const decision = { training: 0, process: 1, complaints: 0, technology: 0, risk: 0 };
    for (const key of [keys.a, keys.b]) await post(key, "submit", { quarter: 1, decision });
    await post(keys.instructor, "resolve", { quarter: 1 });
    await post(keys.instructor, "publish", { quarter: 1 });
    await joinAs(keys.a);
    await page.fill("#process", "2");
    await page.press("#team-sections", "Enter");
    assert.ok(await page.isHidden("#workbook-return"));
    await post(keys.b, "submit", { quarter: 2, decision });
    await page.waitForResponse(res => res.url().endsWith("/api/session"));
    assert.equal(await page.innerText("#team-sections"), "Expand sections");
    assert.equal(await page.inputValue("#process"), "2");
    // Trigger changed snapshots as well as a no-change poll, then publish a new round.
    await post(keys.a, "submit", { quarter: 2, decision });
    await post(keys.instructor, "resolve", { quarter: 2 });
    await page.getByText(/Quarter 2 of 6 · Awaiting publication/).waitFor();
    assert.equal(await page.getAttribute("#toggle-Q1", "aria-expanded"), "false");
    assert.equal(await page.locator("#toggle-Q2").count(), 0);
    await post(keys.instructor, "publish", { quarter: 2 });
    await page.waitForSelector("#toggle-Q2", { state: "attached" });
    assert.equal(await page.getAttribute("#toggle-Q1", "aria-expanded"), "false");
    assert.equal(await page.getAttribute("#toggle-Q2", "aria-expanded"), "true");
    assert.equal(await page.innerText("#team-sections"), "Expand sections");
    await page.click("#sign-out");
    await joinAs(keys.b);
    assert.equal(await page.innerText("#team-sections"), "Collapse sections");
    await page.close();
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
}

async function zoom(url) {
  const dir = join(directory, "zoom");
  await mkdir(join(dir, "Default"), { recursive: true });
  await writeFile(join(dir, "Default", "Preferences"), JSON.stringify({
    partition: { default_zoom_level: { x: Math.log(4) / Math.log(1.2) } },
  }));
  const context = await chromium.launchPersistentContext(dir, {
    ...config, viewport: null, args: [...config.args, "--window-size=1280,960"],
  });
  try {
    const page = await open(replayUrl, false, context);
    assert.deepEqual(await page.evaluate(() => [innerWidth, devicePixelRatio]), [320, 4]);
    const teacher = await start(page, "professional", 6);
    await advance(page, 12);
    await workbook(page, teacher, "zoom-full");
    await page.selectOption("#focus-view", "instructor");
    await workbook(page, teacher, "zoom-focused");
    await fits(teacher);
    await fits(page);
    await page.goto(url);
    await fits(page);
    await capture(page, "zoom-decision");
  } finally {
    await context.close();
  }
}

const server = spawn(process.execPath, ["scripts/serve-participant.mjs"], {
  env: { ...process.env, PORT: "0" }, stdio: ["ignore", "pipe", "inherit"],
});
try {
  const [line] = await once(server.stdout, "data");
  const url = String(line).match(/http:\/\/\S+/)[0];
  await standalone(url);
  console.log("Standalone passed");
  await replay();
  console.log("Four replay paths passed");
  await live();
  console.log("Live passed");
  await zoom(url);
  assert.deepEqual(errors, []);
  console.log("Native zoom passed");
} finally {
  server.kill();
  await browser.close();
  await rm(directory, { recursive: true, force: true });
}
