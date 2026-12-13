import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { startPilot } from "../scripts/serve-pilot.mjs";
import { provisionPilot, rotateInstructor } from "../src/pilot-store.mjs";

const playwrightPath = process.env.CODEX_PLAYWRIGHT_CORE;
assert.ok(playwrightPath, "Set CODEX_PLAYWRIGHT_CORE to the playwright-core index.mjs path");
const { chromium } = await import(pathToFileURL(playwrightPath).href);
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ["--no-sandbox"],
});
const directory = await mkdtemp(join(tmpdir(), "qualityedge-sprint-018-browser-"));
const viewport = { width: 1440, height: 1000 };
const zero = {
  training: 0, process: 0, complaints: 0, technology: 0, risk: 0,
  trainingFocus: null, trainingDirection: null, transferShifts: 0,
};

async function signIn(page, origin, credential) {
  await page.goto(origin);
  await page.locator("#credential").fill(credential);
  await page.locator("#sign-in button").click();
  await page.locator("#session").waitFor();
}

async function fit(page) {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "No main-page horizontal overflow");
}

async function capture(locator, label) {
  if (process.env.QUALITYEDGE_SCREENSHOTS_DIR) {
    await locator.screenshot({
      path: join(process.env.QUALITYEDGE_SCREENSHOTS_DIR, `qualityedge-018-${label}.png`),
      style: ".session-nav { position: static !important; }",
    });
  }
}

async function trendPresentation(surface) {
  const cards = surface.locator(".trend-card");
  assert.equal(await cards.count(), 7);
  const style = await cards.evaluateAll(items => items.map(card => {
    const icon = card.querySelector(".measure-icon");
    return [getComputedStyle(card).backgroundColor, getComputedStyle(card).color,
      getComputedStyle(icon).color, getComputedStyle(icon).backgroundColor,
      card.querySelector("canvas").getBoundingClientRect().height];
  }));
  assert.equal(new Set(style.map(([, , color, bg]) => `${color} ${bg}`)).size, 7);
  for (const [background, color, , , plotHeight] of style) {
    const channels = background.match(/\d+/g).map(Number);
    assert.ok(channels.slice(0, 3).every(value => value < 105), background);
    assert.equal(color, "rgb(255, 255, 255)");
    assert.ok(plotHeight > 0 && plotHeight <= 145, `Plot height: ${plotHeight}`);
  }
  return style.map(([, , color, bg]) => `${color} ${bg}`);
}

async function inspectLearning(surface, accents) {
  const learning = surface.locator(".learning-links > li");
  assert.equal(await learning.count(), 7);
  const colors = await learning.evaluateAll(items => items.map(card => {
    const icon = card.querySelector(".measure-icon");
    return [getComputedStyle(card).backgroundColor, getComputedStyle(card).color,
      getComputedStyle(icon).color, getComputedStyle(icon).backgroundColor];
  }));
  assert.deepEqual(colors.map(([, , color, bg]) => `${color} ${bg}`).sort(), accents.slice().sort());
  for (const [background, color] of colors) {
    assert.ok(background.match(/\d+/g).map(Number).slice(0, 3).every(value => value < 105));
    assert.equal(color, "rgb(255, 255, 255)");
  }
}

async function checkPilot(length) {
  const path = join(directory, `${length}.sqlite`);
  const credentials = provisionPilot(path, ["Cedar", "Maple"], "configurable");
  const server = await startPilot(path, 0);
  const origin = `http://127.0.0.1:${server.address().port}`;
  const [instructor, cedar, maple] = await Promise.all(Array.from({ length: 3 }, () => browser.newPage({ viewport })));
  const pages = { instructor, a: cedar, b: maple };
  let unblockWorkbook;
  for (const [role, page] of Object.entries(pages)) {
    page.setDefaultTimeout(30_000);
    page.on("pageerror", error => console.error(`${role}: ${error.message}`));
  }
  for (const page of [cedar, maple]) {
    await page.addInitScript(() => {
      const original = CanvasRenderingContext2D.prototype.fillText;
      CanvasRenderingContext2D.prototype.fillText = function (label, ...args) {
        this.canvas.dataset.plottedLabels = `${this.canvas.dataset.plottedLabels ?? ""}|${label}`;
        return original.call(this, label, ...args);
      };
    });
  }
  async function call(role, action, body, status = 200) {
    const response = await fetch(`${origin}/api/${action}`, {
      method: body === undefined ? "GET" : "POST",
      headers: {
        ...((credentials[role]) ? { Authorization: `Bearer ${credentials[role]}` } : {}),
        "Content-Type": "application/json",
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    assert.equal(response.status, status, `${role} ${action}`);
    return response.json();
  }
  try {
    for (const [role, page] of Object.entries(pages)) await signIn(page, origin, credentials[role]);
    await instructor.locator("#session-setup").waitFor();
    assert.equal(await instructor.locator("#setup-complexity").inputValue(), "professional");
    assert.equal(await instructor.locator("#setup-quarter-count").inputValue(), "6");
    for (const page of [cedar, maple]) {
      await page.locator("#team-waiting").waitFor();
      assert.equal(await page.locator("#decision-form").isVisible(), false);
    }
    await instructor.locator("#setup-quarter-count").selectOption(String(length));
    await instructor.locator("#setup-form button[type=submit]").click();
    await instructor.getByText(`Quarter 1 of ${length} · Open for decisions`, { exact: true }).waitFor();
    for (const page of [cedar, maple]) {
      await page.locator("#business-brief").getByText(/budget freeze/i).waitFor();
      assert.equal(await page.locator("#team-waiting").isVisible(), false);
    }
    const workbook = instructor.locator("#instructor-workbook");
    const workbookLink = instructor.getByRole("link", { name: "Instructor Workbook" });
    const workbookGate = new Promise(resolve => { unblockWorkbook = resolve; });
    await instructor.route("**/api/workbook", async route => {
      await workbookGate;
      await route.continue().catch(() => {});
    }, { times: 1 });
    assert.equal(await workbook.isVisible(), false);
    const workbookRequest = instructor.waitForRequest(request => request.url().endsWith("/api/workbook"));
    await workbookLink.click();
    await workbookRequest;
    await instructor.getByRole("button", { name: "Return to Session Control" }).click();
    unblockWorkbook();
    await instructor.locator("#instructor").waitFor();
    assert.equal(await workbook.isVisible(), false);
    await workbookLink.click();
    await workbook.getByText(/What happens to each cell/).waitFor();
    await instructor.getByRole("button", { name: "Return to Session Control" }).click();
    assert.equal(await workbook.isVisible(), false);
    await call("a", "workbook", undefined, 403);
    await call("b", "workbook", undefined, 403);
    await call("signed-out", "workbook", undefined, 401);

    for (let quarter = 1; quarter <= length; quarter++) {
      const budgetFreeze = quarter === 2;
      const crossTraining = length === 6 && quarter === 1
        ? { training: 1, trainingFocus: "cross-training", trainingDirection: "a-to-b" } : {};
      const decisions = budgetFreeze
        ? [{ ...zero, freezeAction: "review-risks" }, { ...zero, freezeAction: "follow-up-complaints" }]
        : [
          { ...zero, ...crossTraining, ...(quarter === 1 ? { process: 1 } : {}),
            ...(length === 6 && quarter === 3 ? { transferShifts: 1 } : {}),
            ...(quarter === length ? { technology: 1 } : {}) },
          { ...zero, ...crossTraining },
        ];
      if (budgetFreeze) {
        for (const [index, page] of [cedar, maple].entries()) {
          await page.locator("#quarter-issue").getByText(/budget freeze/i).first().waitFor();
          await page.locator("#freeze-action").waitFor();
          assert.equal(await page.locator("#process").isEnabled(), false);
          await page.locator("#freeze-action").selectOption(decisions[index].freezeAction);
          await page.locator("#decision-form button[type=submit]").click();
          await page.locator("#confirm-decision").click();
          await page.locator("#accepted-decision").getByText("Decision submitted.").waitFor();
        }
      } else {
        await call("a", "submit", { quarter, decision: decisions[0] });
        await call("b", "submit", { quarter, decision: decisions[1] });
      }
      await call("instructor", "resolve", { quarter });
      if (quarter === 1) {
        await instructor.locator("#next-issue").selectOption("budget-freeze");
        for (const role of ["a", "b"]) {
          const state = await call(role, "session");
          assert.equal(state.issue.kind, "opening-disruption");
          assert.equal(state.rounds.length, 0);
        }
      }
      if (quarter === length) {
        await instructor.getByText(`Quarter ${length} of ${length} · Awaiting publication`, { exact: true }).waitFor();
        assert.equal(await instructor.locator("#next-issue").isVisible(), false);
      }
      await call("instructor", "publish", quarter === length ? { quarter }
        : { quarter, nextIssue: quarter === 1 ? { kind: "budget-freeze" }
          : length === 6 && quarter === 2 ? { kind: "staffing-shortage", cell: "b" } : { kind: "normal" } });
    }
    await instructor.getByRole("link", { name: "Final Debrief" }).click();
    assert.equal(await instructor.locator("#debrief-learning-quarter option").count(), length);
    for (const page of [cedar, maple]) {
      await page.locator("#results-quarter option").nth(length - 1).waitFor({ state: "attached" });
      assert.equal(await page.locator("#results-quarter option").count(), length);
      await page.locator("#results-quarter").selectOption("2");
      await page.locator("#selected-result .quarter-issue-result").getByText(/staff hours/i).first().waitFor();
      if (length === 6) {
        await page.locator("#results-quarter").selectOption("3");
        const result = page.locator("#selected-result");
        if (page === cedar) {
          const explanation = result.locator(".effect-cards .retained-coverage");
          await explanation.getByText("Training from Q1 enabled moving 1 shift in Q3.").waitFor();
          await explanation.getByText(/Observed delivery: 83.00%.*no trained transfer: 81.00%/).waitFor();
          await result.locator(".learning-carried .retained-coverage")
            .getByText("Training from Q1 enabled moving 1 shift in Q3.").waitFor();
          assert.equal(await result.getByText("No investment effects were recorded for this quarter.").count(), 0);
          assert.equal(await result.getByText("No earlier investments took effect this quarter.").count(), 0);
        } else {
          assert.equal(await result.locator(".retained-coverage").count(), 0);
          assert.equal(await result.locator(".unused-coverage").count(), 2);
          await result.getByText("No earlier investments took effect this quarter.").waitFor();
        }
      }
      await page.locator("#results-quarter").selectOption(String(length));
      const authority = await call(page === cedar ? "a" : "b", "session");
      const official = authority.rounds.at(-1).result;
      assert.equal(await page.locator(".trend-card .trend-value").first().textContent(),
        `Q${length} · ${official.kpis.onTimePercent.toFixed(2)}%`);
      const labels = (await page.locator(".trend-card canvas").first().getAttribute("data-plotted-labels"))
        .split("|").filter(label => /^Q\d+$/.test(label));
      assert.deepEqual(labels, Array.from({ length }, (_, index) => `Q${index + 1}`));
      const learning = page.locator("#selected-result details").filter({
        has: page.locator("summary").filter({ hasText: "ISO 9001 Learning Insights" }),
      });
      if (!await learning.evaluate(element => element.open)) await learning.locator("summary").click();
      for (const width of [1440, 390]) {
        await page.setViewportSize({ width, height: viewport.height });
        await fit(page);
        const accents = await trendPresentation(page);
        await inspectLearning(page.locator("#selected-result"), accents);
        const observed = page.getByRole("table", { name: "Observed quarter outcomes" });
        const stripes = await observed.locator("tbody tr").evaluateAll(rows =>
          rows.map(row => getComputedStyle(row).backgroundColor));
        assert.deepEqual([...new Set(stripes)], ["rgb(237, 245, 255)", "rgb(223, 238, 255)"]);
        assert.ok(stripes.every((color, index) => color === stripes[index % 2]));
        await capture(page.locator("#trend-charts .trend-card").first(), `${length}-${page === cedar ? "cedar" : "maple"}-trend-${width}`);
        await capture(page.locator("#selected-result .learning-links > li").first(), `${length}-${page === cedar ? "cedar" : "maple"}-learning-${width}`);
      }
    }
    for (const width of [1440, 390]) {
      await instructor.setViewportSize({ width, height: viewport.height });
      await fit(instructor);
      await capture(instructor.locator("#debrief-heading"), `${length}-instructor-debrief-${width}`);
    }
    const revoked = credentials.instructor;
    credentials.instructor = rotateInstructor(path);
    await call("instructor", "workbook");
    credentials.instructor = revoked;
    await call("instructor", "workbook", undefined, 401);
    await instructor.locator("#admission").waitFor();
    assert.equal(await workbook.isVisible(), false);
    assert.equal(await instructor.locator("#workbook-content").textContent(), "");
  } finally {
    unblockWorkbook?.();
    await Promise.all(Object.values(pages).map(page => page.close()));
    await new Promise((resolve, reject) => {
      server.close(error => error ? reject(error) : resolve());
      server.closeAllConnections();
    });
  }
}

async function checkOffline() {
  const page = await browser.newPage({ viewport });
  try {
    await page.goto(new URL("../docs/demo/qualityedge-sprint-018-offline.html", import.meta.url).href);
    const instructor = page.frameLocator('iframe[name="instructor"]');
    const cedar = page.frameLocator('iframe[name="a"]');
    await instructor.locator("#session-setup").waitFor();
    await instructor.locator("#setup-quarter-count").selectOption("3");
    await instructor.locator("#setup-form button[type=submit]").click();
    await instructor.getByText("Quarter 1 of 3 · Open for decisions", { exact: true }).waitFor();
    await page.locator("#focus-view").selectOption("a");
    assert.equal(await page.locator('iframe[name="a"]').isVisible(), true);
    assert.equal(await page.locator('iframe[name="instructor"]').isVisible(), false);
    assert.equal(await page.locator('iframe[name="b"]').isVisible(), false);
    for (let step = 0; step < 90 && !await page.locator("#final-debrief").isEnabled(); step++) {
      await page.locator("#next").click();
    }
    assert.equal(await page.locator("#final-debrief").isEnabled(), true);
    await page.locator("#team-results").click();
    await cedar.locator("#selected-result .learning-carried .retained-coverage")
      .getByText("Training from Q1 enabled moving 1 shift in Q3.").waitFor();
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: viewport.height });
      await fit(page);
      await trendPresentation(cedar);
      await capture(cedar.locator(".trend-card").first(), `offline-cedar-${width}`);
    }
    await page.locator("#focus-view").selectOption("instructor");
    assert.equal(await instructor.locator("#instructor-workbook").isVisible(), false);
    await page.locator("#workbook-jump").click();
    assert.equal(await instructor.locator("#instructor-workbook").isVisible(), true);
    await instructor.getByRole("link", { name: "Return to Session Control" }).click();
    assert.equal(await instructor.locator("#instructor-workbook").isVisible(), false);
  } finally {
    await page.close();
  }
}

try {
  await checkPilot(6);
  await checkPilot(3);
  await checkOffline();
  console.log("Sprint 018 browser acceptance passed for instructor, Cedar, Maple and the offline replay.");
} finally {
  await browser.close();
  await rm(directory, { recursive: true, force: true });
}
