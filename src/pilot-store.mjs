import { createHash, randomBytes } from "node:crypto";
import { closeSync, openSync, realpathSync, statSync } from "node:fs";
import { dirname, isAbsolute, relative, sep } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual } from "node:util";
import {
  availableAllowance, initialTeamState, isQuarterIssue, isTargetedRuleset, projectStaffing, QUARTERS, resolveQuarter,
  PROFESSIONAL_RULESET_VERSION, RULESET_VERSION, targetedDecisionFields, TARGETED_RULESET_VERSION,
} from "./simulation.ts";
import { finalStandings } from "./pilot-standings.mjs";

const repository = realpathSync(fileURLToPath(new URL("../", import.meta.url)));
const lifetime = 24 * 60 * 60 * 1000;
const decisionKeys = ["training", "process", "complaints", "technology", "risk"];
const targetedKeys = [...decisionKeys, ...targetedDecisionFields];

export class PilotError extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
  }
}

function assertOutsideRepository(path) {
  const location = relative(repository, path);
  if (location === "" || (!isAbsolute(location) && location !== ".." && !location.startsWith(".." + sep))) {
    throw new Error("Database path must be outside the repository.");
  }
}

function databasePath(path, create = false) {
  if (typeof path !== "string" || !isAbsolute(path)) {
    throw new Error("Use an absolute database path outside the repository.");
  }
  assertOutsideRepository(path);
  assertOutsideRepository(realpathSync(dirname(path)));
  if (create) {
    closeSync(openSync(path, "wx", 0o600));
  }
  const resolved = realpathSync(path);
  assertOutsideRepository(resolved);
  const stats = statSync(resolved);
  if (!stats.isFile() || stats.nlink !== 1) throw new Error("Use a regular, unlinked database file.");
  return resolved;
}

function openDatabase(path, create = false) {
  const db = new DatabaseSync(databasePath(path, create));
  db.exec("PRAGMA busy_timeout = 5000");
  return db;
}

function transaction(db, mode, work) {
  db.exec(mode);
  try {
    const value = work();
    db.exec("COMMIT");
    return value;
  } catch (error) {
    if (db.isTransaction) db.exec("ROLLBACK");
    throw error;
  }
}

function digest(credential) {
  return createHash("sha256").update(credential).digest();
}

function issue(db, role) {
  const credential = randomBytes(32).toString("base64url");
  db.prepare(`
    INSERT INTO pilot_credentials(role, digest, expires_at) VALUES (?, ?, ?)
    ON CONFLICT(role) DO UPDATE SET digest = excluded.digest, expires_at = excluded.expires_at
  `).run(role, digest(credential), Date.now() + lifetime);
  return credential;
}

function identify(db, credential) {
  if (typeof credential !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(credential)) {
    throw new PilotError(401, "invalid-credential");
  }
  const entry = db.prepare("SELECT role FROM pilot_credentials WHERE digest = ? AND expires_at > ?")
    .get(digest(credential), Date.now());
  if (!entry) throw new PilotError(401, "invalid-credential");
  return entry.role;
}

function normalizeAliases(aliases) {
  if (!Array.isArray(aliases) || aliases.length !== 2 || aliases.some(alias => typeof alias !== "string")) {
    throw new Error("Supply two distinct team aliases.");
  }
  const normalized = aliases.map(alias => alias.trim().normalize("NFC"));
  if (normalized.some(alias => !alias || alias.length > 40 || /\p{C}/u.test(alias))
    || normalized[0].toLowerCase() === normalized[1].toLowerCase()) {
    throw new Error("Supply two distinct team aliases of 1 to 40 characters without control characters.");
  }
  return normalized;
}

export function provisionPilot(path, aliases, rulesetVersion = RULESET_VERSION) {
  const configurable = rulesetVersion === "configurable";
  if (!configurable && rulesetVersion !== RULESET_VERSION && rulesetVersion !== TARGETED_RULESET_VERSION) {
    throw new Error("Unsupported pilot ruleset.");
  }
  const targeted = rulesetVersion === TARGETED_RULESET_VERSION;
  const teamAliases = normalizeAliases(aliases);
  const db = openDatabase(path, true);
  try {
    return transaction(db, "BEGIN IMMEDIATE", () => {
      db.exec(`
        CREATE TABLE pilot_session (id INTEGER PRIMARY KEY CHECK(id = 1), state TEXT NOT NULL) STRICT;
        CREATE TABLE pilot_credentials (
          role TEXT PRIMARY KEY CHECK(role IN ('instructor', 'a', 'b')),
          digest BLOB UNIQUE NOT NULL CHECK(length(digest) = 32),
          expires_at INTEGER NOT NULL
        ) STRICT;
      `);
      const state = {
        ...(configurable
          ? { version: 2, settings: null, rulesetVersion: null, quarter: 0, phase: "setup" }
          : { version: 1, rulesetVersion, quarter: 1, phase: "open" }),
        ...(targeted ? { issue: { kind: "opening-disruption" } } : {}),
        teams: ["a", "b"].map((id, index) => ({
          id, alias: teamAliases[index], decision: null, state: configurable ? null : initialTeamState(rulesetVersion),
        })),
        rounds: [],
      };
      db.prepare("INSERT INTO pilot_session VALUES (1, ?)").run(JSON.stringify(state));
      return { instructor: issue(db, "instructor"), a: issue(db, "a"), b: issue(db, "b") };
    });
  } finally {
    db.close();
  }
}

function validSettings(settings) {
  return exactKeys(settings, ["complexity", "quarterCount"])
    && ["foundational", "professional"].includes(settings.complexity)
    && [3, 6].includes(settings.quarterCount);
}

function configuredRuleset(settings) {
  return settings.complexity === "professional" ? PROFESSIONAL_RULESET_VERSION : RULESET_VERSION;
}

function acceptedKeys(session, issue) {
  if (!isTargetedRuleset(session.rulesetVersion)) return decisionKeys;
  return issue?.kind === "budget-freeze" ? [...targetedKeys, "freezeAction"] : targetedKeys;
}

function validTeams(teams) {
  return Array.isArray(teams) && teams.length === 2
    && teams.every((team, index) => exactKeys(team, ["id", "alias", "decision", "state"])
      && team.id === ["a", "b"][index] && typeof team.alias === "string");
}

function checkpointMatches(session, team, slot) {
  let state = initialTeamState(session.rulesetVersion, session.settings?.quarterCount);
  for (const round of session.rounds) {
    const { decision, result } = round.teams[slot];
    if (!exactKeys(decision, acceptedKeys(session, round.issue))) return false;
    const outcome = resolveQuarter(state, decision, round.issue);
    if (!outcome.ok || !isDeepStrictEqual(outcome.result, result)) return false;
    state = outcome.nextState;
  }
  if (!isDeepStrictEqual(team.state, state) || !Object.hasOwn(team, "decision")) return false;
  if (session.phase === "resolved") {
    return isDeepStrictEqual(team.decision, session.rounds.at(-1).teams[slot].decision);
  }
  if (session.phase === "complete") return team.decision === null;
  return team.decision === null || (exactKeys(team.decision, acceptedKeys(session, session.issue)) && resolveQuarter(state, team.decision, session.issue).ok);
}

function load(db) {
  const stored = db.prepare("SELECT state FROM pilot_session WHERE id = 1").get();
  const session = JSON.parse(stored?.state ?? "null");
  const error = () => new Error("Unreadable or unsupported pilot state.");
  if (!session || ![1, 2].includes(session.version) || !validTeams(session.teams)
    || !Array.isArray(session.rounds)) throw error();
  const configured = session.version === 2;
  if (configured && session.phase === "setup") {
    if (!exactKeys(session, ["version", "settings", "rulesetVersion", "quarter", "phase", "teams", "rounds"])
      || session.settings !== null || session.rulesetVersion !== null || session.quarter !== 0
      || session.rounds.length || session.teams.some(team => team.decision !== null || team.state !== null)) {
      throw error();
    }
    return session;
  }
  if (configured ? !validSettings(session.settings) || session.rulesetVersion !== configuredRuleset(session.settings)
    : Object.hasOwn(session, "settings") || ![RULESET_VERSION, TARGETED_RULESET_VERSION].includes(session.rulesetVersion)) {
    throw error();
  }
  const targeted = isTargetedRuleset(session.rulesetVersion);
  const length = session.settings?.quarterCount ?? QUARTERS;
  const validIssue = (issue, quarter) => isQuarterIssue(issue, quarter, length, session.rulesetVersion);
  const roundKeys = targeted ? ["quarter", "published", "teams", "issue"] : ["quarter", "published", "teams"];
  if (!Number.isInteger(session.quarter) || session.quarter < 1 || session.quarter > length
    || !["open", "resolved", "complete"].includes(session.phase)
    || (session.phase === "complete" && session.quarter !== length)
    || session.rounds.length !== session.quarter - Number(session.phase === "open")
    || (targeted && (!validIssue(session.issue, session.quarter)
      || (session.phase !== "open" && !isDeepStrictEqual(session.issue, session.rounds.at(-1)?.issue))))
    || (configured && !targeted && Object.hasOwn(session, "issue"))
    || session.rounds.some((round, index) => !exactKeys(round, roundKeys)
      || round.quarter !== index + 1
      || (targeted && !validIssue(round.issue, round.quarter))
      || round.published !== (session.phase !== "resolved" || index < session.rounds.length - 1)
      || !Array.isArray(round.teams) || round.teams.length !== 2
      || round.teams.some((team, slot) => !exactKeys(team, ["id", "alias", "decision", "result"])
        || team.id !== session.teams[slot].id || team.alias !== session.teams[slot].alias))
    || session.teams.some((team, slot) => !checkpointMatches(session, team, slot))) {
    throw error();
  }
  return session;
}

export function rotateInstructor(path) {
  const db = openDatabase(path);
  try {
    return transaction(db, "BEGIN IMMEDIATE", () => {
      load(db);
      return issue(db, "instructor");
    });
  } finally {
    db.close();
  }
}

function snapshot(session, role) {
  const { phase, quarter, teams, rounds } = session;
  const targeted = isTargetedRuleset(session.rulesetVersion);
  if (phase === "setup") {
    return role === "instructor" ? { role, phase } : {
      role: "team", phase, alias: teams.find(({ id }) => id === role).alias,
    };
  }
  const context = {
    ...(targeted ? { rulesetVersion: session.rulesetVersion, issue: session.issue } : {}),
    ...(session.settings ?? {}),
  };
  const completed = phase === "complete" ? { finalStandings: finalStandings(rounds) } : {};
  if (role === "instructor") {
    return {
      role, phase, quarter,
      ...context,
      teams: teams.map(({ id, alias, decision }) => ({ id, alias, decision })),
      rounds,
      ...completed,
    };
  }
  const team = teams.find(({ id }) => id === role);
  const published = rounds.filter(round => round.published);
  let budget = null;
  if (phase === "open") {
    budget = { cash: team.state.cash, authority: availableAllowance(team.state, session.issue) };
  } else if (phase === "resolved") {
    const { openingCash, availableAllowance: authority } = rounds.at(-1)
      .teams.find(({ id }) => id === role).result.finances;
    budget = { cash: openingCash, authority };
  }
  return {
    role: "team", alias: team.alias, quarter, phase,
    ...context,
    ...(phase === "open" && team.state.coverage ? { coverage: team.state.coverage } : {}),
    ...(targeted ? { staffing: phase === "open" ? projectStaffing(session.issue, team.state.pending, 0, team.state.coverage) : null } : {}),
    budget,
    decision: team.decision,
    rounds: published.map(round => {
      const { decision, result } = round.teams.find(({ id }) => id === role);
      return { quarter: round.quarter, decision, result, ...(targeted ? { issue: round.issue } : {}) };
    }),
    published: published.map(round => ({
      quarter: round.quarter,
      teams: round.teams.map(({ alias, result }) => ({ alias, qes: result.qes })),
    })),
    ...completed,
  };
}

function exactKeys(value, keys) {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    && Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));
}

function submit(session, role, decision) {
  const team = session.teams.find(({ id }) => id === role);
  const keys = acceptedKeys(session, session.issue);
  if (!exactKeys(decision, keys)) throw new PilotError(400, "invalid-blocks");
  if (team.decision) {
    if (keys.every(key => decision[key] === team.decision[key])) return false;
    throw new PilotError(409, "decision-already-submitted");
  }
  const outcome = resolveQuarter(team.state, decision, session.issue);
  if (!outcome.ok) throw new PilotError(400, outcome.error);
  team.decision = Object.fromEntries(keys.map(key => [key, decision[key]]));
  return true;
}

function resolve(session) {
  if (session.teams.some(team => !team.decision)) throw new PilotError(409, "missing-submission");
  const teams = session.teams.map(team => {
    const { id, alias, decision } = team;
    const outcome = resolveQuarter(team.state, decision, session.issue);
    if (!outcome.ok) throw new Error("Stored decision could not be resolved.");
    team.state = outcome.nextState;
    return { id, alias, decision, result: outcome.result };
  });
  session.rounds.push({
    quarter: session.quarter, published: false, teams,
    ...(isTargetedRuleset(session.rulesetVersion) ? { issue: session.issue } : {}),
  });
  session.phase = "resolved";
}

function publish(session, nextIssue) {
  session.rounds.at(-1).published = true;
  session.teams.forEach(team => { team.decision = null; });
  if (session.quarter === (session.settings?.quarterCount ?? QUARTERS)) {
    session.phase = "complete";
  } else {
    session.quarter += 1;
    session.phase = "open";
    if (isTargetedRuleset(session.rulesetVersion)) session.issue = nextIssue;
  }
}

export function openPilot(path) {
  const db = openDatabase(path);
  try {
    load(db);
  } catch (error) {
    db.close();
    throw error;
  }
  return {
    requireInstructor(credential) {
      if (identify(db, credential) !== "instructor") throw new PilotError(403, "forbidden");
    },
    read(credential) {
      return transaction(db, "BEGIN", () => {
        const role = identify(db, credential);
        return snapshot(load(db), role);
      });
    },
    command(credential, action, payload) {
      return transaction(db, "BEGIN IMMEDIATE", () => {
        const role = identify(db, credential);
        if ((role === "instructor") === (action === "submit")) throw new PilotError(403, "forbidden");
        const session = load(db);
        if (action === "rotate-team") {
          if (!exactKeys(payload, ["teamId"]) || !["a", "b"].includes(payload.teamId)) {
            throw new PilotError(400, "invalid-team");
          }
          return { credential: issue(db, payload.teamId) };
        }
        if (action === "start") {
          if (session.phase !== "setup") throw new PilotError(409, "setup-unavailable");
          if (!validSettings(payload)) throw new PilotError(400, "invalid-settings");
          session.settings = { complexity: payload.complexity, quarterCount: payload.quarterCount };
          session.rulesetVersion = configuredRuleset(session.settings);
          session.phase = "open";
          session.quarter = 1;
          if (isTargetedRuleset(session.rulesetVersion)) session.issue = { kind: "opening-disruption" };
          for (const team of session.teams) {
            team.state = initialTeamState(session.rulesetVersion, session.settings.quarterCount);
          }
        } else if (session.phase === "setup") {
          throw new PilotError(409, "quarter-unavailable");
        } else {
          if (!commandQuarter(session, role, action, payload)) return snapshot(session, role);
        }
        db.prepare("UPDATE pilot_session SET state = ? WHERE id = 1").run(JSON.stringify(session));
        return snapshot(session, role);
      });
    },
    close() {
      db.close();
    },
  };
}

function commandQuarter(session, role, action, payload) {
  if (!Number.isInteger(payload?.quarter)) throw new PilotError(400, "invalid-command");
  const length = session.settings?.quarterCount ?? QUARTERS;
  const needsIssue = action === "publish" && isTargetedRuleset(session.rulesetVersion)
    && payload.quarter < length;
  const keys = action === "submit" ? ["quarter", "decision"] : needsIssue ? ["quarter", "nextIssue"] : ["quarter"];
  if (!exactKeys(payload, keys)) {
    throw new PilotError(400, "invalid-command");
  }
  if (session.quarter !== payload.quarter || session.phase !== (action === "publish" ? "resolved" : "open")) {
    throw new PilotError(409, "quarter-unavailable");
  }
  if (action === "submit") {
    return submit(session, role, payload.decision);
  } else if (action === "resolve") {
    resolve(session);
  } else if (action === "publish") {
    if (needsIssue && !isQuarterIssue(payload.nextIssue, session.quarter + 1, length, session.rulesetVersion)) {
      throw new PilotError(400, "invalid-issue");
    }
    publish(session, payload.nextIssue);
  } else {
    throw new PilotError(400, "invalid-command");
  }
  return true;
}
