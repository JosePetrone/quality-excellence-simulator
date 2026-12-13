import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { openPilot, provisionPilot } from "../src/pilot-store.mjs";
import { workbook } from "../src/pilot-workbook.mjs";

const root = new URL("../", import.meta.url);
const asset = (name) => readFile(new URL(name, root), "utf8");
const roles = ["instructor", "a", "b"];
const zero = { training: 0, process: 0, complaints: 0, technology: 0, risk: 0 };

function issueFor(quarter, quarterCount) {
  if ((quarterCount === 3 && quarter === 2) || quarter === 5) return { kind: "budget-freeze" };
  if (quarter === 3 || quarter === 4) return { kind: "staffing-shortage", cell: quarter === 3 ? "b" : "a" };
  return { kind: quarter === 6 ? "demand-surge" : "normal" };
}

function decisionFor(state, role) {
  const { complexity, quarter, quarterCount, issue } = state;
  if (complexity !== "professional") {
    return { ...zero, ...(role === "a" ? { training: 1 } : { complaints: 1 }) };
  }
  const decision = {
    ...zero,
    trainingFocus: null,
    trainingDirection: null,
    transferShifts: state.staffing?.maxTransfer ?? 0,
  };
  if (issue.kind === "budget-freeze") {
    return { ...decision, freezeAction: role === "a" ? "review-risks" : "follow-up-complaints" };
  }
  if (quarter === 1 || quarter === 2) {
    return {
      ...decision, process: role === "a" ? 1 : 0, training: role === "a" ? 2 : 1,
      trainingFocus: "cross-training",
      trainingDirection: (role === "a") === (quarter === 1) ? "a-to-b" : "b-to-a",
      complaints: role === "b" ? 1 : 0,
    };
  }
  if (quarter === quarterCount) return { ...decision, technology: role === "a" ? 1 : 0 };
  return { ...decision, process: 1 };
}

function makeReplay(directory, complexity, quarterCount) {
  const path = join(directory, `${complexity}-${quarterCount}.sqlite`);
  const keys = provisionPilot(path, ["Cedar", "Maple"], "configurable");
  const pilot = openPilot(path);
  const records = [];
  const states = new Map();
  function capture(message, next = null) {
    const snapshots = Object.fromEntries(roles.map((role) => {
      const state = JSON.stringify(pilot.read(keys[role]));
      if (!states.has(state)) states.set(state, states.size);
      return [role, states.get(state)];
    }));
    records.push({ snapshots, message, next });
    if (next) pilot.command(keys[next.role], next.action, next.body);
  }
  try {
    capture("The instructor chooses the complexity and number of quarters. Both teams wait for the session to open.",
      { role: "instructor", action: "start", body: { complexity, quarterCount } });
    for (let quarter = 1; quarter <= quarterCount; quarter++) {
      for (const role of ["a", "b"]) {
        const team = role === "a" ? "Cedar" : "Maple";
        const state = pilot.read(keys[role]);
        const decision = decisionFor({ ...state, complexity, quarter, quarterCount }, role);
        const detail = state.issue?.kind === "budget-freeze"
          ? role === "a" ? "reviews risks during the freeze" : "follows up on complaints during the freeze"
          : "submits its recorded decision";
        capture(`Q${quarter} · ${team} ${detail}.`,
          { role, action: "submit", body: { quarter, decision } });
      }
      capture(`Q${quarter} · The instructor resolves the quarter. Teams wait for publication.`,
        { role: "instructor", action: "resolve", body: { quarter } });
      const hasNextIssue = complexity === "professional" && quarter < quarterCount;
      const nextIssue = hasNextIssue ? issueFor(quarter + 1, quarterCount) : undefined;
      capture(quarter === quarterCount
        ? `Q${quarter} · Final publication releases the results and Final Debrief.`
        : `Q${quarter} · The instructor publishes results and opens Q${quarter + 1}.`,
      { role: "instructor", action: "publish", body: { quarter, ...(hasNextIssue ? { nextIssue } : {}) } });
    }
    capture(`Session complete · All ${quarterCount} quarters are published.`);
    return { records, states: [...states.keys()].map((state) => JSON.parse(state)) };
  } finally {
    pilot.close();
  }
}

const codeUrl = (source) => `data:text/javascript;base64,${Buffer.from(source).toString("base64")}`;
const dataJson = (data) => JSON.stringify(data).replaceAll("<", "\\u003c");

const [theme, app, css, simulation, participant, view] = await Promise.all([
  asset("src/pilot-theme.js"),
  asset("src/pilot.html"),
  asset("src/pilot.css"),
  asset("src/simulation.ts"),
  asset("src/participant.ts"),
  asset("src/pilot-view.js"),
]);
const directory = await mkdtemp(join(tmpdir(), "qualityedge-demo-024-"));
try {
  const replays = Object.fromEntries(["foundational", "professional"].flatMap((complexity) =>
    [3, 6].map((quarterCount) => [`${complexity}-${quarterCount}`, makeReplay(directory, complexity, quarterCount)])));
  const simulationUrl = codeUrl(stripTypeScriptTypes(simulation));
  const participantUrl = codeUrl(stripTypeScriptTypes(participant).replace("./simulation.ts", simulationUrl));

  const startup = "setInterval(run, 1000);\nrun();";
  const credentialSetup = "let credential = sessionStorage.getItem(storageKey);";
  if (!view.trimEnd().endsWith(startup) || !view.includes(credentialSetup)) {
    throw new Error("The offline adapter must be updated for the current pilot startup.");
  }
  const appModule = codeUrl(view.replace("./simulation.ts", simulationUrl).replace("./participant.ts", participantUrl)
    .replace(credentialSetup, 'let credential = "offline";')
    .replace(startup, `
function scrollToReplaySection(section) {
  const nav = document.querySelector(".session-nav");
  const inset = getComputedStyle(nav).position === "sticky" ? nav.offsetHeight + 12 : 12;
  window.scrollTo(0, window.scrollY + section.getBoundingClientRect().top - inset);
}
// A fragment link in srcdoc resolves against the outer file's URL.
document.addEventListener("click", event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.defaultPrevented) return;
  event.preventDefault();
  const section = element(link.getAttribute("href").slice(1));
  if (!section || section.closest("[hidden]")) return;
  if (section.tagName === "DETAILS") section.open = true;
  scrollToReplaySection(section);
  if (section.tabIndex === -1) section.focus({ preventScroll: true });
});
window.showReplay = (state, reveal, next) => {
  // Destination jumps must leave in-progress decisions and review selections alone.
  if (!reveal) {
    closeReview();
    element("status").textContent = "";
    needsRefresh = false;
    if (state.role === "instructor") setWorkbookOpen(false);
    render(state);
    if (state.role === "team") menu.textContent = "Menu";
    element("sign-out").hidden = true;
    for (const button of element("teams").querySelectorAll("button")) button.hidden = true;
    if (next?.action === "submit") {
      const decision = next.body.decision;
      for (const input of inputs) input.value = decision[input.name];
      element("training-focus").value = decision.trainingFocus ?? "";
      element("training-direction").value = decision.trainingDirection ?? "";
      element("transfer-shifts").value = decision.transferShifts ?? 0;
      if (element("freeze-action")) element("freeze-action").value = decision.freezeAction ?? "";
      updateTrainingControls(state);
      displaySpend(state.budget);
    }
    if (next?.action === "publish" && next.body.nextIssue) {
      const issue = next.body.nextIssue;
      element("next-issue").value = issue.kind;
      element("shortage-cell").value = issue.cell ?? "";
      showIssueControls(state);
    }
  }
  if (reveal === "results" && state.role === "instructor") setWorkbookOpen(false);
  if (reveal === "workbook" && state.role === "instructor") {
    setWorkbookOpen(true);
    scrollToReplaySection(workbookSection);
  }
  if (reveal === "results" && state.role === "team" && state.rounds.length) {
    visitTeamSection(element("team-trends"));
  }
  if (reveal === "debrief" && state.role === "instructor") {
    setWorkbookOpen(false);
    scrollToReplaySection(element("debrief-heading"));
    element("debrief-heading").focus({ preventScroll: true });
  }
};
window.leaveWorkbook = () => setWorkbookOpen(false);
if (window.name === "instructor") {
  // Keep the pilot's internal link references intact, but expose only the outer actions.
  nav.hidden = true;
  window.returnToControl = () => {
    if (!credential || snapshot?.role !== "instructor" || snapshot.phase === "setup") return;
    setWorkbookOpen(false);
    const control = element("instructor");
    scrollToReplaySection(control);
    control.focus({ preventScroll: true });
  };
  new MutationObserver(() => parent.syncReturn()).observe(workbookSection, { attributes: true, attributeFilter: ["hidden"] });
} else {
  // Use the same disclosure control and handlers, even with the compact menu closed.
  nav.prepend(sectionButton);
  document.querySelector(".masthead").before(nav);
}
parent.replayReady(window.name);
`));
  const themeTag = '<script src="/pilot-theme.js"></script>';
  if (!app.includes(themeTag)) throw new Error("The offline adapter requires the pilot appearance script.");
  const frameHtml = app
    .replace('<button type="button" id="workbook-return" hidden>Return to Session Control</button>', '')
    .replace(themeTag, () => `<script>${theme}</script>`)
    .replace('<link rel="stylesheet" href="/pilot.css">', `<style>${css}
@media screen {
  .session-nav.team-nav {
    grid-template-columns: auto auto minmax(0, 1fr) auto;
    padding-block: .375rem;
  }
  .team-nav #team-sections { margin: 0; }
  .team-nav button:focus-visible { outline-offset: -4px; }
  @media (width < 768px) {
    .session-nav.team-nav { grid-template-columns: auto minmax(0, 1fr) auto; }
    .team-nav #team-sections { grid-column: 1 / 3; }
    .team-nav #menu-toggle { grid-column: 3; }
    .team-nav :is(#menu-toggle, #team-sections) {
      min-width: 0;
      padding: .25rem .375rem;
      overflow-wrap: anywhere;
      line-height: 1.2;
    }
  }
}
</style>`)
    .replace('<script type="module" src="/pilot-view.js"></script>', "")
    .replace("</body>", `<script>
window.fetch = async (url, options) => {
  const result = parent.replayRequest(window.name, url, options);
  return new Response(JSON.stringify(result.body), { status: result.status });
};
</script><script type="module" src="${appModule}"></script></body>`);
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>QualityEdge · Sprint 024 offline replay</title>
<script>${theme}</script>
<style>
:root {
  --canvas:#f3f6fb; --card:#fff; --raised:#e5effc; --text:#10243e; --muted:#435671;
  --line:#64748b; --focus:#0755b5; --primary:#1255c5;
  color:var(--text); background:var(--canvas); font:1rem/1.5 system-ui,sans-serif;
}
:root[data-theme="dark"] {
  --canvas:#0b1424; --card:#152238; --raised:#203552; --text:#f1f5fc; --muted:#b8c9df;
  --line:#8297b4; --focus:#52d8ff; --primary:#1658cb;
}
* { box-sizing:border-box }
body { margin:0; overflow-wrap:anywhere }
header { padding:1rem clamp(1rem,3vw,2.5rem); background:#102b54; color:white }
h1 { margin:0; font-size:clamp(1.5rem,2.5vw,2rem) }
p { margin:.5rem 0 0; max-width:72ch }
main { padding:1rem clamp(.75rem,2vw,1.75rem) 2rem }
button, select {
  font:inherit; min-height:2.75rem; padding:.5rem .75rem; max-width:100%;
  border:1px solid var(--line); border-radius:.5rem; background:var(--card);
  color:var(--text); font-weight:600; cursor:pointer;
}
button:disabled { background:var(--raised); color:var(--muted); cursor:default }
button:focus-visible, select:focus-visible { outline:3px solid var(--focus); outline-offset:2px }
button:enabled:hover { border-color:var(--focus); text-decoration:underline }
.toolbar, .jump, .toolbar label { display:flex; align-items:center; flex-wrap:wrap; gap:.5rem }
.toolbar label { margin-left:auto }
#next:enabled { background:var(--primary); color:white; border-color:var(--focus) }
.status { padding:.75rem 1rem; background:var(--raised); border-radius:.75rem; margin:.75rem 0 }
.status strong { display:block; font-variant-numeric:tabular-nums }
.board { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:.75rem; margin-top:.75rem }
.board.focused { grid-template-columns:minmax(0,1fr) }
.pane { min-width:0; border:1px solid var(--line); border-radius:.75rem; overflow:hidden; background:var(--card) }
.pane h2 { font-size:1rem; margin:0; padding:.5rem .75rem; background:#1b416f; color:white }
iframe { width:100%; height:75vh; min-height:30rem; border:0; display:block; background:var(--canvas) }
footer { max-width:72rem; color:var(--muted); padding-top:1rem; font-size:.875rem }
[hidden] { display:none!important }
@media(max-width:1050px) {
  .board { grid-template-columns:minmax(0,1fr) }
  .toolbar label { margin-left:0 }
}
@media screen {
  .jump {
    position: sticky; top: 0; z-index: 5; padding: .5rem;
    background: var(--card); border-block: 1px solid var(--line);
  }
  #return-control:enabled { background: var(--primary); color: white }
  .jump button { flex: 1 1 12rem }
  @media (max-height: 32rem) { iframe { height: 60dvh; min-height: 0 } }
  :root { scroll-padding-top: var(--jump-height, 0px) }
  iframe { min-height: 0; max-height: max(50dvh, 100dvh - var(--jump-height, 0px) - 3rem) }
  @media (max-width: 62rem), (max-height: 32rem) {
    .jump { display: contents }
    .jump button { width: 100%; margin-bottom: .5rem }
    #return-control:enabled { position: sticky; top: 0; z-index: 5; box-shadow: 0 0 0 4px var(--card) }
    #return-control:focus-visible { outline-offset: -5px; outline-color: white }
  }
}
@media print {
  .jump, .toolbar, footer { display:none }
  .board { display:block }
  .pane { break-before:page; border:0 }
  iframe { height:90vh; min-height:0 }
  :root[data-theme] { color-scheme:light; --canvas:white; --card:white; --text:black; --muted:black; --raised:white }
  header, .pane h2 { background:white; color:black }
}
</style>
</head>
<body>
<header><h1>QualityEdge · Sprint 024 offline replay</h1><p>Choose a complexity and length in Instructor Setup. Follow the scripted decisions and calculated results.</p></header>
<main>
  <div class="toolbar" role="group" aria-label="Replay controls">
    <strong>Replay controls</strong>
    <button id="back" type="button" disabled>Previous step</button>
    <button id="next" type="button" disabled>Next step</button>
    <button id="restart" type="button" disabled>Restart</button>
    <label>Appearance
      <select id="appearance"><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select>
    </label>
    <label for="focus-view">Views</label>
    <select id="focus-view"><option value="all">Full view · All three roles</option><option value="instructor">Instructor</option><option value="a">Team A · Cedar</option><option value="b">Team B · Maple</option></select>
  </div>
  <div class="status" role="status"><strong id="position"></strong><span id="story">Loading the offline session…</span></div>
  <div class="jump" role="group" aria-label="Replay destinations">
    <button id="workbook-jump" type="button" disabled>Show Instructor Workbook</button>
    <button id="return-control" type="button" disabled>Return to Session Control</button>
    <button id="team-results" type="button" disabled>Show latest team results</button>
    <button id="final-debrief" type="button" disabled>Show Final Debrief</button>
  </div>
  <div id="board" class="board" data-view="all">
    <section class="pane"><h2>Instructor</h2><iframe name="instructor" title="Instructor pilot view"></iframe></section>
    <section class="pane"><h2>Team A · Cedar</h2><iframe name="a" title="Team Cedar pilot view"></iframe></section>
    <section class="pane"><h2>Team B · Maple</h2><iframe name="b" title="Team Maple pilot view"></iframe></section>
  </div>
  <footer>The replay uses recorded decisions and results calculated by the pilot. Use Next step to follow the recorded decisions. No server or sign-in is required. The workbook contains synthetic examples.</footer>
</main>
<script type="application/json" id="offline-data">${dataJson({ replays, frameHtml, workbook })}</script>
<script>
const { replays, frameHtml, workbook } = JSON.parse(document.getElementById("offline-data").textContent);
const get = (id) => document.getElementById(id);
const frames = [...document.querySelectorAll("iframe")];
const ready = new Set();
let replay = replays["professional-6"];
let step = 0;

const instructor = frames[0];
const returnButton = get("return-control");
let reviewingDebrief = false;
window.syncReturn = () => {
  const workbook = instructor.contentDocument.getElementById("instructor-workbook");
  returnButton.disabled = !step || instructor.parentElement.hidden || !workbook || (workbook.hidden && !reviewingDebrief);
  measureStrip();
};
function measureStrip() {
  const strip = returnButton.parentElement;
  const inset = strip.offsetHeight || (returnButton.disabled ? 0 : returnButton.offsetHeight);
  document.documentElement.style.setProperty("--jump-height", (inset + 8) + "px");
}
const stripObserver = new ResizeObserver(measureStrip);
stripObserver.observe(returnButton.parentElement);
stripObserver.observe(returnButton);
function revealPane(frame) {
  measureStrip();
  frame.parentElement.scrollIntoView({ block: "start" });
}
returnButton.onclick = () => {
  if (returnButton.disabled) return;
  reviewingDebrief = false;
  instructor.contentWindow.returnToControl();
  syncReturn();
  revealPane(instructor);
};
function draw(reveal = "") {
  reviewingDebrief = reveal === "debrief";
  const record = replay.records[step];
  for (const frame of frames) {
    const next = record.next?.role === frame.name ? record.next : null;
    frame.contentWindow.showReplay(replay.states[record.snapshots[frame.name]], reveal, next);
  }
  get("position").textContent = "Step " + (step + 1) + " of " + replay.records.length;
  const state = replay.states[record.snapshots.instructor];
  const phase = state.phase === "setup" ? "Setup" : state.phase === "complete" ? "Session complete"
    : "Q" + state.quarter + (state.phase === "resolved" ? " · Resolved privately" : " · Open for decisions");
  get("position").textContent += " · " + phase;
  get("story").textContent = record.next ? "Next action · " + record.message : "All quarters published. No further actions.";
  syncReturn();
  if (reveal) revealPane(reveal === "results" ? frames[get("focus-view").value === "b" ? 2 : 1] : instructor);
  get("back").disabled = step === 0;
  get("next").disabled = !record.next;
  get("restart").disabled = step === 0;
  get("team-results").disabled = !replay.states[record.snapshots.a].rounds?.length;
  get("final-debrief").disabled = !!record.next;
  get("workbook-jump").disabled = step === 0;
}

function focusView(value) {
  if (value !== get("board").dataset.view) {
    instructor.contentWindow.leaveWorkbook?.();
    reviewingDebrief = false;
    get("board").dataset.view = value;
  }
  document.querySelector(".jump").hidden = value === "a" || value === "b";
  get("focus-view").value = value;
  get("board").classList.toggle("focused", value !== "all");
  frames.forEach(frame => { frame.parentElement.hidden = value !== "all" && frame.name !== value; });
  syncReturn();
}
get("focus-view").addEventListener("input", event => focusView(event.target.value));
get("focus-view").addEventListener("change", event => focusView(event.target.value));
get("back").onclick = () => { if (step > 0) { step--; draw(); } };
get("restart").onclick = () => { step = 0; draw(); };
get("next").onclick = () => {
  if (step === 0) {
    frames[0].contentDocument.getElementById("setup-form").requestSubmit();
  } else if (replay.records[step].next) {
    step++;
    draw();
  }
};
get("team-results").onclick = () => { if (get("focus-view").value === "instructor") focusView("all"); draw("results"); };
get("workbook-jump").onclick = () => draw("workbook");
get("final-debrief").onclick = () => draw("debrief");

window.replayReady = (role) => {
  ready.add(role);
  if (ready.size === frames.length) draw();
};
window.replayRequest = (role, url, options) => {
  const response = (status, body) => ({ status, body });
  if (url === "/api/workbook") return role === "instructor" ? response(200, workbook) : response(403, {});
  if (url === "/api/session") return response(200, replay.states[replay.records[step].snapshots[role]]);
  const action = url.slice("/api/".length);
  const body = JSON.parse(options.body);
  const next = replay.records[step].next;
  if (action === "start" && role === "instructor" && step === 0) {
    const selected = replays[body.complexity + "-" + body.quarterCount];
    if (!selected) return response(400, { error: "invalid-setup" });
    replay = selected;
  } else {
    if (next?.action !== action || next.role !== role) {
      return response(409, { error: "quarter-unavailable" });
    }
    const matches = Object.keys(next.body).every(key => {
      if (typeof next.body[key] !== "object") return body[key] === next.body[key];
      if (!body[key]) return false;
      return Object.keys(next.body[key]).every(field => body[key][field] === next.body[key][field]);
    });
    if (!matches) {
      get("story").textContent = "Choice differs from the recording. Use Next step to apply the recorded choice. " + replay.records[step].message;
      return response(409, { error: "quarter-unavailable" });
    }
  }
  step++;
  draw();
  return response(200, replay.states[replay.records[step].snapshots[role]]);
};
frames.forEach(frame => { frame.srcdoc = frameHtml; });
</script>
</body></html>
`;
  await writeFile(new URL("docs/demo/qualityedge-sprint-024-offline.html", root), html);
} finally {
  await rm(directory, { recursive: true, force: true });
}
