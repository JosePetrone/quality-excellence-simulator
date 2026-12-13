import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { startPilot } from "../scripts/serve-pilot.mjs";
import { provisionPilot, rotateInstructor } from "../src/pilot-store.mjs";
import { TARGETED_RULESET_VERSION } from "../src/simulation.ts";

const playwrightPath = process.env.CODEX_PLAYWRIGHT_CORE;
assert.ok(playwrightPath, "Set CODEX_PLAYWRIGHT_CORE to the playwright-core index.mjs path");
const { chromium } = await import(pathToFileURL(playwrightPath).href);
const directory = await mkdtemp(join(tmpdir(), "qualityedge-sprint-017-"));
const viewport = { width: 1440, height: 1000 };
const zero = { training: 0, process: 0, complaints: 0, technology: 0, risk: 0 };
const marker = "What happens to each cell if you move one more shift?";

async function signIn(page, credential) {
  await page.locator("#credential").fill(credential);
  await page.locator("#sign-in button").click();
  await page.locator("#session").waitFor();
}

async function checkWorkbook(browser, rulesetVersion, label) {
  const path = join(directory, `${label}.sqlite`);
  const credentials = provisionPilot(path, ["Cedar", "Maple"], rulesetVersion);
  const server = await startPilot(path, 0);
  const origin = `http://127.0.0.1:${server.address().port}`;
  const page = await browser.newPage({ viewport });
  const link = page.getByRole("link", { name: "Instructor Workbook" });
  const content = page.locator("#workbook-content");
  async function call(role, action, body) {
    const response = await fetch(`${origin}/api/${action}`, {
      method: body ? "POST" : "GET",
      headers: { Authorization: `Bearer ${credentials[role]}`, "Content-Type": "application/json" },
      body: body && JSON.stringify(body),
    });
    assert.equal(response.status, 200, action);
    return response.json();
  }
  try {
    await page.goto(origin);
    await signIn(page, credentials.instructor);
    assert.equal(await page.getByRole("link", { name: "Final Debrief" }).isVisible(), false);
    await link.click();
    await content.getByText(marker, { exact: true }).waitFor();
    const hint = content.locator("summary").filter({ hasText: "Reveal coaching hint" }).first();
    assert.equal(await content.locator("details[open]").count(), 0);
    await hint.focus();
    await page.keyboard.press("Enter");
    assert.equal(await hint.locator("..").evaluate((details) => details.open), true);
    await page.getByRole("button", { name: "Return to Session Control" }).click();
    assert.equal(new URL(page.url()).hash, "#instructor");
    await link.click();
    assert.equal(await hint.locator("..").evaluate((details) => details.open), true);

    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: viewport.height });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      if (process.env.QUALITYEDGE_SCREENSHOTS_DIR && label === "targeted") {
        await page.locator("#instructor-workbook").screenshot({
          path: join(process.env.QUALITYEDGE_SCREENSHOTS_DIR, `qualityedge-s017-workbook-${width}.png`),
          style: ".session-nav { position: static !important; }",
        });
      }
    }
    const worked = content.locator("summary").filter({ hasText: "Targeted coverage and delivery" });
    await worked.click();
    const answer = worked.locator("..").getByText("Reveal worked answer");
    assert.equal(await answer.locator("..").evaluate((details) => details.open), false);
    await answer.click();
    const tables = worked.locator("..").getByRole("table");
    assert.equal(await tables.count(), 2);
    assert.match(await tables.nth(0).innerText(), /81%[\s\S]+83%[\s\S]+84%/);
    assert.match(await tables.nth(1).innerText(), /83%[\s\S]+84%[\s\S]+83%/);

    const decision = rulesetVersion ? {
      ...zero, trainingFocus: null, trainingDirection: null, transferShifts: 0,
    } : zero;
    for (let quarter = 1; quarter <= 6; quarter++) {
      for (const role of ["a", "b"]) await call(role, "submit", { quarter, decision });
      await call("instructor", "resolve", { quarter });
      if (quarter === 1) {
        await page.getByText("Quarter 1 of 6 · Awaiting publication", { exact: true }).waitFor();
        assert.equal((await call("instructor", "workbook")).coverage.question, marker);
        assert.equal(await hint.locator("..").evaluate((details) => details.open), true);
      }
      await call("instructor", "publish", rulesetVersion && quarter < 6
        ? { quarter, nextIssue: { kind: "normal" } } : { quarter });
    }
    await page.getByRole("link", { name: "Final Debrief" }).click();
    await page.locator("#debrief-learning-quarter").selectOption("6");
    assert.equal(await page.locator("#debrief .learning-links > li").count(), 7);
    await link.click();
    assert.equal((await call("instructor", "workbook")).coverage.question, marker);
    assert.equal(await answer.locator("..").evaluate((details) => details.open), false);

    const newCredential = rotateInstructor(path);
    await page.locator("#sign-in").waitFor();
    assert.equal(await content.innerText(), "");
    assert.equal(await link.isVisible(), false);
    await signIn(page, newCredential);
    await link.click();
    await content.getByText(marker, { exact: true }).waitFor();
    assert.equal(await content.locator("details[open]").count(), 0);

    // Delay a genuine authorized response until after the same tab has joined as Cedar.
    await page.locator("#sign-out").click();
    await signIn(page, newCredential);
    let releaseResponse;
    const heldResponse = new Promise((resolve) => { releaseResponse = resolve; });
    let confirmHeld;
    const requestHeld = new Promise((resolve) => { confirmHeld = resolve; });
    let confirmLate;
    const lateResolved = new Promise((resolve) => { confirmLate = resolve; });
    await page.route("**/api/workbook", async (route) => {
      try {
        const response = await route.fetch();
        assert.equal(response.status(), 200);
        confirmHeld();
        await heldResponse;
        await route.fulfill({ response }).catch(() => {});
      } finally {
        confirmLate();
      }
    });
    try {
      await link.click();
      await requestHeld;
      await page.locator("#sign-out").click();
      await signIn(page, credentials.a);
    } finally {
      releaseResponse();
      await lateResolved;
    }
    assert.equal(await link.isVisible(), false);
    assert.equal(await content.innerText(), "");
    assert.equal(await page.getByRole("link", { name: "Final Debrief" }).isVisible(), false);
    await page.locator("#sign-out").click();
    await signIn(page, credentials.b);
    assert.equal(await link.isVisible(), false);
    assert.equal(await content.innerText(), "");
  } finally {
    await page.close();
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
}

let browser;
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH ?? "/usr/bin/google-chrome", args: ["--no-sandbox"],
  });
  await checkWorkbook(browser, undefined, "original");
  await checkWorkbook(browser, TARGETED_RULESET_VERSION, "targeted");
  console.log("Sprint 017 browser acceptance passed: both workbook roles and rulesets, disclosures, return, responsive layout, Final Debrief, revocation and stale response.");
} finally {
  await browser?.close();
  await rm(directory, { recursive: true, force: true });
}
