import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
const { chromium } = await import(pathToFileURL(process.env.CODEX_PLAYWRIGHT_CORE).href);
const config = { executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] };
const browser = await chromium.launch(config);
const directory = await mkdtemp(join(tmpdir(), "qe024-"));
const replayUrl = new URL("../docs/demo/qualityedge-sprint-024-offline.html", import.meta.url).href;
const viewport = { width: 1280, height: 960 };
const errors = [];
async function capture(page, name) {
  const session = await page.context().newCDPSession(page);
  const { data } = await session.send("Page.captureScreenshot", { captureBeyondViewport: false });
  await writeFile(join(tmpdir(), "qe024-" + name + ".png"), Buffer.from(data, "base64"));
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
    return { top, bottom, height: innerHeight, left, right, hit: document.elementFromPoint((left + right) / 2, (top + bottom) / 2)?.outerHTML.slice(0,120), visible: document.elementFromPoint((left + right) / 2, (top + bottom) / 2) === el };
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

const actions = ["Show Instructor Workbook", "Return to Session Control", "Show latest team results", "Show Final Debrief"];
async function role(page, view) {
  await page.selectOption("#focus-view", view);
  const team = ["a", "b"].includes(view);
  assert.equal(await page.isHidden(".jump"), team);
  assert.deepEqual(await page.locator(".jump button:visible").allTextContents(), team ? [] : actions);
  for (const label of actions) {
    assert.equal(await page.getByRole("button", { name: label, exact: true }).count(), team ? 0 : 1);
  }
  for (const id of ["#focus-view", "#next", "#appearance"]) assert.ok(await page.isVisible(id));
  if (team) {
    await page.focus("#focus-view");
    await page.keyboard.press("Tab");
    assert.equal(await page.evaluate(() => document.activeElement.closest(".jump") === null), true);
    await page.keyboard.press("Tab");
  } else {
    assert.ok(await page.frame({name: "instructor"}).isHidden(".session-nav"));
  }
}

async function inspect(page, name) {
  for (const view of ["all", "a", "b"]) {
    await role(page, view);
    await fits(page);
    for (const id of view === "all" ? ["a", "b"] : [view]) {
      const team = page.frame({name:id});
      await fits(team);
      await page.locator('iframe[name="' + id + '"]').evaluate(el => el.scrollIntoView({ block: "center" }));
      for (const fraction of [0, .5, 1]) {
        await team.evaluate(f => scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * f), fraction);
        const selector = ".team-nav > #team-sections";
        await visibleControl(team, selector);
        const box = await team.locator(selector).boundingBox();
        assert.ok(await page.evaluate(({x,y,width,height}) => [y + 1, y + height - 1].every(top =>
          document.elementFromPoint(x + width/2, top)?.tagName === "IFRAME"), box), JSON.stringify({view,id,name,box}));
        await capture(page, [name,view,id,fraction].join("-"));
      }
      if (await team.isVisible("#menu-toggle")) {
        assert.equal(await team.getAttribute("#menu-toggle", "aria-expanded"), "false");
        await team.press("#menu-toggle", "Enter");
        assert.ok(await team.isVisible("#session-links"));
        await team.press("#menu-toggle", "Escape");
      }
      await team.press("#team-sections", "Enter");
      assert.equal(await team.innerText("#team-sections"), "Expand sections");
      await team.press("#team-sections", "Space");
      assert.equal(await team.innerText("#team-sections"), "Collapse sections");
    }
  }
  for (const view of ["instructor", "all"]) {
    await role(page, view);
    await workbook(page, page.frame({name:"instructor"}), name + "-" + view);
  }
  console.log(name, "passed");
}

async function replay() {
  const page = await open(replayUrl, true);
  await page.waitForFunction(() => document.getElementById("position").textContent.startsWith("Step 1 "));
  assert.equal(await page.locator(".jump button:disabled").count(), 4);
  for (const view of ["a","b","instructor","all"]) await role(page, view);
  const teacher = await start(page, "professional", 6);
  const a = page.frame({name:"a"});
  const b = page.frame({name:"b"});
  await advance(page, 8);
  assert.match(await page.innerText("#position"), /^Step 10 /);
  await a.fill("#process", "2");
  await sections(a, b);
  await sections(b, a);
  for (const [width, theme] of [[320,"system"],[768,"light"],[1280,"dark"],[1920,"light"]]) {
    await page.setViewportSize({ ...viewport, width });
    await page.selectOption("#appearance", theme);
    await inspect(page, width);
  }
  await page.setViewportSize(viewport);
  for (const frame of page.frames()) await frame.evaluate(() => document.documentElement.style.fontSize = "200%");
  await inspect(page, "double");
  for (const frame of page.frames()) await frame.evaluate(() => document.documentElement.style.fontSize = "");
  await page.click("#workbook-jump");
  await role(page, "b");
  assert.ok(await teacher.isHidden("#instructor-workbook"));
  await role(page, "instructor");
  assert.ok(await page.isDisabled("#return-control"));
  await page.click("#team-results");
  assert.equal(await page.inputValue("#focus-view"), "all");
  assert.ok(await a.isVisible("#team-trends"));
  assert.equal(await a.inputValue("#process"), "2");
  assert.equal(await a.inputValue("#results-quarter"), "2");
  await page.click("#workbook-jump");
  await advance(page, 15);
  assert.ok(await teacher.isHidden("#instructor-workbook"));
  assert.match(await page.innerText("#position"), /^Step 25 .*Resolved privately/);
  assert.ok(await page.isDisabled("#final-debrief"));
  await page.click("#next");
  for (const view of ["all","instructor"]) {
    await role(page, view);
    await page.press("#final-debrief", "Enter");
    assert.equal(await teacher.evaluate(() => document.activeElement.id), "debrief-heading");
    await visibleControl(page, "#return-control");
    await page.press("#return-control", "Enter");
    assert.equal(await teacher.evaluate(() => document.activeElement.id), "instructor");
    assert.ok(await page.isDisabled("#return-control"));
    assert.match(await page.innerText("#position"), /^Step 26 /);
  }
  await page.click("#final-debrief");
  await page.click("#back");
  assert.ok(await page.isDisabled("#return-control"));
  await page.click("#workbook-jump");
  await page.click("#restart");
  assert.ok(await page.isDisabled("#return-control"));
  assert.ok(await teacher.isHidden("#instructor-workbook"));
  assert.ok(await a.isHidden("#team-sections"));
  await page.close();
}

async function zoom() {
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
    await start(page, "professional", 6);
    await advance(page, 8);
    await inspect(page, "zoom");
  } finally {
    await context.close();
  }
}

try {
  await replay();
  await zoom();
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await rm(directory, { recursive: true, force: true });
}
