import { BLOCK_COST, QUARTERS, initialTeamState, isTargetedRuleset, PROFESSIONAL_RULESET_VERSION, projectStaffing, resolveQuarter } from "./simulation.ts";
import { explain, investmentLabels } from "./participant.ts";

const element = (id) => document.getElementById(id);
const storageKey = "qualityedge-pilot-credential";
const currency = new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", maximumFractionDigits: 0,
});
const money = (value) => currency.format(value);
const fixed = (value) => value.toFixed(2);
const compactNumber = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const percent = (value) => `${fixed(value)}%`;
const percentagePoints = (value) => `${fixed(value)} percentage points`;
const score = (value) => `${fixed(value)} / 100`;
const ppm = (value) => `${value.toLocaleString("en-US")} PPM`;
const productivity = (value) => `${fixed(value)} transactions/hour`;
const formatList = new Intl.ListFormat("en-US");
const categories = Object.entries(investmentLabels);
const form = element("decision-form");
const reviewQuarter = element("results-quarter");
const sessionLinks = [...document.querySelectorAll(".session-nav a")];
const trendMetrics = [
  { label: "On-time delivery", iconPath: "M2 8h3m-4 4h4m1 5H3m4-12h10v12H7z M17 9h4l2 4v4h-6 M10 17a2 2 0 1 0 0 4 2 2 0 1 0 0-4 M20 17a2 2 0 1 0 0 4 2 2 0 1 0 0-4", baseline: 85, value: ({ kpis }) => kpis.onTimePercent, key: "onTimePercent", format: percent, formatChange: percentagePoints },
  { label: "Customer satisfaction", iconPath: "M3 4h18v12H10l-5 4v-4H3z M7 8h10m-10 4h7", baseline: 70, value: ({ kpis }) => kpis.satisfaction, key: "satisfaction", format: score },
  { label: "Operating profit", iconPath: "M3 14h4v7H3z M10 9h4v12h-4z M17 3h4v18h-4z", baseline: 60_000, value: ({ finances }) => finances.operatingProfit, key: "operatingProfit", format: money },
  { label: "Nonconforming transactions", iconPath: "M12 3 2 21h20z M12 9v5m0 3v1", baseline: 40_000, value: ({ kpis }) => kpis.nonconformingPpm, key: "nonconformingPpm", format: ppm },
  { label: "Cost of poor quality", iconPath: "M14 6c0 2-3 3-6 3S2 8 2 6s3-3 6-3 6 1 6 3z M2 6v10c0 2 3 3 6 3s6-1 6-3V6 M2 11c0 2 3 3 6 3s6-1 6-3 M14 10c4-2 8 0 8 2v5c0 2-4 4-8 2m0-5c4 2 8 0 8-2", baseline: 40_000, value: ({ kpis }) => kpis.poorQualityCost, key: "poorQualityCost", format: money },
  { label: "Employee productivity", iconPath: "M3 16a9 9 0 1 1 18 0v3H3z M12 15l4-5 M12 15v1", baseline: 2, value: ({ kpis }) => kpis.transactionsPerHour, key: "transactionsPerHour", format: productivity },
  { label: "Operating profit margin", iconPath: "M4 20 20 4 M10 7a3 3 0 1 0-6 0 3 3 0 1 0 6 0 M20 17a3 3 0 1 0-6 0 3 3 0 1 0 6 0", baseline: 12, value: ({ kpis }) => kpis.operatingMarginPercent, key: "operatingMarginPercent", format: percent, formatChange: percentagePoints },
];
const disruptedQ1 = resolveQuarter(initialTeamState(), Object.fromEntries(
  categories.map(([category]) => [category, 0]),
)).result;
const errors = {
  "invalid-blocks": "Enter a whole number from 0 to 5 in each category.",
  "over-allowance": "Your planned spend exceeds the spending allowance. Remove blocks to fit the allowance and try again.",
  "over-cash": "Your planned spend exceeds opening cash. Remove blocks to fit the opening cash and try again.",
  "invalid-training": "Choose a training focus for your blocks and a direction for cross-training.",
  "invalid-transfer": "Choose a whole number of shifts within the available coverage.",
  "invalid-settings": "Choose a supported complexity and number of quarters.",
  "invalid-freeze-action": "Choose one response for this budget freeze.",
  "invalid-issue": "Choose the next issue and its affected cell if needed.",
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
const trainingLabels = {
  "standard-work": "Standard work and handoffs",
  "error-prevention": "Error prevention",
  "tools-workflow": "Tools and workflow",
  "cross-training": "Cross-training and coverage",
};
const trainingEffects = {
  "standard-work": [investmentEffects.training[0]],
  "error-prevention": [investmentEffects.training[1]],
  "tools-workflow": [investmentEffects.training[2]],
  "cross-training": [["On-time delivery", "backup coverage when a matching shortage occurs"]],
};
const issueLabels = {
  "opening-disruption": "Service delay",
  normal: "Normal operations",
  "demand-surge": "Service demand surge",
  "quality-problem": "Quality problem",
  "staffing-shortage": "Staffing shortage",
  "budget-freeze": "Budget freeze",
};
const issueDescriptions = {
  "opening-disruption": "The opening disruption reduces on-time deliveries by 400 and adds 100 nonconforming transactions before investment effects.",
  normal: "There is no additional operational pressure this quarter.",
  "demand-surge": "Queue pressure reduces on-time deliveries by 300 before investment effects.",
  "quality-problem": "The issue adds 75 nonconforming transactions before investment effects.",
  "budget-freeze": "New improvement purchases are paused for this quarter. Operations and prior investments continue.",
};
const cellLabel = (cell) => `Cell ${cell.toUpperCase()}`;
const isTargeted = ({ rulesetVersion }) => isTargetedRuleset(rulesetVersion);
const isProfessional = ({ rulesetVersion }) => rulesetVersion === PROFESSIONAL_RULESET_VERSION;
const sessionLength = (state) => state.quarterCount ?? QUARTERS;
const freezeLabels = {
  "regular-work": "Focus on regular work",
  "review-risks": "Review risks",
  "follow-up-complaints": "Follow up on complaints",
};
const trainingName = (category, decision) => category === "training" && decision?.trainingFocus
  ? `${investmentLabels.training} · ${trainingLabels[decision.trainingFocus]}`
  : investmentLabels[category];
const effectsFor = (category, decision) => category === "training" && decision?.trainingFocus
  ? trainingEffects[decision.trainingFocus]
  : investmentEffects[category];
function issueDescription(issue) {
  return issue.kind === "staffing-shortage"
    ? `${cellLabel(issue.cell)} is short two shifts. The other cell can spare one shift.`
    : issueDescriptions[issue.kind];
}
const analysisClause = {
  number: "9.1.3",
  title: "Analysis and evaluation",
  description: "Analyze relevant monitoring and measurement data to evaluate quality performance and identify where improvement is needed.",
};
const learningInsights = {
  "On-time delivery": {
    number: "8.5.1",
    title: "Control of production and service provision",
    description: "Carry out service work under controlled conditions appropriate to the process.",
  },
  "Customer satisfaction": {
    number: "9.1.2",
    title: "Customer satisfaction",
    description: "Monitor customers’ perceptions of how well their needs and expectations were met, and decide how to collect and review that information.",
  },
  "Operating profit": {
    ...analysisClause,
  },
  "Nonconforming transactions": {
    number: "8.7",
    title: "Control of nonconforming outputs",
    description: "Identify and control results that fail to meet requirements to prevent unintended use or delivery.",
  },
  "Cost of poor quality": {
    ...analysisClause,
  },
  "Employee productivity": {
    number: "7.2",
    title: "Competence",
    description: "Identify the competence needed for work affecting quality, ensure people have it, evaluate actions to build it, and retain appropriate evidence.",
  },
  "Operating profit margin": {
    ...analysisClause,
  },
};
const topicEvidence = {
  "On-time delivery": "Compare dispatch timestamps with promised deadlines and check shift coverage.",
  "Customer satisfaction": "Read customer comments alongside complaint logs and follow-up dates.",
  "Operating profit": "Reconcile the quarter’s income, quality costs and investment spending.",
  "Nonconforming transactions": "Trace rejected transactions to the step where each error first occurred.",
  "Cost of poor quality": "Match rework hours and correction costs to the defect log.",
  "Employee productivity": "Compare completed transactions and labor hours with training records.",
  "Operating profit margin": "Compare profit with revenue and check when improvement costs were charged.",
};
const learningQuestions = {
  "On-time delivery": "Which control or staffing decision would you review if deadlines slipped again?",
  "Customer satisfaction": "What customer feedback would help you interpret this score?",
  "Operating profit": "Which purchase or quality cost would you compare with this quarter’s profit?",
  "Nonconforming transactions": "Where could you detect and contain the next service error?",
  "Cost of poor quality": "Which source of defects or rework would you investigate first?",
  "Employee productivity": "What evidence of competence would you check alongside this rate?",
  "Operating profit margin": "How would you weigh this margin against the operational effect of your investments?",
};
let credential = sessionStorage.getItem(storageKey);
let snapshot = null;
let pending = null;
let sending = false;
let needsRefresh = false;
let sessionGeneration = 0;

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
  const rows = categories.map(([name]) => [trainingName(name, decision), decision[name]]);
  if (decision.trainingDirection) {
    const [donor, , receiver] = decision.trainingDirection.split("-");
    rows.push(["Coverage direction", `${cellLabel(donor)} covers ${cellLabel(receiver)}`]);
  }
  if (Object.hasOwn(decision, "transferShifts")) rows.push(["Shifts moved", decision.transferShifts]);
  if (decision.freezeAction) rows.push(["Budget freeze response", freezeLabels[decision.freezeAction]]);
  return facts(rows);
}

const shiftsLabel = (count) => `${count} ${count === 1 ? "shift" : "shifts"}`;

function staffingCoverage(staffing) {
  const { affectedCell, donorCell, shortage, spareShifts, trainedShifts, transferShifts, shortfalls } = staffing;
  const coverage = node("div", undefined, "coverage-cards");
  for (const [cell, role, opening, spare, movement] of [
    [donorCell, "Sending cell", 0, spareShifts, "Shifts moved out"],
    [affectedCell, "Receiving cell", shortage, null, "Shifts moved in"],
  ]) {
    const card = node("section", undefined, "coverage-card");
    const title = node("h4", cellLabel(cell));
    title.append(node("small", role));
    const ending = facts([[`${cellLabel(cell)} remaining shortfall`, shiftsLabel(shortfalls[cell])]],
      node("dl", undefined, shortfalls[cell] ? "coverage-ending is-short" : "coverage-ending is-covered"));
    card.append(title, facts([
      ["Opening shortage", shiftsLabel(opening)],
      ...(spare === null ? [] : [[`${cellLabel(cell)} spare capacity`, shiftsLabel(spare)]]),
      [movement, shiftsLabel(transferShifts)],
    ]), ending);
    coverage.append(card);
  }
  const section = node("div", undefined, "coverage-summary");
  const summary = node("p");
  summary.append(node("span", `Trained coverage: ${shiftsLabel(trainedShifts)}`),
    node("span", `Shifts moved: ${transferShifts}`));
  section.append(summary, coverage);
  return section;
}

function coveragePurchases(result, history) {
  if (!result.staffing?.trainedShifts) return [];
  const direction = `${result.staffing.donorCell}-to-${result.staffing.affectedCell}`;
  let remaining = result.staffing.trainedShifts;
  return history.filter(({ quarter, decision }) => {
    if (!remaining || quarter >= result.quarter || (!isProfessional(result) && quarter !== result.quarter - 1)
      || decision.trainingFocus !== "cross-training" || decision.trainingDirection !== direction) return false;
    remaining -= Math.min(remaining, decision.training);
    return true;
  });
}

function eventResult(result, history) {
  const section = node("section", undefined, "quarter-issue-result");
  section.append(node("h4", "Quarter issue and response"),
    node("p", `${issueLabels[result.issue.kind]}. ${issueDescription(result.issue)}`));
  if (result.staffing) {
    const { onTimePenalty } = result.staffing;
    section.append(staffingCoverage(result.staffing));
    const sources = coveragePurchases(result, history);
    if (sources.length) section.append(node("p",
      `Coverage training purchased in ${formatList.format(sources.map(({ quarter }) => `Q${quarter}`))}.`,
      "coverage-source"));
    if (isProfessional(result) && result.staffing.transferShifts > 0) {
      const withoutCoverage = coverageOmission(result, history);
      if (withoutCoverage !== null) section.append(node("p", `Modeled delivery with the same shortage and no trained transfer: ${percent(withoutCoverage)}.`));
    }
    section.append(facts([
      ["On-time deliveries lost to uncovered shifts", onTimePenalty],
      ["On-time delivery", percent(result.kpis.onTimePercent)],
    ], node("dl", undefined, "facts coverage-outcome")));
  }
  if (result.freezeAction) {
    const { choice, hours, errorsPrevented, satisfactionGain } = result.freezeAction;
    const productivityWithoutHours = result.operations.transactions / (result.operations.laborHours - hours);
    section.append(facts([
      ["Response", freezeLabels[choice]],
      ["Nonconforming transactions prevented", errorsPrevented],
      ["Direct customer satisfaction bonus", `${satisfactionGain} points`],
      ["Extra staff hours", hours],
      ["Employee productivity", productivity(result.kpis.transactionsPerHour)],
      ...(hours ? [["Modeled productivity without response hours", productivity(productivityWithoutHours)]] : []),
    ]));
  }
  return section;
}

function performanceRows(kpis, compact = false) {
  return [
    ["Customer satisfaction", score(kpis.satisfaction)],
    ["Operating profit margin", percent(kpis.operatingMarginPercent)],
    ["On-time delivery", percent(kpis.onTimePercent)],
    ["Nonconforming transactions", ppm(kpis.nonconformingPpm)],
    ["Cost of poor quality", money(kpis.poorQualityCost)],
    compact
      ? ["Employee productivity (transactions/hour)", fixed(kpis.transactionsPerHour)]
      : ["Employee productivity", productivity(kpis.transactionsPerHour)],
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

function detailGroup(title, ...content) {
  const section = node("section", undefined, "result-group");
  section.append(node("h3", title), ...content);
  return section;
}

function detailResult(alias, decision, result, label = "", history = []) {
  const { quarter, finances, kpis, qes, explanations } = result;
  const detail = node("details", undefined, "quarter-detail");
  detail.dataset.quarter = quarter;
  detail.append(
    node("summary", `Quarter ${quarter} · ${alias} · ${fixed(qes)} / 100${label}`),
    detailGroup("Submitted investment blocks", decisionFacts(decision)),
    detailGroup("Performance", facts(performanceRows(kpis))),
    detailGroup("Financial results", facts(financeRows(finances, true))),
  );
  const effects = node("ul");
  const messages = isTargeted(result) || result.quarterCount
    ? explanations.flatMap((id) => {
      const [timing, category] = id.split(".");
      if (category === "training" && timing === "applied") return ["The prior quarter’s training was active."];
      if (category === "training" && timing === "scheduled" && quarter < sessionLength(result)) {
        return [`${trainingName(category, decision)} takes effect in Q${quarter + 1}.`];
      }
      if (timing === "scheduled" && quarter === sessionLength(result)) {
        return result.quarterCount ? [`${trainingName(category, decision)} has no effect within this session.`] : [];
      }
      return [explain(id, quarter)];
    })
    : explanations.length
    ? explanations.map((id) => explain(id, quarter))
    : ["The scenario recorded no disruption or investment effects this quarter."];
  effects.append(...messages.map((message) => node("li", message)));
  detail.append(detailGroup("Decision effects", ...(result.issue ? [eventResult(result, history)] : []), effects));
  return detail;
}

const allocationGrid = element("pilot-inputs");
const priorHeading = node("span");
priorHeading.id = "previous-allocation-heading";
const currentHeading = node("span");
const allocationHeadings = node("div", undefined, "input-row allocation-headings");
allocationHeadings.append(node("span", "Investment"), priorHeading, currentHeading);
allocationGrid.append(allocationHeadings);

function stepper(input, name) {
  const group = node("div", undefined, "stepper");
  function button(increase) {
    const control = node("button", increase ? "+" : "−", "secondary");
    control.type = "button";
    control.setAttribute("aria-label", (increase ? "Increase " : "Decrease ") + name);
    control.addEventListener("click", () => {
      if (input.disabled) return;
      if (increase) input.stepUp();
      else input.stepDown();
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    return control;
  }
  group.append(button(false), input, button(true));
  return group;
}

const transferInput = element("transfer-shifts");
const transferContainer = transferInput.parentElement;
transferContainer.insertBefore(stepper(transferInput, "shifts to move"), element("staffing-preview"));
const previousAllocations = new Map();
const inputs = categories.map(([name, label]) => {
  const row = node("div", undefined, "input-row");
  const caption = node("label", label);
  caption.htmlFor = name;
  const input = node("input");
  Object.assign(input, { id: name, name, type: "number", min: "0", max: "5", step: "1", defaultValue: "0", required: true });
  const description = node("span", undefined, "previous-allocation");
  description.id = `previous-${name}`;
  previousAllocations.set(input, description);
  const title = node("div");
  const timing = node("small");
  timing.id = name + "-period";
  title.append(caption, timing);
  const quantity = node("div", undefined, "quantity");
  const cost = node("strong");
  cost.id = name + "-cost";
  quantity.append(stepper(input, label), cost);
  row.append(title, description, quantity);
  allocationGrid.append(row);
  return input;
});

function showPreviousAllocations(round, currentQuarter) {
  allocationGrid.classList.toggle("has-previous-allocation", Boolean(round));
  allocationHeadings.hidden = !round;
  priorHeading.textContent = round ? `Q${round.quarter} published` : "";
  currentHeading.textContent = round ? `Q${currentQuarter} current` : "";
  for (const [input, description] of previousAllocations) {
    description.hidden = !round;
    description.textContent = round ? blockCount(round.decision[input.name]) : "";
    if (round) input.setAttribute("aria-describedby", `${priorHeading.id} ${description.id}`);
    else input.removeAttribute("aria-describedby");
  }
}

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
  const meter = element("budget-meter");
  const summary = element("draft-summary");
  summary.replaceChildren();
  meter.hidden = !budget?.authority;
  meter.value = 0;
  for (const input of inputs) {
    element(input.name + "-cost").textContent = budget && input.validity.valid ? money(input.valueAsNumber * BLOCK_COST) : "—";
  }
  if (!budget || inputs.some((input) => !input.validity.valid)) {
    if (budget) summary.textContent = "Check the quantity limits before reviewing.";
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
  meter.max = budget.authority || 1;
  meter.value = spend;
  const changes = inputs.filter(input => input.valueAsNumber).map(input =>
    blockCount(input.valueAsNumber) + " · " + investmentLabels[input.name]);
  if (!transferInput.disabled && transferInput.validity.valid && transferInput.valueAsNumber) {
    changes.push(shiftsLabel(transferInput.valueAsNumber) + " moved");
  }
  const freeze = element("freeze-action");
  if (!freeze.disabled && freeze.value) changes.push(freezeLabels[freeze.value]);
  summary.append(node("p", changes.length ? changes.join(" · ") : "No investments selected."),
    node("p", plannedSpend.textContent + " allocated · " + allowanceBalance.textContent));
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

function blockHistoryTable(caption, decisions, className) {
  const quarters = [...decisions.keys()];
  return resultsTable(caption,
    ["Investment", ...quarters.map((quarter) => `Q${quarter}`)],
    categories.map(([category, label]) => [
      label, ...quarters.map((quarter) => decisions.get(quarter)?.[category] ?? "—"),
    ]), className);
}

function instructorBlockHistory(state, id, alias, currentDecision) {
  const decisions = new Map(state.rounds.map(({ quarter, teams }) => [
    quarter, teams.find((team) => team.id === id)?.decision,
  ]));
  if (!decisions.has(state.quarter)) decisions.set(state.quarter, currentDecision);
  return blockHistoryTable(`${alias} investment blocks by quarter`, decisions, "instructor-block-history");
}

function teamLink(label, id, prepare) {
  const link = node("a", label);
  link.href = "#" + id;
  link.addEventListener("click", event => {
    event.preventDefault();
    if (snapshot?.role !== "team") return;
    prepare?.();
    visitTeamSection(element(id));
  });
  return link;
}

function reviewLink(quarter) {
  const link = teamLink(`View Q${quarter} results`, "team-trends", () => {
    reviewQuarter.value = String(quarter);
    reviewQuarter.dispatchEvent(new Event("change"));
  });
  link.dataset.effectQuarter = quarter;
  return link;
}

function purchaseKey(source, category) {
  return `Q${source.quarter}-${category}`;
}

function purchaseLink(source, category) {
  const key = purchaseKey(source, category);
  const link = teamLink(`Q${source.quarter} · ${trainingName(category, source.decision)}`, "purchase-" + key, () => {
    const toggle = element("toggle-Q" + source.quarter);
    if (toggle.getAttribute("aria-expanded") === "false") toggle.click();
  });
  link.dataset.returnPurchase = key;
  return link;
}

function purchaseEffects(source, category, rounds) {
  const { quarter, result, decision } = source;
  const immediate = result.explanations.includes("immediate." + category);
  const due = quarter + Number(!immediate);
  const cross = category === "training" && decision.trainingFocus === "cross-training";
  const lasting = cross && isProfessional(result);
  const end = sessionLength(result);
  const impact = node("div", undefined, "modeled-impact");
  if (due > end) {
    impact.append(node("strong", `Q${due} is beyond the session`), node("p", "No operational effect before session end."));
    return impact;
  }
  if (lasting && due <= rounds.length) {
    const direction = decision.trainingDirection;
    const added = rounds[due - 1].result.coverage[direction] - result.coverage[direction];
    if (!added) {
      impact.append(node("strong", "Coverage already at capacity"),
        node("p", `No additional shifts became available in Q${due}.`), reviewLink(due));
      return impact;
    }
    impact.append(node("p", `Added ${shiftsLabel(added)} of capacity in this direction.`));
  }
  const name = trainingName(category, decision);
  impact.append(node("strong", immediate ? `Immediate · Q${due}`
    : lasting ? `Coverage · Q${due} through Q${end}`
    : due > rounds.length ? `Scheduled for Q${due}` : `Applied in Q${due}`));
  if (due > rounds.length) impact.append(node("p", "Awaiting published results."));
  for (const target of rounds.slice(due - 1, lasting ? end : due)) {
    const q = target.quarter;
    if (target.result.freezeAction) impact.append(node("p", `Q${q} budget freeze · earlier benefits still apply.`));
    if (cross) {
      const staff = target.result.staffing;
      const matches = staff && decision.trainingDirection === staff.donorCell + "-to-" + staff.affectedCell;
      if (matches && staff.transferShifts) {
        const omitted = coverageOmission(target.result, rounds);
        impact.append(node("p", `Q${q} · ${shiftsLabel(staff.transferShifts)} moved · ${shiftsLabel(staff.trainedShifts - staff.transferShifts)} of unused capacity in this direction.`));
        if (omitted !== null) impact.append(node("p", transferComparison(target, omitted)));
      } else {
        impact.append(node("p", `Q${q} · Unused coverage in this direction. No delivery benefit.`));
      }
    } else {
      const timing = immediate ? "immediate" : "applied";
      const omitted = resultWithoutInvestment(target, rounds[q - 2], timing, category);
      const amounts = modeledContribution(target, omitted, timing, category, decision);
      if (amounts?.length) {
        impact.append(node("p", `Modeled change vs Q${q} without the Q${quarter} ${name} effect`));
        for (const { metric, value } of amounts) impact.append(node("p", metric.label + " · " + value));
      }
    }
    impact.append(reviewLink(q));
  }
  return impact;
}

function showTeamBlockHistory(rounds = []) {
  const section = element("team-block-history");
  const content = element("team-block-history-content");
  section.hidden = rounds.length === 0;
  content.replaceChildren();
  if (!rounds.length) return;
  const totals = categories.map(([key, label]) => [label, money(rounds.reduce(
    (sum, round) => sum + round.decision[key] * BLOCK_COST, 0))]);
  const total = rounds.reduce((sum, round) => sum + round.result.finances.improvementSpend, 0);
  content.append(facts([...totals, ["Total invested", money(total)]], node("dl", undefined, "history-totals")),
    node("h3", "Quarterly purchases"), node("p", "Modeled effects can interact. Compare each separately."));
  for (const round of rounds) {
    const { decision, result, quarter } = round;
    const button = node("button", `Q${quarter} · ${money(result.finances.improvementSpend)}`, "purchase-toggle");
    button.type = "button";
    button.id = "toggle-Q" + quarter;
    button.dataset.pinLabel = "Q" + quarter + " purchases";
    const body = node("div", undefined, "quarter-purchases");
    body.id = "purchases-Q" + quarter;
    button.setAttribute("aria-controls", body.id);
    function expand(open) {
      button.setAttribute("aria-expanded", String(open));
      body.hidden = !open;
    }
    expand(true);
    button.addEventListener("click", () => {
      expand(body.hidden);
      updateSectionButton();
    });
    if (result.freezeAction) body.append(node("p", "Budget freeze · " + freezeLabels[result.freezeAction.choice]), reviewLink(quarter));
    for (const [category] of categories) {
      const count = decision[category];
      const row = node("article", undefined, count ? "purchase-row" : "purchase-row empty-purchase");
      row.id = "purchase-" + purchaseKey(round, category);
      row.tabIndex = -1;
      const info = node("div", undefined, "purchase-info");
      info.append(node("h4", trainingName(category, decision)),
        node("p", `${blockCount(count)} × ${money(BLOCK_COST)} = ${money(count * BLOCK_COST)}`));
      if (category === "training" && decision.trainingDirection) {
        const [from, , to] = decision.trainingDirection.split("-");
        info.append(node("p", cellLabel(from) + " covers " + cellLabel(to)));
      }
      row.append(info);
      if (count) {
        if (!result.explanations.includes("immediate." + category)) info.append(reviewLink(quarter));
        row.append(purchaseEffects(round, category, rounds));
      }
      body.append(row);
    }
    content.append(button, body);
  }
  const decisions = new Map(rounds.map(({ quarter, decision }) => [quarter, decision]));
  content.append(blockHistoryTable("Your investment blocks by quarter", decisions, "team-block-table"));
}

function showInstructor(state) {
  const submitted = state.teams.filter(({ decision }) => decision).length;
  const complete = state.phase === "complete";
  const count = state.teams.length;
  const length = sessionLength(state);
  const status = complete ? "Session complete" : state.phase === "resolved" ? "Resolved · Instructor only" : "Open for decisions";
  element("dashboard-phase").textContent = `Q${state.quarter} of ${length} · ${status}`;
  element("team-count").textContent = count;
  element("submission-count").textContent = `${complete ? count : submitted} of ${count}`;
  element("pending-label").textContent = complete ? "Quarters published" : "Awaiting submission";
  element("pending-count").textContent = complete ? length : count - submitted;
  const latest = state.rounds.findLast(round => round.published);
  element("dashboard-comparison").replaceChildren(latest
    ? resultsTable(`Q${latest.quarter} · Latest published results`,
      ["Team", "QES", "On-time delivery", "Customer satisfaction", "Operating profit"],
      latest.teams.map(({ alias, result }) => [
        alias, score(result.qes), percent(result.kpis.onTimePercent),
        score(result.kpis.satisfaction), money(result.finances.operatingProfit),
      ]))
    : node("p", "The first comparison will appear after Quarter 1 is published."));
  element("teams").replaceChildren(...state.teams.map(({ id, alias, decision }) => {
    const panel = node("section", undefined, "panel");
    const rotate = node("button", "Replace team credential", "secondary");
    rotate.id = `rotate-${id}`;
    rotate.type = "button";
    rotate.addEventListener("click", () => run("rotate-team", { teamId: id }));
    const submission = state.phase === "complete" ? "Session complete" : decision ? "Submitted" : "Awaiting submission";
    panel.append(
      node("h3", alias), node("p", submission, decision || state.phase === "complete" ? "submission-state submitted" : "submission-state"),
      instructorBlockHistory(state, id, alias, decision),
    );
    if (decision && isTargeted(state)) {
      panel.append(node("p", `Staffing · ${shiftsLabel(decision.transferShifts)} requested`));
    }
    panel.append(rotate);
    return panel;
  }));
  element("resolve").disabled = state.phase !== "open" || !state.teams.every((team) => team.decision);
  const currentIssue = element("instructor-issue");
  currentIssue.hidden = !state.issue;
  currentIssue.textContent = state.issue ? `${issueLabels[state.issue.kind]}. ${issueDescription(state.issue)}` : "";
  if (snapshot?.quarter !== state.quarter) resetIssueControls();
  showIssueControls(state);
  return state.rounds.toReversed().flatMap((round) => round.teams.map(({ id, alias, decision, result }) => {
    const history = state.rounds.slice(0, round.quarter).map(({ quarter, teams }) =>
      ({ quarter, ...teams.find((team) => team.id === id) }));
    return detailResult(alias, decision, result, round.published ? "" : " · Awaiting publication", history);
  }));
}

function resetIssueControls() {
  element("next-issue").value = "";
  element("shortage-cell").value = "";
}

function nextIssue() {
  const kind = element("next-issue").value;
  return kind === "staffing-shortage" ? { kind, cell: element("shortage-cell").value } : { kind };
}

function showIssueControls(state) {
  const requiresIssue = isTargeted(state) && state.quarter < sessionLength(state) && state.phase === "resolved";
  const option = element("budget-freeze-option");
  option.disabled = option.hidden = !isProfessional(state);
  const issue = nextIssue();
  element("next-issue-controls").hidden = !requiresIssue;
  element("shortage-cell-control").hidden = issue.kind !== "staffing-shortage";
  const publish = element("publish");
  publish.disabled = state.phase !== "resolved" || (requiresIssue && (!issue.kind || issue.cell === ""));
  const final = state.quarter === sessionLength(state);
  element("control-guidance").textContent = state.phase === "complete"
    ? "All results are published. Continue to Final Debrief."
    : state.phase === "open"
      ? element("resolve").disabled
        ? "Wait for every team to submit before resolving. Publish becomes available after resolution."
        : "Resolve to preview results privately. Teams see results only after publication."
      : "Quarter resolved. Review the instructor-only results before publishing. " + (publish.disabled
        ? issue.kind ? "Select the affected cell to publish." : "Choose the next issue to publish."
        : final ? "Publishing ends the session and releases final standings." : `Publishing opens Q${state.quarter + 1}.`);
}

function updateTrainingControls(state) {
  const targeted = isTargeted(state);
  const focus = element("training-focus");
  const direction = element("training-direction");
  const blocks = element("training");
  const crossTraining = targeted && focus.value === "cross-training";
  blocks.max = crossTraining ? "2" : "5";
  if (state.quarter < sessionLength(state)) {
    element("training-period").textContent = crossTraining && isProfessional(state)
      ? `Q${state.quarter + 1} through Q${sessionLength(state)}`
      : `Q${state.quarter + 1} only`;
  }
  const frozen = state.issue?.kind === "budget-freeze";
  element("targeted-training").hidden = !targeted || frozen;
  const timing = element("training-timing");
  timing.hidden = !targeted || frozen;
  timing.textContent = state.quarter === sessionLength(state)
    ? "Training purchased this quarter still costs money and has no effect within this session."
    : isProfessional(state)
      ? "Each cross-training block adds one backup shift from next quarter through session end, up to two per direction. Actual moves also depend on spare staff."
      : "Cross-training prepares a backup cell for future absences. Each block enables one shift of backup coverage in the following quarter, up to two shifts.";
  element("training-direction-control").hidden = !crossTraining;
  direction.disabled = !crossTraining;
  const coveragePreview = element("training-coverage-preview");
  const shifts = blocks.valueAsNumber;
  const chosenDirection = direction.selectedOptions[0].textContent;
  let coverageText = "";
  if (crossTraining && blocks.validity.valid && state.quarter < sessionLength(state)) {
    if (state.coverage && direction.value) {
      const existing = state.coverage[direction.value];
      coverageText = `${chosenDirection} · ${shiftsLabel(existing)} now, ${shiftsLabel(Math.min(2, existing + shifts))} from Q${state.quarter + 1}.`;
    } else if (!isProfessional(state)) {
      coverageText = `Available in Q${state.quarter + 1}: ${shifts} backup ${shifts === 1 ? "shift" : "shifts"}${direction.value ? ` · ${chosenDirection}` : ""}.`;
    }
  }
  coveragePreview.textContent = coverageText;

  const transfer = element("transfer-shifts");
  const limit = state.staffing?.maxTransfer ?? 0;
  transfer.disabled = limit === 0;
  transfer.max = String(limit);
  for (const button of transfer.parentElement.querySelectorAll("button")) button.disabled = !limit;
  element("staffing-controls").hidden = !state.staffing;
  const preview = element("staffing-preview");
  if (!state.staffing) {
    preview.replaceChildren();
    return;
  }
  const pending = state.rounds.at(-1)?.decision ?? { training: 0 };
  const { donorCell, affectedCell, trainedShifts } = state.staffing;
  const coverage = isProfessional(state) ? { [`${donorCell}-to-${affectedCell}`]: trainedShifts } : undefined;
  const projection = projectStaffing(state.issue, pending,
    transfer.validity.valid ? transfer.valueAsNumber : 0, coverage);
  const uncovered = projection.shortfalls[affectedCell] + projection.shortfalls[donorCell];
  preview.replaceChildren(node("p", `${cellLabel(donorCell)} to ${cellLabel(affectedCell)} · Move 0–${limit} · ${shiftsLabel(uncovered)} uncovered`),
    staffingCoverage(projection));
}

function showTeam(state, quarterChanged) {
  if (quarterChanged) form.reset();
  const frozen = state.issue?.kind === "budget-freeze";
  element("freeze-controls").hidden = !frozen;
  element("freeze-action").disabled = !frozen;
  element("pilot-inputs").hidden = frozen;
  for (const input of inputs) {
    element(input.name + "-period").textContent = input.name === "complaints" ? "This quarter"
      : state.quarter === sessionLength(state) ? "No effect before session end"
      : "Q" + (state.quarter + 1) + " only";
    input.disabled = frozen;
    if (frozen) input.value = "0";
  }
  element("guidance").textContent = frozen
    ? "Choose one response using existing staff. Unused spending allowance is held until purchases resume."
    : allocationGuidance;
  element("disruption").hidden = isTargeted(state) || state.quarter !== 1 || state.phase !== "open";
  const issuePanel = element("quarter-issue");
  issuePanel.hidden = !state.issue;
  issuePanel.replaceChildren();
  if (state.issue) {
    issuePanel.append(node("h2", `Quarter ${state.quarter} issue · ${issueLabels[state.issue.kind]}`),
      node("p", issueDescription(state.issue)));
    if (state.quarter === 2 && state.issue.kind === "normal" && !isProfessional(state)) {
      issuePanel.append(node("p", "Without cross-training, only Cell B’s regular staff can perform its work."));
    }
  }
  element("budget-title").textContent = `Q${state.quarter} budget`;
  facts(state.budget ? [
    ["Available spending authority", money(state.budget.authority)],
    ["Opening cash", money(state.budget.cash)],
  ] : [], element("pilot-budget"));
  form.hidden = state.phase !== "open" || !!state.decision;
  const priorRound = state.rounds.find(({ quarter }) => quarter === state.quarter - 1);
  element("decision-performance").hidden = !priorRound;
  element("decision-performance-title").textContent = priorRound ? `Published performance · Q${priorRound.quarter}` : "";
  facts(priorRound ? performanceRows(priorRound.result.kpis, true) : [], element("decision-performance-values"));
  element("empty-performance").hidden = !!priorRound;
  const comparison = state.rounds.at(-2);
  for (const tile of element("decision-performance-values").children) {
    const label = tile.firstChild.textContent.split(" (")[0];
    const metric = trendMetrics.find(item => item.label === label);
    if (metric.format === productivity) {
      tile.firstChild.textContent = metric.label;
      tile.lastChild.textContent += " tx/hour";
      tile.lastChild.setAttribute("aria-label", productivity(metric.value(priorRound.result)));
    }
    tile.firstChild.prepend(measureHeading("span", metric).firstChild);
    const change = metric.value(priorRound.result) - (comparison ? metric.value(comparison.result) : metric.baseline);
    const lowerBetter = metric.format === ppm || metric.label === "Cost of poor quality";
    const meaning = Number(fixed(change)) === 0 ? "Unchanged" : (change < 0) === lowerBetter ? "Improved" : "Worse";
    const delta = metric.format === score ? (change > 0 ? "+" : "") + fixed(change) + " points"
      : formatChange(metric, change);
    const basis = comparison ? "Q" + comparison.quarter : "baseline";
    tile.append(node("small", `${meaning} · ${delta} vs ${basis}`, meaning.toLowerCase()));
  }
  showPreviousAllocations(form.hidden ? null : priorRound, state.quarter);
  if (state.decision && isTargeted(state)) {
    for (const input of inputs) input.value = String(state.decision[input.name]);
    element("training-focus").value = state.decision.trainingFocus ?? "";
    element("training-direction").value = state.decision.trainingDirection ?? "";
    element("transfer-shifts").value = String(state.decision.transferShifts);
  }
  updateTrainingControls(state);
  displaySpend(form.hidden ? null : state.budget);
  const accepted = element("accepted-decision");
  accepted.hidden = !state.decision;
  accepted.replaceChildren();
  if (state.decision) accepted.append(node("p", "Decision submitted."), decisionFacts(state.decision),
    node("p", "Waiting for the instructor to publish results."));
  const published = element("published-rounds");
  published.replaceChildren(...state.published.toReversed().map(({ quarter, teams }) => {
    const card = node("section", undefined, "panel");
    card.append(node("h3", `Quarter ${quarter}`), facts(teams.map(({ alias, qes }) => [alias, `${fixed(qes)} / 100`])));
    return card;
  }));
  element("published-results").hidden = state.published.length === 0;
  return state.rounds.toReversed().map(({ quarter, decision, result }) =>
    detailResult(state.alias, decision, result, "", state.rounds.slice(0, quarter)));
}

function showInvestmentFeedback(rounds = []) {
  const section = element("investment-feedback");
  const title = element("investment-feedback-title");
  const content = element("investment-feedback-content");
  const latest = rounds.at(-1);
  section.hidden = !latest;
  title.textContent = latest ? `How your investments affected quarter ${latest.quarter}` : "";
  content.replaceChildren();
  if (latest) appendInvestmentEffects(content, latest, rounds.at(-2), null, rounds);
}

function openingForReplay(round, previous) {
  const opening = {
    ...initialTeamState(round.result.rulesetVersion, round.result.quarterCount),
    ...(round.result.coverage ? { coverage: round.result.coverage } : {}),
  };
  if (round.quarter > 1) {
    if (!previous || previous.quarter !== round.quarter - 1) return null;
    opening.nextQuarter = round.quarter;
    opening.cash = previous.result.finances.closingCash;
    opening.carriedAllowance = previous.result.finances.closingAllowance;
    for (const name of Object.keys(opening.pending)) opening.pending[name] = previous.decision[name];
  }
  return opening;
}

function coverageOmission(result, history) {
  const current = history.find(({ quarter }) => quarter === result.quarter);
  const previous = history.find(({ quarter }) => quarter === result.quarter - 1);
  const opening = openingForReplay({ quarter: result.quarter, result }, previous);
  if (!opening || !current) return null;
  const omission = resolveQuarter(opening, { ...current.decision, transferShifts: 0 }, result.issue);
  return omission.ok ? omission.result.kpis.onTimePercent : null;
}

function resultWithoutInvestment(round, previous, timing, category) {
  const opening = openingForReplay(round, previous);
  if (!opening) return null;
  const decision = { ...round.decision };
  if (timing === "applied") {
    opening.pending[category] = 0;
    if (isTargeted(round.result) && category === "training") {
      if (opening.pending.trainingFocus === "cross-training") decision.transferShifts = 0;
      opening.pending.trainingFocus = null;
      opening.pending.trainingDirection = null;
    }
  } else {
    decision[category] = 0;
  }
  const omitted = resolveQuarter(opening, decision, round.result.issue);
  return omitted.ok ? omitted.result : null;
}

function modeledContribution(round, omitted, timing, category, sourceDecision) {
  if (!omitted) return null;
  const direct = new Set(effectsFor(category, sourceDecision).map(([label]) => label));
  const amounts = [];
  for (const metric of trendMetrics) {
    if (timing === "immediate" && !direct.has(metric.label)) continue;
    const change = metric.value(round.result) - metric.value(omitted);
    if (!direct.has(metric.label) && change === 0) continue;
    const satisfaction = metric.label === "Customer satisfaction";
    const marginal = satisfaction || metric.label === "Employee productivity";
    const units = satisfaction ? { format: (points) => `${fixed(points)} points` } : metric;
    amounts.push({ metric, value: formatChange(units, change), marginal });
  }
  return amounts;
}

function contributionTile({ metric, value, marginal }) {
  const tile = node("li", undefined, "effect-tile");
  const icon = svgNode("svg", { viewBox: "0 0 24 24", "aria-hidden": "true", focusable: "false" });
  icon.append(svgNode("path", { d: metric.iconPath }));
  const text = node("div");
  text.append(node("div", metric.label), node("strong", value, "effect-amount"));
  if (marginal) text.append(node("small", "Marginal comparison", "effect-marginal"));
  tile.append(icon, text);
  return tile;
}

function retainedTraining(round, history, compareDelivery = false) {
  const { result } = round;
  if (!isProfessional(result) || !result.staffing?.transferShifts) return null;
  const sources = coveragePurchases(result, history);
  if (!sources.length) return null;
  const quarters = formatList.format(sources.map(({ quarter }) => `Q${quarter}`));
  const transfers = shiftsLabel(result.staffing.transferShifts);
  const item = node("li", undefined, "retained-coverage");
  item.append(
    node("strong", "Cross-training and coverage"),
    node("p", `Training from ${quarters} enabled moving ${transfers} in Q${round.quarter}.`),
  );
  if (compareDelivery) {
    const omission = coverageOmission(result, history);
    if (omission !== null) {
      item.append(node("p",
        `Observed delivery: ${percent(result.kpis.onTimePercent)}. Modeled delivery with the same shortage and no trained transfer: ${percent(omission)}.`));
    }
  } else {
    item.append(node("p", "Related clause: " + clauseTitles("On-time delivery").join(" · ")));
  }
  return item;
}

function unusedCoverage(round) {
  const staffing = round.result.staffing;
  if (!isProfessional(round.result) || !staffing?.trainedShifts || staffing.transferShifts) return null;
  return node("p", "Trained backup coverage was available. No shifts moved, so it did not change delivery.",
    "unused-coverage");
}

function appendInvestmentEffects(content, round, previous, omittedResults, history) {
  const quantify = !!omittedResults;
  const observed = quantify ? null : Object.fromEntries(performanceRows(round.result.kpis));
  const groups = [
    ["immediate", "Took effect this quarter", round],
    ["applied", "Took effect from an earlier quarter", previous],
    ["scheduled", "Scheduled for later", round],
  ];
  let hasEffects = false;
  for (const [timing, heading, source] of groups) {
    const list = node("ul", undefined, quantify ? "effect-cards" : undefined);
    for (const id of round.result.explanations) {
      const [effectTiming, category] = id.split(".");
      if (effectTiming !== timing) continue;
      const targeted = isTargeted(round.result);
      if (targeted && !round.result.quarterCount && timing === "scheduled" && round.quarter === QUARTERS) continue;
      const label = trainingName(category, source?.decision);
      const decision = source
        ? `Q${source.quarter} · ${label} · ${blockCount(source.decision[category])}`
        : label;
      const item = node("li");
      const scheduled = timing === "scheduled";
      const applyQuarter = round.quarter + Number(scheduled);
      const beyondSession = applyQuarter > sessionLength(round.result) ? " (beyond the end of this session)" : "";
      const schedule = beyondSession && round.result.quarterCount ? "No effect within this session"
        : `Scheduled for Q${applyQuarter}${beyondSession}`;
      if (quantify && source) {
        const header = node("div", undefined, "effect-receipt");
        header.append(
          node("h4", label),
          node("p", `Q${source.quarter} purchase · ${blockCount(source.decision[category])} · ${money(source.decision[category] * BLOCK_COST)} · ${scheduled ? schedule : `Applied in Q${applyQuarter}`}`),
        );
        item.append(header);
      } else {
        item.append(node("strong", decision));
      }
      const effects = effectsFor(category, source?.decision);
      const directions = formatList.format(effects.map(([, direction]) => direction));
      if (scheduled) {
        item.append(quantify
          ? node("p", `Expected to support ${directions}.`, "effect-description")
          : ` — ${schedule}. Expected to support ${directions}.`);
      } else if (category === "training" && source?.decision.trainingFocus === "cross-training"
        && round.decision.transferShifts === 0) {
        item.append(node("p", "Backup training was active. No shifts moved, so it did not change delivery."));
      } else {
        const modeled = quantify ? modeledContribution(round, omittedResults.get(id), timing, category, source?.decision) : null;
        if (modeled?.length) {
          const tiles = node("ul", undefined, "effect-tiles");
          tiles.append(...modeled.map(contributionTile));
          item.append(node("h5", "Modeled contributions"), tiles);
          if (category === "training" && source?.decision.trainingFocus === "cross-training"
            && round.decision.transferShifts > 0) {
            item.append(node("p", "The omission keeps the staffing shortage and removes the shifts enabled by cross-training."));
          }
        } else if (quantify) {
          item.append(node("p", `Modeled contribution supports ${directions}.`, "effect-description"));
        } else {
          item.append(` — Applies in Q${applyQuarter}. Modeled contribution: supports ${directions}.`);
        }
        if (observed) item.append(node("span",
          `Observed Q${round.quarter}: ${effects.map(([metric]) => `${metric} ${observed[metric]}`).join(" · ")}`,
          "investment-observation"));
      }
      list.append(item);
    }
    if (timing === "applied") {
      const retained = retainedTraining(round, history, quantify);
      if (retained) list.append(retained);
    }
    if (list.childElementCount) {
      content.append(node("h3", heading), list);
      hasEffects = true;
    }
  }
  if (!hasEffects) content.append(node("p", "No investment effects were recorded for this quarter."));
  const unused = unusedCoverage(round);
  if (unused) content.append(unused);
}

function learningInvestment(category, purchase, applied, status) {
  const item = node("li");
  const { quarter: purchased, decision, result } = purchase;
  const effects = effectsFor(category, decision);
  const clauses = new Set(effects.flatMap(([measure]) => clauseTitles(measure)));
  item.append(
    node("strong", trainingName(category, decision)),
    node("p", `${blockCount(decision[category])} purchased in Q${purchased}. ${(isTargeted(result) || result.quarterCount) && applied > sessionLength(result)
      ? "No effect within this session."
      : `${status} Q${applied}${applied > sessionLength(result) ? " (beyond the session)" : ""}.`}`),
    node("p", `Modeled to support ${formatList.format(effects.map(([, direction]) => direction))}.`),
    ...(isProfessional(result) && decision.trainingFocus === "cross-training" && category === "training"
      && applied <= sessionLength(result) ? [node("p", "Backup capability lasts through the session.")] : []),
    node("p", `Related clauses: ${formatList.format([...clauses.values()])}.`),
  );
  return item;
}

function learningInvestments(round, previous, history) {
  const section = node("div", undefined, "learning-investments");
  const purchases = node("ul", undefined, "learning-purchases");
  const carried = node("ul", undefined, "learning-carried");
  for (const [category] of categories) {
    const { quarter } = round;
    const effects = round.result.explanations;
    if (round.decision[category] > 0) {
      const immediate = effects.includes(`immediate.${category}`);
      purchases.append(learningInvestment(category, round,
        quarter + Number(!immediate), immediate ? "Modeled effect applied in" : "Modeled effect scheduled for"));
    }
    if (previous?.quarter === quarter - 1 && effects.includes(`applied.${category}`)) {
      carried.append(learningInvestment(category, previous,
        quarter, "Modeled effect applied in"));
    }
  }
  const retained = retainedTraining(round, history);
  if (retained) carried.append(retained);
  const unused = unusedCoverage(round);
  section.append(
    node("h4", "Investments purchased this quarter"),
    purchases.childElementCount ? purchases : node("p", "No investment blocks were purchased this quarter."),
    node("h4", "Earlier investments that took effect this quarter"),
    carried.childElementCount ? carried : node("p", "No earlier investments took effect this quarter."),
    ...(unused ? [unused] : []),
  );
  return section;
}

function measureHeading(tag, metric) {
  const title = node(tag, undefined, "measure-heading");
  const icon = svgNode("svg", {
    viewBox: "0 0 24 24", "aria-hidden": "true", focusable: "false", class: "measure-icon",
  });
  icon.append(svgNode("path", { d: metric.iconPath }));
  title.append(icon, node("span", metric.label));
  return title;
}

function clauseTitles(label) {
  const value = learningInsights[label];
  const entries = Array.isArray(value) && value.length ? value : [value];
  return entries.map(entry => entry?.number && entry.title
    ? entry.number + " " + entry.title
    : "Mapping missing · content review needed");
}

function topicDecision(round, previous, label) {
  const decisions = [];
  for (const source of [previous, round]) {
    if (!source) continue;
    for (const [category] of categories) {
      const count = source.decision[category];
      if (!count || !effectsFor(category, source.decision).some(([measure]) => measure === label)) continue;
      const current = source === round;
      if (!current && !round.result.explanations.includes("applied." + category)) continue;
      const applied = !current || round.result.explanations.includes("immediate." + category);
      const timing = applied ? "applied in Q" + round.quarter
        : round.quarter >= sessionLength(round.result) ? "no effect within this session"
        : "scheduled for Q" + (round.quarter + 1);
      decisions.push(`Q${source.quarter} · ${trainingName(category, source.decision)} · ${blockCount(count)} · ${timing}`);
    }
  }
  if (round.result.freezeAction) decisions.push(freezeLabels[round.result.freezeAction.choice]);
  return decisions.length ? decisions.join(". ") + "." :
    `Q${round.quarter} improvement spending was ${money(round.result.finances.improvementSpend)}.`;
}

function learningReview(round, previous, history = []) {
  const section = node("section", undefined, "learning-insights");
  const mapping = node("ul", undefined, "learning-links");
  const choices = node("div", undefined, "topic-choices");
  for (const metric of trendMetrics) {
    const { label } = metric;
    const insight = learningInsights[label];
    const item = node("li");
    item.tabIndex = -1;
    const choice = node("button", label);
    choice.type = "button";
    choice.addEventListener("click", () => {
      item.focus({ preventScroll: true });
      item.scrollIntoView({ block: "start" });
    });
    choices.append(choice);
    const reference = node("div", undefined, "learning-reference");
    reference.append(node("span", "ISO 9001:2015"));
    for (const title of clauseTitles(label)) reference.append(node("p", title, "learning-clause"));
    item.append(measureHeading("h4", metric), reference,
      node("p", `Observed Q${round.quarter}: ${metric.format(metric.value(round.result))}.`),
      node("p", "Decision · " + topicDecision(round, previous, label)));
    const staffing = label === "On-time delivery" ? round.result.staffing : null;
    if (staffing) item.append(node("p", `The team moved ${shiftsLabel(staffing.transferShifts)}. The uncovered shifts cost ${staffing.onTimePenalty} on-time deliveries before limits.`));
    for (const entry of [insight].flat()) {
      if (entry?.number === "9.1.3") item.append(node("p", "Financial teaching application. ISO 9001 sets no required profit threshold."));
      if (entry?.description) item.append(node("p", entry.description));
    }
    item.append(node("p", "Evidence · " + topicEvidence[label]), node("p", learningQuestions[label], "learning-question"));
    mapping.append(item);
  }
  const boughtBlocks = categories.some(([category]) => round.decision[category] > 0);
  const reflection = node("div", undefined, "learning-reflection");
  reflection.append(
    node("h4", `Q${round.quarter} reflection`),
    node("p", boughtBlocks
      ? "Looking at your investments together, what trade-off did you make? Which changes could you observe this quarter, and what evidence would you look for when later effects take place?"
      : round.result.freezeAction
      ? "During the budget freeze, what did earlier investments contribute? What evidence would inform your next decision?"
      : "Why did you hold off on new investments this quarter? What evidence from this quarter would inform your next decision?"),
  );
  section.append(
    node("h3", "Q" + round.quarter + " · Explore a topic"),
    node("p", "Pilot teaching reference: ISO 9001:2015. A KPI alone cannot establish conformity."),
    choices,
    learningInvestments(round, previous, history),
    reflection,
    mapping,
  );
  return section;
}

function trendTicks(values, isPercentage) {
  const minimum = Math.min(...values);
  const maximum = Math.max(...values);
  const interval = (maximum - minimum) / 3;
  const magnitude = interval > 0 ? 10 ** Math.floor(Math.log10(interval))
    : 10 ** Math.floor(Math.log10(Math.abs(minimum) || 1)) / 10;
  const step = isPercentage && interval <= 5 ? 5
    : [1, 2, 5, 10].map((factor) => factor * magnitude).find((candidate) => candidate >= interval);
  let first = Math.floor(minimum / step);
  let last = Math.ceil(maximum / step);
  if (first === last) {
    first -= 1;
    last += 1;
  }
  return Array.from({ length: last - first + 1 }, (_, index) => (first + index) * step);
}

function trendChart(metric, rounds, selectedIndex) {
  const values = [metric.baseline, ...rounds.map(({ result }) => metric.value(result))];
  const selected = rounds[selectedIndex];
  const card = node("section", undefined, "panel trend-card");
  const canvas = node("canvas");
  const width = 320;
  const height = 125;
  canvas.width = width * 2;
  canvas.height = height * 2;
  canvas.setAttribute("aria-hidden", "true");
  card.append(
    measureHeading("h3", metric),
    node("p", `Q${selected.quarter} · ${metric.format(values[selectedIndex + 1])}`, "trend-value"),
    node("p", `Baseline · ${metric.format(metric.baseline)}`, "trend-baseline"),
    canvas,
  );
  const data = node("details", undefined, "local-chart-data");
  data.id = "chart-" + metric.key;
  data.append(node("summary", "Chart data"), resultsTable(metric.label, ["Period", "Value"],
    values.map((value, index) => [index ? "Q" + rounds[index - 1].quarter : "Baseline", metric.format(value)])));
  card.append(data);
  const context = canvas.getContext("2d");
  if (!context) return card;
  context.scale(2, 2);
  context.font = "13px system-ui";
  context.strokeStyle = "#91a8ca";
  context.fillStyle = "#fff";
  const ticks = trendTicks(values, metric.format === percent);
  const formatTick = metric.format === percent ? (value) => `${compactNumber.format(value)}%`
    : metric.format === money || metric.format === productivity
      ? (metric.format === money ? money : fixed)
      : (value) => compactNumber.format(value);
  const left = Math.max(...ticks.map((tick) => context.measureText(formatTick(tick)).width)) + 9;
  const right = width - 16;
  const top = 15;
  const bottom = height - 26;
  const minimum = ticks[0];
  const maximum = ticks.at(-1);
  const x = (index) => left + (right - left) * index / sessionLength(selected.result);
  const y = (value) => bottom - (bottom - top) * (value - minimum) / (maximum - minimum);

  for (const tick of ticks) {
    context.beginPath();
    context.moveTo(left, y(tick));
    context.lineTo(right, y(tick));
    context.stroke();
    context.textAlign = "right";
    context.fillText(formatTick(tick), left - 5, y(tick) + 4);
  }

  context.beginPath();
  context.strokeStyle = "#fff";
  context.lineWidth = 2;
  context.moveTo(x(0), y(values[0]));
  rounds.forEach(({ quarter }, index) => context.lineTo(x(quarter), y(values[index + 1])));
  context.stroke();

  const labels = ["Base", ...rounds.map(({ quarter }) => `Q${quarter}`)];
  labels.forEach((label, index) => {
    const active = index === selectedIndex + 1;
    const chartQuarter = index ? rounds[index - 1].quarter : 0;
    context.beginPath();
    context.fillStyle = "#fff";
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

function resultDisclosure(label, wasOpen, ...content) {
  const disclosure = node("details", undefined, "result-disclosure");
  disclosure.open = wasOpen ?? true;
  if (label === "Submitted investment blocks") disclosure.classList.add("submitted-blocks");
  disclosure.append(node("summary", label), ...content);
  return disclosure;
}

function explainPerformance(round, previous, omittedResults) {
  const { quarter, result } = round;
  if (quarter > 1 && previous?.quarter !== quarter - 1) return null;
  const reference = previous ? `published Q${previous.quarter}` : "opening baseline";
  const list = node("ul");
  const scheduledCategories = quarter < sessionLength(result)
    ? result.explanations.filter((id) => id.startsWith("scheduled.")).map((id) => id.split(".")[1])
    : [];
  const scheduledMeasures = new Map();

  for (const metric of trendMetrics) {
    const { label, value, format, baseline } = metric;
    if (label === "Operating profit") continue;
    const lowerIsBetter = label === "Nonconforming transactions" || label === "Cost of poor quality";
    const observed = value(result);
    const prior = previous ? value(previous.result) : baseline;
    if (lowerIsBetter ? observed < prior : observed > prior) continue;

    let evidence;
    for (const [id, omitted] of omittedResults) {
      if (!omitted) continue;
      const without = value(omitted);
      if (lowerIsBetter ? observed >= without : observed <= without) continue;
      const [timing, category] = id.split(".");
      const purchaseQuarter = timing === "applied" ? previous.quarter : quarter;
      const source = timing === "applied" ? previous : round;
      const label = trainingName(category, source.decision).toLowerCase();
      evidence = `The Q${quarter} model gives ${format(without)} with the Q${purchaseQuarter} ${label} effect omitted.`;
      if (category === "training" && source.decision.trainingFocus === "cross-training" && round.decision.transferShifts > 0) {
        evidence += " The staffing shortage stays fixed and the enabled transfer is removed.";
      }
      break;
    }

    if (label === "Operating profit margin" && result.finances.improvementSpend > 0) {
      const cost = `Q${quarter} investment purchases cost ${money(result.finances.improvementSpend)} and reduced that quarter’s profit.`;
      evidence = evidence ? `${evidence} ${cost}` : cost;
    }
    const comparison = `Published Q${quarter}: ${format(observed)}. Compared with ${reference}: ${format(prior)}.`;
    if (evidence) {
      const item = node("li");
      item.append(node("strong", `${label}. `), `${comparison} ${evidence}`);
      list.append(item);
      continue;
    }
    const scheduled = scheduledCategories
      .find((category) => effectsFor(category, round.decision).some(([affected]) => affected === label));
    if (!scheduled) continue;
    const measures = scheduledMeasures.get(scheduled) ?? [];
    measures.push(`${label.toLowerCase()} (${format(observed)} vs ${format(prior)})`);
    scheduledMeasures.set(scheduled, measures);
  }

  for (const [category, measures] of scheduledMeasures) {
    const item = node("li");
    item.append(node("strong", `${trainingName(category, round.decision)}. `),
      `Bought in Q${quarter}, scheduled for Q${quarter + 1}. Q${quarter} vs ${reference}: ${formatList.format(measures)}.`);
    list.append(item);
  }

  if (!list.childElementCount) return null;
  const section = node("section", undefined, "result-explainer");
  section.append(node("h4", "Why some results held steady or worsened"), list);
  return section;
}

function transferComparison(round, omitted) {
  const actual = round.result.kpis.onTimePercent;
  return `Q${round.quarter} without the trained transfer · ${percent(omitted)}. Modeled transfer effect · ${formatChange(trendMetrics.find(m => m.key === "onTimePercent"), actual - omitted)}.`;
}

function metricDelta(metric, change) {
  if (metric.format === score) return formatChange({ format: n => fixed(n) + " points" }, change);
  return formatChange(metric, change);
}

function renderMetric(panel, metric, rounds, index, omissions) {
  const round = rounds[index];
  const { result, quarter } = round;
  const current = metric.value(result);
  panel.replaceChildren(node("h3", `Q${quarter} · ${metric.label} · ${metric.format(current)}`));
  const values = [["Baseline", metric.format(metric.baseline)],
    ...rounds.map(r => ["Q" + r.quarter, metric.format(metric.value(r.result))])];
  panel.append(resultsTable(metric.label + " trend", ["Period", "Published value"], values),
    node("p", "Observed vs baseline · " + metricDelta(metric, current - metric.baseline)));
  if (index) panel.append(node("p", `Observed vs Q${quarter - 1} · ${metricDelta(metric, current - metric.value(rounds[index - 1].result))}`));
  if (result.issue) panel.append(node("p", issueLabels[result.issue.kind] + " · " + issueDescription(result.issue)));
  else if (quarter === 1) panel.append(node("p", issueDescriptions["opening-disruption"]));
  if (result.freezeAction) panel.append(node("p", freezeLabels[result.freezeAction.choice]));
  if (["operatingProfit", "operatingMarginPercent"].includes(metric.key)) {
    panel.append(node("p", "Improvement spend · " + money(result.finances.improvementSpend) +
      " · Cost of poor quality · " + money(result.finances.poorQualityCost)));
  }
  const comparisons = [];
  if (metric.key === "onTimePercent" && result.staffing?.transferShifts) {
    const without = coverageOmission(result, rounds);
    if (without !== null) comparisons.push(transferComparison(round, without));
  }
  for (const [id, omitted] of omissions) {
    if (!omitted) continue;
    const [timing, category] = id.split(".");
    const source = rounds[index - Number(timing === "applied")];
    if (category === "training" && source.decision.trainingFocus === "cross-training") continue;
    const effect = modeledContribution(round, omitted, timing, category, source.decision)
      .find(entry => entry.metric === metric);
    if (!effect) continue;
    comparisons.push(`Q${quarter} without the Q${source.quarter} ${trainingName(category, source.decision)} effect · ${metric.format(metric.value(omitted))}. Modeled change · ${effect.value}.`);
  }
  if (comparisons.length) panel.append(node("h4", "Modeled effects · compare separately"),
    ...comparisons.map(text => node("p", text)));
  panel.append(teamLink("Explore ISO 9001 · " + clauseTitles(metric.label).join(" · "), "topic-" + metric.key));
  panel.hidden = false;
  panel.focus();
}

function reviewOverview(rounds, index, performance, financialSummary, omittedResults) {
  const { result } = rounds[index];
  const previous = rounds[index - 1];
  const panel = node("section", undefined, "panel");
  panel.id = "metric-detail";
  panel.tabIndex = -1;
  panel.hidden = true;
  function trigger(metric) {
    const button = measureHeading("button", metric);
    button.type = "button";
    button.dataset.metric = metric.key;
    button.id = "metric-" + metric.key;
    button.dataset.pinLabel = metric.label + " · KPI details";
    button.setAttribute("aria-controls", panel.id);
    button.setAttribute("aria-expanded", "false");
    button.addEventListener("click", () => {
      const expanded = button.getAttribute("aria-expanded") === "true";
      for (const other of element("selected-result").querySelectorAll("[data-metric]")) {
        other.setAttribute("aria-expanded", "false");
      }
      if (expanded) {
        panel.hidden = true;
        return;
      }
      button.setAttribute("aria-expanded", "true");
      renderMetric(panel, metric, rounds, index, omittedResults);
      panel.scrollIntoView({ block: "start" });
    });
    return button;
  }
  function changeLabel(metric) {
    const change = metric.value(result) - (previous ? metric.value(previous.result) : metric.baseline);
    const lower = metric.format === ppm || metric.key === "poorQualityCost";
    const meaning = !Number(fixed(change)) ? "Unchanged" : (change < 0) === lower ? "Improved" : "Worse";
    return node("small", `${meaning} · ${metricDelta(metric, change)} vs ${previous ? "Q" + previous.quarter : "baseline"}`, meaning.toLowerCase());
  }
  performance.classList.add("result-metrics");
  for (const tile of performance.children) {
    const metric = trendMetrics.find(m => m.label === tile.firstChild.textContent.split(" (")[0]);
    tile.firstChild.replaceChildren(trigger(metric));
    tile.lastChild.textContent = metric.format === productivity
      ? fixed(metric.value(result)) + " tx/hour" : metric.format(metric.value(result));
    if (metric.format === productivity) tile.lastChild.setAttribute("aria-label", productivity(metric.value(result)));
    tile.lastChild.append(node("br"), changeLabel(metric));
  }
  const profit = trendMetrics.find(m => m.key === "operatingProfit");
  const grid = node("div", undefined, "overview-cards profit-review");
  const chart = node("section", undefined, "profit-chart");
  const heading = node("h3");
  heading.append(trigger(profit));
  chart.append(heading, node("strong", money(profit.value(result))), changeLabel(profit),
    trendChart(profit, rounds.slice(0, index + 1), index).querySelector("canvas"));
  const finance = node("section", undefined, "finance-review");
  finance.append(node("h4", "Financial summary"), financialSummary);
  grid.append(chart, finance);
  const links = node("div", undefined, "review-links");
  const sources = new Map();
  for (const id of result.explanations) {
    const [timing, category] = id.split(".");
    if (!["immediate", "applied", "scheduled"].includes(timing)) continue;
    const source = timing === "applied" ? previous : rounds[index];
    sources.set(purchaseKey(source, category), purchaseLink(source, category));
  }
  // A retained purchase is reviewable even when the quarter had no shortage.
  for (const source of rounds.slice(0, index)) {
    if (!isProfessional(result) || source.decision.trainingFocus !== "cross-training") continue;
    const direction = source.decision.trainingDirection;
    const added = rounds[source.quarter].result.coverage[direction] - source.result.coverage[direction];
    if (!added && source.quarter + 1 !== quarter) continue;
    sources.set(purchaseKey(source, "training"), purchaseLink(source, "training"));
  }
  links.append(node("strong", "Investment History"), ...sources.values(),
    teamLink("All purchases through Q" + rounds.at(-1).quarter, "team-block-history"));
  return { panel, grid, links };
}

function showSelectedRound(rounds) {
  const index = reviewQuarter.selectedIndex;
  const round = rounds[index];
  const previous = rounds[index - 1];
  const history = rounds.slice(0, index + 1);
  const charts = element("trend-charts");
  const detail = element("selected-result");
  const openSections = new Map(
    Array.from(detail.children)
      .filter((child) => child.matches(".result-disclosure"))
      .map((child) => [child.firstElementChild.textContent, child.open]),
  );
  const disclosure = (label, ...content) => resultDisclosure(label, openSections.get(label), ...content);
  charts.replaceChildren(...trendMetrics.map((metric) => trendChart(metric, rounds, index)));
  const title = node("h3", `Quarter ${round.quarter} results review`);
  title.id = "selected-result-title";
  const performance = facts(performanceRows(round.result.kpis, true), node("dl", undefined, "overview-cards"));
  const financialRows = financeRows(round.result.finances);
  const financialSummary = facts(financialRows.filter(([label]) => label !== "Remaining spending authority"));
  const omittedResults = new Map(round.result.explanations
    .filter((id) => /^(immediate|applied)\./.test(id))
    .map((id) => [id, resultWithoutInvestment(round, previous, ...id.split("."))]));
  const explanation = explainPerformance(round, previous, omittedResults);

  const insights = disclosure("ISO 9001 Learning Insights", learningReview(round, previous, history));
  insights.id = "team-insights";
  insights.tabIndex = -1;
  insights.querySelectorAll(".learning-links > li").forEach((topic, i) => {
    topic.id = "topic-" + trendMetrics[i].key;
    topic.tabIndex = -1;
  });
  const overview = reviewOverview(rounds, index, performance, financialSummary, omittedResults);
  const map = disclosure("Decision-to-outcome map");
  if (round.quarter === 1) {
    appendOpeningOutcomeMap(map, round);
  }
  if (round.result.explanations.some((id) => /^(immediate|applied)\./.test(id))) {
    map.append(node("p", "Each modeled amount compares this quarter with the same quarter omitting that investment effect. Marginal effects can interact."));
  }
  appendInvestmentEffects(map, round, previous, omittedResults, history);
  detail.replaceChildren(
    title,
    performance,
    overview.panel,
    overview.grid,
    ...(explanation ? [explanation] : []),
    ...(round.result.issue ? [eventResult(round.result, history)] : []),
    overview.links,
    disclosure("Submitted investment blocks", decisionFacts(round.decision),
      node("p", `Improvement spend: ${money(round.result.finances.improvementSpend)}`)),
    map,
    disclosure("Observed outcomes", compareOutcomes(round, previous)),
    disclosure("Financial results", facts(financialRows)),
    insights,
    teamLink("Return to Q" + round.quarter + " Results", "team-trends"),
  );
}

function appendOpeningOutcomeMap(detail, { decision, result }) {
  const rows = trendMetrics.filter(({ label }) => label !== "Operating profit").map((metric) => {
    const disrupted = metric.value(disruptedQ1);
    const actual = metric.value(result);
    let effect = "No immediate investment benefit.";
    if (metric.label === "Customer satisfaction" && decision.complaints) {
      effect = `${blockCount(decision.complaints)} in complaint management · ${fixed(actual - disrupted)} points above the disruption-only score.`;
    }
    if (metric.label === "Operating profit margin") {
      effect = result.finances.improvementSpend
        ? `${money(result.finances.improvementSpend)} spent in Q1 · ${formatChange(metric, actual - disrupted)} from the disruption-only margin.`
        : "No immediate investment cost or benefit.";
    }
    return [metric.label, metric.format(metric.baseline), metric.format(disrupted), effect, metric.format(actual)];
  });
  const delayed = categories.filter(([category]) => result.explanations.includes(`scheduled.${category}`));
  detail.append(node("p", "Scroll across to see all five columns.", "opening-map-scroll"));
  detail.append(resultsTable("Q1 outcome breakdown",
    ["Measure", "Starting baseline", "Disruption only", "Immediate investment effect or cost", "Published Q1"], rows, "opening-outcomes"));
  if (delayed.length) {
    const purchases = formatList.format(delayed.map(([category, label]) => `${label} (${blockCount(decision[category])})`));
    detail.append(node("p", `${purchases} were purchased in Q1. Their operational effects are scheduled for Q2. The spending is included in Q1 margin.`));
  }
}

let pinnedReview = false;
function showTeamTrends(rounds = []) {
  element("team-trends").hidden = rounds.length === 0;
  if (!rounds.length) {
    pinnedReview = false;
    reviewQuarter.replaceChildren();
    element("trend-charts").replaceChildren();
    element("selected-result").replaceChildren();
    for (const section of document.querySelectorAll(".team-result-disclosure")) section.open = true;
    return;
  }
  const priorSelection = reviewQuarter.value;
  const wasBrowsing = pinnedReview;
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

function resultsTable(caption, columns, rows, className = "") {
  const wrapper = node("div", undefined, "results-table");
  if (className) wrapper.classList.add(className);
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

function showStandings(standings, quarterCount = QUARTERS) {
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
  content.append(node("p", headlines[standings.outcome]), resultsTable(quarterCount === 3 ? "Three-quarter results" : "Six-quarter results",
    ["Team", "Financial eligibility", "Final QES", "Rank"],
    standings.teams.map(({ alias, eligible, qes, rank }) =>
      [alias, eligible ? "Eligible" : "Ineligible", `${fixed(qes)} / 100`, rank ?? "—"])));
}

function consequentialDecisions(rounds) {
  const examples = rounds.flatMap((round, index) => categories.flatMap(([category]) => {
    const blocks = round.decision[category];
    if (!blocks) return [];
    const immediate = round.result.explanations.includes(`immediate.${category}`);
    const next = rounds[index + 1];
    const lasting = isProfessional(round.result) && category === "training"
      && round.decision.trainingFocus === "cross-training";
    const effect = immediate ? round : lasting ? rounds.slice(index + 1)
      .find((candidate) => candidate.result.staffing?.transferShifts
        && coveragePurchases(candidate.result, rounds).includes(round))
      : next?.result.explanations.includes(`applied.${category}`) ? next : null;
    return [{
      category, blocks, immediate, effect, purchase: round,
      sourceQuarter: round.quarter,
      effectQuarter: effect?.quarter ?? round.quarter + Number(!immediate), lasting,
    }];
  }));
  const selected = [];
  for (const pick of [
    (remaining) => remaining.find(({ immediate }) => immediate),
    (remaining) => remaining.find(({ immediate, effect }) => !immediate && effect),
    (remaining) => remaining.toSorted((left, right) => right.blocks - left.blocks)[0],
  ]) {
    const example = pick(examples.filter((candidate) => !selected.includes(candidate)));
    if (example) selected.push(example);
  }
  return selected.map(({ category, blocks, effect, purchase, sourceQuarter, effectQuarter, lasting }) => {
    const effects = effectsFor(category, purchase.decision);
    const directions = effects.map(([, direction]) => direction);
    const card = node("li", undefined, "debrief-decision");
    card.append(
      node("strong", `Q${sourceQuarter} · ${trainingName(category, purchase.decision)} · ${blockCount(blocks)}`),
      node("p", `Purchase-quarter cost: ${money(blocks * BLOCK_COST)} in Q${sourceQuarter}.`),
      node("p", `Modeled contribution: supports ${formatList.format(directions)}.`),
    );
    if (effect) {
      const observed = Object.fromEntries(performanceRows(effect.result.kpis));
      card.append(
        node("p", `Applied in Q${effectQuarter}. Observed Q${effectQuarter} KPIs: ${effects.map(([metric]) => `${metric} ${observed[metric]}`).join(" · ")}.`),
        node("p", `Observed Q${effectQuarter} finances: operating profit ${money(effect.result.finances.operatingProfit)}.`),
      );
    } else {
      card.append(node("p", lasting && effectQuarter <= sessionLength(purchase.result)
        ? "Training was available in later quarters. It did not enable a recorded staffing move."
        : isTargeted(purchase.result) || purchase.result.quarterCount ? "No effect within this session."
        : `Scheduled for Q${effectQuarter} beyond the session. Pending, with no observed outcome.`));
    }
    return card;
  });
}

function svgNode(tag, attributes, content) {
  const item = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [name, value] of Object.entries(attributes)) item.setAttribute(name, value);
  if (content !== undefined) item.textContent = content;
  return item;
}

function debriefChart(metric, series, quarters) {
  const chart = node("figure", undefined, "debrief-chart");
  const caption = node("figcaption", metric.label);
  const axisFormat = metric.label === "Employee productivity" ? fixed : metric.format;
  if (axisFormat === fixed) caption.append(" ", node("small", "transactions/hour", "debrief-unit"));
  chart.append(caption);
  const legend = node("ul", undefined, "debrief-legend");
  const svg = svgNode("svg", { viewBox: "0 0 400 142", role: "img", "aria-label": `${metric.label} by team, Q1 to Q${quarters.at(-1)}. Exact values follow in the tables.` });
  const values = series.flatMap(({ values }) => values);
  const low = Math.min(...values);
  const high = Math.max(...values);
  const x = (index) => 112 + index * 265 / (quarters.length - 1);
  const y = (value) => low === high ? 59 : 105 - (value - low) * 92 / (high - low);
  const ticks = low === high ? [low] : [high, (high + low) / 2, low];
  for (const value of ticks) {
    svg.append(
      svgNode("line", { x1: 110, x2: 380, y1: y(value), y2: y(value), class: "debrief-gridline" }),
      svgNode("text", { x: 103, y: y(value), "dominant-baseline": "middle", "text-anchor": "end" }, axisFormat(value)),
    );
  }
  quarters.forEach((quarter, index) => {
    svg.append(svgNode("text", { x: x(index), y: 130, "text-anchor": "middle" }, `Q${quarter}`));
  });
  series.forEach(({ alias, values }, index) => {
    legend.append(node("li", alias, `series-${index + 1}`));
    const group = svgNode("g", { "aria-label": alias, class: `series-${index + 1}` });
    group.append(svgNode("polyline", {
      points: values.map((value, index) => `${x(index)},${y(value)}`).join(" "),
    }));
    values.forEach((value, quarterIndex) => {
      const marker = index === 0
        ? svgNode("circle", { cx: x(quarterIndex), cy: y(value), r: 3.5 })
        : svgNode("rect", { x: x(quarterIndex) - 4, y: y(value) - 4, width: 8, height: 8 });
      marker.append(svgNode("title", {}, `${alias} · Q${quarters[quarterIndex]} · ${metric.format(value)}`));
      group.append(marker);
    });
    svg.append(group);
  });
  chart.append(legend, svg);
  return chart;
}

function debriefLearningReview(histories) {
  const controls = node("div", undefined, "quarter-control");
  const content = node("div");
  content.setAttribute("aria-live", "polite");
  const teamSelect = node("select");
  teamSelect.id = "debrief-learning-team";
  const teamLabel = node("label", "Team");
  teamLabel.htmlFor = teamSelect.id;
  const quarterSelect = node("select");
  quarterSelect.id = "debrief-learning-quarter";
  const quarterLabel = node("label", "Published quarter");
  quarterLabel.htmlFor = quarterSelect.id;

  for (const { id, alias } of histories) {
    teamSelect.add(new Option(alias, id));
  }
  const updateReview = () => {
    const { history } = histories.find(({ id }) => id === teamSelect.value);
    const quarter = quarterSelect.value || debriefLearningSelection?.quarter;
    quarterSelect.replaceChildren(...history.map((round) => new Option(`Q${round.quarter}`, round.quarter)));
    if (history.some((round) => String(round.quarter) === quarter)) quarterSelect.value = quarter;
    const selected = history.find((round) => String(round.quarter) === quarterSelect.value);
    debriefLearningSelection = { teamId: teamSelect.value, quarter: quarterSelect.value };
    const previous = history.find(({ quarter }) => quarter === selected.quarter - 1);
    content.replaceChildren(learningReview(selected, previous, history));
  };
  if (histories.some(({ id }) => id === debriefLearningSelection?.teamId)) {
    teamSelect.value = debriefLearningSelection.teamId;
  }
  teamSelect.addEventListener("change", updateReview);
  quarterSelect.addEventListener("change", updateReview);
  controls.append(teamLabel, teamSelect, quarterLabel, quarterSelect);
  updateReview();
  return [controls, content];
}

let debriefLearningSelection = null;

function showDebrief(rounds) {
  const content = element("debrief-content");
  content.replaceChildren();
  element("debrief").hidden = !rounds;
  element("debrief-heading").hidden = !rounds;
  if (!rounds) {
    debriefLearningSelection = null;
    return;
  }
  const steps = [
    ["Standings · 2 min", "Review final QES, financial eligibility and the winning result above."],
    ["KPI trends · 4 min", "Compare changes across quarters and ask which measures moved together."],
    ["Decision impacts · 6 min", "Discuss an immediate contribution, a confirmed delayed contribution, and a costly choice. Trace the purchase, application and observed results."],
    ["ISO 9001 discussion · 5 min", "Have each team open its published Learning Insights and discuss what evidence it would look for in a service operation."],
    ["Lessons learned · 3 min", "Ask each team to explain one trade-off and what it would change in the next session."],
  ].map(([heading, prompt]) => {
    const section = node("section", undefined, "panel debrief-step");
    section.append(node("h3", heading), node("p", prompt));
    return section;
  });
  const metrics = [{ label: "QES", value: (result) => result.qes, format: score }, ...trendMetrics];
  const rowUnits = {
    QES: { unit: "out of 100", format: fixed },
    "Customer satisfaction": { unit: "out of 100", format: fixed },
    "Nonconforming transactions": { unit: "PPM", format: (value) => value.toLocaleString("en-US") },
    "Employee productivity": { unit: "transactions/hour", format: fixed },
  };
  const quarters = rounds.map(({ quarter }) => quarter);
  const histories = rounds[0].teams.map(({ id, alias }) => {
    const history = rounds.map(({ quarter, teams }) => ({ quarter, ...teams.find((team) => team.id === id) }));
    return { id, alias, history, values: metrics.map(({ value }) => history.map(({ result }) => value(result))) };
  });
  const charts = node("div", undefined, "debrief-charts");
  charts.append(...metrics.map((metric, index) => debriefChart(metric,
    histories.map(({ alias, values }) => ({ alias, values: values[index] })), quarters)));
  const comparison = node("div", undefined, "debrief-comparison");
  steps[1].append(charts, comparison);
  for (const { alias, history, values } of histories) {
    const rows = metrics.map(({ label, format }, index) => {
      const unit = rowUnits[label];
      const display = unit?.format ?? format;
      return [unit ? `${label} (${unit.unit})` : label, ...values[index].map(display)];
    });
    comparison.append(resultsTable(`${alias} Q1–Q${quarters.at(-1)} performance`,
      ["Measure", ...history.map(({ quarter }) => `Q${quarter}`)],
      rows,
    ));
    const examples = consequentialDecisions(history);
    const effects = node("ul");
    effects.append(...examples);
    steps[2].append(node("h4", alias), examples.length
      ? effects
      : node("p", "No investment effects were recorded for this team."));
  }
  const published = new Set(rounds.filter(({ published }) => published).map(({ quarter }) => quarter));
  const publishedHistories = histories.map(({ id, alias, history }) => ({
    id, alias, history: history.filter(({ quarter }) => published.has(quarter)),
  }));
  if (published.size) steps[3].append(...debriefLearningReview(publishedHistories));
  steps[2].querySelector("h3").after(node("p", "Observed changes compare actual quarters. Modeled effects isolate a decision against an alternative in the same quarter.", "impact-note"));
  const review = node("button", "Review detailed results", "secondary");
  review.type = "button";
  review.addEventListener("click", () => {
    const details = element("private-results");
    details.open = true;
    details.querySelector("summary").focus();
    details.scrollIntoView({ block: "start" });
  });
  steps[2].append(review);
  steps[4].append(node("h4", "Take one change back to work"),
    node("p", "What action will you take? Who will own it? Which measure will tell you it worked?"));
  content.append(...steps);
}

const workbookSection = element("instructor-workbook");
const workbookContent = element("workbook-content");
const workbookLink = sessionLinks.find((link) => link.hash === "#instructor-workbook");
let workbookRequest = null;
let workbookLoaded = false;

function teachingDisclosure(label, ...content) {
  const details = node("details", undefined, "teaching-disclosure");
  details.append(node("summary", label), ...content);
  return details;
}

function workbookCard(title, ...content) {
  const card = node("section", undefined, "panel workbook-card");
  card.append(node("h2", title), ...content);
  return card;
}

function workbookSteps(steps, arrowLabel = "") {
  const list = node("ol", undefined, "workbook-steps");
  for (const [title, explanation] of steps) {
    const item = node("li");
    item.append(node("strong", title));
    if (explanation) item.append(node("p", explanation));
    list.append(item);
  }
  if (arrowLabel) list.setAttribute("aria-label", arrowLabel);
  return list;
}

function renderWorkbook(data) {
  const overview = node("div", undefined, "workbook-grid");
  overview.append(
    workbookCard("Coach the staffing decision", node("p", data.coverage.question),
      node("p", "Invite an unaided response. Ask the team to explain its reasoning before offering help."),
      teachingDisclosure("Reveal coaching hint", node("p", data.coverage.hint))),
    workbookCard("Investment timing", workbookSteps(data.timing), node("p", data.timingNote)),
  );

  const investments = node("div", undefined, "workbook-grid");
  for (const [name, effect, question, hint] of data.investments) {
    investments.append(workbookCard(name, node("p", question),
      teachingDisclosure("Reveal coaching hint", node("p", hint)),
      teachingDisclosure("Check the modeled effect", node("p", effect))));
  }
  const training = node("ul", undefined, "workbook-training");
  for (const [name, effect, question] of data.training) {
    const item = node("li");
    item.append(node("strong", name), node("p", question), teachingDisclosure("Check the modeled effect", node("p", effect)));
    training.append(item);
  }
  const worked = node("div", undefined, "workbook-examples");
  for (const [index, [title, question, answer]] of data.worked.entries()) {
    const evidence = index === 0 ? data.coverage.examples.map(([direction, rows]) =>
      resultsTable(direction, ["Shifts moved", "Cell A shortfall", "Cell B shortfall", "On-time delivery"], rows)) : [];
    const example = teachingDisclosure(title, node("p", question),
      node("p", "Record the unaided response before giving a hint. Reveal the answer only during debrief."),
      teachingDisclosure("Reveal optional hint", node("p", index === 0 ? data.coverage.hint : data.timingNote)),
      teachingDisclosure("Reveal worked answer", ...evidence, node("p", answer)));
    example.addEventListener("toggle", () => {
      if (!example.open) for (const detail of example.querySelectorAll("details")) detail.open = false;
    });
    worked.append(example);
  }
  const diagram = workbookSteps(data.coverage.cells.map((cell, index) =>
    [cell, index === 0 ? "Sends backup coverage" : "Receives backup coverage"]),
    `${data.coverage.direction} from ${data.coverage.cells[0]} to ${data.coverage.cells[1]}`);
  diagram.classList.add("workbook-diagram");
  workbookContent.replaceChildren(
    node("p", data.introduction, "workbook-intro"),
    overview,
    workbookCard("Cross-training and coverage", diagram, node("p", data.coverage.note)),
    workbookCard("Coaching investment choices", investments),
    workbookCard("Targeted training and quarterly issues", training, node("p", data.issues)),
    workbookCard("Worked examples for debrief", node("p", "Synthetic examples for instructor use. Stop sharing your screen before opening answers."), worked),
  );
}

function clearWorkbook() {
  workbookRequest?.abort();
  workbookRequest = null;
  workbookLoaded = false;
  workbookContent.setAttribute("aria-busy", "false");
  workbookContent.replaceChildren();
  workbookLink.hidden = true;
  workbookSection.hidden = true;
  if (workbookReturn) workbookReturn.hidden = true;
  if (location.hash === workbookLink.hash) history.replaceState(null, "", location.pathname + location.search);
}

function setWorkbookOpen(open) {
  if (open && (snapshot?.role !== "instructor" || snapshot.phase === "setup" || !credential)) return;
  workbookSection.hidden = !open;
  if (workbookReturn) workbookReturn.hidden = !open;
  if (!open) {
    // Keep coaching hints available to the same instructor. Re-hide answers on every return.
    for (const detail of workbookContent.querySelectorAll(".workbook-examples details, .workbook-training details, .workbook-grid .workbook-card details:nth-of-type(2)")) {
      detail.open = false;
    }
  }
  if (open) {
    loadWorkbook();
  } else if (workbookRequest) {
    workbookRequest.abort();
    workbookRequest = null;
    workbookContent.setAttribute("aria-busy", "false");
    workbookContent.replaceChildren();
  }
}

async function loadWorkbook() {
  if (snapshot?.role !== "instructor" || workbookSection.hidden || !credential || workbookLoaded || workbookRequest) return;
  const activeCredential = credential;
  const request = new AbortController();
  const stillCurrent = () => workbookRequest === request && credential === activeCredential
    && snapshot?.role === "instructor" && !workbookSection.hidden;
  workbookRequest = request;
  workbookContent.setAttribute("aria-busy", "true");
  workbookContent.replaceChildren(node("p", "Loading instructor workbook…"));
  try {
    const response = await fetch("/api/workbook", {
      headers: { Authorization: `Bearer ${activeCredential}` },
      cache: "no-store",
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(5000)]),
    });
    if (!stillCurrent()) return;
    if (response.status === 401 || response.status === 403) {
      signOut();
      element("status").textContent = "Workbook access expired. Enter a current instructor credential.";
      return;
    }
    if (!response.ok) throw new Error("Workbook unavailable");
    const data = await response.json();
    if (!stillCurrent()) return;
    renderWorkbook(data);
    workbookLoaded = true;
  } catch {
    if (!stillCurrent()) return;
    const retry = node("button", "Retry workbook", "secondary");
    retry.type = "button";
    retry.addEventListener("click", loadWorkbook);
    workbookContent.replaceChildren(node("p", "The workbook could not load."), retry);
  } finally {
    if (stillCurrent()) {
      workbookContent.setAttribute("aria-busy", "false");
      workbookRequest = null;
    }
  }
}

const menu = element("menu-toggle");
const nav = menu.closest("nav");
const wide = matchMedia("(min-width: 768px)");
function measureNav() {
  const height = getComputedStyle(nav).position === "sticky" ? nav.offsetHeight : 0;
  document.documentElement.style.setProperty("--team-nav-height", height + "px");
}
new ResizeObserver(measureNav).observe(nav);
function resetMenu() {
  const focused = document.activeElement;
  menu.setAttribute("aria-expanded", String(wide.matches));
  nav.scrollTop = 0;
  if (!wide.matches && nav.contains(focused) && focused !== menu) menu.focus();
  if (wide.matches && focused === menu) nav.querySelector("[aria-current]")?.focus();
  measureNav();
}
wide.addEventListener("change", () => {
  if (nav.classList.contains("team-nav")) resetMenu();
});
resetMenu();
menu.addEventListener("click", () => {
  menu.setAttribute("aria-expanded", String(menu.getAttribute("aria-expanded") !== "true"));
});
nav.addEventListener("keydown", event => {
  if (nav.classList.contains("team-nav") && !wide.matches && event.key === "Escape") {
    resetMenu();
    menu.focus();
  }
});
nav.addEventListener("focusout", event => {
  if (nav.classList.contains("team-nav") && !wide.matches && event.relatedTarget && !nav.contains(event.relatedTarget)) resetMenu();
});

const track = element("session-links");
let destination = "";
const scrollButtons = nav.querySelectorAll(".pin-scroll");
for (const [index, button] of scrollButtons.entries()) {
  button.addEventListener("click", () => {
    track.scrollBy({ left: (index ? 1 : -1) * track.clientWidth * .8 });
  });
}
function exposePin(link) {
  if (!link || !track.clientWidth) return;
  const box = link.getBoundingClientRect();
  const bounds = track.getBoundingClientRect();
  if (box.left < bounds.left) track.scrollLeft += box.left - bounds.left;
  else if (box.right > bounds.right) track.scrollLeft += box.right - bounds.right;
}
track.addEventListener("focusin", event => exposePin(event.target));
menu.addEventListener("click", () => exposePin(track.querySelector("[aria-current]")));
new ResizeObserver(() => exposePin(track.querySelector("a:focus") ?? track.querySelector("[aria-current]"))).observe(track);

// Pin IDs identify regenerated sections, including rounds and individual chart tables.
// A closed ancestor hides its content visually but its children still participate.
const sectionButton = element("team-sections");
function teamSections() {
  if (snapshot?.role !== "team" || snapshot.phase === "setup") return [];
  return [...document.querySelectorAll(
    ".session-workspace > details, #team-trends details, #private-rounds details, #team-block-history .purchase-toggle"
  )].filter(item => !item.closest("[hidden]"));
}
function isExpanded(item) {
  return item.matches("details") ? item.open : item.getAttribute("aria-expanded") === "true";
}
function sectionState() {
  return new Map(teamSections().map(item => [item.id, isExpanded(item)]));
}
function applySectionState(saved) {
  for (const item of teamSections()) {
    const open = saved.get(item.id) ?? true;
    if (item.matches("details")) item.open = open;
    else if (open !== isExpanded(item)) item.click();
  }
  updateSectionButton();
}
function updateSectionButton() {
  const sections = teamSections();
  sectionButton.hidden = !sections.length;
  sectionButton.textContent = sections.every(isExpanded) ? "Collapse sections" : "Expand sections";
}
sectionButton.addEventListener("click", () => {
  const sections = teamSections();
  const open = !sections.every(isExpanded);
  applySectionState(new Map(sections.map(item => [item.id, open])));
});
document.querySelector(".session-workspace").addEventListener("toggle", event => {
  if (event.target.matches("details")) updateSectionButton();
}, true);

function refreshPins(team) {
  if (!team) sectionButton.hidden = true;
  const pins = new Map([...track.querySelectorAll("[data-pin]")].map(link => [link.hash, link]));
  if (team) {
    const targets = document.querySelectorAll(".session-workspace details, #selected-result [data-metric], .purchase-toggle");
    for (const target of targets) {
      if (target.closest("[hidden]") || target.matches("#team-insights, #team-block-history, .local-chart-data")) continue;
      let label = target.dataset.pinLabel || target.querySelector("summary").textContent;
      if (target.id === "investment-feedback") label = "Investment feedback";
      if (target.dataset.quarter) {
        target.id = "private-Q" + target.dataset.quarter;
        label = "Q" + target.dataset.quarter + " private results";
      }
      if (!target.id) target.id = "review-" + label.toLowerCase().replaceAll(" ", "-");
      const hash = "#" + target.id;
      if (!pins.has(hash)) {
        const link = node("a", label);
        link.href = hash;
        link.dataset.pin = "";
        link.addEventListener("click", event => {
          event.preventDefault();
          visitTeamSection(element(hash.slice(1)));
        });
        track.append(link);
      }
      pins.delete(hash);
    }
  } else {
    destination = "";
    track.scrollLeft = 0;
  }
  for (const link of pins.values()) link.remove();
}

function visitTeamSection(target) {
  if (!target || target.closest("[hidden]") || snapshot?.role !== "team") return;
  for (let parent = target; parent; parent = parent.parentElement) {
    if (parent.tagName === "DETAILS") parent.open = true;
  }
  const pin = target.closest(".purchase-row")?.parentElement.previousElementSibling
    ?? target.closest("[id^=topic-]")?.closest("#team-insights") ?? target;
  currentDestination("#" + pin.id);
  resetMenu();
  if (target.getAttribute("aria-expanded") === "false") target.click();
  const focus = target.matches("[data-metric]") ? element("metric-detail")
    : target.matches("details") ? target.firstElementChild : target;
  focus.focus({ preventScroll: true });
  focus.scrollIntoView({ block: "start" });
}

function currentDestination(hash = destination || location.hash) {
  const links = [...track.querySelectorAll("a:not([hidden])")];
  const active = links.find(link => link.hash === hash) ?? links[0];
  destination = nav.classList.contains("team-nav") ? active?.hash ?? "" : "";
  menu.hidden = !active;
  for (const link of track.querySelectorAll("a")) {
    if (link === active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
  exposePin(active);
}
const navigationIcons = {
  "#team": "M4 5h16M4 12h16M4 19h16M8 3v4m8 3v4M8 17v4",
  "#team-insights": "M3 5h6l3 2 3-2h6v14h-6l-3 2-3-2H3z M12 7v14",
  "#team-trends": "M3 3v18h18M7 15l5-6 4 3 5-7",
  "#team-block-history": "M3 12a9 9 0 1 0 3-7L3 8m0-5v5h5m4-1v6l4 2",
  "#instructor": "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  "#instructor-workbook": "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  "#debrief-heading": "M3 5h18v12H9l-6 4zM7 9h10M7 13h6",
};
for (const link of sessionLinks) {
  const icon = svgNode("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" });
  icon.append(svgNode("path", { d: navigationIcons[link.hash] }));
  link.prepend(icon);
  link.addEventListener("click", event => {
    currentDestination(link.hash);
    if (snapshot?.role !== "team") return;
    event.preventDefault();
    if (window === window.top) history.replaceState(null, "", link.hash);
    visitTeamSection(element(link.hash.slice(1)));
  });
}

let review = null;
function closeReview() {
  if (review) form.hidden = false;
  review = null;
  element("decision-review").hidden = true;
  element("review-content").replaceChildren();
  element("confirm-decision").disabled = false;
}

function render(state) {
  const previous = snapshot;
  if (JSON.stringify(previous) === JSON.stringify(state)) return;
  closeReview();
  const instructor = state.role === "instructor";
  const savedSections = !instructor && previous?.alias === state.alias ? sectionState() : new Map();
  nav.classList.toggle("team-nav", !instructor);
  if (!previous && !instructor) resetMenu();
  menu.textContent = instructor ? "Menu" : "Team navigation";
  nav.setAttribute("aria-label", instructor ? "Session navigation" : "Team navigation");
  const setup = state.phase === "setup";
  const phase = state.phase === "resolved" ? "Awaiting publication" : "Open for decisions";
  element("phase").textContent = setup ? "Session setup" : state.phase === "complete"
    ? "Session complete" : `Quarter ${state.quarter} of ${sessionLength(state)} · ${phase}`;
  element("session-title").textContent = instructor ? "Instructor" : state.alias;
  const progress = element("quarter-progress");
  progress.hidden = setup;
  progress.max = sessionLength(state);
  progress.value = state.quarter ?? 0;
  element("session-setup").hidden = !setup || !instructor;
  element("team-waiting").hidden = !setup || instructor;
  element("instructor").hidden = !instructor || setup;
  if (!instructor || !previous) clearWorkbook();
  element("team").hidden = setup || instructor || state.phase === "complete";
  element("business-brief").hidden = instructor || state.phase !== "open" || state.quarter !== 1;
  element("professional-brief").hidden = !isProfessional(state);
  if (setup) {
    showTeamTrends();
    showInvestmentFeedback();
    showTeamBlockHistory();
    showStandings(null);
    showDebrief(null);
    element("private-results").hidden = true;
    element("published-results").hidden = true;
    clearWorkbook();
    for (const link of sessionLinks) link.hidden = true;
    element("admission").hidden = true;
    element("session").hidden = false;
    element("sign-out").hidden = false;
    refreshPins(false);
    currentDestination();
    snapshot = state;
    if (!previous) element("session-title").focus();
    return;
  }
  if (instructor) element("published-results").hidden = true;
  const details = instructor ? showInstructor(state) : showTeam(state, previous?.quarter !== state.quarter);
  if (instructor) showPreviousAllocations(null);
  showTeamBlockHistory(instructor ? [] : state.rounds);
  showInvestmentFeedback(instructor ? [] : state.rounds);
  showTeamTrends(instructor ? [] : state.rounds);
  showStandings(state.finalStandings, sessionLength(state));
  showDebrief(instructor && state.finalStandings ? state.rounds : null);
  const privateRounds = element("private-rounds");
  const open = new Set([...privateRounds.querySelectorAll("details[open] summary")].map((summary) => summary.textContent));
  for (const detail of details) detail.open = open.has(detail.firstChild.textContent);
  privateRounds.replaceChildren(...details);
  element("private-results").hidden = details.length === 0;
  for (const link of sessionLinks) link.hidden = element(link.hash.slice(1))?.hidden ?? true;
  element("admission").hidden = true;
  element("session").hidden = false;
  element("sign-out").hidden = false;
  snapshot = state;
  workbookLink.hidden = !instructor;
  refreshPins(!instructor);
  if (!instructor) applySectionState(savedSections);
  currentDestination();
  if (!previous) element("session-title").focus();
}

function clearIssued() {
  element("issued-credential").textContent = "";
  element("issued").hidden = true;
}

function signOut() {
  credential = null;
  if (nav.classList.contains("team-nav")) resetMenu();
  sessionGeneration++;
  closeReview();
  needsRefresh = false;
  element("quarter-progress").hidden = true;
  element("budget-title").textContent = "";
  element("setup-form").querySelector(".setup-brief").hidden = false;
  snapshot = null;
  refreshPins(false);
  for (const link of sessionLinks) {
    link.hidden = true;
    link.removeAttribute("aria-current");
  }
  if (nav.classList.contains("team-nav") && location.hash) history.replaceState(null, "", location.pathname + location.search);
  clearWorkbook();
  sessionStorage.removeItem(storageKey);
  element("session").hidden = true;
  element("sign-out").hidden = true;
  element("admission").hidden = false;
  element("teams").replaceChildren();
  for (const id of ["submission-count", "dashboard-phase", "team-count", "pending-count", "dashboard-comparison", "control-guidance", "instructor-issue"]) {
    element(id).replaceChildren();
  }
  element("pilot-budget").replaceChildren();
  element("decision-performance").hidden = true;
  element("decision-performance-title").textContent = "";
  element("decision-performance-values").replaceChildren();
  element("accepted-decision").replaceChildren();
  element("private-rounds").replaceChildren();
  element("published-rounds").replaceChildren();
  showTeamBlockHistory();
  element("team-block-history").open = true;
  showInvestmentFeedback();
  showPreviousAllocations(null);
  showTeamTrends();
  element("business-brief").hidden = true;
  showStandings(null);
  showDebrief(null);
  element("session-title").textContent = "";
  element("phase").textContent = "";
  clearIssued();
  form.reset();
  for (const field of form.querySelectorAll("[aria-invalid]")) {
    field.removeAttribute("aria-invalid");
    field.removeAttribute("aria-errormessage");
  }
  setupForm.reset();
  resetIssueControls();
  for (const id of ["quarter-issue", "staffing-preview", "training-coverage-preview", "instructor-issue"]) {
    element(id).replaceChildren();
  }
  displaySpend(null);
  element("credential").focus();
}

async function request(activeCredential, action, body) {
  const status = element("status");
  const generation = sessionGeneration;
  const current = () => credential === activeCredential && sessionGeneration === generation;
  if (!snapshot) status.textContent = "Connecting to the session…";
  try {
    const headers = { Authorization: `Bearer ${activeCredential}` };
    const options = { headers, cache: "no-store", signal: AbortSignal.timeout(5000) };
    if (action) {
      headers["Content-Type"] = "application/json";
      options.method = "POST";
      options.body = JSON.stringify(body);
    }
    const response = await fetch(`/api/${action ?? "session"}`, options);
    if (!current()) return;
    if (response.status === 401) {
      signOut();
      status.textContent = "This access credential is invalid or expired. Enter a current credential.";
      return;
    }
    const data = await response.json();
    if (!current()) return;
    if (!response.ok) {
      if (action === "submit") closeReview();
      if (response.status === 409 || response.status >= 500) needsRefresh = true;
      if (action === "submit" && (data.error === "over-allowance" || data.error === "over-cash")) {
        status.textContent = "";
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
    needsRefresh = false;
    if (action || /^(Connection interrupted|Connecting to the session|Checking current)/.test(status.textContent)) status.textContent = "";
  } catch {
    if (!current()) return;
    if (review) closeReview();
    needsRefresh = true;
    status.textContent = "Connection interrupted. The session will reconnect when the service is available.";
  }
}

async function run(action, body) {
  const activeCredential = credential;
  if (!activeCredential || sending || (!action && pending)) return;
  const generation = sessionGeneration;
  const status = element("status");
  if (action) {
    if (needsRefresh) {
      status.textContent = "Checking current session before you can retry…";
      return;
    }
    sending = true;
    const origin = snapshot;
    if (pending) await pending;
    if (generation !== sessionGeneration || origin !== snapshot || needsRefresh ||
        (action === "submit" && review?.body !== body)) {
      sending = false;
      if (generation === sessionGeneration) status.textContent = "Checking current round. Review before trying again.";
      return;
    }
    status.textContent = "Sending…";
    element("confirm-decision").disabled = true;
    element("edit-decision").disabled = true;
  }
  const target = snapshot ? element("session") : element("sign-in");
  if (action || !snapshot) target.setAttribute("aria-busy", "true");
  try {
    pending = request(activeCredential, action, body);
    await pending;
    if (action && needsRefresh && generation === sessionGeneration) {
      pending = request(activeCredential);
      await pending;
    }
  } finally {
    target.removeAttribute("aria-busy");
    pending = null;
    if (action) sending = false;
    element("confirm-decision").disabled = false;
    element("edit-decision").disabled = false;
  }
}

const allocationGuidance = `Choose 0 to 5 whole blocks per category. Each block costs ${money(BLOCK_COST)}.`;
element("guidance").textContent = allocationGuidance;
const setupForm = element("setup-form");
element("setup-complexity").addEventListener("change", ({ target }) => {
  setupForm.querySelector(".setup-brief").hidden = target.value !== "professional";
});
setupForm.addEventListener("submit", (event) => {
  event.preventDefault();
  run("start", { complexity: element("setup-complexity").value,
    quarterCount: Number(element("setup-quarter-count").value) });
});
element("sign-in").addEventListener("submit", (event) => {
  event.preventDefault();
  if (pending || sending) return;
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
workbookLink.addEventListener("click", () => {
  if (snapshot?.role === "instructor" && snapshot.phase !== "setup") setWorkbookOpen(true);
});
function returnToControl() {
  if (!credential || snapshot?.role !== "instructor" || snapshot.phase === "setup" || workbookSection.hidden) return;
  resetMenu();
  sessionLinks.find(link => link.hash === "#instructor").click();
  element("instructor").focus({ preventScroll: true });
}
const workbookReturn = element("workbook-return");
workbookReturn?.addEventListener("click", returnToControl);
for (const link of sessionLinks) {
  if (link !== workbookLink) link.addEventListener("click", () => setWorkbookOpen(false));
}
window.addEventListener("hashchange", () => {
  currentDestination(location.hash);
  if (snapshot?.role === "team" && location.hash === destination) visitTeamSection(element(destination.slice(1)));
  if (location.hash !== workbookLink.hash) setWorkbookOpen(false);
});
reviewQuarter.addEventListener("change", () => {
  if (snapshot?.role === "team" && snapshot.rounds?.length) {
    pinnedReview = true;
    const savedSections = sectionState();
    showSelectedRound(snapshot.rounds);
    refreshPins(true);
    applySectionState(savedSections);
    currentDestination();
  }
});
form.addEventListener("input", () => {
  if (review && !sending) closeReview();
  for (const field of form.querySelectorAll("[aria-invalid]")) {
    field.removeAttribute("aria-invalid");
    field.removeAttribute("aria-errormessage");
  }
  if (!needsRefresh && !sending) element("status").textContent = "";
  if (snapshot?.role === "team") updateTrainingControls(snapshot);
  displaySpend(snapshot?.budget);
});
function fieldError(input) {
  input.setAttribute("aria-invalid", "true");
  input.setAttribute("aria-errormessage", "status");
  input.focus();
}

function validatedDecision() {
  const invalid = inputs.find((input) => !input.validity.valid);
  if (invalid) {
    element("status").textContent = invalid.id === "training" && invalid.max === "2"
      ? "Enter 0, 1 or 2 cross-training blocks."
      : errors["invalid-blocks"];
    fieldError(invalid);
    return;
  }
  if (displaySpend(snapshot?.budget)) {
    element("pilot-budget-warning").focus();
    return;
  }
  if (snapshot?.issue?.kind === "budget-freeze" && !element("freeze-action").value) {
    element("status").textContent = errors["invalid-freeze-action"];
    fieldError(element("freeze-action"));
    return;
  }
  const decision = Object.fromEntries(inputs.map((input) => [input.name, input.valueAsNumber]));
  if (isTargeted(snapshot)) {
    const focus = element("training-focus");
    const direction = element("training-direction");
    const transfer = element("transfer-shifts");
    if (decision.training && (!focus.value || (focus.value === "cross-training" && !direction.value))) {
      element("status").textContent = errors["invalid-training"];
      fieldError(focus.value ? direction : focus);
      return;
    }
    if (!transfer.disabled && !transfer.validity.valid) {
      element("status").textContent = errors["invalid-transfer"];
      fieldError(transfer);
      return;
    }
    decision.trainingFocus = decision.training ? focus.value : null;
    decision.trainingDirection = decision.trainingFocus === "cross-training" ? direction.value : null;
    decision.transferShifts = transfer.disabled ? 0 : transfer.valueAsNumber;
    if (snapshot.issue?.kind === "budget-freeze") decision.freezeAction = element("freeze-action").value;
  }
  return { quarter: snapshot.quarter, decision };
}

form.addEventListener("submit", event => {
  event.preventDefault();
  if (form.hidden || sending || snapshot?.phase !== "open" || snapshot.decision) return;
  const body = validatedDecision();
  if (!body) return;
  const { quarter, decision } = body;
  review = { state: snapshot, body };
  element("review-title").textContent = `Review Q${quarter} decision`;
  element("review-content").replaceChildren(
    decisionFacts(decision),
    facts([["Opening cash", money(snapshot.budget.cash)], ["Spending authority", money(snapshot.budget.authority)],
      ["Allocated", element("pilot-spend").textContent], ["Balance", element("pilot-allowance-balance").textContent]]),
    node("p", "Your team cannot edit this decision after submission."));
  form.hidden = true;
  element("decision-review").hidden = false;
  element("review-title").focus();
});
element("edit-decision").addEventListener("click", () => {
  closeReview();
  element("review-decision").focus();
});
element("confirm-decision").addEventListener("click", () => {
  if (!review || sending) return;
  if (review.state !== snapshot || JSON.stringify(review.body) !== JSON.stringify(validatedDecision())) {
    closeReview();
    element("status").textContent = "The draft changed. Review it again before submitting.";
    element("review-decision").focus();
    return;
  }
  run("submit", review.body);
});
for (const control of ["next-issue", "shortage-cell"]) {
  element(control).addEventListener("change", () => showIssueControls(snapshot));
}
element("resolve").addEventListener("click", () => run("resolve", { quarter: snapshot.quarter }));
element("publish").addEventListener("click", () => {
  const { quarter } = snapshot;
  const body = isTargeted(snapshot) && quarter < sessionLength(snapshot) ? { quarter, nextIssue: nextIssue() } : { quarter };
  run("publish", body);
});
setInterval(run, 1000);
run();
