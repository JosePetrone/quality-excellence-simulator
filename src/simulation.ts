export const RULESET_VERSION = "professional-pilot-v1";
export const TARGETED_RULESET_VERSION = "professional-pilot-v2";

export const QUARTERS = 6;
const QUARTERLY_ALLOWANCE = 50_000;
export const BLOCK_COST = 10_000;
const TRANSACTIONS = 10_000;
const REVENUE = 500_000;
const BASE_EXPENSE = 400_000;
const BASE_ON_TIME = 8_500;
const BASE_NONCONFORMING = 400;
const BASE_HOURS = 5_000;

const delayedEffects = {
  training: { onTime: 100, nonconforming: -25, laborHours: -100 },
  process: { onTime: 200, nonconforming: -50, laborHours: 0 },
  technology: { onTime: 100, nonconforming: 0, laborHours: -200 },
  risk: { onTime: 0, nonconforming: -25, laborHours: 0 },
} as const;

type DelayedCategory = keyof typeof delayedEffects;
type DelayedBlocks = Readonly<Record<DelayedCategory, number>>;
export type Decision = DelayedBlocks & { readonly complaints: number };
const delayedCategories = Object.keys(delayedEffects) as DelayedCategory[];
const categories = [...delayedCategories, "complaints"] as const;
const targetedTraining = {
  "standard-work": { onTime: 100, nonconforming: 0, laborHours: 0 },
  "error-prevention": { onTime: 0, nonconforming: -25, laborHours: 0 },
  "tools-workflow": { onTime: 0, nonconforming: 0, laborHours: -100 },
  "cross-training": { onTime: 0, nonconforming: 0, laborHours: 0 },
} as const;
type TrainingFocus = keyof typeof targetedTraining;
type Direction = "a-to-b" | "b-to-a";
type Cell = "a" | "b";
type QuarterIssue = { readonly kind: "opening-disruption" | "normal" | "demand-surge" | "quality-problem" }
  | { readonly kind: "staffing-shortage"; readonly cell: Cell };
export const targetedDecisionFields = ["trainingFocus", "trainingDirection", "transferShifts"] as const;
type TargetedDecision = Decision & {
  readonly trainingFocus: TrainingFocus | null;
  readonly trainingDirection: Direction | null;
  readonly transferShifts: number;
};
type PendingTraining = {
  readonly training: number;
  readonly trainingFocus?: TrainingFocus | null;
  readonly trainingDirection?: Direction | null;
};

export interface TeamState {
  readonly nextQuarter: number;
  readonly cash: number;
  readonly carriedAllowance: number;
  readonly pending: DelayedBlocks & PendingTraining;
  readonly rulesetVersion?: typeof TARGETED_RULESET_VERSION;
}

type ExplanationId =
  | "disruption.service-delay"
  | "immediate.complaints"
  | `scheduled.${DelayedCategory}`
  | `applied.${DelayedCategory}`;

export function initialTeamState(version: string = RULESET_VERSION): TeamState {
  const targeted = version === TARGETED_RULESET_VERSION;
  return {
    ...(targeted ? { rulesetVersion: TARGETED_RULESET_VERSION } : {}),
    nextQuarter: 1,
    cash: 100_000,
    carriedAllowance: 0,
    pending: {
      training: 0, process: 0, technology: 0, risk: 0,
      ...(targeted ? { trainingFocus: null, trainingDirection: null } : {}),
    },
  };
}

function isDecision(value: unknown): value is Decision {
  if (value === null || typeof value !== "object") return false;
  const blocks = value as Partial<Record<keyof Decision, unknown>>;
  return categories.every((category) => {
    const count = blocks[category];
    return Object.hasOwn(blocks, category)
      && typeof count === "number" && Number.isInteger(count) && count >= 0 && count <= 5;
  });
}

export function isQuarterIssue(value: unknown, quarter: number): value is QuarterIssue {
  if (!value || typeof value !== "object" || !Object.hasOwn(value, "kind")) return false;
  const issue = value as QuarterIssue;
  const keyCount = Object.keys(value).length;
  if (quarter === 1) return keyCount === 1 && issue.kind === "opening-disruption";
  if (quarter < 2 || quarter > QUARTERS) return false;
  if (issue.kind === "staffing-shortage") {
    return keyCount === 2 && Object.hasOwn(value, "cell") && (issue.cell === "a" || issue.cell === "b");
  }
  return keyCount === 1 && ["normal", "demand-surge", "quality-problem"].includes(issue.kind);
}

function isTargetedDecision(decision: Decision): decision is TargetedDecision {
  if (Object.keys(decision).length !== categories.length + targetedDecisionFields.length
    || !targetedDecisionFields.every((key) => Object.hasOwn(decision, key))) return false;
  const { training, trainingFocus, trainingDirection, transferShifts } = decision as TargetedDecision;
  if (!Number.isInteger(transferShifts) || transferShifts < 0) return false;
  if (training === 0) return trainingFocus === null && trainingDirection === null;
  if (typeof trainingFocus !== "string" || !Object.hasOwn(targetedTraining, trainingFocus)) return false;
  if (trainingFocus === "cross-training") {
    return training <= 2 && (trainingDirection === "a-to-b" || trainingDirection === "b-to-a");
  }
  return trainingDirection === null;
}

export function projectStaffing(issue: QuarterIssue, pending: PendingTraining, transferShifts: number) {
  if (issue.kind !== "staffing-shortage") return null;
  const affectedCell = issue.cell;
  const donorCell = affectedCell === "a" ? "b" : "a";
  const shortage = 2;
  const spareShifts = 1;
  const trainedShifts = pending.trainingFocus === "cross-training"
    && pending.trainingDirection === `${donorCell}-to-${affectedCell}` ? pending.training : 0;
  const maxTransfer = Math.min(shortage, trainedShifts);
  const receivingShortfall = shortage - transferShifts;
  const donorShortfall = Math.max(0, transferShifts - spareShifts);
  const shortfalls = affectedCell === "a"
    ? { a: receivingShortfall, b: donorShortfall }
    : { a: donorShortfall, b: receivingShortfall };
  const onTimePenalty = 100 * shortfalls.a + 200 * shortfalls.b;
  return { affectedCell, donorCell, shortage, spareShifts, trainedShifts, maxTransfer, transferShifts, shortfalls, onTimePenalty };
}

function clamp(value: number, max: number): number {
  return Math.max(0, Math.min(max, value));
}

// All arguments are exact integers in this scenario. Keep any division
// until display so a true halfway value rounds away from zero.
function displayHundredths(numerator: number, denominator = 1): number {
  const magnitude = Math.floor((2 * Math.abs(numerator) + denominator) / (2 * denominator));
  return magnitude === 0 ? 0 : Math.sign(numerator) * magnitude / 100;
}

export function availableAllowance(state: TeamState) {
  return state.carriedAllowance + QUARTERLY_ALLOWANCE;
}

export function resolveQuarter(state: TeamState, decision: unknown, issue?: unknown) {
  const quarter = state.nextQuarter;
  if (!Number.isInteger(quarter) || quarter < 1 || quarter > QUARTERS) {
    return { ok: false, error: "quarter-unavailable" } as const;
  }
  if (!isDecision(decision)) return { ok: false, error: "invalid-blocks" } as const;
  let targeted: { decision: TargetedDecision; issue: QuarterIssue } | undefined;
  if (state.rulesetVersion === TARGETED_RULESET_VERSION) {
    if (!isTargetedDecision(decision)) return { ok: false, error: "invalid-training" } as const;
    if (!isQuarterIssue(issue, quarter)) return { ok: false, error: "invalid-issue" } as const;
    targeted = { decision, issue };
  }
  const staffing = targeted ? projectStaffing(targeted.issue, state.pending, targeted.decision.transferShifts) : null;
  if (targeted && targeted.decision.transferShifts > (staffing?.maxTransfer ?? 0)) {
    return { ok: false, error: "invalid-transfer" } as const;
  }

  const improvementSpend = BLOCK_COST * categories.reduce((sum, category) => sum + decision[category], 0);
  const authority = availableAllowance(state);
  if (improvementSpend > authority) return { ok: false, error: "over-allowance" } as const;
  if (improvementSpend > state.cash) return { ok: false, error: "over-cash" } as const;

  let onTime = BASE_ON_TIME;
  let nonconforming = BASE_NONCONFORMING;
  let laborHours = BASE_HOURS;
  const explanations: ExplanationId[] = [];
  if (quarter === 1) {
    onTime -= 400;
    nonconforming += 100;
    explanations.push("disruption.service-delay");
  }
  if (targeted?.issue.kind === "demand-surge") onTime -= 300;
  if (targeted?.issue.kind === "quality-problem") nonconforming += 75;
  if (staffing) onTime -= staffing.onTimePenalty;
  for (const category of delayedCategories) {
    const due = state.pending[category];
    const effect = targeted && category === "training" && due > 0 && state.pending.trainingFocus
      ? targetedTraining[state.pending.trainingFocus]
      : delayedEffects[category];
    onTime += due * effect.onTime;
    nonconforming += due * effect.nonconforming;
    laborHours += due * effect.laborHours;
    if (due > 0) explanations.push(`applied.${category}`);
    if (decision[category] > 0) explanations.push(`scheduled.${category}`);
  }
  if (decision.complaints > 0) explanations.push("immediate.complaints");
  onTime = clamp(onTime, TRANSACTIONS);
  nonconforming = clamp(nonconforming, TRANSACTIONS);

  const poorQualityCost = 100 * nonconforming;
  const operatingProfit = REVENUE - BASE_EXPENSE - poorQualityCost - improvementSpend;
  const closingCash = state.cash + operatingProfit;
  const closingAllowance = authority - improvementSpend;
  const nextState: TeamState = {
    ...(targeted ? { rulesetVersion: TARGETED_RULESET_VERSION } : {}),
    nextQuarter: quarter + 1,
    cash: closingCash,
    carriedAllowance: closingAllowance,
    pending: {
      training: decision.training,
      process: decision.process,
      technology: decision.technology,
      risk: decision.risk,
      ...(targeted ? {
        trainingFocus: targeted.decision.trainingFocus,
        trainingDirection: targeted.decision.trainingDirection,
      } : {}),
    },
  };

  const maximumScore = 10_000;
  const satisfaction = clamp(
    7_000 + (onTime - BASE_ON_TIME) - 2 * (nonconforming - BASE_NONCONFORMING) + 300 * decision.complaints,
    maximumScore,
  );
  // Percentages in hundredths use a scale of 100 × 100.
  const margin = operatingProfit * 10_000 / REVENUE;
  const onTimeDelivery = onTime * 10_000 / TRANSACTIONS;
  const nonconformingPpm = nonconforming * 1_000_000 / TRANSACTIONS;
  const productivityNumerator = TRANSACTIONS * 100;
  const normalizedMargin = clamp(5 * margin, maximumScore);
  const normalizedPpm = clamp(maximumScore - nonconformingPpm / 10, maximumScore);
  const normalizedPoorQualityCost = clamp(maximumScore - poorQualityCost / 10, maximumScore);
  const normalizedProductivityNumerator = clamp(40 * productivityNumerator, maximumScore * laborHours);

  const weightedIntegerScores = 25 * satisfaction + 20 * normalizedMargin
    + 15 * onTimeDelivery + 15 * normalizedPpm + 15 * normalizedPoorQualityCost;
  const qes = displayHundredths(
    weightedIntegerScores * laborHours + 10 * normalizedProductivityNumerator,
    100 * laborHours,
  );

  return {
    ok: true,
    nextState,
    result: {
      rulesetVersion: targeted ? TARGETED_RULESET_VERSION : RULESET_VERSION,
      quarter,
      ...(targeted ? { issue: targeted.issue, staffing } : {}),
      operations: { transactions: TRANSACTIONS, onTime, nonconforming, laborHours },
      finances: {
        revenue: REVENUE,
        baseExpense: BASE_EXPENSE,
        poorQualityCost,
        improvementSpend,
        operatingProfit,
        openingCash: state.cash,
        closingCash,
        availableAllowance: authority,
        closingAllowance,
      },
      kpis: {
        satisfaction: displayHundredths(satisfaction),
        operatingMarginPercent: displayHundredths(margin),
        onTimePercent: displayHundredths(onTimeDelivery),
        nonconformingPpm,
        poorQualityCost,
        transactionsPerHour: displayHundredths(productivityNumerator, laborHours),
      },
      normalizedScores: {
        satisfaction: displayHundredths(satisfaction),
        operatingMargin: displayHundredths(normalizedMargin),
        onTime: displayHundredths(onTimeDelivery),
        nonconformingPpm: displayHundredths(normalizedPpm),
        poorQualityCost: displayHundredths(normalizedPoorQualityCost),
        productivity: displayHundredths(normalizedProductivityNumerator, laborHours),
      },
      qes,
      explanations,
    },
  } as const;
}
