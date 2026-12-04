import { BLOCK_COST, QUARTERS } from "./simulation.ts";
import { explain, investmentLabels } from "./participant.ts";

const element = (id) => document.getElementById(id);
const storageKey = "qualityedge-pilot-credential";
const currency = new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", maximumFractionDigits: 0,
});
const money = (value) => currency.format(value);
const fixed = (value) => value.toFixed(2);
const percent = (value) => `${fixed(value)}%`;
const percentagePoints = (value) => `${fixed(value)} percentage points`;
const score = (value) => `${fixed(value)} / 100`;
const ppm = (value) => `${value.toLocaleString("en-US")} PPM`;
const productivity = (value) => `${fixed(value)} transactions/hour`;
const formatList = new Intl.ListFormat("en-US");
const categories = Object.entries(investmentLabels);
const form = element("decision-form");
const reviewQuarter = element("results-quarter");
const trendMetrics = [
  { label: "On-time delivery", baseline: 85, value: ({ kpis }) => kpis.onTimePercent, format: percent, formatChange: percentagePoints },
  { label: "Customer satisfaction", baseline: 70, value: ({ kpis }) => kpis.satisfaction, format: score },
  { label: "Operating profit", baseline: 60_000, value: ({ finances }) => finances.operatingProfit, format: money },
  { label: "Nonconforming transactions", baseline: 40_000, value: ({ kpis }) => kpis.nonconformingPpm, format: ppm },
  { label: "Cost of poor quality", baseline: 40_000, value: ({ kpis }) => kpis.poorQualityCost, format: money },
  { label: "Employee productivity", baseline: 2, value: ({ kpis }) => kpis.transactionsPerHour, format: productivity },
  { label: "Operating profit margin", baseline: 12, value: ({ kpis }) => kpis.operatingMarginPercent, format: percent, formatChange: percentagePoints },
];
const errors = {
  "invalid-blocks": "Enter a whole number from 0 to 5 in each category.",
  "over-allowance": "Your planned spend exceeds the spending allowance. Remove blocks to fit the allowance and try again.",
  "over-cash": "Your planned spend exceeds opening cash. Remove blocks to fit the opening cash and try again.",
};
const investmentEffects = {
  training: [
    ["On-time delivery", "higher on-time delivery"],
    ["Nonconforming transactions", "fewer nonconforming transactions"],
    ["Employee productivity", "higher employee productivity"],
  ],
  process: [
    ["On-time delivery", "higher on-time delivery"],
    ["Nonconforming transactions", "fewer nonconforming transactions"],
  ],
  complaints: [["Customer satisfaction", "higher customer satisfaction"]],
  technology: [
    ["On-time delivery", "higher on-time delivery"],
    ["Employee productivity", "higher employee productivity"],
  ],
  risk: [["Nonconforming transactions", "fewer nonconforming transactions"]],
};
let credential = sessionStorage.getItem(storageKey);
let snapshot = null;
let pending = null;

function node(tag, content, className) {
  const item = document.createElement(tag);
  if (content !== undefined) item.textContent = content;
  if (className) item.className = className;
  return item;
}

function facts(rows, list = node("dl", undefined, "facts")) {
  list.replaceChildren(...rows.map(([name, value]) => {
    const row = node("div");
    row.append(node("dt", name), node("dd", value));
    return row;
  }));
  return list;
}

function decisionFacts(decision) {
  return facts(categories.map(([name, label]) => [label, decision[name]]));
}

function performanceRows(kpis) {
  return [
    ["Customer satisfaction", score(kpis.satisfaction)],
    ["Operating profit margin", percent(kpis.operatingMarginPercent)],
    ["On-time delivery", percent(kpis.onTimePercent)],
    ["Nonconforming transactions", ppm(kpis.nonconformingPpm)],
    ["Cost of poor quality", money(kpis.poorQualityCost)],
    ["Employee productivity", productivity(kpis.transactionsPerHour)],
  ];
}

function financeRows(finances, includeOpeningBalances = false) {
  const rows = [
    ["Revenue", money(finances.revenue)],
    ["Base expense", money(finances.baseExpense)],
    ["Cost of poor quality", money(finances.poorQualityCost)],
    ["Improvement spend", money(finances.improvementSpend)],
    ["Operating profit", money(finances.operatingProfit)],
  ];
  if (includeOpeningBalances) rows.push(["Opening cash", money(finances.openingCash)]);
  rows.push(["Closing cash", money(finances.closingCash)]);
  if (includeOpeningBalances) rows.push(["Available spending authority", money(finances.availableAllowance)]);
  rows.push(["Remaining spending authority", money(finances.closingAllowance)]);
  return rows;
}

function detailResult(alias, decision, result, label = "") {
  const { quarter, finances, kpis, qes, explanations } = result;
  const detail = node("details");
  detail.append(
    node("summary", `Quarter ${quarter} · ${alias} · ${fixed(qes)} / 100${label}`),
    node("h3", "Submitted investment blocks"),
    decisionFacts(decision),
    node("h3", "Performance"),
    facts(performanceRows(kpis)),
    node("h3", "Financial results"),
    facts(financeRows(finances, true)),
    node("h3", "Decision effects"),
  );
  const effects = node("ul");
  const messages = explanations.length
    ? explanations.map((id) => explain(id, quarter))
    : ["The scenario recorded no disruption or investment effects this quarter."];
  effects.append(...messages.map((message) => node("li", message)));
  detail.append(effects);
  return detail;
}

const inputs = categories.map(([name, label]) => {
  const row = node("div", undefined, "input-row");
  const caption = node("label", label);
  caption.htmlFor = name;
  const input = node("input");
  Object.assign(input, { id: name, name, type: "number", min: "0", max: "5", step: "1", defaultValue: "0", required: true });
  row.append(caption, input);
  element("pilot-inputs").append(row);
  return input;
});

function updateBudgetWarning(message) {
  const warning = element("pilot-budget-warning");
  if (warning.textContent !== message) warning.textContent = message;
}

function blockCount(count) {
  return `${count} ${count === 1 ? "block" : "blocks"}`;
}

function displaySpend(budget) {
  const plannedSpend = element("pilot-spend");
  const allowanceBalance = element("pilot-allowance-balance");
  if (!budget || inputs.some((input) => !input.validity.valid)) {
    plannedSpend.textContent = "—";
    allowanceBalance.textContent = "—";
    updateBudgetWarning("");
    return false;
  }

  const spend = BLOCK_COST * inputs.reduce((total, input) => total + input.valueAsNumber, 0);
  const remaining = budget.authority - spend;
  const cashOverage = spend - budget.cash;
  plannedSpend.textContent = money(spend);
  allowanceBalance.textContent = `${money(Math.abs(remaining))} ${remaining < 0 ? "over budget" : "remaining"}`;
  const limits = [];
  if (remaining < 0) limits.push(`${money(-remaining)} over the ${money(budget.authority)} spending allowance.`);
  if (cashOverage > 0) limits.push(`${money(cashOverage)} over your ${money(budget.cash)} opening cash.`);
  if (limits.length) {
    const blocksToRemove = Math.ceil(Math.max(-remaining, cashOverage) / BLOCK_COST);
    limits.push(`Remove ${blockCount(blocksToRemove)} to submit.`);
  }
  updateBudgetWarning(limits.join(" "));
  return limits.length > 0;
}

function showInstructor(state) {
  element("teams").replaceChildren(...state.teams.map(({ id, alias, decision }) => {
    const panel = node("section", undefined, "panel");
    const rotate = node("button", "Replace team credential", "secondary");
    rotate.id = `rotate-${id}`;
    rotate.type = "button";
    rotate.addEventListener("click", () => run("rotate-team", { teamId: id }));
    const submission = state.phase === "complete" ? "Session complete" : decision ? "Submitted" : "Awaiting submission";
    panel.append(node("h3", alias), node("p", submission));
    if (decision) panel.append(decisionFacts(decision));
    panel.append(rotate);
    return panel;
  }));
  element("resolve").disabled = state.phase !== "open" || !state.teams.every((team) => team.decision);
  element("publish").disabled = state.phase !== "resolved";
  return state.rounds.toReversed().flatMap((round) => round.teams.map(({ alias, decision, result }) =>
    detailResult(alias, decision, result, round.published ? "" : " · Awaiting publication")));
}

function showTeam(state, quarterChanged) {
  if (quarterChanged) form.reset();
  element("disruption").hidden = state.quarter !== 1 || state.phase !== "open";
  facts(state.budget ? [
    ["Available spending authority", money(state.budget.authority)],
    ["Opening cash", money(state.budget.cash)],
  ] : [], element("pilot-budget"));
  form.hidden = state.phase !== "open" || !!state.decision;
  displaySpend(form.hidden ? null : state.budget);
  const accepted = element("accepted-decision");
  accepted.replaceChildren();
  if (state.decision) accepted.append(node("p", "Decision submitted."), decisionFacts(state.decision));
  const published = element("published-rounds");
  published.replaceChildren(...state.published.toReversed().map(({ quarter, teams }) => {
    const card = node("section", undefined, "panel");
    card.append(node("h3", `Quarter ${quarter}`), facts(teams.map(({ alias, qes }) => [alias, `${fixed(qes)} / 100`])));
    return card;
  }));
  element("published-results").hidden = state.published.length === 0;
  return state.rounds.toReversed().map(({ decision, result }) => detailResult(state.alias, decision, result));
}

function showInvestmentFeedback(rounds = []) {
  const section = element("investment-feedback");
  const title = element("investment-feedback-title");
  const content = element("investment-feedback-content");
  const latest = rounds.at(-1);
  section.hidden = !latest;
  title.textContent = latest ? `How your investments affected quarter ${latest.quarter}` : "";
  content.replaceChildren();
  if (latest) appendInvestmentEffects(content, latest, rounds.at(-2));
}

function appendInvestmentEffects(content, round, previous, includeObservations = true) {
  const observed = includeObservations ? Object.fromEntries(performanceRows(round.result.kpis)) : null;
  const groups = [
    ["immediate", "Took effect this quarter", round],
    ["applied", "Took effect from an earlier quarter", previous],
    ["scheduled", "Scheduled for later", round],
  ];
  let hasEffects = false;
  for (const [timing, heading, source] of groups) {
    const list = node("ul");
    for (const id of round.result.explanations) {
      const [effectTiming, category] = id.split(".");
      if (effectTiming !== timing) continue;
      const decision = `Q${source.quarter} · ${investmentLabels[category]} · ${blockCount(source.decision[category])}`;
      const item = node("li");
      item.append(node("strong", decision));
      if (timing === "scheduled") {
        const when = round.quarter === QUARTERS ? "beyond the end of this session" : `for quarter ${round.quarter + 1}`;
        item.append(` — Scheduled ${when}.`);
      } else {
        const effects = investmentEffects[category];
        const directions = effects.map(([, direction]) => direction);
        item.append(` — Investment effect: supports ${formatList.format(directions)}.`);
        if (observed) item.append(node("span",
          `Observed Q${round.quarter}: ${effects.map(([metric]) => `${metric} ${observed[metric]}`).join(" · ")}`,
          "investment-observation"));
      }
      list.append(item);
    }
    if (list.childElementCount) {
      content.append(node("h3", heading), list);
      hasEffects = true;
    }
  }
  if (!hasEffects) content.append(node("p", "No investment effects were recorded for this quarter."));
}

function trendChart(metric, rounds, selectedIndex) {
  const values = [metric.baseline, ...rounds.map(({ result }) => metric.value(result))];
  const selected = rounds[selectedIndex];
  const card = node("section", undefined, "panel");
  const canvas = node("canvas");
  const width = 320;
  const height = 145;
  canvas.width = width * 2;
  canvas.height = height * 2;
  canvas.setAttribute("aria-hidden", "true");
  card.append(
    node("h3", metric.label),
    node("p", `Q${selected.quarter} · ${metric.format(values[selectedIndex + 1])}`, "trend-value"),
    node("p", `Baseline · ${metric.format(metric.baseline)}`, "trend-baseline"),
    canvas,
  );
  const context = canvas.getContext("2d");
  if (!context) return card;
  context.scale(2, 2);
  context.font = "13px system-ui";
  context.strokeStyle = "#d1ded6";
  context.fillStyle = "#40675b";
  const left = Math.max(...values.map((value) => context.measureText(metric.format(value)).width)) + 9;
  const right = width - 16;
  const top = 15;
  const bottom = height - 26;
  const minimum = Math.min(...values);
  const maximum = Math.max(...values);
  const x = (index) => left + (right - left) * index / QUARTERS;
  const y = (value) => maximum === minimum
    ? (top + bottom) / 2
    : bottom - (bottom - top) * (value - minimum) / (maximum - minimum);

  for (const tick of new Set(minimum < 0 && maximum > 0 ? [minimum, 0, maximum] : [minimum, maximum])) {
    context.beginPath();
    context.moveTo(left, y(tick));
    context.lineTo(right, y(tick));
    context.stroke();
    context.textAlign = "right";
    context.fillText(metric.format(tick), left - 5, y(tick) + 4);
  }

  context.beginPath();
  context.strokeStyle = "#24725b";
  context.lineWidth = 2;
  context.moveTo(x(0), y(values[0]));
  rounds.forEach(({ quarter }, index) => context.lineTo(x(quarter), y(values[index + 1])));
  context.stroke();

  const labels = ["Base", ...rounds.map(({ quarter }) => `Q${quarter}`)];
  labels.forEach((label, index) => {
    const active = index === selectedIndex + 1;
    const chartQuarter = index ? rounds[index - 1].quarter : 0;
    context.beginPath();
    context.fillStyle = active ? "#123f34" : "#24725b";
    context.arc(x(chartQuarter), y(values[index]), active ? 5 : 3, 0, Math.PI * 2);
    context.fill();
    context.font = active ? "700 13px system-ui" : "13px system-ui";
    context.textAlign = "center";
    context.fillText(label, x(chartQuarter), height - 7);
  });
  return card;
}

function formatChange(metric, amount) {
  const rounded = Number(fixed(amount));
  const format = metric.formatChange ?? metric.format;
  return `${rounded > 0 ? "+" : ""}${format(rounded || 0)}`;
}

function compareOutcomes(round, previous) {
  const columns = ["Metric", `Q${round.quarter}`, "Starting baseline", "Change from baseline"];
  if (previous) columns.push(`Q${previous.quarter}`, `Change from Q${previous.quarter}`);
  const rows = trendMetrics.map((metric) => {
    const selected = metric.value(round.result);
    const row = [
      metric.label,
      metric.format(selected),
      metric.format(metric.baseline),
      formatChange(metric, selected - metric.baseline),
    ];
    if (previous) {
      const prior = metric.value(previous.result);
      row.push(metric.format(prior), formatChange(metric, selected - prior));
    }
    return row;
  });
  return resultsTable("Observed quarter outcomes", columns, rows);
}

function showSelectedRound(rounds) {
  const index = reviewQuarter.selectedIndex;
  const round = rounds[index];
  const previous = rounds[index - 1];
  const charts = element("trend-charts");
  const detail = element("selected-result");
  charts.replaceChildren(...trendMetrics.map((metric) => trendChart(metric, rounds, index)));
  const title = node("h3", `Quarter ${round.quarter} results review`);
  title.id = "selected-result-title";
  detail.replaceChildren(
    title,
    node("h3", "Submitted investment blocks"),
    decisionFacts(round.decision),
    node("p", `Improvement spend: ${money(round.result.finances.improvementSpend)}`),
    node("h3", "Investment timing"),
  );
  appendInvestmentEffects(detail, round, previous, false);
  detail.append(
    compareOutcomes(round, previous),
    node("h3", "Financial results"),
    facts(financeRows(round.result.finances)),
  );
}

function showTeamTrends(rounds = []) {
  element("team-trends").hidden = rounds.length === 0;
  if (!rounds.length) {
    reviewQuarter.replaceChildren();
    element("trend-charts").replaceChildren();
    element("selected-result").replaceChildren();
    return;
  }
  const priorSelection = reviewQuarter.value;
  const wasBrowsing = priorSelection && priorSelection !== reviewQuarter.lastElementChild?.value;
  const options = rounds.map(({ quarter }) => {
    const option = node("option", `Quarter ${quarter}`);
    option.value = String(quarter);
    return option;
  });
  reviewQuarter.replaceChildren(...options);
  reviewQuarter.value = wasBrowsing && options.some(({ value }) => value === priorSelection)
    ? priorSelection
    : options.at(-1).value;
  showSelectedRound(rounds);
}

function resultsTable(caption, columns, rows) {
  const wrapper = node("div", undefined, "results-table");
  wrapper.tabIndex = 0;
  wrapper.setAttribute("role", "region");
  wrapper.setAttribute("aria-label", caption);
  const table = node("table");
  const headRow = table.createTHead().insertRow();
  for (const label of columns) {
    const heading = node("th", label);
    heading.scope = "col";
    headRow.append(heading);
  }
  const body = table.createTBody();
  for (const [label, ...values] of rows) {
    const row = body.insertRow();
    const heading = node("th", label);
    heading.scope = "row";
    row.append(heading, ...values.map((value) => node("td", value)));
  }
  table.createCaption().textContent = caption;
  wrapper.append(table);
  return wrapper;
}

function showStandings(standings) {
  const section = element("final-standings");
  section.hidden = !standings;
  const content = element("standings-content");
  content.replaceChildren();
  if (!standings) return;
  const winners = standings.teams.filter(({ rank }) => rank === 1).map(({ alias }) => alias);
  const headlines = {
    "single-winner": `${winners[0]} wins.`,
    "shared-winners": `${winners.join(" and ")} share first place.`,
    "no-winner": "No team met the financial eligibility rules.",
  };
  content.append(node("p", headlines[standings.outcome]), resultsTable("Six-quarter results",
    ["Team", "Financial eligibility", "Final QES", "Rank"],
    standings.teams.map(({ alias, eligible, qes, rank }) =>
      [alias, eligible ? "Eligible" : "Ineligible", `${fixed(qes)} / 100`, rank ?? "—"])));
}

function showDebrief(rounds) {
  const content = element("debrief-content");
  content.replaceChildren();
  element("debrief").hidden = !rounds;
  if (!rounds) return;
  const steps = [
    ["Standings · 2 min", "Review final QES, financial eligibility and the winning result above."],
    ["KPI trends · 4 min", "Compare changes across quarters and ask which measures moved together."],
    ["Decision impacts · 6 min", "Trace submitted blocks to immediate effects and effects scheduled for a later quarter."],
    ["ISO 9001 discussion · 5 min", "Connect the examples to monitoring performance, responding to problems and improving processes."],
    ["Lessons learned · 3 min", "Ask each team to explain one trade-off and what it would change in the next session."],
  ].map(([heading, prompt]) => {
    const section = node("section", undefined, "panel debrief-step");
    section.append(node("h3", heading), node("p", prompt));
    return section;
  });
  for (const [slot, { alias }] of rounds[0].teams.entries()) {
    const performance = rounds.map((round) => performanceRows(round.teams[slot].result.kpis));
    steps[1].append(resultsTable(`${alias} KPI trends`,
      ["KPI", ...rounds.map(({ quarter }) => `Q${quarter}`)],
      performance[0].map(([label], metric) => [label, ...performance.map((rows) => rows[metric][1])])));
    const effects = node("ul");
    for (const [index, round] of rounds.entries()) {
      for (const id of round.teams[slot].result.explanations) {
        const [timing, category] = id.split(".");
        if (!["immediate", "scheduled", "applied"].includes(timing)) continue;
        const source = timing === "applied" ? rounds[index - 1] : round;
        const blocks = source.teams[slot].decision[category];
        const unit = blocks === 1 ? "block" : "blocks";
        effects.append(node("li", `Q${round.quarter} · Q${source.quarter} decision: ${investmentLabels[category]}, ${blocks} ${unit}. ${explain(id, round.quarter)}`));
      }
    }
    steps[2].append(node("h4", alias), effects.childElementCount
      ? effects
      : node("p", "No investment effects were recorded for this team."));
  }
  content.append(...steps);
}

function render(state) {
  const previous = snapshot;
  if (JSON.stringify(previous) === JSON.stringify(state)) return;
  const instructor = state.role === "instructor";
  const phase = state.phase === "resolved" ? "Awaiting publication" : "Open for decisions";
  element("phase").textContent = state.phase === "complete" ? "Session complete" : `Quarter ${state.quarter} of ${QUARTERS} · ${phase}`;
  element("session-title").textContent = instructor ? "Instructor controls" : state.alias;
  element("instructor").hidden = !instructor;
  element("team").hidden = instructor || state.phase === "complete";
  element("business-brief").hidden = instructor || state.phase !== "open" || state.quarter !== 1;
  if (instructor) element("published-results").hidden = true;
  const details = instructor ? showInstructor(state) : showTeam(state, previous?.quarter !== state.quarter);
  showInvestmentFeedback(instructor ? [] : state.rounds);
  showTeamTrends(instructor ? [] : state.rounds);
  showStandings(state.finalStandings);
  showDebrief(instructor && state.finalStandings ? state.rounds : null);
  const privateRounds = element("private-rounds");
  const open = new Set([...privateRounds.querySelectorAll("details[open] summary")].map((summary) => summary.textContent));
  for (const detail of details) detail.open = open.has(detail.firstChild.textContent);
  privateRounds.replaceChildren(...details);
  element("private-results").hidden = details.length === 0;
  element("admission").hidden = true;
  element("session").hidden = false;
  element("sign-out").hidden = false;
  snapshot = state;
  if (!previous) element("session-title").focus();
}

function clearIssued() {
  element("issued-credential").textContent = "";
  element("issued").hidden = true;
}

function signOut() {
  credential = null;
  snapshot = null;
  sessionStorage.removeItem(storageKey);
  element("session").hidden = true;
  element("sign-out").hidden = true;
  element("admission").hidden = false;
  element("teams").replaceChildren();
  element("pilot-budget").replaceChildren();
  element("accepted-decision").replaceChildren();
  element("private-rounds").replaceChildren();
  element("published-rounds").replaceChildren();
  showInvestmentFeedback();
  showTeamTrends();
  element("business-brief").hidden = true;
  showStandings(null);
  showDebrief(null);
  element("session-title").textContent = "";
  element("phase").textContent = "";
  clearIssued();
  form.reset();
  displaySpend(null);
  element("credential").focus();
}

async function request(activeCredential, action, body) {
  const status = element("status");
  try {
    const headers = { Authorization: `Bearer ${activeCredential}` };
    const options = { headers, cache: "no-store", signal: AbortSignal.timeout(5000) };
    if (action) {
      headers["Content-Type"] = "application/json";
      options.method = "POST";
      options.body = JSON.stringify(body);
    }
    const response = await fetch(`/api/${action ?? "session"}`, options);
    if (credential !== activeCredential) return;
    if (response.status === 401) {
      signOut();
      status.textContent = "This access credential is invalid or expired. Enter a current credential.";
      return;
    }
    const data = await response.json();
    if (credential !== activeCredential) return;
    if (!response.ok) {
      if (action === "submit" && (data.error === "over-allowance" || data.error === "over-cash")) {
        updateBudgetWarning(errors[data.error]);
        return;
      }
      status.textContent = errors[data.error] ?? (response.status === 409
        ? "The round changed or the action is no longer available. Check the current round."
        : "This action could not be completed.");
      return;
    }
    if (action === "rotate-team") {
      element("issued-credential").textContent = data.credential;
      element("issued").hidden = false;
    } else {
      render(data);
    }
    if (action || status.textContent.startsWith("Connection interrupted")) status.textContent = "";
  } catch {
    if (credential === activeCredential) status.textContent = "Connection interrupted. The session will reconnect when the service is available.";
  }
}

async function run(action, body) {
  const activeCredential = credential;
  if (!activeCredential) return;
  if (!action && pending) return;
  while (pending) await pending;
  if (credential !== activeCredential) return;
  pending = request(activeCredential, action, body).finally(() => { pending = null; });
  await pending;
}

element("guidance").textContent = `Choose 0 to 5 whole blocks per category. Each block costs ${money(BLOCK_COST)}.`;
element("sign-in").addEventListener("submit", (event) => {
  event.preventDefault();
  if (pending) return;
  const input = element("credential");
  credential = input.value.trim() || null;
  input.value = "";
  if (!credential) return;
  element("status").textContent = "";
  sessionStorage.setItem(storageKey, credential);
  run();
});
element("sign-out").addEventListener("click", () => {
  signOut();
  element("status").textContent = "";
});
element("dismiss-credential").addEventListener("click", clearIssued);
reviewQuarter.addEventListener("change", () => {
  if (snapshot?.role === "team" && snapshot.rounds.length) showSelectedRound(snapshot.rounds);
});
form.addEventListener("input", () => displaySpend(snapshot?.budget));
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const invalid = inputs.find((input) => !input.validity.valid);
  if (invalid) {
    element("status").textContent = errors["invalid-blocks"];
    invalid.focus();
    return;
  }
  if (displaySpend(snapshot?.budget)) {
    element("pilot-budget-warning").focus();
    return;
  }
  const decision = Object.fromEntries(inputs.map((input) => [input.name, input.valueAsNumber]));
  run("submit", { quarter: snapshot.quarter, decision });
});
for (const action of ["resolve", "publish"]) {
  element(action).addEventListener("click", () => run(action, { quarter: snapshot.quarter }));
}
setInterval(run, 1000);
run();
