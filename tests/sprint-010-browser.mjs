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
const directory = await mkdtemp(join(tmpdir(), "qualityedge-sprint-010-"));
const path = join(directory, "pilot.sqlite");
const credentials = provisionPilot(path, ["Cedar", "Maple"]);
const fixtures = [
  [
    [1, 0, 1, 3, 0], [1, 0, 1, 1, 0], [2, 0, 0, 0, 0],
    [0, 0, 5, 0, 5], [0, 0, 0, 0, 0], [0, 0, 0, 0, 1],
  ],
  [
    [0, 0, 0, 5, 0], [0, 0, 0, 1, 0], [1, 0, 0, 0, 0],
    [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [5, 0, 0, 0, 0],
  ],
].map((history) => history.map(([training, process, complaints, technology, risk]) =>
  ({ training, process, complaints, technology, risk })));
const productivity = ["2.00", "2.33", "2.13", "2.08", "2.00", "2.00",
  "2.00", "2.50", "2.08", "2.04", "2.00", "2.00"];
const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
let server;
let browser;

try {
  server = await startPilot(path, 0);
  const origin = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH ?? "/usr/bin/google-chrome",
    args: ["--no-sandbox"],
  });
  const contexts = await Promise.all([
    browser.newContext({ viewport: { width: 1440, height: 1000 } }),
    browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }),
    browser.newContext(),
  ]);
  const [instructor, cedar, maple] = await Promise.all(contexts.map((context) => context.newPage()));
  const teamPages = [cedar, maple];
  const teamCredentials = [credentials.a, credentials.b];
  const pages = [instructor, ...teamPages];
  const errors = [];
  for (const page of pages) page.on("pageerror", (error) => errors.push(error.message));

  async function call(credential, action = "session", payload, expectedStatus = 200) {
    const response = await fetch(`${origin}/api/${action}`, {
      ...(payload === undefined ? {} : { method: "POST", body: JSON.stringify(payload) }),
      headers: { Authorization: `Bearer ${credential}`, "Content-Type": "application/json" },
    });
    const data = await response.json();
    assert.equal(response.status, expectedStatus, `${action}: ${data.error ?? "unexpected response"}`);
    return data;
  }

  async function signIn(page, credential) {
    await page.locator("#credential").fill(credential);
    await page.locator("#sign-in button").click();
    await page.locator("#session").waitFor({ state: "visible" });
  }

  async function checkBoundary(publishedCount, completed) {
    const teacher = await call(credentials.instructor);
    assert.equal(teacher.rounds.filter(({ published }) => published).length, publishedCount);
    const published = teacher.rounds.filter(({ published }) => published);
    for (const [slot, key] of teamCredentials.entries()) {
      const { rounds, published: shared, finalStandings, ...team } = await call(key);
      assert.equal(team.role, "team");
      assert.equal(rounds.length, publishedCount);
      assert.deepEqual(rounds, published.map(({ quarter, teams }) =>
        ({ quarter, decision: teams[slot].decision, result: teams[slot].result })));
      assert.deepEqual(shared, published.map(({ quarter, teams }) =>
        ({ quarter, teams: teams.map(({ alias, result }) => ({ alias, qes: result.qes })) })));
      assert.deepEqual(Object.keys(team).sort(), ["alias", "budget", "decision", "phase", "quarter", "role"]);
      assert.deepEqual(finalStandings, completed ? teacher.finalStandings : undefined);
    }
    for (const page of pages) {
      await page.locator("#final-standings").waitFor({ state: completed ? "visible" : "hidden" });
      await page.locator("#debrief").waitFor({ state: page === instructor && completed ? "visible" : "hidden" });
      if (page !== instructor) {
        await page.waitForFunction((count) => document.querySelector("#results-quarter").options.length === count, publishedCount);
        assert.equal(await page.locator("#debrief-content").innerText(), "");
        assert.equal(await page.locator(".learning-insights").count(), Number(Boolean(publishedCount)));
      }
    }
    return teacher;
  }

  await Promise.all(pages.map((page) => page.goto(origin)));
  await Promise.all(pages.map((page, index) => signIn(page, [credentials.instructor, ...teamCredentials][index])));
  let final;
  for (let index = 0; index < 6; index += 1) {
    const quarter = index + 1;
    await Promise.all(teamCredentials.map((key, slot) => call(key, "submit", { quarter, decision: fixtures[slot][index] })));
    await call(credentials.instructor, "resolve", { quarter });
    if (index === 0 || index === 5) await checkBoundary(index, false);
    await call(credentials.instructor, "publish", { quarter });
    if (index === 0 || index === 5) final = await checkBoundary(index + 1, index === 5);
  }
  assert.notEqual(final.finalStandings.teams[0].qes, final.finalStandings.teams[1].qes);
  const standingsText = await instructor.locator("#final-standings").innerText();
  for (const team of final.finalStandings.teams) {
    assert.match(standingsText, new RegExp(team.alias));
    assert.ok(standingsText.includes(`${team.qes.toFixed(2)} / 100`));
  }
  assert.equal(await cedar.locator("#final-standings").innerText(), standingsText);
  assert.equal(await maple.locator("#final-standings").innerText(), standingsText);

  function performance(result) {
    const { kpis, finances, qes } = result;
    return [
      qes.toFixed(2), `${kpis.onTimePercent.toFixed(2)}%`, kpis.satisfaction.toFixed(2),
      dollars.format(finances.operatingProfit), kpis.nonconformingPpm.toLocaleString("en-US"),
      dollars.format(kpis.poorQualityCost), kpis.transactionsPerHour.toFixed(2),
      `${kpis.operatingMarginPercent.toFixed(2)}%`,
    ];
  }

  const headings = ["QES (out of 100)", "On-time delivery", "Customer satisfaction (out of 100)", "Operating profit",
    "Nonconforming transactions (PPM)", "Cost of poor quality", "Employee productivity (transactions/hour)", "Operating profit margin"];
  for (const [slot, page] of teamPages.entries()) {
    const alias = final.rounds[0].teams[slot].alias;
    const table = instructor.getByRole("table", { name: `${alias} Q1–Q6 performance` });
    assert.deepEqual(await table.locator("thead th").allTextContents(), ["Measure", "Q1", "Q2", "Q3", "Q4", "Q5", "Q6"]);
    assert.deepEqual(await table.locator("tbody th").allTextContents(), headings);
    for (const [index, round] of final.rounds.entries()) {
      const result = round.teams[slot].result;
      const actual = await table.locator(`tbody tr td:nth-child(${index + 2})`).allTextContents();
      assert.deepEqual(actual, performance(result));
      await page.locator("#results-quarter").selectOption(String(index + 1));
      const observed = page.getByRole("table", { name: "Observed quarter outcomes" });
      const row = observed.getByRole("row", { name: /^Employee productivity / });
      const reading = `${productivity[slot * 6 + index]} transactions/hour`;
      assert.equal(await row.locator("td").first().innerText(), reading);
      assert.equal(actual[6], productivity[slot * 6 + index]);
    }
  }
  const widths = await instructor.locator(".debrief-comparison .results-table").evaluateAll((containers) =>
    containers.map((container) => ({ top: container.offsetTop, width: container.clientWidth, scroll: container.scrollWidth })));
  assert.equal(widths[0].top, widths[1].top);
  assert.ok(widths.every(({ scroll, width }) => scroll <= width));

  const examples = await instructor.locator(".debrief-decision").allInnerTexts();
  assert.equal(examples.length, 5);
  assert.match(examples[0], /^Q1 · Complaint management · 1 block/);
  assert.match(examples[0], /Purchase-quarter cost: \$10,000 in Q1.*Applied in Q1\. Observed Q1 KPIs: Customer satisfaction.*Observed Q1 finances: operating profit \$0/s);
  assert.match(examples[1], /^Q1 · Employee training · 1 block/);
  assert.match(examples[1], /Purchase-quarter cost: \$10,000 in Q1.*Applied in Q2\. Observed Q2 KPIs: On-time delivery.*Nonconforming transactions.*Employee productivity 2\.33 transactions\/hour.*Observed Q2 finances: operating profit \$32,500/s);
  assert.match(examples[2], /^Q4 · Complaint management · 5 blocks/);
  assert.match(examples[2], /Observed Q4 finances: operating profit -\$35,000/);
  assert.match(examples[3], /^Q1 · Technology and infrastructure · 5 blocks/);
  assert.match(examples[4], /^Q6 · Employee training · 5 blocks/);
  assert.match(examples[4], /Scheduled for Q7 beyond the session\. Pending, with no observed outcome\./);
  assert.doesNotMatch(examples[4], /Observed Q|finances:/);

  const selector = cedar.locator("#results-quarter");
  const selected = cedar.locator("#selected-result");
  const trainingCards = selected.locator(".effect-cards > li").filter({
    has: cedar.getByRole("heading", { name: "Employee training", exact: true }),
  });
  await selector.selectOption("3");
  assert.match(await trainingCards.filter({ hasText: "Scheduled for Q4" }).innerText(),
    /Q3 purchase · 2 blocks · \$20,000 · Scheduled for Q4.*higher employee productivity/s);
  assert.match(await trainingCards.filter({ hasText: "Applied in Q3" }).innerText(),
    /Q2 purchase · 1 block · \$10,000 · Applied in Q3/);
  assert.match(await selected.locator(".learning-purchases").innerText(), /2 blocks purchased in Q3.*scheduled for Q4.*7\.2 Competence/s);
  await selector.selectOption("4");
  assert.match(await trainingCards.filter({ hasText: "Applied in Q4" }).innerText(),
    /Q3 purchase · 2 blocks · \$20,000 · Applied in Q4/);
  assert.match(await selected.locator(".learning-purchases").innerText(), /Complaint management.*applied in Q4.*9\.1\.2 Customer satisfaction/s);
  assert.match(await selected.locator(".learning-reflection").innerText(), /Looking at your investments together/);
  const linkTitles = await selected.locator(".learning-clause").allTextContents();
  assert.deepEqual(linkTitles, [
    "8.5.1 Control of production and service provision", "9.1.2 Customer satisfaction", "9.1.3 Analysis and evaluation",
    "8.7 Control of nonconforming outputs", "9.1.3 Analysis and evaluation", "7.2 Competence", "9.1.3 Analysis and evaluation",
  ]);
  assert.match(await selected.locator(".learning-insights").innerText(), /ISO 9001:2015/);
  const zeroReflection = [
    "Why did you hold off on new investments this quarter? What evidence from this quarter would inform your next decision?",
  ];
  await selector.selectOption("5");
  assert.equal(await selected.locator(".learning-reflection h4").innerText(), "Q5 reflection");
  assert.deepEqual(await selected.locator(".learning-reflection p").allTextContents(), zeroReflection);
  const mapleSelector = maple.locator("#results-quarter");
  const mapleReflection = maple.locator(".learning-reflection");
  await mapleSelector.selectOption("4");
  assert.equal(await mapleReflection.locator("h4").innerText(), "Q4 reflection");
  assert.deepEqual(await mapleReflection.locator("p").allTextContents(), zeroReflection);
  await maple.reload();
  await mapleSelector.waitFor({ state: "visible" });
  await mapleSelector.selectOption("4");
  assert.equal(await mapleReflection.locator("h4").innerText(), "Q4 reflection");
  assert.deepEqual(await mapleReflection.locator("p").allTextContents(), zeroReflection);
  await cedar.reload();
  await selector.waitFor({ state: "visible" });
  assert.equal(await selector.inputValue(), "6");
  await selector.press("Space");
  await cedar.getByRole("option", { name: "Quarter 1", exact: true }).waitFor({ state: "visible" });
  await cedar.keyboard.press("Home");
  await cedar.keyboard.press("Enter");
  assert.equal(await selector.inputValue(), "1");
  await selector.tap();
  await cedar.getByRole("option", { name: "Quarter 4", exact: true }).tap();
  assert.equal(await selector.inputValue(), "4");
  assert.equal(await selected.locator("h3").first().innerText(), "Quarter 4 results review");

  if (process.env.QUALITYEDGE_SCREENSHOTS_DIR) {
    const screenshots = process.env.QUALITYEDGE_SCREENSHOTS_DIR;
    await instructor.locator("#debrief-content").screenshot({ path: join(screenshots, "qualityedge-s010-debrief.png") });
    await selected.screenshot({ path: join(screenshots, "qualityedge-s010-team.png") });
  }

  await cedar.locator("#sign-out").click();
  assert.equal(await selected.innerText(), "");
  await signIn(cedar, credentials.b);
  assert.equal(await cedar.locator("#session-title").innerText(), "Maple");
  assert.match(await trainingCards.filter({ hasText: "Scheduled for Q7" }).innerText(),
    /Q6 purchase · 5 blocks · \$50,000 · Scheduled for Q7/);
  assert.doesNotMatch(await selected.innerText(), /Risk prevention · 1 block/);
  const rotated = await call(credentials.instructor, "rotate-team", { teamId: final.rounds[0].teams[1].id });
  assert.notEqual(rotated.credential, credentials.b);
  await call(credentials.b, "session", undefined, 401);
  for (const page of teamPages) {
    await page.locator("#sign-in").waitFor({ state: "visible" });
    assert.equal(await page.locator("#selected-result").innerText(), "");
  }
  assert.deepEqual(errors, []);
  console.log("Sprint 010 browser acceptance passed in three isolated role contexts.");
} finally {
  await browser?.close();
  if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  await rm(directory, { recursive: true, force: true });
}
