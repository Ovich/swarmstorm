import { createRequire as __swarmRequire } from "node:module"; const require = __swarmRequire(import.meta.url);
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
  get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
}) : x)(function(x) {
  if (typeof require !== "undefined") return require.apply(this, arguments);
  throw Error('Dynamic require of "' + x + '" is not supported');
});
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __commonJS = (cb, mod) => function __require2() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __export = (target, all2) => {
  for (var name in all2)
    __defProp(target, name, { get: all2[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// src/host/home.ts
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
function serverStateFile(dataRoot) {
  return path.join(dataRoot, "swarm-server.json");
}
function serverLogFile(dataRoot) {
  return path.join(dataRoot, "swarm-server.log");
}
function serverStartLock(dataRoot) {
  return path.join(dataRoot, "swarm-server.lock");
}
var HOME_FROM_ENV, NEW_HOME, OLD_HOME, DATA_ROOT;
var init_home = __esm({
  "src/host/home.ts"() {
    "use strict";
    HOME_FROM_ENV = process.env.SWARMSTORM_HOME ?? process.env.CHARRETTE_HOME;
    NEW_HOME = path.join(os.homedir(), "swarmstorm_appdata");
    OLD_HOME = path.join(os.homedir(), "charrette_appdata");
    DATA_ROOT = HOME_FROM_ENV ? path.resolve(HOME_FROM_ENV) : !fs.existsSync(NEW_HOME) && fs.existsSync(OLD_HOME) ? OLD_HOME : NEW_HOME;
  }
});

// src/host/proc.ts
import { spawn, spawnSync } from "node:child_process";
function hiddenSpawnSync(command, args, options = {}) {
  return spawnSync(command, args, { ...options, windowsHide: true });
}
function isAlive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return e.code === "EPERM";
  }
}
var hiddenSpawn;
var init_proc = __esm({
  "src/host/proc.ts"() {
    "use strict";
    hiddenSpawn = (command, args, options = {}) => spawn(command, args, { ...options, windowsHide: true });
  }
});

// src/contract/wire.ts
import fs2 from "node:fs";
import path2 from "node:path";
function encode(f) {
  return JSON.stringify(f);
}
function decode(text) {
  const f = JSON.parse(text);
  const type = f && typeof f === "object" ? f.type : void 0;
  if (typeof type !== "string" || !FRAME_TYPES.has(type)) throw new Error(`unknown frame type: ${String(type)}`);
  return f;
}
function sourceRelease(entry2) {
  for (let dir = path2.dirname(entry2); ; dir = path2.dirname(dir)) {
    try {
      const declared = JSON.parse(fs2.readFileSync(path2.join(dir, ".claude-plugin", "plugin.json"), "utf8")).version;
      if (typeof declared === "string") return declared;
    } catch {
    }
    if (path2.dirname(dir) === dir) return "0.0.0";
  }
}
function boardVersion(entry2) {
  if (entry2 === void 0) return ownVersion ??= boardVersion(process.argv[1] ?? "");
  const file = path2.resolve(entry2);
  let v = versionsByEntry.get(file);
  if (v === void 0) {
    const built = path2.join(path2.dirname(file), "dist-cli", BUILT_VERSION_FILE);
    if (fs2.existsSync(built)) {
      const { wire, release } = JSON.parse(fs2.readFileSync(built, "utf8"));
      v = `${wire}/${release}`;
    } else v = `${WIRE_MAJOR}/${sourceRelease(file)}`;
    versionsByEntry.set(file, v);
  }
  return v;
}
function compareReleases(a, b) {
  const [coreA, preA = ""] = a.split("-", 2);
  const [coreB, preB = ""] = b.split("-", 2);
  const partsA = coreA.split(".").map(Number);
  const partsB = coreB.split(".").map(Number);
  for (let i = 0; i < Math.max(partsA.length, partsB.length); i++) {
    const d = (partsA[i] || 0) - (partsB[i] || 0);
    if (d) return Math.sign(d);
  }
  if (preA === preB) return 0;
  if (!preA || !preB) return preA ? -1 : 1;
  return preA < preB ? -1 : 1;
}
function meet(server, client) {
  const [serverMajor, serverRelease] = server.split("/", 2);
  const [clientMajor, clientRelease] = client.split("/", 2);
  if (!clientRelease) return "other contract";
  if (!serverRelease) return "server older";
  if (serverMajor !== clientMajor) return "other contract";
  const order = compareReleases(serverRelease, clientRelease);
  return order === 0 ? "same" : order > 0 ? "server newer" : "server older";
}
function readServerState(dataRoot) {
  try {
    const s = JSON.parse(fs2.readFileSync(serverStateFile(dataRoot), "utf8"));
    return Number.isInteger(s.pid) && Number.isInteger(s.port) ? s : null;
  } catch {
    return null;
  }
}
function serverLockHolder(dataRoot) {
  try {
    const pid = Number(fs2.readFileSync(serverStartLock(dataRoot), "utf8").trim());
    return Number.isInteger(pid) && pid > 0 ? pid : null;
  } catch {
    return null;
  }
}
function liveStartLockHolder(dataRoot) {
  const holder = serverLockHolder(dataRoot);
  if (holder === null || !isAlive(holder)) return null;
  try {
    if (JSON.parse(fs2.readFileSync(serverStateFile(dataRoot), "utf8")).pid === holder) return holder;
  } catch {
  }
  try {
    return Date.now() - fs2.statSync(serverStartLock(dataRoot)).mtimeMs < START_LOCK_GRACE_MS ? holder : null;
  } catch {
    return null;
  }
}
var RPC_METHODS, ORCHESTRATORS_GROUP, FRAME_TYPES, WIRE_MAJOR, BUILT_VERSION_FILE, versionsByEntry, ownVersion, serves, BoardContractMismatch, HEARTBEAT_MS, SERVER_STARTER_ENV, START_LOCK_GRACE_MS;
var init_wire = __esm({
  "src/contract/wire.ts"() {
    "use strict";
    init_home();
    init_proc();
    RPC_METHODS = [
      "openRun",
      "addSeat",
      "closeRun",
      "reopenRun",
      "phase",
      "currentPhase",
      "showPhase",
      "pause",
      "resume",
      "pausedOf",
      "done",
      "phaseProgress",
      "lastActivity",
      "owedPhase",
      "idle",
      "unreadMentions",
      "runs",
      "packCall",
      "join",
      "participant",
      "identify",
      "setDoing",
      "end",
      "roster",
      "endedMembers",
      "owingMembers",
      "heldBy",
      "post",
      "endorse",
      "deliverMentions",
      "wait",
      "repos",
      "snapshot",
      "composition",
      "phases",
      "thread",
      "message"
    ];
    ORCHESTRATORS_GROUP = "orchestrators";
    FRAME_TYPES = /* @__PURE__ */ new Set(["hello", "call", "cancel", "activity", "changes", "beat", "bye", "subscribe", "welcome", "result", "refused", "changed"]);
    WIRE_MAJOR = 1;
    BUILT_VERSION_FILE = "version.json";
    versionsByEntry = /* @__PURE__ */ new Map();
    serves = (server, client) => {
      const meeting = meet(server, client);
      return meeting === "same" || meeting === "server newer";
    };
    BoardContractMismatch = class extends Error {
      serverVersion;
      clientVersion;
      constructor(serverVersion, clientVersion) {
        super(`swarm: the board server runs ${serverVersion}, this swarm ${clientVersion}: another wire contract`);
        this.serverVersion = serverVersion;
        this.clientVersion = clientVersion;
      }
    };
    HEARTBEAT_MS = 5 * 1e3;
    SERVER_STARTER_ENV = "SWARM_SERVER_STARTER";
    START_LOCK_GRACE_MS = 15e3;
  }
});

// src/host/git.ts
function refArg(value, what) {
  if (value.startsWith("-")) throw new Error(`${what} cannot start with "-": ${value}`);
  return value;
}
function branchBase(worktree, onto) {
  if (gitAnswer(worktree, "symbolic-ref", "-q", "HEAD").status !== 0) return null;
  const base = gitAnswer(worktree, "merge-base", "--end-of-options", "HEAD", onto);
  return base.status === 0 ? base.stdout.trim() : null;
}
function changedSet(worktree, onto, base = branchBase(worktree, onto)) {
  if (!base) return null;
  const status = gitAnswer(worktree, "--no-optional-locks", "status", "--porcelain=v2", "-z", "--untracked-files=all");
  const diff = gitAnswer(worktree, "diff", "--name-status", "-z", "--find-renames", "--end-of-options", base, "HEAD");
  if (status.status !== 0 || diff.status !== 0) return null;
  const set = /* @__PURE__ */ new Set();
  const records = status.stdout.split("\0");
  for (let i = 0; i < records.length; i++) {
    const r = records[i];
    if (r.startsWith("1 ")) set.add(r.split(" ").slice(8).join(" "));
    else if (r.startsWith("2 ")) {
      set.add(r.split(" ").slice(9).join(" "));
      set.add(records[++i]);
    } else if (r.startsWith("u ")) set.add(r.split(" ").slice(10).join(" "));
    else if (r.startsWith("? ")) set.add(r.slice(2));
  }
  const fields = diff.stdout.split("\0").filter(Boolean);
  for (let i = 0; i < fields.length; i++) {
    const two = fields[i].startsWith("R") || fields[i].startsWith("C");
    set.add(fields[i + 1]);
    if (two) set.add(fields[i + 2]);
    i += two ? 2 : 1;
  }
  return [...set].filter(Boolean).map((p) => p.split("\\").join("/")).sort();
}
var gitAnswer, git, worktreeHolding, baseAt, baseRef;
var init_git = __esm({
  "src/host/git.ts"() {
    "use strict";
    init_proc();
    gitAnswer = (cwd, ...argv) => {
      const r = hiddenSpawnSync("git", argv, { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
      return { status: r.error ? null : r.status, stdout: r.stdout ?? "" };
    };
    git = (cwd, ...argv) => {
      const r = gitAnswer(cwd, ...argv);
      return r.status === 0 ? r.stdout.trim() : null;
    };
    worktreeHolding = (cwd, branch) => {
      const list = git(cwd, "worktree", "list", "--porcelain");
      if (!list) return null;
      const ref = branch.startsWith("refs/") ? branch : `refs/heads/${branch}`;
      let at = null;
      for (const line of list.split(/\r?\n/)) {
        if (line.startsWith("worktree ")) at = line.slice("worktree ".length);
        else if (line === `branch ${ref}`) return at;
      }
      return null;
    };
    baseAt = (cwd) => {
      const head = git(cwd, "rev-parse", "--verify", "-q", "HEAD");
      return head && (git(cwd, "symbolic-ref", "--short", "-q", "HEAD") ?? head);
    };
    baseRef = (cwd, base) => {
      for (const ref of [`refs/heads/${base}`, `refs/remotes/origin/${base}`]) if (git(cwd, "rev-parse", "--verify", "-q", "--end-of-options", ref) !== null) return ref;
      return base;
    };
  }
});

// src/host/links.ts
import fs3 from "node:fs";
import path3 from "node:path";
function linkPidFile(dataRoot, run2, member) {
  return path3.join(dataRoot, "links", `${run2}-${member.replace(/[^A-Za-z0-9_-]/g, "_")}.pid`);
}
function commandLine(pid) {
  if (!isProcessId(pid)) return null;
  const r = process.platform === "win32" ? hiddenSpawnSync("powershell", ["-NoProfile", "-NonInteractive", "-Command", `(Get-CimInstance Win32_Process -Filter "ProcessId=${pid}").CommandLine`], { encoding: "utf8", windowsHide: true }) : hiddenSpawnSync("ps", ["-o", "args=", "-p", String(pid)], { encoding: "utf8" });
  return (r.stdout ?? "").trim() || null;
}
function stopLinks(runId, members) {
  const pids = [];
  for (const member of members) {
    const file = linkPidFile(DATA_ROOT, runId, member);
    let pid;
    try {
      pid = Number(fs3.readFileSync(file, "utf8").trim());
    } catch {
      continue;
    }
    if (isProcessId(pid) && pid !== process.pid && isAlive(pid) && /\slink(\s|$)/.test(commandLine(pid) ?? "")) pids.push(pid);
    try {
      fs3.rmSync(file);
    } catch {
    }
  }
  const pauseSync = (ms) => hiddenSpawnSync(process.execPath, ["-e", `setTimeout(()=>{},${ms})`]);
  for (const end = Date.now() + OWN_EXIT_GRACE_MS; Date.now() < end && pids.some(isAlive); ) pauseSync(100);
  const left = pids.filter(isAlive);
  for (const pid of left) {
    try {
      process.kill(pid);
    } catch {
    }
  }
  for (let i = 0; i < 40 && left.some(isAlive); i++) pauseSync(50);
}
var isProcessId, OWN_EXIT_GRACE_MS;
var init_links = __esm({
  "src/host/links.ts"() {
    "use strict";
    init_home();
    init_proc();
    isProcessId = (pid) => typeof pid === "number" && Number.isInteger(pid) && pid > 0;
    OWN_EXIT_GRACE_MS = 3e3;
  }
});

// src/contract/code.ts
var CODE_EVENTS, MERGE_LOCK;
var init_code = __esm({
  "src/contract/code.ts"() {
    "use strict";
    CODE_EVENTS = {
      merged: { name: "merged", lands: true },
      // a write outside the writer's claim on a path another holds (D10); mentions: the holder, then the writer
      // posted in the writer's name, it reaches the writer too (v1-7)
      flag: { name: "flag", toAuthor: true }
    };
    MERGE_LOCK = "merge-lock";
  }
});

// src/contract/events.ts
function eventOf(m) {
  if (m.event && isEvent(m.event)) return m.event;
  return m.kind === "agreement" || m.kind === "endorsement" || m.kind === "urgent" ? m.kind : null;
}
function mentions(m, me) {
  return m.mentions.includes(me.name) || m.mentions.includes(`${me.plan}/*`);
}
function wakes(m, me) {
  if (m.from === me.name && !(m.event && isEvent(m.event) && eventDef(m.event).toAuthor)) return false;
  if (mentions(m, me)) return true;
  const e = eventOf(m);
  return !!e && !!eventDef(e).always;
}
var FOREGROUND_WAIT_MS, EVENTS, CORE_AWAITED, isAwaitedCause, landingEvents, awaitedLine, all, allEvents, isEvent, alwaysEventNames, eventDef, toAuthorEventNames;
var init_events = __esm({
  "src/contract/events.ts"() {
    "use strict";
    init_code();
    FOREGROUND_WAIT_MS = 15e4;
    EVENTS = {
      // a seat backs another member's agreement (D36): the answer module tells a seat to back it
      agreement: { name: "agreement" },
      endorsement: { name: "endorsement" },
      joined: { name: "joined" },
      ended: { name: "ended" },
      // when a run opens: its kind, group and title (D69)
      opened: { name: "opened" },
      // a close by the orchestrator, or the board's own archive of a run idle a day (its body says which)
      closed: { name: "closed" },
      // a closed run taken back up by its orchestrator (`reopen`): its members rejoin their seats
      reopened: { name: "reopened" },
      urgent: { name: "urgent", always: true },
      // the orchestrator opens a phase (`phase <name> <text>`), the current one ending with it: a separator on the thread;
      // it mentions `<group>/*`, so its own run's members wake and no other's, whatever the run's kind; a member
      // runs `done <name>` when its part is in
      phase: { name: "phase" },
      // the orchestrator pauses its run (`pause [text]`): mentions `<group>/*`, every member stops and waits for the resume
      pause: { name: "pause" },
      // the orchestrator lifts the pause (`resume [text]`), its message in the body: every member continues
      resume: { name: "resume" },
      // a member finished the current phase (`done <name>`); mentions the orchestrator
      done: { name: "done" },
      // every member of the run is done with the current phase: one event to the orchestrator
      "all-done": { name: "all-done" },
      // simple-states: `stopped <group>`: no member's tokens moved for the run's stall window; to the orchestrator alone,
      // once per still spell, never while paused
      stopped: { name: "stopped", toAuthor: true },
      // the merge lock freed from a lost holder (D59); mentions each waiter
      unlocked: { name: "unlocked", toAuthor: true },
      // idea 4: a member killed by name, pattern or port; to the orchestrator alone
      breach: { name: "breach", toAuthor: true },
      // a member whose agent finished without end, or whose link is lost (D12, board-split D36); to the orchestrator alone
      lost: { name: "lost", toAuthor: true },
      // the run's composition changed (D4): `+ w4 worker (the app)`, `- w2 lost`, `+ w2 back`; on the thread, waking none
      composition: { name: "composition" },
      // every declared seat has a member (D5): to the orchestrator, which opens the first phase or posts the tasks on it
      "all-joined": { name: "all-joined" },
      // board-fixes#D4: a seat a task waits on (`post --after`) merged, finished its part or left; to the task's seat alone,
      // once per awaited seat, posted in the awaited seat's name
      awaited: { name: "awaited" }
    };
    CORE_AWAITED = ["done", "ended", "lost"];
    isAwaitedCause = (e) => CORE_AWAITED.includes(e) || isEvent(e) && !!eventDef(e).lands;
    landingEvents = () => Object.values(allEvents()).filter((d) => d.lands).map((d) => d.name);
    awaitedLine = (seat, what, nth, of) => `${seat} ${what} (${nth} of ${of} you wait on)`;
    all = null;
    allEvents = () => all ??= { ...EVENTS, ...CODE_EVENTS };
    isEvent = (s) => Object.hasOwn(allEvents(), s);
    alwaysEventNames = () => Object.entries(allEvents()).filter(([, d]) => d.always).map(([name]) => name);
    eventDef = (name) => allEvents()[name];
    toAuthorEventNames = () => Object.values(allEvents()).filter((d) => d.toAuthor).map((d) => d.name);
  }
});

// src/contract/kinds.ts
function profileOf(kind) {
  const profile = PROFILES[kind];
  if (!profile || !Object.hasOwn(PROFILES, kind)) throw new Error(`unknown kind ${kind}: the kinds are ${Object.keys(PROFILES).join(", ")}`);
  return profile;
}
var PROFILES;
var init_kinds = __esm({
  "src/contract/kinds.ts"() {
    "use strict";
    PROFILES = {
      plan: { kind: "plan", member: "worker", wholeThread: false },
      brainstorm: { kind: "brainstorm", member: "seat", wholeThread: true },
      // a swarm without a plan (the `swarm` skill): workers in worktrees take tasks posted to them, as a plan's do slices
      task: { kind: "task", member: "worker", wholeThread: false }
    };
  }
});

// src/board/conversation/mentions.ts
function planCode(plan) {
  const words = plan.split(/[-_\s.]+/).filter((w) => w && !/^\d+$/.test(w));
  if (words.length === 0) return plan.slice(0, 2).toUpperCase();
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}
function parseMentions(body, senderPlan, plans, names) {
  const out = /* @__PURE__ */ new Set();
  for (const m of outsideCode(body).matchAll(MENTION)) {
    const token = m[1].replace(/[.\-]+$/, "");
    const named = names?.get(token.toLowerCase());
    if (named) {
      out.add(named);
    } else if (token.includes("/")) {
      const [plan, seat] = token.split("/");
      out.add(`${plan}/${seat === "all" ? "*" : seat}`);
    } else if (token.includes("\xB7")) {
      const [code, seat] = token.split("\xB7");
      for (const plan of plans) if (planCode(plan) === code.toUpperCase()) out.add(`${plan}/${seat === "all" ? "*" : seat}`);
    } else if (token === "swarm") {
      out.add(`${senderPlan}/*`);
    } else if (token === "all") {
      continue;
    } else if (isCodeShaped(token) && plansOfCode(token, plans).length) {
      for (const plan of plansOfCode(token, plans)) out.add(`${plan}/*`);
    } else {
      out.add(`${senderPlan}/${token}`);
    }
  }
  return [...out];
}
function unmatchedMentions(body, senderPlan, plans, names) {
  const handleOf = new Map([...names ?? /* @__PURE__ */ new Map()].map(([handle, member]) => [member, handle]));
  const members = /* @__PURE__ */ new Set([...handleOf.keys(), ...[senderPlan, ...plans].map((p) => `${p}/orchestrator`)]);
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const m of outsideCode(body).matchAll(MENTION)) {
    const token = m[1].replace(/[.\-]+$/, "");
    if (seen.has(token)) continue;
    seen.add(token);
    if (names?.has(token.toLowerCase())) continue;
    if (token === "all") {
      out.push({ name: token, closest: ["swarm"] });
      continue;
    }
    const targets = parseMentions(`@${token}`, senderPlan, plans, names);
    if (targets.length && targets.every((t) => t.endsWith("/*") || members.has(t))) continue;
    if (isCodeShaped(token)) {
      const codes = [...new Set(plans.map(planCode))];
      out.push({ name: token, closest: codes.sort((a, b) => editDistance(token.toUpperCase(), a) - editDistance(token.toUpperCase(), b)).slice(0, 3) });
      continue;
    }
    const wanted = token.split(/[/·]/).pop().toLowerCase();
    const gap = (member) => Math.min(editDistance(wanted, member.slice(member.lastIndexOf("/") + 1).toLowerCase()), editDistance(wanted, handleOf.get(member) ?? member));
    out.push({ name: token, closest: [...members].sort((a, b) => gap(a) - gap(b)).slice(0, 3) });
  }
  return out;
}
var isCodeShaped, plansOfCode, MENTION, outsideCode, nameHandle, editDistance, BOARD_AUTHOR;
var init_mentions = __esm({
  "src/board/conversation/mentions.ts"() {
    "use strict";
    isCodeShaped = (token) => /^[A-Za-z]{2}$/.test(token);
    plansOfCode = (code, plans) => plans.filter((plan) => planCode(plan) === code.toUpperCase());
    MENTION = /(?<![\w@])@([A-Za-z0-9][\w.\-]*(?:[\/·][A-Za-z0-9][\w.\-]*)?)/g;
    outsideCode = (body) => body.replace(/```[\s\S]*?(```|$)/g, " ").replace(/`[^`\n]*`/g, " ");
    nameHandle = (nick) => nick.replace(/\s+/g, "").toLowerCase();
    editDistance = (a, b) => {
      let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
      for (let i = 1; i <= a.length; i++) {
        const row = [i];
        for (let j = 1; j <= b.length; j++) row.push(Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)));
        prev = row;
      }
      return prev[b.length];
    };
    BOARD_AUTHOR = "swarm";
  }
});

// src/board/stall.ts
var STALL_MS_DEFAULT, stallMsFloor;
var init_stall = __esm({
  "src/board/stall.ts"() {
    "use strict";
    STALL_MS_DEFAULT = 10 * 60 * 1e3;
    stallMsFloor = () => Number(process.env.SWARM_STALL_FLOOR_MS) || STALL_MS_DEFAULT;
  }
});

// src/store/home.ts
import path7 from "node:path";
var HOME_OVERRIDE, SQLITE_PATH;
var init_home2 = __esm({
  "src/store/home.ts"() {
    "use strict";
    init_home();
    HOME_OVERRIDE = HOME_FROM_ENV && path7.resolve(HOME_FROM_ENV) !== NEW_HOME && process.env.SWARMSTORM_PRINT_HOME !== "0" ? DATA_ROOT : null;
    SQLITE_PATH = path7.join(DATA_ROOT, "swarm.sqlite");
  }
});

// src/store/changes.ts
function makeChanges(db, inTransaction) {
  const localWakers = /* @__PURE__ */ new Set();
  const touch = () => {
    for (const wake of [...localWakers]) queueMicrotask(wake);
  };
  let dirty = false;
  const listeners = /* @__PURE__ */ new Set();
  let watching = null;
  let versions = /* @__PURE__ */ new Map();
  const readVersions = () => new Map(db.prepare("SELECT repo, version FROM changes").all().map((r) => [String(r.repo), Number(r.version)]));
  return {
    bump(repo) {
      db.prepare("INSERT INTO changes (repo, version) VALUES (?, 1) ON CONFLICT (repo) DO UPDATE SET version = version + 1").run(repo);
      if (inTransaction()) dirty = true;
      else touch();
    },
    onLocal(fn) {
      localWakers.add(fn);
      return () => {
        localWakers.delete(fn);
      };
    },
    committed(ok) {
      if (dirty) {
        dirty = false;
        if (ok) touch();
      }
    },
    onChange(listener) {
      listeners.add(listener);
      if (!watching) {
        versions = readVersions();
        const check = () => {
          let next;
          try {
            next = readVersions();
          } catch {
            return;
          }
          const moved = [...next].filter(([repo, v]) => versions.get(repo) !== v).map(([repo]) => repo);
          versions = next;
          for (const repo of moved) for (const l of [...listeners]) l(repo);
        };
        localWakers.add(check);
        const poll = setInterval(check, WAIT_POLL_MS);
        poll.unref?.();
        watching = { close: () => (localWakers.delete(check), clearInterval(poll)) };
      }
      return () => {
        listeners.delete(listener);
        if (!listeners.size && watching) {
          watching.close();
          watching = null;
        }
      };
    },
    close() {
      watching?.close();
      watching = null;
      listeners.clear();
    }
  };
}
var WAIT_POLL_MS;
var init_changes = __esm({
  "src/store/changes.ts"() {
    "use strict";
    WAIT_POLL_MS = 1e3;
  }
});

// src/store/migrations.ts
var MIGRATIONS;
var init_migrations = __esm({
  "src/store/migrations.ts"() {
    "use strict";
    MIGRATIONS = ["CREATE TABLE IF NOT EXISTS runs (\n  id INTEGER PRIMARY KEY,\n  repo TEXT NOT NULL,\n  plan TEXT NOT NULL,\n  title TEXT NOT NULL,\n  state TEXT NOT NULL DEFAULT 'open',\n  opened_at TEXT NOT NULL,\n  closed_at TEXT,\n  link TEXT,\n  -- what kind of work a run is (D25)\n  kind TEXT NOT NULL DEFAULT 'plan',\n  -- 1 once the run's stale event is in main; any member call resets it (D19)\n  stale_flagged INTEGER NOT NULL DEFAULT 0,\n  -- set when prune removed the run's contents; the row stays so its id is never reused (D61): never listed\n  pruned_at TEXT,\n  -- the run's current phase, set by 'phase': its name and its text; null until one is opened\n  phase TEXT,\n  phase_text TEXT,\n  -- set by pause, the orchestrator's reason; null when the run is not paused\n  paused TEXT,\n  -- when resume last lifted a pause: the stall check counts silence from it, never through the pause\n  resumed_at TEXT,\n  -- the run's stall threshold, and the stalled events posted since a counter last moved\n  stall_ms INTEGER NOT NULL DEFAULT 600000,\n  protocol TEXT,\n  -- board-split#D28: the roles the run's orchestrator holds, a JSON array\n  authority TEXT,\n  -- the branch a run's members start from, recorded at open (its pack reads it)\n  base TEXT,\n  stall_posts INTEGER NOT NULL DEFAULT 0,\n  -- idea 2: a pause waiting on the person; the current phase's watched members (JSON ids); the phase a member was last shown\n  paused_person INTEGER NOT NULL DEFAULT 0,\n  phase_watch TEXT,\n  -- the seats the current phase is for ('phase --for', JSON ids); null: every member\n  phase_for TEXT,\n  -- board-split D49: when the current phase opened; a member owes it, and can stall on it, only from then\n  phase_at TEXT\n);\nCREATE TABLE IF NOT EXISTS seats (\n  run INTEGER NOT NULL,\n  id TEXT NOT NULL,\n  role TEXT,\n  area TEXT,\n  blockers TEXT NOT NULL DEFAULT '[]',\n  state TEXT NOT NULL DEFAULT 'ready',\n  ord INTEGER NOT NULL,\n  link TEXT,\n  PRIMARY KEY (run, id)\n);\nCREATE TABLE IF NOT EXISTS participants (\n  id INTEGER PRIMARY KEY,\n  run INTEGER NOT NULL,\n  seat TEXT NOT NULL,\n  place TEXT,\n  doing TEXT NOT NULL DEFAULT '',\n  files TEXT NOT NULL DEFAULT '[]',\n  since_seq INTEGER NOT NULL DEFAULT 0,\n  joined_at TEXT NOT NULL,\n  ended_at TEXT,\n  last_call TEXT,\n  calls INTEGER NOT NULL DEFAULT 0,\n  waiting INTEGER NOT NULL DEFAULT 0,\n  -- 1 while a 'wait --mentions' is pending: a listener, not a wait (D49)\n  listening INTEGER NOT NULL DEFAULT 0,\n  nick TEXT,\n  -- the member's pack and verify setting, chosen at join (board-split#D11, D22); pack_chosen 0 on an\n  -- orchestrator's row, read as its kind's default\n  pack TEXT,\n  verify INTEGER NOT NULL DEFAULT 0,\n  pack_chosen INTEGER NOT NULL DEFAULT 0,\n  -- moved by every 'wait' start: a pending wait whose number is no longer this one is superseded (D64)\n  wait_gen INTEGER NOT NULL DEFAULT 0,\n  -- 1 once an orchestrator's quiet event is posted; its next call posts back and resets it (D15)\n  -- the member's last post, done or doing (swarm-relay D36)\n  progress_at TEXT,\n  -- board-split D49: the member's last board call that is not a self-report (a post, 'doing', an endorsement): what a\n  -- stall is measured from out of a wait\n  board_call_at TEXT,\n  quiet_flagged INTEGER NOT NULL DEFAULT 0,\n  -- simple-states: whether the member owed the open phase when its link dropped (1/0); null while its link is up\n  dropped_owing INTEGER,\n  -- board-fixes#D5: when the member's doing text was set, and the last seq then; null on an orchestrator's row\n  doing_at TEXT,\n  doing_seq INTEGER,\n  phase_shown TEXT,\n  -- the member's 'wait --mentions' that returned empty on their hold, in a row: two while it owes nothing make it idle\n  empty_waits INTEGER NOT NULL DEFAULT 0,\n  idle_ended INTEGER NOT NULL DEFAULT 0,\n  -- S22 (board-split D25): when the seat's current member joined, a re-join included; joined_at keeps the seat's first\n  -- join. Null on a first join: read as joined_at\n  seated_at TEXT,\n  UNIQUE (run, seat)\n);\nCREATE TABLE IF NOT EXISTS messages (\n  seq INTEGER PRIMARY KEY AUTOINCREMENT,\n  repo TEXT NOT NULL,\n  author INTEGER NOT NULL,\n  body TEXT NOT NULL,\n  about TEXT,\n  kind TEXT NOT NULL DEFAULT 'msg',\n  mentions TEXT NOT NULL DEFAULT '[]',\n  at TEXT NOT NULL,\n  -- 1: written by the board itself in a member's name (a pack's notice), never a member's own word\n  by_board INTEGER NOT NULL DEFAULT 0,\n  -- a board event's data beside its text (D11)\n  meta TEXT,\n  -- a message's run (D31, plan D13): its author's run\n  run INTEGER,\n  endorses INTEGER,\n  -- the board event a message is (D59); null on plain posts\n  event TEXT,\n  -- board-fixes#D13: 1 on an orchestrator's task to one seat; the seats it waits on ('--after', JSON), null for none\n  task INTEGER NOT NULL DEFAULT 0,\n  after TEXT\n);\nCREATE INDEX IF NOT EXISTS messages_repo ON messages (repo, seq);\nCREATE TABLE IF NOT EXISTS deliveries (\n  participant INTEGER NOT NULL,\n  seq INTEGER NOT NULL,\n  -- board-split D54: when a message was delivered to its member, so a task's owing clock starts at its delivery\n  at TEXT,\n  PRIMARY KEY (participant, seq)\n);\n-- a version per project, moved by every write: what onChange compares (D39)\nCREATE TABLE IF NOT EXISTS changes (\n  repo TEXT PRIMARY KEY,\n  version INTEGER NOT NULL\n);\n-- one row per counted call, written by countCall in the verb's transaction (D25); deleted with its run\nCREATE TABLE IF NOT EXISTS call_log (participant INTEGER NOT NULL, at TEXT NOT NULL, verb TEXT NOT NULL);\nCREATE INDEX IF NOT EXISTS call_log_by_participant ON call_log (participant, at);\n-- the board's own settings: last-upkeep (D16)\nCREATE TABLE IF NOT EXISTS settings (name TEXT PRIMARY KEY, value TEXT NOT NULL);\n-- a member done with a phase, once per run, member and phase; a phase opened again clears its rows\nCREATE TABLE IF NOT EXISTS phase_done (run INTEGER NOT NULL, participant INTEGER NOT NULL, phase TEXT NOT NULL, at TEXT NOT NULL,\n  PRIMARY KEY (run, participant, phase));\n-- a member's transcript (member: its seat id, or orchestrator) and where its token counter stands\nCREATE TABLE IF NOT EXISTS transcripts (run INTEGER NOT NULL, member TEXT NOT NULL, path TEXT NOT NULL, adapter TEXT,\n  offset INTEGER NOT NULL DEFAULT 0, tokens INTEGER NOT NULL DEFAULT 0, readable INTEGER NOT NULL DEFAULT 0,\n  read_at TEXT, moved_at TEXT, PRIMARY KEY (run, member));\n-- the poller's readings, pruned past READINGS_KEPT_MS\nCREATE TABLE IF NOT EXISTS token_readings (run INTEGER NOT NULL, member TEXT NOT NULL, t TEXT NOT NULL, tokens INTEGER NOT NULL);\nCREATE INDEX IF NOT EXISTS token_readings_by_run ON token_readings (run, t);\n-- a liveness warning posted, once per member and condition (none, unreadable); a good read clears unreadable\nCREATE TABLE IF NOT EXISTS liveness_warned (run INTEGER NOT NULL, member TEXT NOT NULL, cond TEXT NOT NULL, PRIMARY KEY (run, member, cond));\n-- board-split D55: a member's lost or stalled episode: pending at its predicate's first tick, opened at the second\n-- (its alarm), closed when the predicate is false (recovered), or at end\nCREATE TABLE IF NOT EXISTS badge_episodes (run INTEGER NOT NULL, member TEXT NOT NULL, badge TEXT NOT NULL, pending_at INTEGER NOT NULL, opened_at INTEGER, closed_at INTEGER,\n  -- board-split D55 (amended, U-F27): since when an open episode's predicate reads false, its close pending\n  clearing_at INTEGER);\nCREATE INDEX IF NOT EXISTS badge_episodes_open ON badge_episodes (run, member, badge, closed_at);\n-- a member's latest activity, from its link's frames (swarm-relay D9);\nCREATE TABLE IF NOT EXISTS member_activity (\n  run INTEGER NOT NULL, member TEXT NOT NULL,\n  grew_at INTEGER, tokens INTEGER NOT NULL DEFAULT 0, context INTEGER,\n  open_tool TEXT, open_target TEXT, open_since INTEGER, last_tool TEXT,\n  finished INTEGER NOT NULL DEFAULT 0, at INTEGER NOT NULL,\n  open_wait INTEGER NOT NULL DEFAULT 0,\n  -- idea 1: the turn state, the last line, the awaited background task and the transcript's path, from the link\n  in_turn INTEGER,\n  last_line TEXT,\n  bg_target TEXT,\n  bg_since INTEGER,\n  bg_grew_at INTEGER,\n  transcript TEXT,\n  -- board-split D45: the open call's and the background task's own description and whole command, for the card's line\n  open_label TEXT,\n  open_command TEXT,\n  bg_label TEXT,\n  bg_command TEXT,\n  -- D4 (G16): the link's report of the member's background listener; null before the link reports it\n  listener_running INTEGER,\n  listener_ended_at INTEGER,\n  PRIMARY KEY (run, member));\n-- a member's link as the server last saw it: connected, else lost since lost_at (ms epoch); swarm-relay D37\nCREATE TABLE IF NOT EXISTS member_links (\n  run INTEGER NOT NULL, member TEXT NOT NULL, connected INTEGER NOT NULL, lost_at INTEGER,\n  -- board-split D55: a link's last heartbeat and its drop cause\n  seen_at INTEGER,\n  cause TEXT,\n  PRIMARY KEY (run, member));\n-- board-split D55: the board server's own facts (server_up_at, ms epoch)\nCREATE TABLE IF NOT EXISTS server_facts (name TEXT PRIMARY KEY, value INTEGER NOT NULL);\nCREATE INDEX IF NOT EXISTS messages_channel ON messages (repo, run, seq);\n-- board-fixes#D14: a run's own messages read by run alone (a member's open task, its stale doing, the tasks awaiting it),\n-- which messages_channel cannot serve without the repo: on a store of 16k messages each read was a full scan\nCREATE INDEX IF NOT EXISTS messages_run ON messages (run, seq);\n", "-- product-shape#D3: when the member's context size was read, the line's own time (ms epoch); a row that already held a\n-- size takes its last report's time\nALTER TABLE member_activity ADD COLUMN context_at INTEGER;\nUPDATE member_activity SET context_at = at WHERE context IS NOT NULL;\n"];
  }
});

// src/store/store.ts
import fs8 from "node:fs";
import path8 from "node:path";
async function openStore(dbPath) {
  process.removeAllListeners("warning");
  process.on("warning", (w) => {
    if (w.name !== "ExperimentalWarning") console.warn(w);
  });
  const { DatabaseSync } = await import("node:sqlite");
  fs8.mkdirSync(path8.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath, { timeout: 5e3 });
  const prepareAnew = db.prepare.bind(db);
  const prepared = /* @__PURE__ */ new Map();
  db.prepare = (sql) => prepared.get(sql) ?? prepared.set(sql, prepareAnew(sql)).get(sql);
  db.exec(`
    -- WAL: a write appends to the log and returns; NORMAL syncs the log at checkpoints, not at
    -- each commit, so a power cut may lose the last writes but never corrupts the store.
    -- A rollback journal synced every commit and capped the server near 800 writes a second.
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = NORMAL;
    -- Several CLI processes write, and aiview reads, concurrently; without a busy timeout a
    -- concurrent verb fails outright with SQLITE_BUSY.
    PRAGMA busy_timeout = 5000;
  `);
  let depth = 0;
  const changes = makeChanges(db, () => depth > 0);
  const tx = (fn) => {
    if (depth > 0) return fn();
    db.exec("BEGIN IMMEDIATE");
    depth++;
    let ok = false;
    try {
      const out = fn();
      db.exec("COMMIT");
      ok = true;
      return out;
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    } finally {
      depth--;
      changes.committed(ok);
    }
  };
  migrate(db);
  return {
    db,
    tx,
    now: () => (/* @__PURE__ */ new Date()).toISOString(),
    changes,
    close() {
      changes.close();
      db.close();
    }
  };
}
function migrate(db) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const { user_version: at } = db.prepare("PRAGMA user_version").get();
    for (const text of MIGRATIONS.slice(at)) db.exec(text);
    if (at < MIGRATIONS.length) db.exec(`PRAGMA user_version = ${MIGRATIONS.length}`);
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}
var init_store = __esm({
  "src/store/store.ts"() {
    "use strict";
    init_changes();
    init_migrations();
  }
});

// src/board/members/names.ts
function funnyName(taken, random = Math.random) {
  const used = new Set([...taken].map((t) => t.toLowerCase()));
  const pick = (xs) => xs[Math.floor(random() * xs.length) % xs.length];
  const free = ADJECTIVES.flatMap((a) => ANIMALS.map((b) => `${a} ${b}`)).filter((n) => !used.has(n.toLowerCase()));
  if (free.length) return pick(free);
  for (let i = 2; ; i++) {
    const n = `${pick(ADJECTIVES)} ${pick(ANIMALS)} ${i}`;
    if (!used.has(n.toLowerCase())) return n;
  }
}
var ADJECTIVES, ANIMALS;
var init_names = __esm({
  "src/board/members/names.ts"() {
    "use strict";
    ADJECTIVES = [
      "Sleepy",
      "Grumpy",
      "Brave",
      "Clumsy",
      "Dizzy",
      "Fuzzy",
      "Gentle",
      "Hasty",
      "Jolly",
      "Lucky",
      "Mighty",
      "Nimble",
      "Plucky",
      "Quiet",
      "Rusty",
      "Sneaky",
      "Tidy",
      "Witty",
      "Zesty",
      "Bouncy",
      "Cheeky",
      "Dapper",
      "Eager",
      "Fancy",
      "Giddy",
      "Humble",
      "Lofty",
      "Merry",
      "Peppy",
      "Snappy"
    ];
    ANIMALS = [
      "Otter",
      "Badger",
      "Walrus",
      "Penguin",
      "Llama",
      "Ferret",
      "Puffin",
      "Wombat",
      "Gecko",
      "Moose",
      "Panda",
      "Lemur",
      "Narwhal",
      "Hedgehog",
      "Koala",
      "Yak",
      "Toucan",
      "Beaver",
      "Platypus",
      "Raccoon",
      "Alpaca",
      "Bison",
      "Capybara",
      "Dingo",
      "Emu",
      "Flamingo",
      "Gibbon",
      "Heron",
      "Ibis",
      "Jackal"
    ];
  }
});

// src/host/trace.ts
import fs9 from "node:fs";
import path9 from "node:path";
function readTraceLevel(dataRoot) {
  try {
    const w = fs9.readFileSync(traceLevelFile(dataRoot), "utf8").trim();
    return TRACE_LEVELS.includes(w) ? w : "info";
  } catch {
    return "info";
  }
}
function writeTraceLevel(dataRoot, level) {
  fs9.mkdirSync(traceRoot(dataRoot), { recursive: true });
  fs9.writeFileSync(traceLevelFile(dataRoot), `${level}
`);
}
function makeTracer(dataRoot) {
  const root = traceRoot(dataRoot);
  let level = readTraceLevel(dataRoot);
  let stamp = -1;
  const levelNow = () => {
    let m = 0;
    try {
      m = fs9.statSync(traceLevelFile(dataRoot)).mtimeMs;
    } catch {
    }
    if (m !== stamp) {
      stamp = m;
      level = readTraceLevel(dataRoot);
    }
    return level;
  };
  const made = /* @__PURE__ */ new Set();
  const append = (file, line) => {
    try {
      const dir = path9.dirname(file);
      if (!made.has(dir)) {
        fs9.mkdirSync(dir, { recursive: true });
        made.add(dir);
      }
      fs9.appendFileSync(file, `${JSON.stringify(line)}
`);
    } catch {
    }
  };
  const dayOf = (d) => d.toISOString().slice(0, 10);
  const kv = (o) => Object.entries(o).filter(([, v]) => v !== null && v !== void 0).map(([k, v]) => `${k}=${typeof v === "string" && /[s"=]/.test(v) ? JSON.stringify(v) : typeof v === "object" ? JSON.stringify(v) : v}`).join(" ");
  const say = (sev, what, o) => {
    try {
      fs9.appendFileSync(serverLogFile(dataRoot), `${kv({ at: (/* @__PURE__ */ new Date()).toISOString(), level: sev, event: what, ...o })}
`);
    } catch {
    }
  };
  const secs = (ms) => typeof ms === "number" ? `${Math.round(ms / 1e3)}s` : null;
  const healthAt = /* @__PURE__ */ new Map();
  const warnedUnread = /* @__PURE__ */ new Map();
  const infoOf = (kind, f) => {
    if (kind === "server") say("info", "server", { action: f.action, pid: f.pid });
    else if (kind === "post" && typeof f.event === "string" && (INFO_EVENTS.has(f.event) || f.lands === true)) say("info", f.event, { run: f.run, member: f.author, seq: f.seq });
    else if (kind === "link" && f.up === false) say("info", "link-down", { run: f.run, member: f.member, cause: f.cause });
    else if (kind === "lock" && f.action === "granted")
      say(typeof f.waitedMs === "number" && f.waitedMs > LONG_WAIT_MS ? "warn" : "info", "lock-granted", { run: f.run, member: f.member, waited: secs(f.waitedMs), queue: f.waiting });
    else if (kind === "lock" && f.action === "released") say("info", "lock-released", { run: f.run, member: f.member, held: secs(f.heldMs), cause: f.cause, queue: f.waiting });
    else if (kind === "snapshot") {
      const run2 = Number(f.run);
      const members = f.members ?? [];
      for (const m of members) {
        const key = `${run2}/${m.seat}`;
        if (m.unread >= MANY_UNREAD && m.unread !== warnedUnread.get(key)) say("warn", "unread", { run: run2, seat: m.seat, unread: m.unread, state: m.state });
        warnedUnread.set(key, m.unread >= MANY_UNREAD ? m.unread : 0);
      }
      const t = Date.now();
      if (t - (healthAt.get(run2) ?? 0) >= HEALTH_MS) {
        healthAt.set(run2, t);
        say("info", "health", { run: run2, ...f.states, unread: members.reduce((n, m) => n + m.unread, 0) });
      }
    }
  };
  return {
    event(kind, fields) {
      const l = levelNow();
      if (l === "off") return;
      infoOf(kind, fields);
      if (l === "info") return;
      const at = /* @__PURE__ */ new Date();
      append(path9.join(root, dayOf(at), "events.jsonl"), { ...fields, at: at.toISOString(), kind });
    },
    message(run2, fields) {
      if (levelNow() !== "debug-extended") return;
      const at = /* @__PURE__ */ new Date();
      append(path9.join(root, dayOf(at), "messages", `run-${run2}.jsonl`), { at: at.toISOString(), run: run2, ...fields });
    },
    prune(at = /* @__PURE__ */ new Date()) {
      const oldest = dayOf(new Date(at.getTime() - KEEP_DAYS * 864e5));
      try {
        for (const d of fs9.readdirSync(root)) if (/^\d{4}-\d{2}-\d{2}$/.test(d) && d < oldest) fs9.rmSync(path9.join(root, d), { recursive: true, force: true });
      } catch {
      }
    }
  };
}
var TRACE_LEVELS, KEEP_DAYS, HEALTH_MS, LONG_WAIT_MS, MANY_UNREAD, INFO_EVENTS, traceRoot, traceLevelFile, SILENT, current, trace, setTracer;
var init_trace = __esm({
  "src/host/trace.ts"() {
    "use strict";
    init_home();
    TRACE_LEVELS = ["off", "info", "debug", "debug-extended"];
    KEEP_DAYS = 30;
    HEALTH_MS = 5 * 6e4;
    LONG_WAIT_MS = 6e4;
    MANY_UNREAD = 5;
    INFO_EVENTS = /* @__PURE__ */ new Set(["opened", "closed", "phase", "all-done", "joined", "ended", "lost", "pause", "resume"]);
    traceRoot = (dataRoot) => path9.join(dataRoot, "logs");
    traceLevelFile = (dataRoot) => path9.join(traceRoot(dataRoot), "level");
    SILENT = { event() {
    }, message() {
    }, prune() {
    } };
    current = SILENT;
    trace = () => current;
    setTracer = (t) => {
      current = t ?? SILENT;
    };
  }
});

// src/packs/code/claims.ts
function claimsOf(deps) {
  const { db, transaction, bump, now, lastSeq, participantById, isLive, insertMessage, relPath, fold: fold3, slashes } = deps;
  const holdersOf = (repo, rel) => db.prepare("SELECT participant FROM claims WHERE repo = ? AND (path = ? OR substr(?, 1, length(path) + 1) = path || '/') ORDER BY rowid").all(repo, rel, rel).map((r) => Number(r.participant)).filter(isLive);
  const agreedOn = (a, b, rel) => db.prepare("SELECT author, about, mentions FROM messages WHERE repo = ? AND kind = 'agreement' AND author IN (?, ?)").all(a.repo, a.id, b.id).some((r) => {
    const about = r.about == null ? "" : fold3(slashes(String(r.about)));
    const other = Number(r.author) === a.id ? b : a;
    return about !== "" && (fold3(rel) === about || fold3(rel).endsWith(`/${about}`)) && JSON.parse(String(r.mentions)).includes(other.name);
  });
  const lockQueue = (repo) => Number(db.prepare("SELECT COUNT(*) AS n FROM lock_waiters WHERE repo = ?").get(repo).n);
  const traceRelease = (p, cause) => {
    const l = db.prepare("SELECT at FROM merge_locks WHERE participant = ?").get(p.id);
    trace().event("lock", { action: "released", run: p.run, member: p.name, cause, heldMs: l ? Date.now() - Date.parse(String(l.at)) : null, waiting: lockQueue(p.repo) });
  };
  const releaseAll = (id) => {
    if (db.prepare("SELECT 1 FROM merge_locks WHERE participant = ?").get(id)) traceRelease(participantById(id), "ended");
    const owner = db.prepare("SELECT r.repo FROM participants p JOIN runs r ON r.id = p.run WHERE p.id = ?").get(id);
    const claims = Number(db.prepare("DELETE FROM claims WHERE participant = ?").run(id).changes);
    const locks = Number(db.prepare("DELETE FROM merge_locks WHERE participant = ?").run(id).changes);
    if (owner && claims + locks > 0) bump(String(owner.repo));
  };
  const takeLockWaiters = (repo) => {
    const rows = db.prepare("SELECT participant FROM lock_waiters WHERE repo = ? ORDER BY rowid").all(repo);
    db.prepare("DELETE FROM lock_waiters WHERE repo = ?").run(repo);
    return rows.map((r) => Number(r.participant)).filter(isLive).map((id) => participantById(id).name);
  };
  const openTurn = (p) => db.prepare(
    `SELECT rowid AS id, granted_at FROM lock_requests t WHERE participant = ? AND merged_at IS NULL
           AND NOT EXISTS (SELECT 1 FROM call_log c WHERE c.participant = t.participant AND c.verb = 'end' AND c.at >= t.asked_at)
         ORDER BY rowid DESC LIMIT 1`
  ).get(p.id);
  const grantTurn = (p, at, anew) => {
    const turn = openTurn(p);
    if (turn && turn.granted_at == null) db.prepare("UPDATE lock_requests SET granted_at = ? WHERE rowid = ?").run(at, Number(turn.id));
    else if (!turn || anew) db.prepare("INSERT INTO lock_requests (repo, participant, asked_at, granted_at) VALUES (?, ?, ?, ?)").run(p.repo, p.id, at, at);
  };
  const declared = (id) => JSON.parse(String(db.prepare("SELECT files FROM participants WHERE id = ?").get(id).files));
  return {
    releaseAll,
    releaseLockOfLost(p) {
      const held = db.prepare("SELECT 1 FROM merge_locks WHERE repo = ? AND participant = ?").get(p.repo, p.id) !== void 0;
      if (!held) return null;
      const waiters = takeLockWaiters(p.repo).filter((n) => n !== p.name);
      traceRelease(p, "given back");
      db.prepare("DELETE FROM merge_locks WHERE repo = ? AND participant = ?").run(p.repo, p.id);
      bump(p.repo);
      return { waiters };
    },
    lockWaitersFreedBy(p) {
      const held = db.prepare("SELECT 1 FROM merge_locks WHERE repo = ? AND participant = ?").get(p.repo, p.id) !== void 0;
      return held ? takeLockWaiters(p.repo).filter((n) => n !== p.name) : [];
    },
    seated(p) {
      db.prepare("UPDATE participants SET merged = 0 WHERE id = ?").run(p.id);
    },
    mergedSinceJoin(participant) {
      return db.prepare("SELECT merged FROM participants WHERE id = ?").get(participant)?.merged === 1;
    },
    askedAbout(me, author, m) {
      const about = fold3(relPath(me.repo, m.about) ?? slashes(m.about));
      const mine = db.prepare("SELECT path FROM claims WHERE repo = ? AND participant = ? AND since_seq < ?").all(me.repo, me.id, m.seq);
      const rel = mine.map((r) => String(r.path)).find((x) => fold3(x) === about || fold3(x).endsWith(`/${about}`));
      if (!rel) return null;
      const theirs = db.prepare("SELECT 1 FROM claims WHERE repo = ? AND path = ? AND participant = ? AND since_seq < ?").get(me.repo, rel, author, m.seq);
      return theirs ? null : rel;
    },
    holderNames(repo, about) {
      const f = fold3(relPath(repo, about) ?? slashes(about));
      if (!f) return [];
      const rows = db.prepare("SELECT participant, path FROM claims WHERE repo = ?").all(repo);
      return [...new Set(rows.filter((r) => {
        const x = fold3(String(r.path));
        return x === f || x.endsWith(`/${f}`);
      }).map((r) => Number(r.participant)).filter(isLive).map((id) => participantById(id).name))];
    },
    holdsAny(p) {
      return db.prepare("SELECT 1 FROM merge_locks WHERE participant = ? UNION ALL SELECT 1 FROM claims WHERE participant = ? LIMIT 1").get(p.id, p.id) !== void 0;
    },
    setHoldings(me, files) {
      return transaction(() => {
        const now2 = new Set(files.map((f) => relPath(me.repo, f) ?? slashes(f)));
        const held = db.prepare("SELECT path FROM claims WHERE repo = ? AND participant = ?").all(me.repo, me.id).map((r) => String(r.path));
        const left = held.filter((x) => !now2.has(x));
        for (const x of left) db.prepare("DELETE FROM claims WHERE repo = ? AND path = ? AND participant = ?").run(me.repo, x, me.id);
        const fresh = [...now2].filter((x) => !held.includes(x));
        for (const x of fresh) db.prepare("INSERT INTO claims (repo, path, participant, since_seq) VALUES (?, ?, ?, ?)").run(me.repo, x, me.id, lastSeq());
        if (left.length + fresh.length) bump(me.repo);
        const posted = db.prepare("INSERT OR IGNORE INTO flag_posts (repo, path, participant, holder) VALUES (?, ?, ?, ?)");
        const forget = db.prepare("DELETE FROM flag_posts WHERE repo = ? AND path = ?");
        const overlaps = [];
        for (const rel of fresh) {
          const others = holdersOf(me.repo, rel).filter((id) => id !== me.id);
          if (!others.length) forget.run(me.repo, rel);
          for (const holder of others) {
            const other = participantById(holder);
            if (agreedOn(me, other, rel) || Number(posted.run(me.repo, rel, me.id, other.id).changes) === 0) continue;
            const m = insertMessage(me, `@${me.name} overlap: ${me.name} changes ${rel}, which ${other.name} changes too. Settle it here.`, rel, "event", [me.name], {
              event: CODE_EVENTS.flag.name,
              meta: { holder: other.name, writer: me.name }
            });
            overlaps.push({ path: rel, holder: other.name, seq: m.seq });
          }
        }
        return overlaps;
      });
    },
    lockMerge(me, onto, reflogMark, files) {
      return transaction(() => {
        const r = db.prepare("SELECT participant FROM merge_locks WHERE repo = ?").get(me.repo);
        if (r && Number(r.participant) !== me.id && isLive(Number(r.participant))) {
          db.prepare("INSERT OR IGNORE INTO lock_waiters (repo, participant) VALUES (?, ?)").run(me.repo, me.id);
          const turn = openTurn(me);
          if (turn && turn.granted_at == null) db.prepare("UPDATE lock_requests SET refused = refused + 1 WHERE rowid = ?").run(Number(turn.id));
          else db.prepare("INSERT INTO lock_requests (repo, participant, asked_at, refused) VALUES (?, ?, ?, 1)").run(me.repo, me.id, now());
          const holder = participantById(Number(r.participant)).name;
          trace().event("lock", { action: "refused", run: me.run, member: me.name, holder, waiting: lockQueue(me.repo) });
          return { granted: false, holder };
        }
        if (r && Number(r.participant) === me.id) {
          if (onto) db.prepare("UPDATE merge_locks SET onto = ? WHERE repo = ?").run(onto, me.repo);
          if (files) {
            const kept = db.prepare("SELECT files FROM merge_locks WHERE repo = ?").get(me.repo).files;
            db.prepare("UPDATE merge_locks SET files = ? WHERE repo = ?").run(JSON.stringify([.../* @__PURE__ */ new Set([...kept == null ? [] : JSON.parse(String(kept)), ...files])]), me.repo);
          }
          grantTurn(me, String(db.prepare("SELECT at FROM merge_locks WHERE repo = ?").get(me.repo).at), false);
          return { granted: true };
        }
        db.prepare("DELETE FROM lock_waiters WHERE repo = ?").run(me.repo);
        const at = now();
        db.prepare("INSERT OR REPLACE INTO merge_locks (repo, participant, at, onto, reflog_mark, files) VALUES (?, ?, ?, ?, ?, ?)").run(me.repo, me.id, at, onto ?? null, reflogMark ?? null, files ? JSON.stringify(files) : null);
        grantTurn(me, at, true);
        bump(me.repo);
        const asked = db.prepare("SELECT asked_at FROM lock_requests WHERE participant = ? ORDER BY rowid DESC LIMIT 1").get(me.id);
        trace().event("lock", { action: "granted", run: me.run, member: me.name, waitedMs: asked ? Date.parse(at) - Date.parse(String(asked.asked_at)) : 0, waiting: lockQueue(me.repo) });
        return { granted: true };
      });
    },
    mergeLockQueuedBehind(me) {
      if (db.prepare("SELECT 1 FROM lock_waiters WHERE repo = ? AND participant = ?").get(me.repo, me.id) === void 0) return null;
      const lock = db.prepare("SELECT participant FROM merge_locks WHERE repo = ?").get(me.repo);
      return lock && Number(lock.participant) !== me.id ? participantById(Number(lock.participant)).name : null;
    },
    heldMergeLock(me) {
      const r = db.prepare("SELECT at, onto, reflog_mark, files FROM merge_locks WHERE repo = ? AND participant = ?").get(me.repo, me.id);
      return r ? {
        grantedAt: String(r.at),
        onto: r.onto == null ? null : String(r.onto),
        reflogMark: r.reflog_mark == null ? null : Number(r.reflog_mark),
        files: r.files == null ? null : JSON.parse(String(r.files))
      } : null;
    },
    merged(me, sha, files, conflicts) {
      const rels = [...new Set(files.map((f) => relPath(me.repo, f)).filter((x) => x !== null))];
      const conflicted = conflicts && "files" in conflicts ? new Set(conflicts.files.map((f) => fold3(slashes(f)))) : null;
      const wanted = new Set(rels);
      const told = /* @__PURE__ */ new Set();
      const sharers = [];
      let waiters = [];
      let onto = null;
      transaction(() => {
        transaction(() => {
          const lock = db.prepare("SELECT participant, onto FROM merge_locks WHERE repo = ?").get(me.repo);
          if (lock && Number(lock.participant) !== me.id && isLive(Number(lock.participant))) {
            throw new Error(`the merge lock is held by ${participantById(Number(lock.participant)).name}, not ${me.name}`);
          }
          if (lock && Number(lock.participant) === me.id && lock.onto != null) onto = String(lock.onto);
          if (lock && Number(lock.participant) === me.id) traceRelease(me, "merged");
          db.prepare("DELETE FROM merge_locks WHERE repo = ?").run(me.repo);
          db.prepare("UPDATE participants SET merged = 1, doing = ? WHERE id = ?").run(`merged ${sha.slice(0, 7)}`, me.id);
          const turn = openTurn(me);
          if (turn) db.prepare("UPDATE lock_requests SET merged_at = ? WHERE rowid = ?").run(now(), Number(turn.id));
          waiters = takeLockWaiters(me.repo).filter((n) => n !== me.name);
        });
        for (const rel of rels) {
          for (const holder of holdersOf(me.repo, rel)) if (holder !== me.id) told.add(participantById(holder).name);
        }
        const everyone = db.prepare("SELECT p.id, p.seat, r.plan FROM participants p JOIN runs r ON r.id = p.run WHERE r.repo = ? AND r.state = 'open' AND p.ended_at IS NULL").all(me.repo);
        for (const o of everyone) {
          for (const f of declared(Number(o.id))) {
            const rel = relPath(me.repo, f.path);
            if (!rel || !wanted.has(rel)) continue;
            if (Number(o.id) !== me.id) told.add(`${o.plan}/${o.seat}`);
          }
        }
        const agreed = /* @__PURE__ */ new Set();
        const foldedWanted = new Set(rels.map(fold3));
        const joinedAt = new Map(db.prepare("SELECT p.since_seq, p.seat, r.plan FROM participants p JOIN runs r ON r.id = p.run WHERE r.repo = ? AND r.state = 'open' AND p.ended_at IS NULL").all(me.repo).map((o) => [`${o.plan}/${o.seat}`, Number(o.since_seq)]));
        for (const a of db.prepare("SELECT seq, author, about, mentions FROM messages WHERE repo = ? AND kind = 'agreement' AND about IS NOT NULL").all(me.repo)) {
          if (!foldedWanted.has(fold3(slashes(String(a.about))))) continue;
          const parties = [participantById(Number(a.author)).name, ...JSON.parse(String(a.mentions))];
          for (const n of parties) if (n !== me.name && (joinedAt.get(n) ?? Infinity) < Number(a.seq) && !told.has(n)) agreed.add(n);
        }
        const lines = [`merged ${sha}${onto ? ` into ${onto}` : ""}: your delivery brings it in; rebase now only if you need it.`];
        if (told.size) lines.push(`${[...told].map((n) => `@${n}`).join(" ")}: you hold or declared a file it changed.`);
        if (agreed.size) lines.push(`${[...agreed].map((n) => `@${n}`).join(" ")}: you agreed on a file it changed.`);
        if (waiters.length) lines.push(`the merge lock is free: ${waiters.map((n) => `@${n}`).join(" ")}`);
        lines.push(`files: ${rels.join(", ") || "-"}`);
        const metTarget = Number(
          db.prepare("SELECT COALESCE((SELECT MAX(seq) FROM messages WHERE run = ? AND author = ? AND event = ?), (SELECT since_seq FROM participants WHERE id = ?), 0) AS seq").get(me.run, me.id, CODE_EVENTS.merged.name, me.id).seq
        );
        const mergedSince = db.prepare("SELECT author, meta FROM messages WHERE run = ? AND event = ? AND seq > ? AND author != ? ORDER BY seq").all(me.run, CODE_EVENTS.merged.name, metTarget, me.id).map((r) => ({
          author: Number(r.author),
          files: new Set(JSON.parse(String(r.meta ?? "{}")).files ?? [])
        }));
        for (const rel of rels) {
          if (conflicted && !conflicted.has(fold3(rel))) continue;
          const ids = new Set(holdersOf(me.repo, rel));
          for (const m of mergedSince) if (m.files.has(rel)) ids.add(m.author);
          ids.delete(me.id);
          for (const id of ids) sharers.push({ path: rel, member: participantById(id).name });
        }
        const meta = { rebase: [...told], tell: [...new Set(sharers.map((o) => o.member))], ...waiters.length ? { free: waiters } : {}, files: rels };
        const mentioned = [.../* @__PURE__ */ new Set([...told, ...agreed, ...waiters])];
        insertMessage(me, lines.join("\n"), null, "event", mentioned, { event: CODE_EVENTS.merged.name, meta });
        for (const rel of rels) db.prepare("DELETE FROM claims WHERE repo = ? AND path = ? AND participant = ?").run(me.repo, rel, me.id);
      });
      return sharers;
    },
    seatWorktrees(run2) {
      const rows = db.prepare(`SELECT p.run, r.plan, p.seat, p.place, r.repo, r.base, r.state FROM participants p JOIN runs r ON r.id = p.run WHERE p.place IS NOT NULL${run2 === void 0 ? "" : " AND p.run = ?"} ORDER BY p.id`).all(...run2 === void 0 ? [] : [run2]);
      return rows.map((r) => ({ run: Number(r.run), member: `${r.plan}/${r.seat}`, worktree: String(r.place), repo: String(r.repo), base: r.base == null ? null : String(r.base), open: r.state === "open" }));
    }
  };
}
var init_claims = __esm({
  "src/packs/code/claims.ts"() {
    "use strict";
    init_code();
    init_trace();
  }
});

// src/packs/code/snapshot.ts
function codeSnapshotOf(deps, repo, people, orchestratorSeat) {
  const { db, isLive, nameOf, relPath } = deps;
  const lockRow = db.prepare("SELECT participant, at FROM merge_locks WHERE repo = ?").get(repo);
  const lockHolder = lockRow && isLive(Number(lockRow.participant)) ? Number(lockRow.participant) : null;
  const heldBy = db.prepare("SELECT path FROM claims WHERE participant = ? ORDER BY rowid");
  const lockWaiters = db.prepare("SELECT participant FROM lock_waiters WHERE repo = ? ORDER BY rowid").all(repo).map((w) => Number(w.participant)).filter((id) => isLive(id) && id !== lockHolder).map(nameOf);
  const live = db.prepare("SELECT c.path, c.participant, p.seat, r.plan FROM claims c JOIN participants p ON p.id = c.participant JOIN runs r ON r.id = p.run WHERE c.repo = ? ORDER BY c.rowid").all(repo).filter((c) => isLive(Number(c.participant)));
  const files = /* @__PURE__ */ new Map();
  for (const c of live) {
    const path26 = String(c.path);
    (files.get(path26) ?? files.set(path26, { path: path26, holders: [] }).get(path26)).holders.push(`${c.plan}/${c.seat}`);
  }
  for (const r of people) {
    if (String(r.seat) === orchestratorSeat || !isLive(Number(r.id))) continue;
    const name = `${r.plan}/${r.seat}`;
    for (const d of JSON.parse(String(r.files))) {
      const f = files.get(relPath(repo, d.path) ?? d.path);
      if (f && !f.holders.includes(name)) f.holders.push(name);
    }
  }
  const sharedBy = (path26, id) => live.some((c) => String(c.path) === path26 && Number(c.participant) !== id);
  const lockHistory = db.prepare("SELECT t.asked_at, t.granted_at, t.merged_at, t.refused, p.seat, r.plan FROM lock_requests t JOIN participants p ON p.id = t.participant JOIN runs r ON r.id = p.run WHERE t.repo = ? ORDER BY t.asked_at DESC, t.rowid DESC LIMIT 50").all(repo).map((t) => ({
    member: `${t.plan}/${t.seat}`,
    askedAt: String(t.asked_at),
    grantedAt: t.granted_at == null ? null : String(t.granted_at),
    mergedAt: t.merged_at == null ? null : String(t.merged_at),
    refused: Number(t.refused)
  }));
  return {
    fields: {
      lockHistory,
      lock: lockHolder !== null ? { holder: nameOf(lockHolder), since: String(lockRow.at), waiters: lockWaiters } : null,
      files: [...files.values()]
    },
    factOf: (id) => id === lockHolder ? "merging" : null,
    heldFilesOf: (id) => heldBy.all(id).map((c) => ({ path: String(c.path), shared: sharedBy(String(c.path), id) }))
  };
}
function heldOf(db, id) {
  return db.prepare("SELECT path FROM claims WHERE participant = ? ORDER BY rowid").all(id).map((c) => ({ path: String(c.path) }));
}
var init_snapshot = __esm({
  "src/packs/code/snapshot.ts"() {
    "use strict";
  }
});

// src/packs/code/schema.ts
function migrateCodeTables(db) {
  db.exec(`
    -- claims are global by repository-relative path, across every run on a repository (D12, D20);
    -- a path may have several holders (D40). since_seq: the thread's last seq when it was claimed.
    -- A claim is a path its member's worktree changes now, as its link last read it: made when the path enters the
    -- changes, gone when it leaves them, at its merge, and at the member's end.
    CREATE TABLE IF NOT EXISTS claims (
      repo TEXT NOT NULL,
      path TEXT NOT NULL,
      participant INTEGER NOT NULL,
      kind TEXT NOT NULL DEFAULT 'inside',
      since_seq INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (repo, path, participant)
    );
    CREATE TABLE IF NOT EXISTS merge_locks (
      repo TEXT PRIMARY KEY,
      participant INTEGER NOT NULL,
      at TEXT NOT NULL,
      -- the branch a merge lands in, named by merge-lock --onto (D9)
      onto TEXT,
      -- the holder's HEAD reflog length at the grant: merged replays only a rebase past it (D36)
      reflog_mark INTEGER,
      -- the paths the holder's branch changed, as its CLI read them from git at the grant, JSON: the files of its merge
      files TEXT
    );
    -- a member refused the merge lock since its holder took it: mentioned when it is released (D65)
    CREATE TABLE IF NOT EXISTS lock_waiters (
      repo TEXT NOT NULL,
      participant INTEGER NOT NULL,
      PRIMARY KEY (repo, participant)
    );
    -- an overlap posted, once per member, path and other holder (D8); a path's rows go once nobody changes it
    CREATE TABLE IF NOT EXISTS flag_posts (
      repo TEXT NOT NULL,
      path TEXT NOT NULL,
      participant INTEGER NOT NULL,
      holder INTEGER NOT NULL,
      PRIMARY KEY (repo, path, participant, holder)
    );
    -- one row per merge-lock turn: asked, granted, merged; refused counts the refusals (D25); deleted with its run
    CREATE TABLE IF NOT EXISTS lock_requests (repo TEXT NOT NULL, participant INTEGER NOT NULL, asked_at TEXT NOT NULL,
      granted_at TEXT, merged_at TEXT, refused INTEGER NOT NULL DEFAULT 0);
    CREATE INDEX IF NOT EXISTS lock_requests_by_participant ON lock_requests (participant, asked_at);
    -- read by member (board-fixes#D14)
    CREATE INDEX IF NOT EXISTS claims_by_participant ON claims (participant);
  `);
  const cols = db.prepare("PRAGMA table_info(participants)").all().map((c) => c.name);
  if (!cols.includes("merged")) db.exec("ALTER TABLE participants ADD COLUMN merged INTEGER NOT NULL DEFAULT 0");
}
function forgetMemberRows(db, participant) {
  for (const table of MEMBER_TABLES) db.prepare(`DELETE FROM ${table} WHERE participant = ?`).run(participant);
}
var MEMBER_TABLES;
var init_schema = __esm({
  "src/packs/code/schema.ts"() {
    "use strict";
    MEMBER_TABLES = ["claims", "lock_waiters", "merge_locks", "flag_posts", "lock_requests"];
  }
});

// src/host/place.ts
import fs10 from "node:fs";
import path10 from "node:path";
function canonicalPath(p) {
  const resolved = real(path10.resolve(p));
  return process.platform === "win32" || process.platform === "darwin" ? resolved.toLowerCase() : resolved;
}
function repoOf(dir) {
  const common = git(dir, "rev-parse", "--git-common-dir");
  return common ? real(path10.resolve(dir, common)) : null;
}
function worktreeOf(dir) {
  const top = git(dir, "rev-parse", "--show-toplevel");
  return top ? path10.resolve(top) : null;
}
function resolveIn(root, spec, opts = {}) {
  if (path10.isAbsolute(spec)) return { abs: spec, missing: [] };
  const cwd = opts.cwd ?? process.cwd();
  const here = root && !inside(root, cwd) ? path10.resolve(root, spec) : path10.resolve(cwd, spec);
  if (fs10.existsSync(here)) return { abs: here, missing: [] };
  const fromRoot = root ? path10.resolve(root, spec) : null;
  if (fromRoot && fs10.existsSync(fromRoot)) return { abs: fromRoot, missing: [] };
  return { abs: here, missing: opts.create ? [] : [here, ...fromRoot && fromRoot !== here ? [fromRoot] : []] };
}
function relativeIn(root, abs) {
  return (root ? path10.relative(root, abs) : abs).split(path10.sep).join("/");
}
var real, inside;
var init_place = __esm({
  "src/host/place.ts"() {
    "use strict";
    init_git();
    real = (p) => {
      try {
        return fs10.realpathSync.native(p);
      } catch {
        return p;
      }
    };
    inside = (root, dir) => {
      const rel = path10.relative(path10.resolve(root), path10.resolve(dir));
      return !rel.startsWith("..") && !path10.isAbsolute(rel);
    };
  }
});

// src/packs/code/worktrees.ts
import fs11 from "node:fs";
import os5 from "node:os";
import path11 from "node:path";
function run(cwd, ...argv) {
  const r = hiddenSpawnSync("git", argv, { cwd, encoding: "utf8" });
  return { ok: r.status === 0, out: (r.stdout ?? "").trim(), err: (r.stderr ?? "").trim() || (r.error?.message ?? "") };
}
function inLinkedWorktree(cwd) {
  const dir = git(cwd, "rev-parse", "--absolute-git-dir");
  const common = git(cwd, "rev-parse", "--git-common-dir");
  return !!dir && !!common && !same(dir, path11.resolve(cwd, common));
}
function ensureWorktree(cwd, repo, runId, group, seat, base) {
  const at = worktreeDir(repo, runId, seat);
  const branch = branchFor(runId, group, seat);
  const top = fs11.existsSync(at) ? git(at, "rev-parse", "--show-toplevel") : null;
  if (top && same(top, at)) return { path: at, branch: git(at, "rev-parse", "--abbrev-ref", "HEAD") ?? branch, reused: true };
  if (fs11.existsSync(at) && fs11.readdirSync(at).length) throw new Error(`${at} exists and is not a worktree: remove it, then join again`);
  run(cwd, "worktree", "prune");
  fs11.mkdirSync(path11.dirname(at), { recursive: true });
  const from = baseRef(cwd, base);
  const argv = !branchExists(cwd, branch) ? ["-b", branch, "--end-of-options", at, from] : isAncestor(cwd, branch, from) ? ["-B", branch, "--end-of-options", at, from] : ["--end-of-options", at, branch];
  const r = run(cwd, "worktree", "add", "-q", ...argv);
  if (!r.ok) throw new Error(`git worktree add ${argv.join(" ")} failed: ${r.err}`);
  return { path: at, branch, reused: false };
}
function targetName(cwd, into) {
  if (git(cwd, "rev-parse", "--verify", "-q", "--end-of-options", `refs/heads/${into}`) !== null || git(cwd, "rev-parse", "--verify", "-q", "--end-of-options", `refs/remotes/origin/${into}`) !== null) return into;
  return /^[0-9a-f]{7,40}$/i.test(into) ? `commit ${into.slice(0, 8)} (the run's base; it was opened on no branch)` : into;
}
function leftover(wt, into) {
  if (!fs11.existsSync(wt)) return null;
  const status = run(wt, "status", "--porcelain", "--untracked-files=all");
  if (!status.ok) return `git status failed: ${status.err}`;
  const changed = status.out.split(/\r?\n/).filter(Boolean).length;
  if (changed) return `${changed} uncommitted change${changed === 1 ? "" : "s"}`;
  if (!into) return "no base branch recorded for its run";
  const intoRef = baseRef(wt, into);
  if (!isAncestor(wt, "HEAD", intoRef)) {
    const n = Number(git(wt, "rev-list", "--count", "--end-of-options", `${intoRef}..HEAD`) ?? 0);
    return `branch ${git(wt, "rev-parse", "--abbrev-ref", "HEAD") ?? "HEAD"} has ${n} commit${n === 1 ? "" : "s"} not merged into ${targetName(wt, into)}`;
  }
  return null;
}
function removeWorktree(wt, repo) {
  if (!fs11.existsSync(wt)) {
    run(os5.tmpdir(), `--git-dir=${repo}`, "worktree", "prune");
    return null;
  }
  const r = run(os5.tmpdir(), `--git-dir=${repo}`, "worktree", "remove", wt);
  run(os5.tmpdir(), `--git-dir=${repo}`, "worktree", "prune");
  return r.ok ? null : r.err || "git worktree remove failed";
}
function sweep(wt, repo, into) {
  const why = leftover(wt, into) ?? removeWorktree(wt, repo);
  return { removed: why === null, why };
}
function worktrees(repo) {
  return {
    /** Where the seat's worktree is, without making it (G20); null when `cwd` is a worktree the board did not make. */
    place(run2, group, seat, cwd) {
      if (inLinkedWorktree(cwd) && !owned(worktreeOf(cwd), repo)) return null;
      const at = worktreeDir(repo, run2, seat);
      return { path: at, branch: branchFor(run2, group, seat), reused: fs11.existsSync(at) };
    },
    /** The seat's worktree, made from `base` or reused when it is there; git runs from the repository's git dir. */
    forSeat(run2, group, seat, base) {
      return ensureWorktree(repo, repo, run2, group, seat, base);
    },
    /** True when `wt` is a worktree the board made for this repository. */
    owns(wt) {
      return owned(wt, repo);
    },
    /** The branch the worktree has checked out; its short commit when detached. */
    branchOf(wt) {
      return git(wt, "rev-parse", "--abbrev-ref", "HEAD") ?? "HEAD";
    },
    /** Why the seat's worktree cannot go yet (uncommitted changes, commits not in `into`); null when it can. */
    unmerged(wt, into) {
      return leftover(wt, into);
    },
    /** Stops the seat's link (Windows refuses to remove a folder a live process is in), then removes the worktree once
     *  clean and merged into `into`; otherwise says why it stays. */
    release(seat, into) {
      stopLinks(seat.run, [seat.member]);
      return sweep(seat.worktree, repo, into);
    }
  };
}
function sweepAll(repos, recordOf) {
  return worktreeDirs(repos).map((dir) => {
    const w = recordOf(dir);
    if (!w) return { worktree: dir, removed: false, why: "no member of any run joined from it" };
    if (w.open) return { worktree: dir, removed: false, why: `run ${w.run} is open` };
    return { worktree: dir, ...sweep(dir, w.repo, w.base) };
  });
}
var worktreesRoot, fold2, safe, worktreeDir, branchFor, owned, worktreeDirs, same, branchExists, isAncestor;
var init_worktrees = __esm({
  "src/packs/code/worktrees.ts"() {
    "use strict";
    init_proc();
    init_git();
    init_links();
    init_place();
    worktreesRoot = (repo) => path11.join(repo, "swarm", "worktrees");
    fold2 = canonicalPath;
    safe = (s) => s.replace(/[^A-Za-z0-9._-]/g, "_");
    worktreeDir = (repo, run2, seat) => path11.join(worktreesRoot(repo), String(run2), safe(seat));
    branchFor = (run2, group, seat) => `swarm/${run2}-${group}/${seat}`;
    owned = (wt, repo) => !!wt && fold2(path11.dirname(path11.dirname(wt))) === fold2(worktreesRoot(repo));
    worktreeDirs = (repos) => {
      const sub = (d) => fs11.existsSync(d) ? fs11.readdirSync(d, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => path11.join(d, e.name)) : [];
      return [...new Set(repos)].flatMap((repo) => sub(worktreesRoot(repo)).flatMap(sub));
    };
    same = (a, b) => fold2(a) === fold2(b);
    branchExists = (cwd, branch) => git(cwd, "rev-parse", "--verify", "-q", `refs/heads/${branch}`) !== null;
    isAncestor = (cwd, ref, of) => run(cwd, "merge-base", "--is-ancestor", "--end-of-options", ref, of).ok;
  }
});

// src/packs/code/index.ts
import fs12 from "node:fs";
import path12 from "node:path";
function makeWorktree(verb, member, input, ctx) {
  if (!member.place || !worktrees(member.repo).owns(member.place) || fs12.existsSync(member.place)) return { made: false };
  const base = ctx.base ?? (typeof input.cwd === "string" ? baseAt(input.cwd) : null);
  if (!base) return { refused: { reason: "git", verb, detail: `${member.name}: no base to make the worktree from` } };
  try {
    worktrees(member.repo).forSeat(ctx.run, ctx.group, member.seat, base);
    return { made: true };
  } catch (e) {
    return { refused: { reason: "git", verb, detail: e.message } };
  }
}
var slashed, ownWorktree, tablesOf, tableWrite, optional, CLAIM_WRITES, codePack;
var init_code2 = __esm({
  "src/packs/code/index.ts"() {
    "use strict";
    init_git();
    init_claims();
    init_snapshot();
    init_schema();
    init_code();
    init_worktrees();
    slashed = (p) => p.split("\\").join("/");
    ownWorktree = (member) => {
      const seatTrees = worktrees(member.repo);
      return seatTrees.owns(member.place) && fs12.existsSync(member.place) ? slashed(member.place) : null;
    };
    tablesOf = (ctx) => ctx.tables;
    tableWrite = (countedAs, apply, progress = false) => ({
      countedAs,
      progress,
      apply: (member, input, ctx) => apply(tablesOf(ctx), member, input)
    });
    optional = (v) => v === null || v === void 0 ? void 0 : v;
    CLAIM_WRITES = {
      // spec §7: the member's link's changed set, not a call of its own
      changes: tableWrite(null, (c, m, i) => c.setHoldings(m, i.files)),
      "lock-merge": tableWrite("lockMerge", (c, m, i) => c.lockMerge(m, optional(i.onto), optional(i.reflogMark), optional(i.files))),
      // merge-lock, delivering: a merge that stopped short (a conflict, a refused rebase) gives the lock back, naming who waited
      "release-merge-lock": tableWrite(null, (c, m) => c.releaseLockOfLost(m)),
      merged: tableWrite("merged", (c, m, i) => c.merged(m, String(i.sha), i.files, optional(i.conflicts)), true)
    };
    codePack = {
      name: "code",
      verbs: ["join", "merge-lock", "merged", "flag", "conflicts", "guides"].map((name) => ({ name })),
      // from any run, an agreement or endorsement about a path the member holds is for it too (D26, plan D2)
      alsoFor: (member, message, ctx) => (message.kind === "agreement" || message.kind === "endorsement") && message.about != null && tablesOf(ctx).holderNames(member.repo, message.about).includes(member.name),
      // an agreement with no party named binds the file's other holders (F25)
      defaultParties: (about, ctx) => tablesOf(ctx).holderNames(ctx.repo, about),
      // board-fixes#D4: on a code run a done or a leave that is no merge says so
      awaitedWording: (cause) => cause === CODE_EVENTS.merged.name ? cause : cause === "done" ? "done, nothing merged" : `${cause} without merging`,
      // a member holding a claim or the merge lock is mid-work, never idle
      busy: (member, ctx) => tablesOf(ctx).holdsAny(member),
      // holding the merge lock, the member is merging (D36), whatever its core state says
      memberFact: (member, ctx) => tablesOf(ctx).heldMergeLock(member) ? "merging" : null,
      // board-split V-26: a member refused the merge lock and waiting for it is queued, as a named lock's waiter
      lockQueue: (member, ctx) => {
        if (tablesOf(ctx).heldMergeLock(member)) return null;
        const holder = tablesOf(ctx).mergeLockQueuedBehind(member);
        return holder ? { queuedBehind: holder, lock: "merge" } : null;
      },
      // the code tables' DDL and an older store's upkeep, then the store over them (D20)
      openTables: (deps) => {
        migrateCodeTables(deps.db);
        return claimsOf(deps);
      },
      snapshot: (deps, repo, people, orchestratorSeat) => codeSnapshotOf(deps, repo, people, orchestratorSeat),
      held: (db, member) => heldOf(db, member),
      // the pack keeps nothing by run: its rows are a member's
      forget: (db, scope) => {
        if ("member" in scope) forgetMemberRows(db, scope.member);
      },
      writes: CLAIM_WRITES,
      run(verb, member, input, ctx, tables) {
        switch (verb) {
          // where a joining seat's worktree goes, named and not made (G20)
          case "place":
            return ctx ? worktrees(ctx.repo).place(ctx.run, ctx.group, String(input.seat), String(input.cwd)) : null;
          // spec §7: the worktree is made at join (§8: still by the pack, in the server)
          case "join":
          case "merge-lock":
            return member && ctx ? makeWorktree(verb, member, input, ctx) : { made: false };
          // the merge lock the member holds, read for merged's replay (D33, D36); never counted
          case "held-merge-lock":
            return member && ctx ? tablesOf(ctx).heldMergeLock(member) : null;
          // the worktrees members joined from, of the run given or every run
          case "worktrees":
            return tables.seatWorktrees(typeof input.run === "number" ? input.run : void 0);
          // a run's close: its worktrees go once clean and merged, each seat's link stopped first
          case "close": {
            const trees = tables.seatWorktrees(Number(input.run)).filter((w) => worktrees(w.repo).owns(w.worktree) && fs12.existsSync(w.worktree));
            return trees.map((w) => ({ worktree: slashed(w.worktree), member: w.member, ...worktrees(w.repo).release({ run: w.run, member: w.member, worktree: w.worktree }, w.base) }));
          }
          // `worktree prune`: every worktree folder of each repository the board knows, judged by its latest record
          case "prune": {
            const known = tables.seatWorktrees();
            const repos = [.../* @__PURE__ */ new Set([...known.map((k) => k.repo), ...input.repos])];
            const fold3 = (s) => process.platform === "win32" ? path12.resolve(s).toLowerCase() : path12.resolve(s);
            const recordOf = (dir) => known.filter((k) => fold3(k.worktree) === fold3(dir)).at(-1) ?? null;
            return sweepAll(repos, recordOf).map((o) => ({ ...o, worktree: slashed(o.worktree) }));
          }
          // board-split D59, D63: the member's branch and what it holds not merged; null when all is merged
          case "unmerged": {
            if (!member || !ctx) return null;
            const mine = ownWorktree(member);
            const left = mine ? worktrees(member.repo).unmerged(mine, ctx.base) : null;
            return mine && left ? { branch: worktrees(member.repo).branchOf(mine), left, onto: ctx.base } : null;
          }
          default:
            return null;
        }
      },
      beforeEnd(member, ctx) {
        const mine = ownWorktree(member);
        const left = mine ? worktrees(member.repo).unmerged(mine, ctx.base) : null;
        return mine && left ? { reason: "unmerged", worktree: mine, left, base: ctx.base } : null;
      },
      onJoin(member, ctx, declared) {
        tablesOf(ctx).seated(member);
        return {};
      },
      onEnded(member, ctx) {
        const waiters = tablesOf(ctx).lockWaitersFreedBy(member);
        tablesOf(ctx).releaseAll(member.id);
        return {
          note: waiters.length ? `the merge lock is free: ${waiters.map((n) => `@${n}`).join(" ")}` : null,
          mentions: waiters,
          lastDoing: tablesOf(ctx).mergedSinceJoin(member.id) ? "merged and ended" : "ended"
        };
      },
      onLost(member, ctx) {
        const freed = tablesOf(ctx).releaseLockOfLost(member);
        return freed ? { unlocked: MERGE_LOCK, body: `the merge lock is free: its holder ${member.name} is lost, its work not merged stays on its branch`, mentions: freed.waiters } : null;
      },
      afterEnd(member, ctx) {
        const mine = ownWorktree(member);
        if (!mine) return {};
        const why = worktrees(member.repo).release({ run: member.run, member: member.name, worktree: mine }, ctx.base).why;
        return { worktree: mine, removed: why === null, why };
      }
    };
  }
});

// src/packs/registry.ts
var PACKS, MEMBER_ROWS, rowOf, registry;
var init_registry = __esm({
  "src/packs/registry.ts"() {
    "use strict";
    init_kinds();
    init_code2();
    PACKS = { [codePack.name]: codePack };
    MEMBER_ROWS = [
      { kind: "plan", role: null, pack: "code", verify: false },
      { kind: "plan", role: "verifier", pack: null, verify: true },
      { kind: "task", role: null, pack: "code", verify: false },
      { kind: "task", role: "verifier", pack: null, verify: true },
      { kind: "brainstorm", role: null, pack: null, verify: false }
    ];
    rowOf = (spec) => ({ pack: spec.pack === null ? null : PACKS[spec.pack], verify: spec.verify });
    registry = {
      /** The member's pack and verify setting for a seat of `role` in a run of `kind`; throws on an unknown kind. */
      forMember(kind, role) {
        const known = profileOf(kind).kind;
        const own = role === null ? void 0 : MEMBER_ROWS.find((r) => r.kind === known && r.role === role);
        return rowOf(own ?? MEMBER_ROWS.find((r) => r.kind === known && r.role === null));
      },
      /** Why a join declaring files is refused in a run of `kind`, whose seats have no pack to hold them. */
      declaredRefused(kind) {
        return `join: a ${kind} run has no claims`;
      },
      /** The pack stored under `name` on a member; null for core only or a name no longer registered. */
      packNamed(name) {
        return name !== null && Object.hasOwn(PACKS, name) ? PACKS[name] : null;
      },
      /** Every registered pack, for a call no member makes (a prune, a legacy sweep). */
      all() {
        return Object.values(PACKS);
      },
      /** The pack's part of one repository's snapshot (D18): the one pack with a snapshot in this plan. */
      snapshot(deps, repo, people, orchestratorSeat) {
        const reader = Object.values(PACKS).find((p) => p.snapshot);
        if (!reader?.snapshot) throw new Error("no pack has a snapshot");
        return reader.snapshot(deps, repo, people, orchestratorSeat);
      },
      /** What the member holds now, every pack's (F27). */
      heldOf(db, member) {
        return Object.values(PACKS).flatMap((p) => p.held?.(db, member) ?? []);
      },
      /** Every pack's rows of a pruned member deleted (D20). */
      forgetMember(db, member) {
        for (const p of Object.values(PACKS)) p.forget?.(db, { member });
      },
      /** Every pack's rows of a pruned run deleted (D20). */
      forgetRun(db, run2) {
        for (const p of Object.values(PACKS)) p.forget?.(db, { run: run2 });
      },
      /** The packs' tables, opened once per board (D20): the one pack with tables in this plan. */
      openTables(deps) {
        const opener = Object.values(PACKS).find((p) => p.openTables);
        if (!opener?.openTables) throw new Error("no pack has tables");
        return opener.openTables(deps);
      }
    };
  }
});

// src/board/pack-bridge.ts
function makePackBridge(store, rows, messages, paths) {
  const { db, now } = store;
  const transaction = store.tx;
  const bump = store.changes.bump;
  const { runRow, participantById, lastSeq, isLive } = rows;
  const { insertMessage } = messages;
  const { fold: fold3, slashes, relPath } = paths;
  const packTables = registry.openTables({ db, transaction, bump, now, lastSeq, participantById, isLive, insertMessage, relPath, fold: fold3, slashes });
  const runPackCtx = (runId) => {
    const r = runRow(runId);
    return {
      run: runId,
      repo: String(r.repo),
      group: String(r.plan),
      base: r.base == null ? null : String(r.base),
      tables: packTables,
      insertMessage: (author, body, about) => insertMessage(author, body, about, "msg")
    };
  };
  const packOf = (p) => registry.packNamed(p.pack);
  const packCtxOf = (p) => runPackCtx(p.run);
  const factEntry = (p) => {
    const fact = packOf(p)?.memberFact?.(p, packCtxOf(p)) ?? null;
    return fact ? { fact } : {};
  };
  const awaitedWording = (p, cause) => packOf(p)?.awaitedWording?.(cause) ?? cause;
  const registryReads = registry;
  return { packTables, runPackCtx, packOf, packCtxOf, factEntry, awaitedWording, registry: registryReads };
}
var kindPackOf, kindVerifyOf;
var init_pack_bridge = __esm({
  "src/board/pack-bridge.ts"() {
    "use strict";
    init_registry();
    kindPackOf = (kind) => registry.forMember(kind, null).pack?.name ?? null;
    kindVerifyOf = (kind) => registry.forMember(kind, null).verify;
  }
});

// src/board/rows.ts
function makeRows(store) {
  const { db } = store;
  const runRowOrNone = (id) => db.prepare("SELECT * FROM runs WHERE id = ?").get(id);
  const runRow = (id) => runRowOrNone(id) ?? (() => {
    throw new Error(`unknown run ${id}`);
  })();
  const phaseOf = (r) => r.phase == null ? null : { name: String(r.phase), text: String(r.phase_text ?? "") };
  const nickOf = (r) => String(r.nick);
  const unusedNick = (repo, run2) => {
    const rows = db.prepare(`${PARTICIPANT_SQL} WHERE r.repo = ? AND ((r.state = 'open' AND p.ended_at IS NULL) OR p.run = ?)`).all(repo, run2 ?? -1);
    return funnyName(rows.map(nickOf));
  };
  const PARTICIPANT_SQL = `SELECT p.*, r.repo, r.plan, r.kind, a.listener_running, a.listener_ended_at FROM participants p JOIN runs r ON r.id = p.run
    LEFT JOIN member_activity a ON a.run = p.run AND a.member = p.seat`;
  const listensNow = (r) => Number(r.listening) === 1 || Number(r.listener_running) === 1;
  const toParticipant = (r) => ({
    id: Number(r.id),
    run: Number(r.run),
    repo: String(r.repo),
    kind: profileOf(String(r.kind ?? "plan")).kind,
    plan: String(r.plan),
    seat: String(r.seat),
    name: `${r.plan}/${r.seat}`,
    nick: nickOf(r),
    ended: r.ended_at != null,
    place: r.place == null ? null : String(r.place),
    listening: listensNow(r),
    // pack_chosen 0: an orchestrator, read as its kind's default (D22)
    ...Number(r.pack_chosen ?? 0) === 1 ? { pack: r.pack == null ? null : String(r.pack), verify: Number(r.verify) === 1 } : { pack: kindPackOf(String(r.kind ?? "plan")), verify: kindVerifyOf(String(r.kind ?? "plan")) },
    kindPack: kindPackOf(String(r.kind ?? "plan"))
  });
  const memoizedParticipants = () => {
    const read = /* @__PURE__ */ new Map();
    return (id) => read.get(id) ?? read.set(id, participantById(id)).get(id);
  };
  const participantById = (id) => toParticipant(db.prepare(`${PARTICIPANT_SQL} WHERE p.id = ?`).get(id));
  const toMessage = (r, authorOf) => {
    const author = authorOf(Number(r.author));
    return {
      seq: Number(r.seq),
      repo: String(r.repo),
      from: author.name,
      body: String(r.body),
      about: r.about == null ? null : String(r.about),
      kind: String(r.kind),
      mentions: JSON.parse(String(r.mentions)),
      at: String(r.at),
      run: Number(r.run),
      endorses: r.endorses == null ? null : Number(r.endorses),
      event: r.event == null || !isEvent(String(r.event)) ? null : String(r.event),
      meta: r.meta == null ? null : JSON.parse(String(r.meta))
    };
  };
  const lastSeq = () => Number(db.prepare("SELECT COALESCE(MAX(seq), 0) AS s FROM messages").get().s);
  const openPlans = (repo) => db.prepare("SELECT DISTINCT plan FROM runs WHERE repo = ? AND state = 'open'").all(repo).map((r) => String(r.plan));
  const activeNames = (repo) => {
    const rows = db.prepare(`${PARTICIPANT_SQL} WHERE r.repo = ? AND r.state = 'open' AND p.ended_at IS NULL AND p.seat != '${ORCHESTRATOR}'`).all(repo);
    return new Map(rows.map((r) => [nameHandle(nickOf(r)), `${r.plan}/${r.seat}`]));
  };
  const live = (p) => {
    const fresh = participantById(p.id);
    if (fresh.ended) throw new Error(`member ${p.name} has ended`);
    return fresh;
  };
  const isLive = (id) => db.prepare("SELECT 1 FROM participants p JOIN runs r ON r.id = p.run WHERE p.id = ? AND p.ended_at IS NULL AND r.state = 'open'").get(id) !== void 0;
  const orchestratorIn = (run2) => participantById(Number(db.prepare("SELECT id FROM participants WHERE run = ? AND seat = ?").get(run2, ORCHESTRATOR).id));
  return { runRowOrNone, runRow, phaseOf, nickOf, unusedNick, PARTICIPANT_SQL, toParticipant, memoizedParticipants, participantById, toMessage, lastSeq, openPlans, activeNames, live, isLive, orchestratorIn };
}
var SEAT_STATE_SQL, SEAT_STOOD_FOR_CLOSED_SQL, ORCHESTRATOR, authorityOf;
var init_rows = __esm({
  "src/board/rows.ts"() {
    "use strict";
    init_mentions();
    init_kinds();
    init_events();
    init_names();
    init_pack_bridge();
    SEAT_STATE_SQL = `(SELECT CASE WHEN p.id IS NULL OR (p.ended_at IS NOT NULL AND p.idle_ended = 1) THEN 'ready' WHEN p.ended_at IS NULL THEN 'running' ELSE 'done' END
  FROM (SELECT 1) LEFT JOIN participants p ON p.run = s.run AND p.seat = s.id)`;
    SEAT_STOOD_FOR_CLOSED_SQL = `(SELECT CASE WHEN o.state = 'closed' THEN o.id END FROM runs o
  WHERE o.repo = (SELECT repo FROM runs WHERE id = s.run) AND o.plan = s.id AND o.id != s.run ORDER BY (o.state = 'open') DESC, o.id DESC LIMIT 1)`;
    ORCHESTRATOR = "orchestrator";
    authorityOf = (stored) => {
      if (stored == null) return [];
      try {
        const roles = JSON.parse(String(stored));
        return Array.isArray(roles) ? roles.map(String) : [];
      } catch {
        return [];
      }
    };
  }
});

// src/board/paths.ts
import path13 from "node:path";
function makePaths(store) {
  const { db } = store;
  const fold3 = (s) => CASELESS ? s.toLowerCase() : s;
  const slashes = (rel) => rel.split(/[\\/]+/).filter((x) => x && x !== ".").join("/");
  const roots = (repo) => {
    const out = /* @__PURE__ */ new Set();
    if (path13.basename(repo).toLowerCase() === ".git") out.add(path13.resolve(path13.dirname(repo)));
    const rows = db.prepare("SELECT DISTINCT p.place FROM participants p JOIN runs r ON r.id = p.run WHERE r.repo = ? AND p.place IS NOT NULL").all(repo);
    for (const r of rows) out.add(path13.resolve(String(r.place)));
    return [...out].sort((a, b) => b.length - a.length);
  };
  const relPath = (repo, file) => {
    if (!path13.isAbsolute(file) && !file.startsWith("/")) return slashes(file) || null;
    const abs = fold3(path13.resolve(file));
    for (const root of roots(repo)) {
      const r = fold3(root);
      if (abs.startsWith(r.endsWith(path13.sep) ? r : r + path13.sep)) return slashes(path13.resolve(file).slice(root.length)) || null;
    }
    return null;
  };
  return { fold: fold3, slashes, relPath };
}
var CASELESS;
var init_paths = __esm({
  "src/board/paths.ts"() {
    "use strict";
    CASELESS = process.platform === "win32";
  }
});

// src/board/conversation/messages.ts
function makeMessages(store, rows, hooks) {
  const { db, now } = store;
  const bump = store.changes.bump;
  const { runRow, participantById, toMessage, openPlans, activeNames } = rows;
  const insertMessage = (p, body, about, kind, named, extra = {}) => {
    const mentions2 = named ?? extra.parties ?? (kind === "event" ? [] : parseMentions(body, p.plan, openPlans(p.repo), activeNames(p.repo)));
    const run2 = p.run;
    if (runRow(run2).state === "closed") throw new Error(`run ${run2} is closed`);
    const r = db.prepare("INSERT INTO messages (repo, author, body, about, kind, mentions, at, by_board, run, endorses, event, meta) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").run(p.repo, p.id, body, about, kind, JSON.stringify(mentions2), now(), named ? 1 : 0, run2, extra.endorses ?? null, extra.event ?? null, extra.meta ? JSON.stringify(extra.meta) : null);
    const seq = Number(r.lastInsertRowid);
    bump(p.repo);
    trace().event("post", { run: run2, seq, author: p.name, type: kind, event: extra.event ?? null, lands: extra.event ? !!eventDef(extra.event).lands : false, mentions: mentions2.length, about, chars: body.length });
    trace().message(run2, { seq, author: p.name, type: kind, event: extra.event ?? null, mentions: mentions2, about, body });
    if (extra.event && (extra.event === EVENTS.done.name || !!eventDef(extra.event).lands)) db.prepare("UPDATE participants SET doing_at = ?, doing_seq = ? WHERE id = ?").run(now(), seq, p.id);
    if (extra.event && isAwaitedCause(extra.event)) tellAwaiting(p, extra.event);
    return toMessage(db.prepare("SELECT * FROM messages WHERE seq = ?").get(seq), participantById);
  };
  const openTaskOf = (run2, name, id) => {
    const t = db.prepare("SELECT seq FROM messages WHERE run = ? AND task = 1 AND mentions = ? ORDER BY seq DESC LIMIT 1").get(run2, JSON.stringify([name]));
    if (!t) return null;
    const done = db.prepare("SELECT 1 FROM messages WHERE run = ? AND author = ? AND event = ? AND seq > ?").get(run2, id, EVENTS.done.name, Number(t.seq));
    return done ? null : Number(t.seq);
  };
  const tellAwaiting = (subject, cause) => {
    const tasks = db.prepare("SELECT seq, mentions, after FROM messages WHERE run = ? AND task = 1 AND after IS NOT NULL ORDER BY seq").all(subject.run);
    for (const t of tasks) {
      const awaited = JSON.parse(String(t.after));
      if (!awaited.includes(subject.seat)) continue;
      const [waiter] = JSON.parse(String(t.mentions));
      const waiterRow = db.prepare("SELECT id FROM participants WHERE run = ? AND seat = ?").get(subject.run, waiter.slice(waiter.lastIndexOf("/") + 1));
      const open = waiterRow ? openTaskOf(subject.run, waiter, Number(waiterRow.id)) === Number(t.seq) : true;
      if (!open) continue;
      const told = db.prepare("SELECT json_extract(meta, '$.seat') AS seat FROM messages WHERE run = ? AND event = ? AND json_extract(meta, '$.task') = ?").all(subject.run, EVENTS.awaited.name, Number(t.seq)).map((r) => String(r.seat));
      if (told.includes(subject.seat)) continue;
      const meta = { task: Number(t.seq), seat: subject.seat };
      const body = awaitedLine(subject.seat, hooks.awaitedWording(subject, cause), told.length + 1, awaited.length);
      insertMessage(subject, body, null, "event", [waiter], { event: EVENTS.awaited.name, meta });
    }
  };
  return { insertMessage, openTaskOf, tellAwaiting };
}
var init_messages = __esm({
  "src/board/conversation/messages.ts"() {
    "use strict";
    init_mentions();
    init_events();
    init_trace();
  }
});

// src/board/phases/owing.ts
var phaseIsForSeat, inCount, owesPhase, phaseCount, everyOwingDone;
var init_owing = __esm({
  "src/board/phases/owing.ts"() {
    "use strict";
    phaseIsForSeat = (scope, seat) => !scope.open || scope.forSeats == null || scope.forSeats.includes(seat);
    inCount = (m, scope) => {
      if (!phaseIsForSeat(scope, m.seat)) return false;
      const namedByFor = scope.open && scope.forSeats != null;
      return m.done || !m.ended || m.idleEnded || namedByFor;
    };
    owesPhase = (m, scope) => inCount(m, scope) && !m.done;
    phaseCount = (phase, members, scope) => {
      const counted = members.filter((m) => inCount(m, scope));
      const lost = counted.filter((m) => !m.done && !m.ended && m.lost);
      const owing = counted.filter((m) => !lost.includes(m));
      return {
        phase,
        done: owing.filter((m) => m.done).length,
        of: owing.length,
        gone: lost.map((m) => m.member),
        idleEnded: owing.filter((m) => !m.done && m.ended).map((m) => m.member)
      };
    };
    everyOwingDone = (p) => p.of > 0 && p.done === p.of;
  }
});

// src/board/phases/phase-reads.ts
function makePhaseReads(store, rows) {
  const { db } = store;
  const { runRow } = rows;
  const phaseScopeOf = (run2, phase) => {
    const open = run2.phase === phase;
    return { open, forSeats: open && run2.phase_for != null ? JSON.parse(String(run2.phase_for)) : null };
  };
  const phaseOpenedSeqOf = (run2) => Number(db.prepare("SELECT MAX(seq) AS seq FROM messages WHERE run = ? AND event = ?").get(run2, EVENTS.phase.name).seq ?? 0);
  const taskedSeatsNotJoinedOf = (run2, phase) => {
    const r = runRow(run2);
    if (r.phase !== phase) return [];
    const plan = String(r.plan);
    return db.prepare(
      `SELECT s.id AS seat FROM seats s
           WHERE s.run = ? AND s.id != ?
             AND NOT EXISTS (SELECT 1 FROM participants p WHERE p.run = s.run AND p.seat = s.id)
             AND EXISTS (
               SELECT 1 FROM messages m JOIN participants o ON o.id = m.author AND o.seat = ?, json_each(m.mentions) j
               WHERE m.run = s.run AND m.kind != 'event' AND j.value = ? || '/' || s.id AND m.seq > ?)
           ORDER BY s.ord`
    ).all(run2, ORCHESTRATOR, ORCHESTRATOR, plan, phaseOpenedSeqOf(run2)).map((s) => ({ member: `${plan}/${s.seat}`, seat: String(s.seat), done: false, ended: false, idleEnded: false, lost: false }));
  };
  const phaseMembersOf = (run2, phase) => [...joinedPhaseMembersOf(run2, phase), ...taskedSeatsNotJoinedOf(run2, phase)];
  const joinedPhaseMembersOf = (run2, phase, onlyId) => db.prepare(
    `SELECT (SELECT r.plan FROM runs r WHERE r.id = p.run) AS plan, p.seat, p.ended_at, p.idle_ended, EXISTS (SELECT 1 FROM phase_done d WHERE d.run = p.run AND d.participant = p.id AND d.phase = ?) AS done,
             EXISTS (SELECT 1 FROM badge_episodes e WHERE e.run = p.run AND e.member = p.seat AND e.badge = 'lost' AND e.opened_at IS NOT NULL AND e.closed_at IS NULL) AS lost
           FROM participants p WHERE p.run = ? AND p.seat != '${ORCHESTRATOR}' AND (? IS NULL OR p.id = ?) ORDER BY p.id`
  ).all(phase, run2, onlyId ?? null, onlyId ?? null).map((r) => ({
    member: `${r.plan}/${r.seat}`,
    seat: String(r.seat),
    done: Number(r.done) === 1,
    ended: r.ended_at != null,
    idleEnded: Number(r.idle_ended) === 1,
    // D41: lost as the last tick told it
    lost: Number(r.lost) === 1
  }));
  const owedNameOf = (p, run2) => {
    if (String(p.seat) === ORCHESTRATOR || run2.state !== "open" || run2.phase == null) return null;
    const phase = String(run2.phase);
    const [me] = joinedPhaseMembersOf(Number(run2.id), phase, Number(p.id));
    return me && owesPhase(me, phaseScopeOf(run2, phase)) ? phase : null;
  };
  const progressOf = (run2, phase) => phase == null ? null : phaseCount(phase, phaseMembersOf(run2, phase), phaseScopeOf(runRow(run2), phase));
  return { phaseScopeOf, phaseOpenedSeqOf, phaseMembersOf, owedNameOf, progressOf };
}
var init_phase_reads = __esm({
  "src/board/phases/phase-reads.ts"() {
    "use strict";
    init_events();
    init_owing();
    init_rows();
  }
});

// src/board/members/liveness.ts
function coreStateOf(m) {
  if (!m.runOpen || m.ended) return "ended";
  if (m.linkDown) return m.owedAtDrop ? "lost" : "away";
  return m.moving ? "working" : "stopped";
}
var NO_TRANSCRIPT_MS, BADGE_CONFIRM_MS, badgeConfirmMs, READINGS_KEPT_MS, LOST_MS;
var init_liveness = __esm({
  "src/board/members/liveness.ts"() {
    "use strict";
    NO_TRANSCRIPT_MS = Number(process.env.SWARM_NO_TRANSCRIPT_MS) || 30 * 1e3;
    BADGE_CONFIRM_MS = 10 * 1e3;
    badgeConfirmMs = () => Number(process.env.SWARM_BADGE_CONFIRM_MS) || BADGE_CONFIRM_MS;
    READINGS_KEPT_MS = 10 * 60 * 1e3;
    LOST_MS = 60 * 1e3;
  }
});

// src/board/members/call-label.ts
function shortCommand(command) {
  const line = command.trim().replace(/^cd\s+\S+\s*(&&|;)\s*/, "");
  const words = line.split(/\s+/).filter(Boolean);
  while (words.length > 1 && /^[A-Za-z_][A-Za-z0-9_]*=/.test(words[0])) words.shift();
  const board = words.findIndex((w) => /(^|[\\/])swarm(\.mjs)?$/.test(w));
  if (board >= 0) return `board ${words[board + 1] ?? ""}`.trim();
  const script = words.findIndex((w, i) => i > 0 && /\.(m?[jt]s|py|sh|ps1|cjs)$/.test(w));
  if (script >= 0 && /^(node|python3?|bash|sh|pwsh|powershell|tsx|deno|bun)(\.exe)?$/i.test(fileName(words[0]))) return fileName(words[script]);
  return [fileName(words[0] ?? ""), ...words.slice(1, 3)].join(" ");
}
function callLabel(call) {
  if (call.label) return call.label;
  const command = (call.command ?? call.target).trim();
  if (!command) return null;
  if (!call.name || call.name === "Bash" || call.name === "PowerShell" || /\s/.test(command)) return shortCommand(command);
  return `${call.name} \xB7 ${fileName(command)}`;
}
var fileName;
var init_call_label = __esm({
  "src/board/members/call-label.ts"() {
    "use strict";
    fileName = (p) => p.split(/[\\/]/).filter(Boolean).pop() ?? p;
  }
});

// src/board/members/member-view.ts
function makeMemberView(store, rows, owing, messages, packs) {
  const { db } = store;
  const { runRowOrNone, runRow, nickOf, PARTICIPANT_SQL, participantById } = rows;
  const { owedNameOf } = owing;
  const { insertMessage, openTaskOf } = messages;
  const { packOf, packCtxOf } = packs;
  const seatStateOf = (run2, seat, standsForClosed) => {
    if (standsForClosed) return "ended";
    const p = db.prepare("SELECT * FROM participants WHERE run = ? AND seat = ?").get(Number(run2.id), seat);
    return p ? memberStateOf(p, run2) : "empty";
  };
  const doingStaleOf = (r) => {
    if (String(r.seat) === ORCHESTRATOR || !String(r.doing ?? "")) return false;
    const landing = landingEvents();
    const landed = landing.length ? `(author = ? AND event IN (${landing.map(() => "?").join(", ")})) OR ` : "";
    return db.prepare(`SELECT 1 FROM messages WHERE run = ? AND seq > ? AND (${landed}(author != ? AND event IS NOT NULL AND mentions LIKE ?)) LIMIT 1`).get(Number(r.run), Number(r.doing_seq ?? r.since_seq), ...landing.length ? [Number(r.id), ...landing] : [], Number(r.id), `%${JSON.stringify(`${r.plan}/${r.seat}`)}%`) != null;
  };
  const compositionOf = (run2) => {
    const seats = db.prepare(`SELECT s.*, ${SEAT_STOOD_FOR_CLOSED_SQL} AS stood_for FROM seats s WHERE s.run = ? ORDER BY s.ord`).all(run2);
    const people = db.prepare(`${PARTICIPANT_SQL} WHERE p.run = ?`).all(run2);
    const r = runRow(run2);
    const plan = String(r.plan);
    const showRole = new Set(seats.map((s) => s.role == null ? "" : String(s.role))).size > 1;
    const entry2 = (seat, s) => {
      const p = people.find((x) => String(x.seat) === seat);
      const standsForClosed = s?.stood_for != null;
      return {
        seat,
        member: p ? `${plan}/${seat}` : null,
        nick: p ? nickOf(p) : null,
        ...s?.role == null ? {} : { role: String(s.role) },
        ...s?.area == null ? {} : { area: String(s.area) },
        state: standsForClosed ? "ended" : p ? memberStateOf(p, r) : "empty"
      };
    };
    const entries = [entry2(ORCHESTRATOR), ...seats.map((s) => entry2(String(s.id), s))];
    const lines = entries.map((e) => `${e.seat}${e.nick ? ` ${e.nick}` : ""}${showRole && e.role ? ` ${e.role}` : ""}${e.area ? ` (${e.area})` : ""}: ${e.state}`);
    return { run: run2, entries, showRole, lines };
  };
  const seatWho = (run2, seat) => {
    const c = compositionOf(run2);
    const e = c.entries.find((x) => x.seat === seat);
    return `${seat}${e?.nick ? ` ${e.nick}` : ""}${c.showRole && e?.role ? ` ${e.role}` : ""}${e?.area ? ` (${e.area})` : ""}`;
  };
  const postComposition = (author, seat, sign, tag) => {
    insertMessage(author, `${sign} ${seatWho(author.run, seat)}${tag ? ` ${tag}` : ""}`, null, "event", void 0, { event: EVENTS.composition.name });
  };
  const presenceOf = /* @__PURE__ */ new Map();
  const noPresence = () => ({ connected: false, lostAt: null });
  const heldWaits = /* @__PURE__ */ new Map();
  const activityOf2 = (run2, member) => db.prepare("SELECT * FROM member_activity WHERE run = ? AND member = ?").get(run2, member);
  const contextOf = (run2, member) => {
    const a = activityOf2(run2, member);
    return a?.context == null || a.context_at == null ? null : { tokens: Number(a.context), at: Number(a.context_at) };
  };
  const packLockWaitOf = (p) => {
    if (String(p.seat) === ORCHESTRATOR || p.ended_at != null) return null;
    const m = participantById(Number(p.id));
    return packOf(m)?.lockQueue?.(m, packCtxOf(m)) ?? null;
  };
  const memberStateOf = (p, run2, t = Date.now()) => coreStateOf({
    runOpen: run2?.state === "open",
    ended: p.ended_at != null,
    linkDown: run2 != null && lostOf(p, run2, t) != null,
    owedAtDrop: run2 != null && owedAtDropOf(p, run2),
    moving: run2 != null && t - tokensMovedAtOf(p, run2) < stallWindowOf(run2)
  });
  const owedAtDropOf = (p, run2) => p.dropped_owing == null ? owesOf(p, run2) : Number(p.dropped_owing) === 1;
  const tokensMovedAtOf = (p, run2) => {
    const a = activityOf2(Number(run2.id), String(p.seat));
    return Math.max(a?.grew_at == null ? 0 : Number(a.grew_at), Date.parse(seatedAtOf(p)));
  };
  const stallWindowOf = (run2) => Math.max(Number(run2.stall_ms ?? STALL_MS_DEFAULT), stallMsFloor());
  const owesOf = (p, run2) => {
    if (String(p.seat) === ORCHESTRATOR || owedNameOf(p, run2) != null) return true;
    if (openTaskOf(Number(run2.id), `${run2.plan}/${p.seat}`, Number(p.id)) != null) return true;
    const m = participantById(Number(p.id));
    return packOf(m)?.memberFact?.(m, packCtxOf(m)) != null;
  };
  const seatedAtOf = (p) => String(p.seated_at ?? p.joined_at);
  const progressAtOf = (p, run2, a) => Math.max(
    a?.grew_at == null ? 0 : Number(a.grew_at),
    p.progress_at == null ? 0 : Date.parse(String(p.progress_at)),
    Date.parse(seatedAtOf(p)),
    run2.resumed_at == null ? 0 : Date.parse(String(run2.resumed_at))
  );
  const activityShown = (run2, seat) => {
    const a = activityOf2(run2, seat);
    if (!a) return {};
    const text = (v) => v == null ? null : String(v);
    const open = a.open_tool == null ? null : { name: String(a.open_tool), target: String(a.open_target ?? ""), since: Number(a.open_since), boardWait: Number(a.open_wait) === 1, label: callLabel({ name: String(a.open_tool), target: String(a.open_target ?? ""), label: text(a.open_label), command: text(a.open_command) }), command: text(a.open_command) };
    const background = a.bg_target == null ? null : { target: String(a.bg_target), since: Number(a.bg_since), outputGrewAt: a.bg_grew_at == null ? null : Number(a.bg_grew_at), label: callLabel({ target: String(a.bg_target), label: text(a.bg_label), command: text(a.bg_command) }), command: text(a.bg_command) };
    return { activity: { open, background } };
  };
  const activityShownOf = (p, run2, t) => {
    const member = String(p.seat);
    const a = activityOf2(Number(run2.id), member);
    const heldSince = heldWaits.get(Number(p.id)) ?? null;
    if (a && Number(a.finished) === 1 && a.bg_target != null) return { member, state: "busy", doing: `background ${String(a.bg_target)}`, since: Number(a.bg_since) };
    if (!a) return { member, state: heldSince != null ? "waiting" : "working", doing: null, since: heldSince ?? Date.parse(seatedAtOf(p)) };
    const open = a.open_tool == null ? null : `${a.open_tool} ${String(a.open_target ?? "")}`.trim();
    if (open && heldSince != null && Number(a.open_wait) === 1) {
      const packWait = packLockWaitOf(p);
      if (packWait) return { member, state: "waiting", doing: `lock ${packWait.lock}, held by ${packWait.queuedBehind}`, since: Number(a.open_since) };
      if (a.bg_target != null) return { member, state: "busy", doing: `${minutes(t - Number(a.bg_since))} min \xB7 background ${String(a.bg_target)}`, since: Number(a.bg_since) };
      return { member, state: "waiting", doing: open, since: Number(a.open_since) };
    }
    if (open) return { member, state: "busy", doing: open, since: Number(a.open_since) };
    if (a.bg_target != null) return { member, state: "busy", doing: `background ${String(a.bg_target)}`, since: Number(a.bg_since) };
    return { member, state: "working", doing: null, since: progressAtOf(p, run2, a) };
  };
  const serverUpAt = () => {
    const r = db.prepare("SELECT value FROM server_facts WHERE name = 'server_up_at'").get();
    return r == null ? null : Number(r.value);
  };
  const lostOf = (p, run2, t) => {
    if (p.ended_at != null || heldWaits.has(Number(p.id))) return null;
    const link = (presenceOf.get(Number(run2.id)) ?? noPresence)(String(p.seat));
    if (link.connected) return null;
    const old = (at) => at == null || t - at >= LOST_MS;
    const up = serverUpAt();
    const seatedAt = Date.parse(seatedAtOf(p));
    const linkSeenAt = Math.max(link.seenAt ?? 0, link.lostAt ?? 0) || null;
    if (!old(linkSeenAt) || !old(up) || !old(seatedAt)) return null;
    const since = Math.max(linkSeenAt ?? 0, seatedAt, up ?? 0) + LOST_MS;
    if (link.lostAt == null || link.lostAt < seatedAt) return { name: "lost", reason: "no link since its join", since };
    return { name: "lost", reason: `its link was lost${link.cause ? ` (${link.cause})` : ""}`, since };
  };
  const episodeOpenOf = (run2, member, badge) => db.prepare("SELECT 1 FROM badge_episodes WHERE run = ? AND member = ? AND badge = ? AND opened_at IS NOT NULL AND closed_at IS NULL").get(run2, member, badge) != null;
  const memberView = (p, run2, t, opts = {}) => {
    const activity = activityShownOf(p, run2, t);
    if (p.ended_at != null) return { ...activity, badge: null };
    const lost = lostOf(p, run2, t);
    const shows = opts.predicate === true || episodeOpenOf(Number(run2.id), String(p.seat), "lost");
    return { ...activity, badge: lost && owedAtDropOf(p, run2) && shows ? lost : null };
  };
  const minutes = (ms) => Math.round(ms / 6e4);
  const statesOf = (run2, t, predicate = false) => {
    const r = runRowOrNone(run2);
    if (!r) return /* @__PURE__ */ new Map();
    const live = db.prepare("SELECT * FROM participants WHERE run = ? AND ended_at IS NULL ORDER BY id").all(run2);
    return new Map(live.map((p) => [String(p.seat), memberView(p, r, t, { predicate })]));
  };
  const livenessOf = (run2, st, t) => {
    if (!st) return void 0;
    const a = activityOf2(run2, st.member);
    const r = runRowOrNone(run2);
    const p = db.prepare("SELECT * FROM participants WHERE run = ? AND seat = ?").get(run2, st.member);
    const link = (presenceOf.get(run2) ?? noPresence)(st.member);
    const { member: _, ...state } = st;
    return {
      ...state,
      badge: st.badge,
      tokens: a ? Number(a.tokens) : null,
      movedAt: a?.grew_at == null ? null : new Date(Number(a.grew_at)).toISOString(),
      // D38: the two ages, since its last progress and since its last sign of life
      progressAt: progressAtOf(p, r, a),
      aliveAt: link.connected ? t : link.lostAt,
      // board-split D55: no link activity NO_TRANSCRIPT_MS after its seating: a card note, never an alarm
      ...!a && t - Date.parse(seatedAtOf(p)) >= NO_TRANSCRIPT_MS ? { note: "no transcript found: its state is presence only" } : {}
    };
  };
  const agesOf = (l) => ({ progressAt: l?.progressAt ?? null, aliveAt: l?.aliveAt ?? null });
  return { contextOf, seatStateOf, doingStaleOf, compositionOf, seatWho, postComposition, presenceOf, heldWaits, memberStateOf, tokensMovedAtOf, stallWindowOf, owesOf, seatedAtOf, activityShown, memberView, minutes, statesOf, livenessOf, agesOf };
}
var init_member_view = __esm({
  "src/board/members/member-view.ts"() {
    "use strict";
    init_events();
    init_liveness();
    init_stall();
    init_call_label();
    init_rows();
  }
});

// src/board/conversation/delivery.ts
function makeDelivery(store, rows, messages, packs, view) {
  const { db, now } = store;
  const transaction = store.tx;
  const bump = store.changes.bump;
  const { runRow, memoizedParticipants, participantById, toMessage, lastSeq } = rows;
  const { packTables, packOf, packCtxOf } = packs;
  const { heldWaits } = view;
  const unseenRows = (me, wakeCandidates = false, afterSeq = 0) => {
    const always = alwaysEventNames();
    const quoted = (names) => names.length ? names.map((n) => `'${n}'`).join(", ") : "NULL";
    const candidate = wakeCandidates ? `AND (instr(m.mentions, ?) > 0 OR instr(m.mentions, ?) > 0 OR m.event IN (${quoted(always)}) OR m.kind IN (${quoted(always)}))` : "";
    const named = wakeCandidates ? [JSON.stringify(me.name), JSON.stringify(`${me.plan}/*`)] : [];
    return db.prepare(
      `SELECT m.* FROM messages m
         WHERE m.repo = ? AND m.seq > ? AND (m.author != ? OR m.event IN (${quoted(toAuthorEventNames())})) ${candidate}
           AND NOT EXISTS (SELECT 1 FROM deliveries d WHERE d.participant = ? AND d.seq = m.seq)
         ORDER BY m.seq`
    ).all(me.repo, Math.max(afterSeq, sinceSeqOf(me.id)), me.id, ...named, me.id);
  };
  const sinceSeqOf = (id) => Number(db.prepare("SELECT since_seq FROM participants WHERE id = ?").get(id).since_seq);
  const wakingSeqs = /* @__PURE__ */ new Map();
  const unreadOf = (id, authorOf = memoizedParticipants()) => {
    const me = participantById(id);
    const sinceSeq = sinceSeqOf(id);
    const known = wakingSeqs.get(id);
    const waking = known && known.sinceSeq === sinceSeq ? known : { sinceSeq, throughSeq: 0, seqs: /* @__PURE__ */ new Set() };
    const through = lastSeq();
    for (const r of unseenRows(me, true, waking.throughSeq)) if (wakes(toMessage(r, authorOf), me)) waking.seqs.add(Number(r.seq));
    waking.throughSeq = through;
    wakingSeqs.set(id, waking);
    if (!waking.seqs.size) return 0;
    for (const d of db.prepare("SELECT seq FROM deliveries WHERE participant = ? AND seq > ?").all(id, sinceSeq)) waking.seqs.delete(Number(d.seq));
    return waking.seqs.size;
  };
  const deliverTo = (p, fromWait) => {
    const me = participantById(p.id);
    const authorOf = memoizedParticipants();
    const asMessage = (r) => toMessage(r, authorOf);
    const pack = packOf(me);
    const named = (m) => mentions(m, me) || (pack?.alsoFor?.(me, m, packCtxOf(me)) ?? false);
    const whole = profileOf(me.kind).wholeThread;
    const ownPost = (m) => whole && m.run === me.run && m.kind !== "event";
    const messages2 = transaction(() => {
      const unseen = unseenRows(me);
      const silentWhilePaused = runRow(me.run).paused != null;
      const woken = (r) => silentWhilePaused ? eventOf(asMessage(r)) === "urgent" || me.seat !== ORCHESTRATOR && eventOf(asMessage(r)) === "pause" : named(asMessage(r)) || wakes(asMessage(r), me);
      const rows2 = !unseen.some(woken) ? [] : unseen.filter((r) => woken(r) || !(silentWhilePaused && fromWait) && ownPost(asMessage(r)));
      const mark = db.prepare("INSERT INTO deliveries (participant, seq, at) VALUES (?, ?, ?)");
      for (const r of rows2) {
        mark.run(me.id, Number(r.seq), now());
        trace().event("delivered", { run: me.run, member: me.name, seq: Number(r.seq), waitedMs: Date.now() - Date.parse(String(r.at)), fromWait });
      }
      const at = now();
      db.prepare("UPDATE participants SET last_call = ? WHERE id = ?").run(at, me.id);
      if (fromWait) {
        const last = db.prepare("SELECT MAX(at) AS at FROM call_log WHERE participant = ?").get(me.id);
        if (last.at == null || Date.parse(at) - Date.parse(String(last.at)) >= WAIT_LOG_EVERY_MS) {
          db.prepare("INSERT INTO call_log (participant, at, verb) VALUES (?, ?, 'wait')").run(me.id, at);
        }
      }
      if (!fromWait) {
        const r = db.prepare("UPDATE participants SET waiting = 0 WHERE id = ? AND waiting = 1").run(me.id);
        if (Number(r.changes) > 0) bump(me.repo);
      }
      return rows2.map((r) => {
        const m = asMessage(r);
        const rel = r.by_board || m.kind !== "msg" || !m.about || !named(m) ? null : packTables.askedAbout(me, Number(r.author), m);
        return rel ? { ...m, answer: `answer with an agreement on who changes what: swarm agree "<who changes what in ${rel}>" --about ${rel} --with ${m.from}` } : m;
      });
    });
    return { full: messages2 };
  };
  const markPhaseOpenDelivered = (p, phase) => {
    const opened = db.prepare("SELECT seq, meta FROM messages WHERE run = ? AND event = ?").all(p.run, EVENTS.phase.name).filter(
      (r) => r.meta != null && JSON.parse(String(r.meta)).phase === phase
    );
    const mark = db.prepare("INSERT OR IGNORE INTO deliveries (participant, seq, at) VALUES (?, ?, ?)");
    for (const r of opened) mark.run(p.id, Number(r.seq), now());
  };
  const forgetWaking = () => wakingSeqs.clear();
  const verbs = {
    deliverMentions(p) {
      return deliverTo(p, false);
    },
    unreadMentions(p) {
      return unreadOf(p.id);
    },
    wait(p, opts = {}) {
      const { timeoutMs, mentionsOnly = false, signal: abort } = opts;
      const column = mentionsOnly ? "listening" : "waiting";
      const gen = transaction(() => {
        const me = participantById(p.id);
        db.prepare("UPDATE participants SET wait_gen = wait_gen + 1, waiting = ?, listening = ? WHERE id = ?").run(mentionsOnly ? 0 : 1, mentionsOnly ? 1 : 0, me.id);
        bump(me.repo);
        return Number(db.prepare("SELECT wait_gen FROM participants WHERE id = ?").get(me.id).wait_gen);
      });
      const current2 = () => Number(db.prepare("SELECT wait_gen FROM participants WHERE id = ?").get(p.id).wait_gen) === gen;
      const held = Date.now();
      heldWaits.set(p.id, held);
      return new Promise((resolve, reject) => {
        let settled = false;
        let poll;
        let timer;
        let timedOut = false;
        let offLocal = () => {
        };
        const finish = (d) => {
          if (settled) return;
          settled = true;
          offLocal();
          abort?.removeEventListener("abort", onAbort);
          clearInterval(poll);
          clearTimeout(timer);
          if (heldWaits.get(p.id) === held) heldWaits.delete(p.id);
          const got = !(d instanceof Error) && d.full.length > 0;
          if (got || timedOut) {
            try {
              db.prepare(`UPDATE participants SET empty_waits = ${got || !mentionsOnly ? "0" : "empty_waits + 1"} WHERE id = ?`).run(p.id);
            } catch {
            }
          }
          try {
            transaction(() => {
              const r = db.prepare(`UPDATE participants SET ${column} = 0 WHERE id = ? AND wait_gen = ? AND ${column} = 1`).run(p.id, gen);
              if (Number(r.changes) > 0) bump(participantById(p.id).repo);
            });
          } catch {
          }
          if (d instanceof Error) reject(d);
          else resolve(d);
        };
        const check = () => {
          if (settled) return;
          try {
            if (participantById(p.id).ended) return finish(runRow(p.run).state === "open" ? { full: [], ended: true } : { full: [] });
            const d = transaction(() => current2() ? deliverTo(p, true) : null);
            if (!d) return finish({ full: [], superseded: true });
            if (d.full.length) finish(d);
          } catch (e) {
            finish(e);
          }
        };
        const onAbort = () => finish({ full: [] });
        if (abort?.aborted) return onAbort();
        abort?.addEventListener("abort", onAbort);
        offLocal = store.changes.onLocal(check);
        poll = setInterval(check, WAIT_POLL_MS);
        if (timeoutMs !== void 0)
          timer = setTimeout(() => {
            timedOut = true;
            finish({ full: [] });
          }, timeoutMs);
        check();
      });
    }
  };
  return { ...verbs, unseenRows, unreadOf, markPhaseOpenDelivered, forgetWaking };
}
var WAIT_LOG_EVERY_MS;
var init_delivery = __esm({
  "src/board/conversation/delivery.ts"() {
    "use strict";
    init_kinds();
    init_events();
    init_trace();
    init_changes();
    init_rows();
    WAIT_LOG_EVERY_MS = 60 * 1e3;
  }
});

// src/board/run/runs.ts
function makeRuns(store, rows, messages, packs, view) {
  const { db, now } = store;
  const transaction = store.tx;
  const bump = store.changes.bump;
  const { runRow, phaseOf, unusedNick, participantById, lastSeq } = rows;
  const { insertMessage } = messages;
  const { packTables } = packs;
  const { seatStateOf, compositionOf, postComposition } = view;
  const endClosedOrchestratorSeats = () => {
    const at = (/* @__PURE__ */ new Date()).toISOString();
    db.prepare(
      `UPDATE participants SET ended_at = ?, doing = 'ended' WHERE ended_at IS NULL AND seat != 'orchestrator' AND run IN (
         SELECT b.id FROM runs b WHERE b.plan = ? AND b.state = 'open')
       AND NOT EXISTS (SELECT 1 FROM runs t JOIN runs b ON b.id = participants.run WHERE t.repo = b.repo AND t.plan = participants.seat AND t.state = 'open')`
    ).run(at, ORCHESTRATORS_GROUP);
  };
  endClosedOrchestratorSeats();
  const toRun = (r) => ({
    phase: phaseOf(r),
    paused: r.paused == null ? null : String(r.paused),
    pausedPerson: r.paused != null && Number(r.paused_person ?? 0) === 1,
    protocol: r.protocol == null ? null : String(r.protocol),
    authority: authorityOf(r.authority),
    base: r.base == null ? null : String(r.base),
    kindPack: kindPackOf(String(r.kind ?? "plan")),
    id: Number(r.id),
    repo: String(r.repo),
    kind: profileOf(String(r.kind ?? "plan")).kind,
    plan: String(r.plan),
    group: String(r.plan),
    title: String(r.title),
    link: r.link == null ? null : String(r.link),
    state: r.state === "closed" ? "closed" : "open",
    seats: db.prepare(`SELECT s.*, ${SEAT_STATE_SQL} AS derived, ${SEAT_STOOD_FOR_CLOSED_SQL} AS stood_for FROM seats s WHERE s.run = ? ORDER BY s.ord`).all(Number(r.id)).map((s) => ({
      id: String(s.id),
      ...s.role == null ? {} : { role: String(s.role) },
      ...s.area == null ? {} : { area: String(s.area) },
      link: s.link == null ? null : String(s.link),
      blockers: JSON.parse(String(s.blockers)),
      state: seatStateOf(r, String(s.id), s.stood_for != null)
    }))
  });
  const insertSeat = (run2, s, ord) => {
    db.prepare("INSERT INTO seats (run, id, role, area, blockers, link, ord) VALUES (?, ?, ?, ?, ?, ?, ?)").run(
      run2,
      s.id,
      s.role ?? null,
      s.area ?? null,
      JSON.stringify(s.blockers ?? []),
      s.link ?? null,
      ord
    );
  };
  const closeWith = (run2, body) => {
    runRow(run2);
    transaction(() => {
      const author = db.prepare("SELECT id FROM participants WHERE run = ? AND seat = ?").get(run2, ORCHESTRATOR) ?? db.prepare("SELECT id FROM participants WHERE run = ? ORDER BY id LIMIT 1").get(run2);
      if (author) insertMessage(participantById(Number(author.id)), body, null, "event", void 0, { event: EVENTS.closed.name });
      db.prepare("UPDATE runs SET state = 'closed', closed_at = ? WHERE id = ?").run(now(), run2);
      bump(String(runRow(run2).repo));
      db.prepare("UPDATE participants SET ended_at = COALESCE(ended_at, ?) WHERE run = ?").run(now(), run2);
      for (const p of db.prepare("SELECT id FROM participants WHERE run = ?").all(run2)) packTables.releaseAll(Number(p.id));
      endClosedOrchestratorSeats();
    });
  };
  const verbs = {
    openRun({ repo, kind = "plan", group, title, link, seats, stallMs, protocol, authority = [], base }) {
      const profile = profileOf(kind);
      if (protocol != null && !PROTOCOL_NAME.test(protocol)) throw new Error(`a protocol is named in lower case, digits and dashes (build-verify), got ${protocol}`);
      const badRole = authority.find((role) => !AUTHORITY_ROLE.test(role));
      if (badRole !== void 0) throw new Error(`a role of the authority is named in lower case, digits and dashes (tech-lead), got ${badRole}`);
      const roles = [...new Set(authority)];
      if (stallMs !== void 0 && !(Number.isInteger(stallMs) && stallMs > 0)) throw new Error(`the stall threshold takes a positive whole number of ms, got ${stallMs}`);
      const id = transaction(() => {
        const sameGroup = db.prepare("SELECT id FROM runs WHERE repo = ? AND plan = ? AND state = 'open'").get(repo, group);
        if (sameGroup) throw new Error(`group ${group} already has run ${sameGroup.id} open on this project`);
        const r = db.prepare("INSERT INTO runs (repo, kind, plan, title, link, opened_at, stall_ms, protocol, authority, base) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").run(repo, profile.kind, group, title, link ?? null, now(), stallMs ?? STALL_MS_DEFAULT, protocol ?? null, roles.length ? JSON.stringify(roles) : null, base ?? null);
        const run2 = Number(r.lastInsertRowid);
        seats.forEach((s, i) => insertSeat(run2, s, i));
        const orchestrator = db.prepare("INSERT INTO participants (run, seat, since_seq, joined_at, nick) VALUES (?, ?, ?, ?, ?)").run(
          run2,
          ORCHESTRATOR,
          lastSeq(),
          now(),
          unusedNick(repo)
        );
        insertMessage(participantById(Number(orchestrator.lastInsertRowid)), `run ${run2} opened: ${profile.kind} ${group}, ${title}`, null, "event", void 0, {
          event: EVENTS.opened.name
        });
        bump(repo);
        return run2;
      });
      return toRun(runRow(id));
    },
    addSeat(run2, spec) {
      const r = runRow(run2);
      if (r.state !== "open") throw new Error(`run ${run2} is closed`);
      if (spec.id === ORCHESTRATOR) throw new Error(`"${ORCHESTRATOR}" is not a seat`);
      return transaction(() => {
        const ids = db.prepare("SELECT id FROM seats WHERE run = ?").all(run2).map((x) => String(x.id));
        if (ids.includes(spec.id)) throw new Error(`seat ${spec.id} is already in run ${run2}`);
        const unknown = (spec.blockers ?? []).filter((b) => !ids.includes(b));
        if (unknown.length) throw new Error(`unknown blocker ${unknown.join(", ")} in run ${run2}`);
        const ord = Number(db.prepare("SELECT COALESCE(MAX(ord), -1) AS o FROM seats WHERE run = ?").get(run2).o) + 1;
        insertSeat(run2, spec, ord);
        const orchestrator = db.prepare("SELECT id FROM participants WHERE run = ? AND seat = ?").get(run2, ORCHESTRATOR);
        postComposition(participantById(Number(orchestrator.id)), spec.id, "+", "added");
        return toRun(runRow(run2)).seats.find((x) => x.id === spec.id);
      });
    },
    closeRun(run2) {
      closeWith(run2, `run ${run2} closed`);
    },
    reopenRun(run2) {
      const r = runRow(run2);
      if (r.state === "open") throw new Error(`run ${run2} is open`);
      if (r.pruned_at != null) throw new Error(`run ${run2} is past the retention: its posts are gone`);
      transaction(() => {
        const later = db.prepare("SELECT id, state FROM runs WHERE repo = ? AND plan = ? AND id != ? AND (state = 'open' OR id > ?) ORDER BY (state = 'open') DESC, id DESC LIMIT 1").get(String(r.repo), String(r.plan), run2, run2);
        if (later) throw new Error(later.state === "open" ? `group ${String(r.plan)} already has run ${later.id} open on this project` : `run ${later.id} of group ${String(r.plan)} came after it`);
        db.prepare("UPDATE runs SET state = 'open', closed_at = NULL WHERE id = ?").run(run2);
        const orchestrator = db.prepare("SELECT id FROM participants WHERE run = ? AND seat = ?").get(run2, ORCHESTRATOR);
        db.prepare("UPDATE participants SET ended_at = NULL, doing = 'reopened the run', last_call = ? WHERE id = ?").run(now(), Number(orchestrator.id));
        for (const table of ["member_activity", "liveness_warned", "member_links"]) db.prepare(`DELETE FROM ${table} WHERE run = ? AND member = ?`).run(run2, ORCHESTRATOR);
        insertMessage(participantById(Number(orchestrator.id)), `run ${run2} reopened`, null, "event", void 0, { event: EVENTS.reopened.name });
        bump(String(r.repo));
      });
      return toRun(runRow(run2));
    },
    archiveIdle(at = /* @__PURE__ */ new Date()) {
      const idle = verbs.runs().filter((r) => r.group !== ORCHESTRATORS_GROUP && r.paused == null).map((r) => ({ id: r.id, idleMs: at.getTime() - Date.parse(verbs.lastActivity(r.id)) })).filter((r) => r.idleMs >= IDLE_ARCHIVE_MS);
      for (const r of idle) closeWith(r.id, `run ${r.id} archived: no activity for ${Math.floor(r.idleMs / DAY_MS)} d`);
      return idle.map((r) => r.id);
    },
    lastActivity(run2) {
      const r = runRow(run2);
      const row = db.prepare("SELECT MAX(COALESCE(p.last_call, p.joined_at)) AS calls, (SELECT MAX(m.at) FROM messages m JOIN participants q ON q.id = m.author WHERE q.run = ? AND m.by_board = 0) AS posts FROM participants p WHERE p.run = ?").get(run2, run2);
      return [String(r.opened_at), row?.calls, row?.posts].filter((v) => typeof v === "string").sort().at(-1);
    },
    runs() {
      return db.prepare("SELECT * FROM runs WHERE state = 'open' ORDER BY id").all().map(toRun);
    },
    composition(run2) {
      runRow(run2);
      return compositionOf(run2);
    }
  };
  return verbs;
}
var PROTOCOL_NAME, AUTHORITY_ROLE, DAY_MS, IDLE_ARCHIVE_MS;
var init_runs = __esm({
  "src/board/run/runs.ts"() {
    "use strict";
    init_kinds();
    init_events();
    init_stall();
    init_wire();
    init_rows();
    init_pack_bridge();
    PROTOCOL_NAME = /^[a-z0-9][a-z0-9-]*$/;
    AUTHORITY_ROLE = /^[a-z0-9][a-z0-9-]*$/;
    DAY_MS = 24 * 60 * 60 * 1e3;
    IDLE_ARCHIVE_MS = DAY_MS;
  }
});

// src/board/run/pause.ts
function messageLine(m) {
  const first = m.body.split(/\r?\n/)[0];
  const text = first.length > LINE_WIDTH ? `${first.slice(0, LINE_WIDTH - 1)}\u2026` : first;
  const kind = m.kind === "msg" ? "" : ` (${m.kind})`;
  const about = m.about ? ` about ${m.about}` : "";
  return `#${m.seq} ${m.from}${kind}${about}: ${text}`;
}
function makePause(store, rows, messages, delivery) {
  const { db, now } = store;
  const transaction = store.tx;
  const { runRow, memoizedParticipants, participantById, toMessage, live } = rows;
  const { insertMessage } = messages;
  const { unseenRows } = delivery;
  const verbs = {
    pause(p, text = "", opts = {}) {
      const fresh = live(p);
      if (fresh.seat !== ORCHESTRATOR) throw new Error(`pause: only the orchestrator pauses its run; ${fresh.name} is not ${fresh.plan}/${ORCHESTRATOR}`);
      const r = runRow(fresh.run);
      if (r.state !== "open") throw new Error(`run ${fresh.run} is closed`);
      if (r.paused != null) throw new Error(`run ${fresh.run} is already paused`);
      const said = text.trim();
      return transaction(() => {
        const person = opts.person === true;
        db.prepare("UPDATE runs SET paused = ?, paused_person = ? WHERE id = ?").run(said, person ? 1 : 0, fresh.run);
        const why = person ? `: waiting on the person${said ? `: ${said}` : ""}` : said ? `: ${said}` : "";
        return insertMessage(fresh, `pause: stop where you are and wait for the resume${why}`, null, "event", [`${fresh.plan}/*`], { event: EVENTS.pause.name, meta: { person, text: said } });
      });
    },
    resume(p, text = "") {
      const fresh = live(p);
      if (fresh.seat !== ORCHESTRATOR) throw new Error(`resume: only the orchestrator resumes its run; ${fresh.name} is not ${fresh.plan}/${ORCHESTRATOR}`);
      const r = runRow(fresh.run);
      if (r.state !== "open") throw new Error(`run ${fresh.run} is closed`);
      if (r.paused == null) throw new Error(`run ${fresh.run} is not paused`);
      const said = text.trim();
      return transaction(() => {
        const me = participantById(fresh.id);
        const authorOf = memoizedParticipants();
        const held = unseenRows(me).map((r2) => toMessage(r2, authorOf)).filter((m) => m.run === me.run && wakes(m, me));
        const mark = db.prepare("INSERT OR IGNORE INTO deliveries (participant, seq, at) VALUES (?, ?, ?)");
        for (const m of held) mark.run(me.id, m.seq, now());
        db.prepare("UPDATE runs SET paused = NULL, paused_person = 0, resumed_at = ?, stall_posts = 0 WHERE id = ?").run(now(), fresh.run);
        const message = insertMessage(fresh, `resume: continue${said ? `: ${said}` : ""}`, null, "event", [`${fresh.plan}/*`], { event: EVENTS.resume.name });
        return { ...message, held: held.map(messageLine) };
      });
    },
    pausedOf(run2) {
      const r = runRow(run2);
      return r.paused == null ? null : String(r.paused);
    }
  };
  return verbs;
}
var LINE_WIDTH;
var init_pause = __esm({
  "src/board/run/pause.ts"() {
    "use strict";
    init_events();
    init_rows();
    LINE_WIDTH = 100;
  }
});

// src/board/members/members.ts
import path14 from "node:path";
function makeMembers(store, rows, messages, packs, owing, view, delivery) {
  const { db, now } = store;
  const transaction = store.tx;
  const { runRowOrNone, runRow, nickOf, unusedNick, PARTICIPANT_SQL, toParticipant, memoizedParticipants, participantById, lastSeq, live } = rows;
  const { insertMessage, openTaskOf } = messages;
  const { packOf, packCtxOf, factEntry, registry: registry2 } = packs;
  const { owedNameOf } = owing;
  const { contextOf, doingStaleOf, compositionOf, seatWho, memberStateOf, owesOf, seatedAtOf, statesOf, livenessOf, agesOf } = view;
  const { unreadOf } = delivery;
  const verbs = {
    join({ run: run2, seat, doing, files, place }) {
      const r = runRow(run2);
      if (r.state !== "open") throw new Error(`run ${run2} is closed`);
      if (seat === ORCHESTRATOR) throw new Error(`"${ORCHESTRATOR}" is not a seat`);
      const profile = profileOf(String(r.kind ?? "plan"));
      const role = db.prepare("SELECT role FROM seats WHERE run = ? AND id = ?").get(run2, seat);
      const given = registry2.forMember(profile.kind, role?.role == null ? null : String(role.role));
      const packName = given.pack?.name ?? null;
      const verify = given.verify ? 1 : 0;
      if (files.length && packName === null) throw new Error(registry2.declaredRefused(profile.kind));
      const where = place && packName !== null ? path14.resolve(place) : null;
      return transaction(() => {
        let entry2 = "new";
        const id = transaction(() => {
          const existing = db.prepare("SELECT id, nick, ended_at FROM participants WHERE run = ? AND seat = ?").get(run2, seat);
          const seatRow = db.prepare("SELECT 1 FROM seats WHERE run = ? AND id = ?").get(run2, seat);
          if (!seatRow && !existing) throw new Error(`seat ${seat} is not declared in run ${run2}: declare it first with \`seat add ${seat}\``);
          const fresh = () => unusedNick(String(r.repo), run2);
          if (existing) {
            entry2 = existing.ended_at == null ? "again" : "back";
            db.prepare("UPDATE participants SET doing = ?, files = ?, place = ?, ended_at = NULL, idle_ended = 0, dropped_owing = NULL, nick = COALESCE(nick, ?), pack = ?, verify = ?, pack_chosen = 1, last_call = ?, seated_at = ? WHERE id = ?").run(
              doing,
              JSON.stringify(files),
              where,
              existing.nick == null ? fresh() : null,
              packName,
              verify,
              now(),
              now(),
              Number(existing.id)
            );
            db.prepare("DELETE FROM member_activity WHERE run = ? AND member = ?").run(run2, seat);
            db.prepare("DELETE FROM liveness_warned WHERE run = ? AND member = ?").run(run2, seat);
            db.prepare("DELETE FROM badge_episodes WHERE run = ? AND member = ? AND opened_at IS NULL").run(run2, seat);
            db.prepare("UPDATE badge_episodes SET closed_at = ? WHERE run = ? AND member = ? AND closed_at IS NULL").run(Date.now(), run2, seat);
            db.prepare("DELETE FROM member_links WHERE run = ? AND member = ?").run(run2, seat);
            return Number(existing.id);
          }
          const earliest = db.prepare("SELECT MIN(seq) AS seq FROM messages WHERE run = ? AND mentions LIKE ?").get(run2, `%"${String(r.plan)}/${seat}"%`);
          const since = earliest?.seq != null ? Math.min(lastSeq(), Number(earliest.seq) - 1) : lastSeq();
          const ins = db.prepare("INSERT INTO participants (run, seat, place, doing, files, since_seq, joined_at, nick, pack, verify, pack_chosen) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)").run(run2, seat, where, doing, JSON.stringify(files), since, now(), fresh(), packName, verify);
          return Number(ins.lastInsertRowid);
        });
        db.prepare("UPDATE participants SET doing_at = ?, doing_seq = ? WHERE id = ?").run(now(), lastSeq(), id);
        const member = participantById(id);
        packOf(member)?.onJoin?.(member, packCtxOf(member), files);
        if (entry2 === "new") insertMessage(member, `joined: ${doing} \xB7 + ${seatWho(run2, seat)}`, null, "event", void 0, { event: EVENTS.joined.name });
        else if (entry2 === "back") insertMessage(member, `+ ${seatWho(run2, seat)} back: ${doing}`, null, "event", void 0, { event: EVENTS.joined.name });
        if (entry2 === "new") {
          const declared = Number(db.prepare("SELECT COUNT(*) AS n FROM seats WHERE run = ?").get(run2).n);
          const seated = Number(db.prepare("SELECT COUNT(*) AS n FROM participants WHERE run = ? AND seat != ?").get(run2, ORCHESTRATOR).n);
          const phased = db.prepare("SELECT 1 FROM messages WHERE run = ? AND event = ?").get(run2, EVENTS.phase.name) !== void 0;
          if (!phased && declared > 0 && seated >= declared && db.prepare("SELECT 1 FROM seats s WHERE s.run = ? AND NOT EXISTS (SELECT 1 FROM participants p WHERE p.run = s.run AND p.seat = s.id)").get(run2) === void 0) {
            const tasked = db.prepare(`SELECT 1 FROM messages m JOIN seats s ON s.run = m.run WHERE m.run = ? AND m.kind != 'event' AND m.mentions LIKE '%"' || ? || '/' || s.id || '"%'`).get(run2, String(member.plan)) !== void 0;
            const allJoined = { tasked };
            insertMessage(member, `all joined: ${declared} seat${declared === 1 ? "" : "s"}`, null, "event", [`${member.plan}/${ORCHESTRATOR}`], { event: EVENTS["all-joined"].name, meta: allJoined });
          }
        }
        return { member, roster: verbs.roster(member.repo), composition: compositionOf(run2), entry: entry2 };
      });
    },
    participant(name, repo = null) {
      const i = name.lastIndexOf("/");
      if (i <= 0) return null;
      const plan = name.slice(0, i);
      const seat = name.slice(i + 1);
      const r = db.prepare(`${PARTICIPANT_SQL} WHERE r.plan = ? AND p.seat = ? ORDER BY (r.repo = ?) DESC, (r.state = 'open') DESC, r.id DESC LIMIT 1`).get(plan, seat, repo ?? "");
      return r ? toParticipant(r) : null;
    },
    identify({ place }) {
      if (!place) return null;
      const here = canonicalPath(place);
      const rows2 = db.prepare(`${PARTICIPANT_SQL} WHERE p.place IS NOT NULL AND p.ended_at IS NULL AND r.state = 'open'`).all().filter(
        (r) => {
          const root = canonicalPath(String(r.place));
          return here === root || here.startsWith(root.endsWith(path14.sep) ? root : root + path14.sep);
        }
      );
      if (!rows2.length) return null;
      const deepest = Math.max(...rows2.map((r) => String(r.place).length));
      const best = rows2.filter((r) => String(r.place).length === deepest);
      return best.length === 1 ? toParticipant(best[0]) : null;
    },
    setDoing(p, doing) {
      const fresh = live(p);
      const said = insertMessage(fresh, `doing: ${doing}`, null, "event");
      db.prepare("UPDATE participants SET doing = ?, doing_at = ?, doing_seq = ? WHERE id = ?").run(doing, now(), said.seq, fresh.id);
    },
    end(p) {
      const fresh = live(p);
      const idleEnded = verbs.idle(fresh) ? 1 : 0;
      transaction(() => {
        const freed = packOf(fresh)?.onEnded?.(fresh, packCtxOf(fresh)) ?? null;
        const lastDoing = freed?.lastDoing ?? "ended";
        const ended = { event: EVENTS.ended.name };
        const said = `- ${seatWho(fresh.run, fresh.seat)} ended`;
        insertMessage(fresh, freed?.note ? `${said}
${freed.note}` : said, null, "event", freed?.mentions, ended);
        db.prepare("UPDATE participants SET ended_at = ?, idle_ended = ?, doing = ? WHERE id = ?").run(now(), idleEnded, lastDoing, fresh.id);
      });
    },
    roster(repo) {
      const authorOf = memoizedParticipants();
      const rows2 = db.prepare(`${PARTICIPANT_SQL} WHERE r.repo = ? AND r.state = 'open' AND p.ended_at IS NULL ORDER BY r.id, p.id`).all(repo);
      const t = Date.now();
      const statesByRun = /* @__PURE__ */ new Map();
      const stateIn = (run2, member) => {
        if (!statesByRun.has(run2)) statesByRun.set(run2, statesOf(run2, t));
        return statesByRun.get(run2).get(member);
      };
      const runsRead = /* @__PURE__ */ new Map();
      const runOf = (run2) => runsRead.has(run2) ? runsRead.get(run2) : runsRead.set(run2, runRowOrNone(run2)).get(run2);
      return rows2.map((r) => ({
        name: `${r.plan}/${r.seat}`,
        nick: nickOf(r),
        run: Number(r.run),
        plan: String(r.plan),
        seat: String(r.seat),
        doing: String(r.doing),
        files: JSON.parse(String(r.files)),
        held: registry2.heldOf(db, Number(r.id)),
        badge: stateIn(Number(r.run), String(r.seat))?.badge ?? null,
        context: contextOf(Number(r.run), String(r.seat)),
        worktree: r.place == null ? null : String(r.place),
        // AGENTS EXCEPTION (rule D24): the roster's JSON key, frozen
        // board-split D49: the one state; what it does (busy on a call or a background task) is its activity
        // U-F12: the pack's fact (merging) is the state word here too, as in the snapshot
        state: memberStateOf(r, runOf(Number(r.run)), t),
        activity: stateIn(Number(r.run), String(r.seat))?.doing ?? null,
        ...agesOf(livenessOf(Number(r.run), stateIn(Number(r.run), String(r.seat)), t)),
        unread: unreadOf(Number(r.id), authorOf),
        task: openTaskOf(Number(r.run), `${r.plan}/${r.seat}`, Number(r.id)),
        doingAt: Date.parse(String(r.doing_at ?? seatedAtOf(r))),
        doingStale: doingStaleOf(r),
        ...factEntry(toParticipant(r))
      }));
    },
    endedMembers(repo) {
      const rows2 = db.prepare(`${PARTICIPANT_SQL} WHERE r.repo = ? AND r.state = 'open' AND p.ended_at IS NOT NULL`).all(repo);
      return [...new Set(rows2.map((r) => `${r.plan}/${r.seat}`))];
    },
    owingMembers(run2) {
      const r = runRowOrNone(run2);
      if (!r) return [];
      const live2 = db.prepare("SELECT * FROM participants WHERE run = ? AND ended_at IS NULL AND seat != ? ORDER BY id").all(run2, ORCHESTRATOR);
      return live2.filter((p) => owesOf(p, r)).map((p) => `${String(r.plan)}/${String(p.seat)}`);
    },
    heldBy(p) {
      return (packOf(p)?.held?.(db, p.id) ?? []).map((d) => d.path);
    },
    idle(p) {
      const row = db.prepare("SELECT * FROM participants WHERE id = ?").get(p.id);
      if (!row || row.ended_at != null || String(row.seat) === ORCHESTRATOR || Number(row.empty_waits) < 2) return false;
      if (owedNameOf(row, runRow(Number(row.run))) != null) return false;
      if (openTaskOf(p.run, p.name, p.id) != null) return false;
      const fresh = participantById(p.id);
      if (packOf(fresh)?.busy?.(fresh, packCtxOf(fresh))) return false;
      return unreadOf(p.id) === 0;
    }
  };
  return verbs;
}
var init_members = __esm({
  "src/board/members/members.ts"() {
    "use strict";
    init_place();
    init_kinds();
    init_events();
    init_rows();
  }
});

// src/board/phases/phases.ts
function makePhases(store, rows, messages, owing, delivery, allDoneOnce) {
  const { db, now } = store;
  const transaction = store.tx;
  const { runRowOrNone, runRow, phaseOf, participantById, live } = rows;
  const { insertMessage } = messages;
  const { phaseScopeOf, phaseOpenedSeqOf, phaseMembersOf, owedNameOf, progressOf } = owing;
  const { markPhaseOpenDelivered } = delivery;
  const doneWakeCase = (p, name, progress) => {
    const r = runRow(p.run);
    const watch = r.phase_watch == null ? [] : JSON.parse(String(r.phase_watch));
    if (watch.includes(p.seat)) return "watched";
    const orch = db.prepare("SELECT id FROM participants WHERE run = ? AND seat = ?").get(p.run, ORCHESTRATOR);
    if (orch) {
      const asked = db.prepare("SELECT seq, mentions FROM messages WHERE run = ? AND author = ? AND seq > ? AND kind != 'event' ORDER BY seq DESC").all(p.run, Number(orch.id), phaseOpenedSeqOf(p.run)).find(
        (m) => JSON.parse(String(m.mentions)).includes(p.name)
      );
      if (asked) {
        const answered = db.prepare("SELECT 1 FROM messages WHERE author = ? AND seq > ? AND kind != 'event' LIMIT 1").get(p.id, Number(asked.seq));
        if (!answered) return `no post since the orchestrator's #${Number(asked.seq)}`;
      }
    }
    if (progress.of - progress.done === 1) {
      const scope = phaseScopeOf(r, name);
      const straggler = phaseMembersOf(p.run, name).find((m) => owesPhase(m, scope) && !progress.gone.includes(m.member));
      if (straggler) return `all but ${straggler.seat}`;
    }
    return null;
  };
  const verbs = {
    phase(p, name, text, opts = {}) {
      const fresh = live(p);
      if (fresh.seat !== ORCHESTRATOR) throw new Error(`phase: only the orchestrator opens a phase; ${fresh.name} is not ${fresh.plan}/${ORCHESTRATOR}`);
      if (!PHASE_NAME.test(name)) throw new Error(`phase: a phase name is one word, got ${JSON.stringify(name)}`);
      const said = text.trim();
      if (!said) throw new Error(`phase ${name}: what does it ask?`);
      if (runRow(fresh.run).state !== "open") throw new Error(`run ${fresh.run} is closed`);
      return transaction(() => {
        const seatOf3 = (w) => w.slice(w.lastIndexOf("/") + 1).replace(/^@/, "");
        const watch = (opts.watch ?? []).map(seatOf3).filter(Boolean);
        const only = [...new Set((opts.for ?? []).map(seatOf3).filter(Boolean))];
        const unknown = only.filter((s) => s === ORCHESTRATOR || !db.prepare("SELECT 1 FROM seats WHERE run = ? AND id = ?").get(fresh.run, s) && !db.prepare("SELECT 1 FROM participants WHERE run = ? AND seat = ?").get(fresh.run, s));
        if (unknown.length) throw new Error(`phase ${name}: --for names no seat of run ${fresh.run}: ${unknown.join(", ")}`);
        const before = runRow(fresh.run);
        const stillOwed = before.phase == null ? [] : (() => {
          const scope = phaseScopeOf(before, String(before.phase));
          return phaseMembersOf(fresh.run, String(before.phase)).filter((m) => owesPhase(m, scope)).map((m) => m.member);
        })();
        const earlier = db.prepare("SELECT meta FROM messages WHERE run = ? AND event = ? ORDER BY seq").all(fresh.run, EVENTS.phase.name).map((r) => String(JSON.parse(String(r.meta ?? "{}")).phase ?? ""));
        db.prepare("UPDATE runs SET phase = ?, phase_text = ?, phase_watch = ?, phase_for = ?, phase_at = ? WHERE id = ?").run(name, said, watch.length ? JSON.stringify(watch) : null, only.length ? JSON.stringify(only) : null, now(), fresh.run);
        db.prepare("DELETE FROM phase_done WHERE run = ? AND phase = ?").run(fresh.run, name);
        db.prepare("DELETE FROM liveness_warned WHERE run = ? AND member = ? AND cond = ?").run(fresh.run, ORCHESTRATOR, `all-done ${name}`);
        const woken = only.length ? only.map((s) => `${fresh.plan}/${s}`) : [`${fresh.plan}/*`];
        return { ...insertMessage(fresh, `phase ${name}: ${said}`, null, "event", woken, { event: EVENTS.phase.name, meta: { phase: name } }), stillOwed, earlier };
      });
    },
    currentPhase(run2) {
      return phaseOf(runRow(run2));
    },
    showPhase(p) {
      const fresh = participantById(p.id);
      const phase = phaseOf(runRow(fresh.run));
      if (!phase) return null;
      const key = `${phase.name}#${phaseOpenedSeqOf(fresh.run)}`;
      const shown = db.prepare("SELECT phase_shown FROM participants WHERE id = ?").get(fresh.id);
      if (shown.phase_shown === key) return { phase, first: false };
      db.prepare("UPDATE participants SET phase_shown = ? WHERE id = ?").run(key, fresh.id);
      return { phase, first: true };
    },
    done(p, name, opts = {}) {
      const fresh = live(p);
      const unmergedSuffix = opts.unmerged ? `; unmerged ${opts.unmerged}` : "";
      if (fresh.seat === ORCHESTRATOR) throw new Error("done: the orchestrator opens phases; a member runs done");
      const current2 = phaseOf(runRow(fresh.run));
      if (!current2) throw new Error(`done ${name}: no phase is open in run ${fresh.run}`);
      const orch = `${fresh.plan}/${ORCHESTRATOR}`;
      const notOwedOf = () => {
        const r = runRow(fresh.run);
        const scope = phaseScopeOf(r, name);
        return phaseIsForSeat(scope, fresh.seat) ? null : { forSeats: scope.forSeats ?? [] };
      };
      const owesNow = () => owedNameOf(db.prepare("SELECT * FROM participants WHERE id = ?").get(fresh.id), runRow(fresh.run));
      if (current2.name !== name) {
        const opened = db.prepare("SELECT meta FROM messages WHERE run = ? AND event = ?").all(fresh.run, EVENTS.phase.name).some(
          (r) => r.meta != null && JSON.parse(String(r.meta)).phase === name
        );
        if (!opened) throw new Error(`done ${name}: the current phase is ${current2.name}`);
        return transaction(() => {
          const added = Number(db.prepare("INSERT OR IGNORE INTO phase_done (run, participant, phase, at) VALUES (?, ?, ?, ?)").run(fresh.run, fresh.id, name, now()).changes) > 0;
          const progress = progressOf(fresh.run, name);
          if (!added) return { progress, all: false, already: true, late: true, owesNow: owesNow(), notOwed: null, message: null };
          const message = insertMessage(fresh, `late done ${name}; the current phase is ${current2.name}${unmergedSuffix}`, null, "event", [orch], { event: EVENTS.done.name, meta: { phase: name } });
          return { progress, all: false, already: false, late: true, owesNow: owesNow(), notOwed: null, message };
        });
      }
      return transaction(() => {
        const added = Number(db.prepare("INSERT OR IGNORE INTO phase_done (run, participant, phase, at) VALUES (?, ?, ?, ?)").run(fresh.run, fresh.id, name, now()).changes) > 0;
        const progress = progressOf(fresh.run, name);
        const all2 = everyOwingDone(progress);
        if (!added) return { progress, all: all2, already: true, late: false, owesNow: null, notOwed: notOwedOf(), message: null };
        db.prepare("UPDATE participants SET doing = ? WHERE id = ?").run(`done ${name}`, fresh.id);
        const wakeCase = doneWakeCase(fresh, name, progress);
        const body = `done ${name} (${progress.done}/${progress.of})${goneSuffix(progress.gone)}${wakeCase ? `: ${wakeCase}` : ""}${unmergedSuffix}`;
        const message = insertMessage(fresh, body, null, "event", wakeCase ? [orch] : [], { event: EVENTS.done.name, meta: { phase: name } });
        markPhaseOpenDelivered(fresh, name);
        allDoneOnce(fresh, progress);
        return { progress, all: all2, already: false, late: false, owesNow: null, notOwed: notOwedOf(), message };
      });
    },
    phaseProgress(run2) {
      const r = runRow(run2);
      return progressOf(run2, r.phase == null ? null : String(r.phase));
    },
    owedPhase(p) {
      const row = db.prepare("SELECT * FROM participants WHERE id = ?").get(p.id);
      if (!row || row.ended_at != null) return null;
      const r = runRowOrNone(Number(row.run));
      return r && owedNameOf(row, r) != null ? phaseOf(r) : null;
    }
  };
  return verbs;
}
function makeAllDone(store, messages) {
  const { db } = store;
  const { insertMessage } = messages;
  const allDoneOnce = (author, progress) => {
    if (!everyOwingDone(progress)) return false;
    if (Number(db.prepare("INSERT OR IGNORE INTO liveness_warned (run, member, cond) VALUES (?, ?, ?)").run(author.run, ORCHESTRATOR, `all-done ${progress.phase}`).changes) !== 1) return false;
    const body = progress.gone.length ? `all done ${progress.phase} but the lost: ${progress.done}/${progress.of} done; lost, not done: ${progress.gone.join(", ")}: dispatch each again or end its seat, then open the next phase` : `all done ${progress.phase}: every member is done (${progress.done}/${progress.of}); open the next phase`;
    insertMessage(author, body, null, "event", [`${author.plan}/${ORCHESTRATOR}`], {
      event: EVENTS["all-done"].name,
      meta: { phase: progress.phase }
    });
    return true;
  };
  return allDoneOnce;
}
var goneSuffix, PHASE_NAME;
var init_phases = __esm({
  "src/board/phases/phases.ts"() {
    "use strict";
    init_events();
    init_owing();
    init_rows();
    goneSuffix = (gone) => gone.length ? ` (${gone.length} lost: ${gone.join(", ")})` : "";
    PHASE_NAME = /^[\w.-]+$/;
  }
});

// src/board/openings.ts
function makeRunThread(store, rows) {
  const { db } = store;
  const { runRowOrNone } = rows;
  const threadOf = (repo, run2) => {
    const row = runRowOrNone(run2);
    if (!row || String(row.repo) !== repo) throw new Error(`no run ${run2} in this project`);
    const openings = db.prepare("SELECT seq, at, meta FROM messages WHERE run = ? AND event = ? ORDER BY seq").all(run2, EVENTS.phase.name).map((r) => ({
      name: String(JSON.parse(String(r.meta ?? "{}")).phase ?? ""),
      seq: Number(r.seq),
      at: String(r.at)
    }));
    return { row, openings };
  };
  const runMessages = (run2) => db.prepare("SELECT * FROM messages WHERE run = ? ORDER BY seq").all(run2);
  return { threadOf, runMessages };
}
var init_openings = __esm({
  "src/board/openings.ts"() {
    "use strict";
    init_events();
  }
});

// src/board/phases/phase-history.ts
function makePhaseHistory(store, rows) {
  const { db } = store;
  const { threadOf, runMessages } = makeRunThread(store, rows);
  const verbs = {
    phases(repo, run2) {
      const { openings } = threadOf(repo, run2);
      const rows2 = runMessages(run2);
      const current2 = openings.at(-1)?.seq ?? null;
      return openings.map((o, i) => {
        const end = openings[i + 1]?.seq ?? Infinity;
        const inside2 = rows2.filter((r) => Number(r.seq) > o.seq && Number(r.seq) < end);
        const latest = !openings.some((x, j) => j > i && x.name === o.name);
        const done = latest ? Number(db.prepare("SELECT COUNT(*) AS n FROM phase_done WHERE run = ? AND phase = ?").get(run2, o.name).n) : null;
        return { name: o.name, seq: o.seq, at: o.at, current: o.seq === current2, posts: inside2.filter((r) => r.kind !== "event").length, urgent: inside2.filter((r) => r.kind === "urgent").length, done };
      });
    }
  };
  return verbs;
}
var init_phase_history = __esm({
  "src/board/phases/phase-history.ts"() {
    "use strict";
    init_openings();
  }
});

// src/board/conversation/talk.ts
function makeTalk(store, rows, messages, packs) {
  const { db } = store;
  const transaction = store.tx;
  const { participantById, openPlans, activeNames, live } = rows;
  const { insertMessage } = messages;
  const { packOf, packCtxOf } = packs;
  const verbs = {
    post(p, body, opts = {}) {
      const fresh = live(p);
      let named;
      if (opts.kind === "agreement") {
        const parsed = parseMentions(body, fresh.plan, openPlans(fresh.repo), activeNames(fresh.repo));
        const extra = (opts.with ?? []).map((w) => w.trim().replace(/^@/, "")).filter(Boolean);
        const given = extra.length ? parseMentions(extra.map((w) => `@${w}`).join(" "), fresh.plan, openPlans(fresh.repo), activeNames(fresh.repo)) : [];
        const holders = !parsed.length && !given.length && opts.about ? (packOf(fresh)?.defaultParties?.(opts.about, packCtxOf(fresh)) ?? []).filter((n) => n !== fresh.name) : [];
        named = [.../* @__PURE__ */ new Set([...parsed, ...given, ...holders])].filter((n) => n !== fresh.name);
        if (!named.length && fresh.pack !== null) throw new Error("agree needs another party: @<seat> or --with <seat>; to inform, use post");
      }
      const after = [...new Set((opts.after ?? []).map((w) => w.trim().replace(/^@/, "")).map((w) => w.slice(w.lastIndexOf("/") + 1)).filter(Boolean))];
      const task = opts.task || after.length > 0;
      if (task) {
        if (fresh.seat !== ORCHESTRATOR) throw new Error(`post --task: only the orchestrator posts a task; ${fresh.name} is not ${fresh.plan}/${ORCHESTRATOR}`);
        if (opts.kind && opts.kind !== "msg") throw new Error("post --task: a task is a plain post");
        const mentioned = parseMentions(body, fresh.plan, openPlans(fresh.repo), activeNames(fresh.repo));
        const isSeat = (s) => s !== ORCHESTRATOR && (db.prepare("SELECT 1 FROM seats WHERE run = ? AND id = ?").get(fresh.run, s) != null || db.prepare("SELECT 1 FROM participants WHERE run = ? AND seat = ?").get(fresh.run, s) != null);
        const target = mentioned.length === 1 && mentioned[0].startsWith(`${fresh.plan}/`) ? mentioned[0].slice(fresh.plan.length + 1) : null;
        if (!target || !isSeat(target)) throw new Error(`post --task: a task mentions exactly one seat of run ${fresh.run}; this one mentions ${mentioned.join(", ") || "none"}`);
        const unknown = after.filter((s) => !isSeat(s) || s === target);
        if (unknown.length) throw new Error(`post --after: names no other seat of run ${fresh.run}: ${unknown.join(", ")}`);
      }
      return transaction(() => {
        const message = insertMessage(fresh, body, opts.about ?? null, opts.kind ?? "msg", void 0, named ? { parties: named } : {});
        if (task) db.prepare("UPDATE messages SET task = 1, after = ? WHERE seq = ?").run(after.length ? JSON.stringify(after) : null, message.seq);
        return message;
      });
    },
    endorse(p, seq) {
      const fresh = live(p);
      const r = db.prepare("SELECT * FROM messages WHERE seq = ?").get(seq);
      if (!r) throw new Error(`unknown message #${seq}`);
      if (r.kind !== "agreement") throw new Error(`#${seq} is not an agreement`);
      if (Number(r.author) === fresh.id) throw new Error(`#${seq} is your own agreement`);
      const author = participantById(Number(r.author));
      const about = r.about == null ? null : String(r.about);
      return insertMessage(fresh, `endorses #${seq}`, about, "endorsement", [author.name], { endorses: seq });
    }
  };
  return verbs;
}
var init_talk = __esm({
  "src/board/conversation/talk.ts"() {
    "use strict";
    init_mentions();
    init_rows();
  }
});

// src/board/progress-line.ts
var seatsOf, progressText;
var init_progress_line = __esm({
  "src/board/progress-line.ts"() {
    "use strict";
    seatsOf = (members) => members.map((m) => m.slice(m.lastIndexOf("/") + 1)).join(", ");
    progressText = (p) => `${p.done}/${p.of} done${p.gone.length ? `, ${p.gone.length} lost: ${seatsOf(p.gone)}` : ""}`;
  }
});

// src/board/members/states.ts
function makeMemberStates(store, rows, messages, packs, owing, view, allDoneOnce) {
  const { db } = store;
  const transaction = store.tx;
  const bump = store.changes.bump;
  const { runRowOrNone, participantById, orchestratorIn } = rows;
  const { insertMessage, tellAwaiting } = messages;
  const { packOf, packCtxOf } = packs;
  const { progressOf } = owing;
  const { postComposition, presenceOf, memberStateOf, tokensMovedAtOf, stallWindowOf, owesOf, memberView, minutes, statesOf } = view;
  const badgesShown = /* @__PURE__ */ new Map();
  const unansweredOf = (run2, orch) => {
    const lastAnswer = Number(db.prepare("SELECT MAX(seq) AS s FROM messages WHERE author = ? AND kind = 'msg' AND event IS NULL").get(orch.id).s ?? 0);
    const q = db.prepare("SELECT m.seq, p.seat FROM messages m JOIN participants p ON p.id = m.author WHERE m.run = ? AND m.seq > ? AND m.author != ? AND m.kind IN ('msg', 'urgent') AND m.mentions LIKE ? ORDER BY m.seq LIMIT 1").get(run2, lastAnswer, orch.id, `%${JSON.stringify(orch.name)}%`);
    return q ? { seq: Number(q.seq), from: String(q.seat) } : null;
  };
  const unansweredSuffix = (run2, orch) => {
    const q = unansweredOf(run2, orch);
    return q ? `; unanswered @orchestrator #${q.seq} from ${orch.plan}/${q.from}` : "";
  };
  const episodeStep = (run2, member, badge, on, t, silent = false) => {
    const row = db.prepare("SELECT rowid AS id, pending_at, opened_at, clearing_at FROM badge_episodes WHERE run = ? AND member = ? AND badge = ? AND closed_at IS NULL").get(run2, member, badge);
    if (on) {
      if (!row) {
        db.prepare("INSERT INTO badge_episodes (run, member, badge, pending_at) VALUES (?, ?, ?, ?)").run(run2, member, badge, t);
        return null;
      }
      if (row.opened_at != null) {
        if (row.clearing_at != null) db.prepare("UPDATE badge_episodes SET clearing_at = NULL WHERE rowid = ?").run(Number(row.id));
        return null;
      }
      if (row.clearing_at != null) db.prepare("UPDATE badge_episodes SET clearing_at = NULL WHERE rowid = ?").run(Number(row.id));
      if (t - Number(row.pending_at) < badgeConfirmMs()) return null;
      db.prepare("UPDATE badge_episodes SET opened_at = ?, clearing_at = NULL WHERE rowid = ?").run(t, Number(row.id));
      return "opened";
    }
    if (!row) return null;
    if (row.opened_at == null) {
      if (row.clearing_at == null) db.prepare("UPDATE badge_episodes SET clearing_at = ? WHERE rowid = ?").run(t, Number(row.id));
      else if (t - Number(row.clearing_at) >= badgeConfirmMs()) db.prepare("DELETE FROM badge_episodes WHERE rowid = ?").run(Number(row.id));
      return null;
    }
    if (!silent) {
      if (row.clearing_at == null) {
        db.prepare("UPDATE badge_episodes SET clearing_at = ? WHERE rowid = ?").run(t, Number(row.id));
        return null;
      }
      if (t - Number(row.clearing_at) < badgeConfirmMs()) return null;
    }
    db.prepare("UPDATE badge_episodes SET closed_at = ? WHERE rowid = ?").run(t, Number(row.id));
    return silent ? null : "closed";
  };
  const closeEpisodesOutside = (run2, watched, t) => {
    const keep = new Set(watched);
    for (const e of db.prepare("SELECT rowid AS id, member, opened_at FROM badge_episodes WHERE run = ? AND closed_at IS NULL").all(run2)) {
      if (keep.has(String(e.member))) continue;
      if (e.opened_at == null) db.prepare("DELETE FROM badge_episodes WHERE rowid = ?").run(Number(e.id));
      else db.prepare("UPDATE badge_episodes SET closed_at = ? WHERE rowid = ?").run(t, Number(e.id));
    }
  };
  const verbs = {
    recordActivity(run2, member, act, at) {
      const r = runRowOrNone(run2);
      if (!r || r.state !== "open") return;
      if (!db.prepare("SELECT 1 FROM participants WHERE run = ? AND seat = ? AND ended_at IS NULL").get(run2, member)) return;
      transaction(() => {
        const o = act.openTool;
        db.prepare(
          `INSERT INTO member_activity (run, member, grew_at, tokens, context, context_at, open_tool, open_target, open_since, open_wait, last_tool, finished, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT (run, member) DO UPDATE SET grew_at = excluded.grew_at, tokens = excluded.tokens,
             context = COALESCE(excluded.context, member_activity.context), context_at = CASE WHEN excluded.context IS NULL THEN member_activity.context_at ELSE excluded.context_at END,
             open_tool = excluded.open_tool, open_target = excluded.open_target, open_since = excluded.open_since, open_wait = excluded.open_wait, last_tool = excluded.last_tool, finished = excluded.finished, at = excluded.at`
          // product-shape#D3: a null size keeps the last one and its time; an older link's size is dated by its arrival
        ).run(run2, member, act.grewAt, act.tokens, act.context, act.context == null ? null : act.contextAt ?? at.getTime(), o?.name ?? null, o?.target ?? null, o?.since ?? null, o?.boardWait ? 1 : 0, act.lastTool, act.finished ? 1 : 0, at.getTime());
        const bg = act.background ?? null;
        db.prepare("UPDATE member_activity SET in_turn = ?, last_line = ?, bg_target = ?, bg_since = ?, bg_grew_at = ?, transcript = ? WHERE run = ? AND member = ?").run(
          act.inTurn == null ? null : act.inTurn ? 1 : 0,
          act.lastLine ?? null,
          bg?.target ?? null,
          bg?.since ?? null,
          bg?.outputGrewAt ?? null,
          act.transcript ?? null,
          run2,
          member
        );
        db.prepare("UPDATE member_activity SET open_label = ?, open_command = ?, bg_label = ?, bg_command = ? WHERE run = ? AND member = ?").run(
          o?.label ?? null,
          o?.command ?? null,
          bg?.label ?? null,
          bg?.command ?? null,
          run2,
          member
        );
        const listener = act.listener ?? null;
        db.prepare("UPDATE member_activity SET listener_running = ?, listener_ended_at = ? WHERE run = ? AND member = ?").run(
          listener == null ? null : listener.running ? 1 : 0,
          listener?.endedAt ?? null,
          run2,
          member
        );
        db.prepare("INSERT INTO token_readings (run, member, t, tokens) VALUES (?, ?, ?, ?)").run(run2, member, at.toISOString(), act.tokens);
        const kill = act.breach ?? null;
        const me = kill ? db.prepare("SELECT id, joined_at FROM participants WHERE run = ? AND seat = ? AND ended_at IS NULL").get(run2, member) : null;
        if (kill && me && kill.at >= Date.parse(String(me.joined_at))) {
          const ports = kill.ports ?? [];
          const breached = kill.kind === "pattern" || ports.length > 0;
          const command = kill.command.slice(0, 120);
          if (breached && Number(db.prepare("INSERT OR IGNORE INTO liveness_warned (run, member, cond) VALUES (?, ?, ?)").run(run2, member, `breach ${command}`).changes) === 1) {
            const self = participantById(Number(me.id));
            const onPorts = kill.kind === "port" ? ` (port ${ports.join(", ")})` : "";
            insertMessage(self, `breach ${self.name}: ${command}${onPorts}`, null, "event", [self.name], { event: EVENTS.breach.name, meta: { breach: self.name } });
          }
        }
        bump(String(r.repo));
      });
    },
    memberStates(run2, at) {
      return [...statesOf(run2, at.getTime()).values()];
    },
    livenessTick(run2, at, presence) {
      const r = runRowOrNone(run2);
      if (!r || r.state !== "open") {
        presenceOf.delete(run2);
        return false;
      }
      presenceOf.set(run2, presence);
      const t = at.getTime();
      transaction(() => {
        db.prepare("DELETE FROM token_readings WHERE run = ? AND t < ?").run(run2, new Date(t - READINGS_KEPT_MS).toISOString());
        const orch = orchestratorIn(run2);
        let moved = false;
        for (const p of db.prepare("SELECT * FROM participants WHERE run = ? AND ended_at IS NULL").all(run2)) {
          const up = presence(String(p.seat)).connected;
          if (!up && p.dropped_owing == null) db.prepare("UPDATE participants SET dropped_owing = ? WHERE id = ?").run(owesOf(p, r) ? 1 : 0, Number(p.id));
          else if (up && p.dropped_owing != null) db.prepare("UPDATE participants SET dropped_owing = NULL WHERE id = ?").run(Number(p.id));
        }
        const states = statesOf(run2, t, true);
        const others = [...states.values()].filter((st) => st.member !== ORCHESTRATOR);
        for (const st of others) {
          const lostStep = episodeStep(run2, st.member, "lost", st.badge?.name === "lost", t);
          if (lostStep === "opened") {
            insertMessage(orch, `lost ${orch.plan}/${st.member}: ${st.badge.reason}`, null, "event", [orch.name], { event: EVENTS.lost.name });
            postComposition(orch, st.member, "-", "lost");
            const lostRow = db.prepare("SELECT id FROM participants WHERE run = ? AND seat = ? AND ended_at IS NULL").get(run2, st.member);
            if (lostRow) {
              const lostMember = participantById(Number(lostRow.id));
              tellAwaiting(lostMember, "lost");
              const freed = packOf(lostMember)?.onLost?.(lostMember, packCtxOf(lostMember)) ?? null;
              if (freed) insertMessage(lostMember, freed.body, null, "event", [.../* @__PURE__ */ new Set([...freed.mentions, orch.name])], { event: EVENTS.unlocked.name, meta: { unlocked: freed.unlocked } });
            }
            moved = true;
          } else if (lostStep === "closed") {
            postComposition(orch, st.member, "+", "back");
            moved = true;
          }
        }
        closeEpisodesOutside(run2, others.map((st) => st.member), t);
        const progress = progressOf(run2, r.phase == null ? null : String(r.phase));
        const where = progress ? `phase ${progress.phase} ${progressText(progress)}` : "no phase open";
        if (progress?.gone.length) allDoneOnce(orch, progress);
        const members = db.prepare("SELECT * FROM participants WHERE run = ? AND ended_at IS NULL AND seat != ?").all(run2, ORCHESTRATOR);
        const lastMove = Math.max(0, r.resumed_at == null ? 0 : Date.parse(String(r.resumed_at)), ...members.map((p) => tokensMovedAtOf(p, r)));
        if (r.paused == null && members.length && t - lastMove >= stallWindowOf(r) && Number(db.prepare("INSERT OR IGNORE INTO liveness_warned (run, member, cond) VALUES (?, ?, ?)").run(run2, ORCHESTRATOR, `stopped ${lastMove}`).changes) === 1) {
          insertMessage(orch, `stopped ${orch.plan}: no member's tokens moved for ${minutes(t - lastMove)} min; ${where}${unansweredSuffix(run2, orch)}`, null, "event", [orch.name], { event: EVENTS.stopped.name });
        }
        const live = db.prepare("SELECT * FROM participants WHERE run = ? AND ended_at IS NULL ORDER BY id").all(run2);
        const badgesNow = live.map((p) => {
          const st = memberView(p, r, t);
          return `${st.member}:${memberStateOf(p, r, t)}:${st.state}:${st.badge?.name ?? ""}:${st.badge?.since ?? ""}`;
        }).join(",");
        if (badgesShown.get(run2) !== badgesNow) {
          if (badgesShown.has(run2)) moved = true;
          badgesShown.set(run2, badgesNow);
        }
        if (moved) bump(String(r.repo));
      });
      return true;
    },
    recordLink(run2, member, link) {
      const before = db.prepare("SELECT connected, cause FROM member_links WHERE run = ? AND member = ?").get(run2, member);
      db.prepare("INSERT OR REPLACE INTO member_links (run, member, connected, lost_at, seen_at, cause) VALUES (?, ?, ?, ?, ?, ?)").run(run2, member, link.connected ? 1 : 0, link.lostAt, link.seenAt ?? null, link.cause ?? null);
      const heartbeatOnly = before != null && link.connected && Number(before.connected) === 1;
      const linkRun = heartbeatOnly ? void 0 : db.prepare("SELECT repo FROM runs WHERE id = ?").get(run2);
      if (linkRun) bump(String(linkRun.repo));
    },
    recordServerUp(at) {
      db.prepare("INSERT OR REPLACE INTO server_facts (name, value) VALUES ('server_up_at', ?)").run(at);
    },
    savedLinks() {
      return db.prepare("SELECT * FROM member_links").all().map((r) => ({
        run: Number(r.run),
        member: String(r.member),
        connected: Number(r.connected) === 1,
        lostAt: r.lost_at == null ? null : Number(r.lost_at),
        seenAt: r.seen_at == null ? null : Number(r.seen_at),
        cause: r.cause == null ? null : String(r.cause)
      }));
    }
  };
  return verbs;
}
var init_states = __esm({
  "src/board/members/states.ts"() {
    "use strict";
    init_events();
    init_liveness();
    init_progress_line();
    init_rows();
  }
});

// src/board/run/retention.ts
function makeRetention(store, packs, delivery) {
  const { db } = store;
  const transaction = store.tx;
  const bump = store.changes.bump;
  const { registry: registry2 } = packs;
  const { forgetWaking } = delivery;
  const verbs = {
    prune(at = /* @__PURE__ */ new Date()) {
      return transaction(() => {
        const cutoff = retentionCutoff(at);
        const expired = db.prepare("SELECT id, repo FROM runs WHERE state = 'closed' AND closed_at < ? AND pruned_at IS NULL").all(cutoff);
        const touched = new Set(expired.map((r) => String(r.repo)));
        const runIds = expired.map((r) => Number(r.id));
        const inExpired = runIds.length ? `run IN (${runIds.join(", ")})` : "0";
        const doomed = db.prepare(`SELECT seq, repo FROM messages WHERE ${inExpired}`).all();
        const dropDeliveries = db.prepare("DELETE FROM deliveries WHERE seq = ?");
        const dropMessage = db.prepare("DELETE FROM messages WHERE seq = ?");
        if (doomed.length) forgetWaking();
        for (const m of doomed) {
          dropDeliveries.run(Number(m.seq));
          dropMessage.run(Number(m.seq));
          touched.add(String(m.repo));
        }
        for (const run2 of runIds) {
          for (const r of db.prepare("SELECT id FROM participants WHERE run = ?").all(run2)) {
            const id = Number(r.id);
            for (const table of ["deliveries", "call_log"]) db.prepare(`DELETE FROM ${table} WHERE participant = ?`).run(id);
            registry2.forgetMember(db, id);
            if (!db.prepare("SELECT 1 FROM messages WHERE author = ? LIMIT 1").get(id)) db.prepare("DELETE FROM participants WHERE id = ?").run(id);
          }
          db.prepare("DELETE FROM seats WHERE run = ?").run(run2);
          registry2.forgetRun(db, run2);
          for (const table of ["phase_done", "transcripts", "token_readings", "liveness_warned", "badge_episodes", "member_activity", "member_links"]) db.prepare(`DELETE FROM ${table} WHERE run = ?`).run(run2);
          db.prepare("UPDATE runs SET pruned_at = ? WHERE id = ?").run(at.toISOString(), run2);
        }
        for (const repo of touched) bump(repo);
        return { messages: doomed.length, runs: runIds.length };
      });
    },
    upkeepIfDue(at = /* @__PURE__ */ new Date()) {
      const due = () => {
        const r = db.prepare("SELECT value FROM settings WHERE name = ?").get(LAST_UPKEEP);
        return !(at.getTime() - Date.parse(String(r?.value)) < UPKEEP_EVERY_MS);
      };
      if (!due()) return false;
      const recorded = transaction(() => {
        if (!due()) return false;
        db.prepare("INSERT INTO settings (name, value) VALUES (?, ?) ON CONFLICT (name) DO UPDATE SET value = excluded.value").run(LAST_UPKEEP, at.toISOString());
        return true;
      });
      if (!recorded) return false;
      verbs.prune(at);
      return true;
    }
  };
  return verbs;
}
var UPKEEP_EVERY_MS, LAST_UPKEEP, RETENTION_DAYS, DAY_MS2, retentionCutoff;
var init_retention = __esm({
  "src/board/run/retention.ts"() {
    "use strict";
    UPKEEP_EVERY_MS = 5 * 60 * 1e3;
    LAST_UPKEEP = "last-upkeep";
    RETENTION_DAYS = 30;
    DAY_MS2 = 24 * 60 * 60 * 1e3;
    retentionCutoff = (at) => new Date(at.getTime() - RETENTION_DAYS * DAY_MS2).toISOString();
  }
});

// src/board/snapshot.ts
import path15 from "node:path";
function alarmSubjectOf(m) {
  const head = /^\S+ (\S+?\/\S+?):? /.exec(m.body)?.[1];
  return head ?? null;
}
function makeSnapshot(store, rows, paths, packs, owing, view, delivery) {
  const { db } = store;
  const { phaseOf, nickOf, PARTICIPANT_SQL, memoizedParticipants, toMessage, isLive } = rows;
  const { relPath } = paths;
  const { registry: registry2 } = packs;
  const { progressOf } = owing;
  const { seatStateOf, memberStateOf, activityShown, statesOf, livenessOf, contextOf } = view;
  const { unreadOf } = delivery;
  const listedRuns = () => db.prepare("SELECT * FROM runs WHERE pruned_at IS NULL AND (state = 'open' OR (state = 'closed' AND closed_at >= ?)) ORDER BY id").all(retentionCutoff(/* @__PURE__ */ new Date()));
  const runSummary = (r) => {
    const id = Number(r.id);
    const count = (sql) => Number(db.prepare(sql).get(id).n);
    const open = r.state === "open";
    const progress = progressOf(id, r.phase == null ? null : String(r.phase));
    return {
      run: id,
      kind: profileOf(String(r.kind ?? "plan")).kind,
      plan: String(r.plan),
      group: String(r.plan),
      code: planCode(String(r.plan)),
      title: String(r.title),
      link: r.link == null ? null : String(r.link),
      open,
      members: open ? count(`SELECT COUNT(*) AS n FROM participants WHERE run = ? AND seat != '${ORCHESTRATOR}' AND ended_at IS NULL`) : 0,
      done: progress ? progress.done : count(`SELECT COUNT(*) AS n FROM seats s WHERE s.run = ? AND ${SEAT_STATE_SQL} = 'done'`),
      of: progress ? progress.of : count("SELECT COUNT(*) AS n FROM seats WHERE run = ?"),
      phase: phaseOf(r),
      progress,
      stallMs: Number(r.stall_ms ?? STALL_MS_DEFAULT),
      protocol: r.protocol == null ? null : String(r.protocol),
      authority: authorityOf(r.authority),
      paused: r.paused == null ? null : { text: String(r.paused), person: Number(r.paused_person ?? 0) === 1 }
    };
  };
  const verbs = {
    repos() {
      const byRepo = /* @__PURE__ */ new Map();
      for (const r of listedRuns()) {
        const list = byRepo.get(String(r.repo)) ?? [];
        list.push(runSummary(r));
        byRepo.set(String(r.repo), list);
      }
      const latest = (runs) => Math.max(...runs.map((x) => x.run));
      return [...byRepo.entries()].map(([repo, runs]) => ({ repo, name: projectFolderName(repo), runs })).sort((a, b) => Number(b.runs.some((x) => x.open)) - Number(a.runs.some((x) => x.open)) || latest(b.runs) - latest(a.runs));
    },
    snapshot(repo) {
      const runRows = listedRuns().filter((r) => r.repo === repo);
      if (!runRows.length) throw new Error(`no project ${repo}`);
      const runIds = runRows.map((r) => Number(r.id));
      const marks = runIds.map(() => "?").join(", ");
      const sliceRows = db.prepare(`SELECT s.* FROM seats s WHERE s.run IN (${marks}) ORDER BY s.run, s.ord`).all(...runIds);
      const sliceOf = new Map(sliceRows.map((s) => [`${s.run}/${s.id}`, s]));
      const people = db.prepare(`${PARTICIPANT_SQL} WHERE p.run IN (${marks}) ORDER BY p.run, p.id`).all(...runIds);
      const t = Date.now();
      const statesByRun = /* @__PURE__ */ new Map();
      const stateIn = (run2, member) => {
        if (!statesByRun.has(run2)) statesByRun.set(run2, statesOf(run2, t));
        return statesByRun.get(run2).get(member);
      };
      const authorOf = memoizedParticipants();
      const packPart = registry2.snapshot({ db, isLive, nameOf: (id) => authorOf(id).name, relPath }, repo, people, ORCHESTRATOR);
      const runsById = new Map(runRows.map((x) => [Number(x.id), x]));
      const runById = (id) => runsById.get(id);
      const roster = people.map((r) => {
        const id = Number(r.id);
        const seat = String(r.seat);
        const orchestrator = seat === ORCHESTRATOR;
        const s = sliceOf.get(`${r.run}/${seat}`);
        const ended = r.ended_at != null;
        const runR = runById(Number(r.run));
        const core = memberStateOf(r, runR ?? void 0, t);
        const state = core;
        const fact = core === "working" || core === "stopped" ? packPart.factOf(id) : null;
        const liveness = ended ? void 0 : livenessOf(Number(r.run), stateIn(Number(r.run), seat), t);
        return {
          run: Number(r.run),
          member: `${r.plan}/${seat}`,
          nick: nickOf(r),
          plan: String(r.plan),
          seat,
          ...orchestrator || s?.role == null ? {} : { role: String(s.role) },
          ...orchestrator || s?.area == null ? {} : { area: String(s.area) },
          doing: String(r.doing),
          state,
          ...fact ? { fact } : {},
          files: packPart.heldFilesOf(id),
          joined: String(r.joined_at),
          ended: r.ended_at == null ? null : String(r.ended_at),
          calls: Number(r.calls ?? 0),
          listening: !ended && Number(r.listening) === 1,
          lastCall: String(r.last_call ?? r.joined_at),
          liveness,
          context: contextOf(Number(r.run), seat),
          badge: liveness?.badge ?? null,
          unread: ended ? 0 : unreadOf(id, authorOf),
          // U-F13: an ended seat runs nothing the card should show; its last calls are stale
          ...ended ? {} : activityShown(Number(r.run), seat)
        };
      });
      const events = db.prepare("SELECT * FROM (SELECT * FROM messages WHERE repo = ? ORDER BY seq DESC LIMIT ?) ORDER BY seq").all(repo, EVENTS_SHOWN).map((r) => {
        const m = toMessage(r, authorOf);
        const alarm = Number(r.by_board) === 1 && m.kind === "event" && !!m.event && BOARD_ALARMS.has(m.event);
        const subject = alarm ? alarmSubjectOf(m) : null;
        return {
          seq: m.seq,
          at: m.at,
          kind: m.kind,
          from: alarm ? BOARD_AUTHOR : m.from,
          ...subject ? { subject } : {},
          body: m.body,
          about: m.about,
          run: m.run,
          event: m.event,
          mentions: m.mentions,
          meta: m.meta ?? null
        };
      });
      const nameOf = new Map(people.map((r) => [`${r.run}/${r.seat}`, `${r.plan}/${r.seat}`]));
      const queues = {};
      for (const run2 of runRows) {
        queues[String(run2.plan)] = sliceRows.filter((s) => Number(s.run) === Number(run2.id)).map((s) => ({
          seat: String(s.id),
          ...s.role == null ? {} : { role: String(s.role) },
          ...s.area == null ? {} : { area: String(s.area) },
          link: s.link == null ? null : String(s.link),
          state: seatStateOf(run2, String(s.id), false),
          blockers: JSON.parse(String(s.blockers)),
          member: nameOf.get(`${run2.id}/${s.id}`) ?? null
        }));
      }
      return {
        repo,
        name: projectFolderName(repo),
        runs: runRows.map(runSummary),
        ...packPart.fields,
        roster,
        events,
        queues
      };
    }
  };
  return verbs;
}
var projectFolderName, BOARD_ALARMS, EVENTS_SHOWN;
var init_snapshot2 = __esm({
  "src/board/snapshot.ts"() {
    "use strict";
    init_mentions();
    init_kinds();
    init_stall();
    init_rows();
    init_retention();
    projectFolderName = (repo) => {
      const base = path15.basename(repo);
      return base.toLowerCase() === ".git" ? path15.basename(path15.dirname(repo)) : base.replace(/\.git$/i, "");
    };
    BOARD_ALARMS = /* @__PURE__ */ new Set(["stopped", "lost"]);
    EVENTS_SHOWN = 500;
  }
});

// src/board/conversation/thread-read.ts
function makeThreadRead(store, rows) {
  const { db } = store;
  const { memoizedParticipants, toMessage } = rows;
  const { threadOf, runMessages } = makeRunThread(store, rows);
  const verbs = {
    thread(repo, run2, q) {
      const { row, openings } = threadOf(repo, run2);
      const asked = q.phase ?? "current";
      const opening = asked === "all" ? null : asked === "current" ? openings.at(-1) ?? null : [...openings].reverse().find((o) => o.name === asked) ?? null;
      if (asked !== "all" && asked !== "current" && !opening)
        throw new Error(`thread: run ${run2} never opened phase ${asked}${openings.length ? `; its phases: ${[...new Set(openings.map((o) => o.name))].join(", ")}` : ""}`);
      const start = opening?.seq ?? 0;
      const end = opening ? openings.find((o) => o.seq > opening.seq)?.seq ?? Infinity : Infinity;
      const authorOf = memoizedParticipants();
      const seatOf3 = (w) => w.trim().replace(/^@/, "").slice(w.trim().replace(/^@/, "").lastIndexOf("/") + 1);
      const said = (m, seat) => seatOf3(m.from) === seat;
      const named = (m, seat) => m.mentions.some((n) => n !== `${row.plan}/*` && n.endsWith(`/${seat}`));
      const about = q.about?.trim();
      const matches = (m) => (q.events || m.kind !== "event" || shownInThread(m.event)) && (!q.by || said(m, seatOf3(q.by))) && (!q.to || named(m, seatOf3(q.to))) && (!q.with || said(m, seatOf3(q.with)) || named(m, seatOf3(q.with))) && (!about || (m.about ?? "").includes(about) || m.body.includes(about));
      const all2 = runMessages(run2).filter((r) => Number(r.seq) >= start && Number(r.seq) < end).map((r) => toMessage(r, authorOf)).filter(matches);
      const limit = Math.min(Math.max(1, Math.floor(q.limit ?? THREAD_LIMIT)), THREAD_LIMIT_MAX);
      const window = q.from !== void 0 ? all2.filter((m) => m.seq >= q.from) : q.before !== void 0 ? all2.filter((m) => m.seq < q.before) : all2;
      const posts = q.from !== void 0 ? window.slice(0, limit) : window.slice(-limit);
      const first = posts[0]?.seq;
      const last = posts.at(-1)?.seq;
      return {
        run: run2,
        group: String(row.plan),
        title: String(row.title),
        phase: opening ? { name: opening.name, seq: opening.seq } : null,
        posts,
        matched: all2.length,
        earlier: first !== void 0 && all2.some((m) => m.seq < first) ? first : null,
        later: last !== void 0 && all2.some((m) => m.seq > last) ? last + 1 : null
      };
    },
    message(repo, seq) {
      const r = db.prepare("SELECT * FROM messages WHERE seq = ? AND repo = ?").get(seq, repo);
      return r ? toMessage(r, memoizedParticipants()) : null;
    }
  };
  return verbs;
}
var THREAD_EVENTS, shownInThread, THREAD_LIMIT, THREAD_LIMIT_MAX;
var init_thread_read = __esm({
  "src/board/conversation/thread-read.ts"() {
    "use strict";
    init_events();
    init_openings();
    THREAD_EVENTS = /* @__PURE__ */ new Set(["phase", "done", "pause", "resume", "closed"]);
    shownInThread = (event) => event !== null && (THREAD_EVENTS.has(event) || isEvent(event) && !!eventDef(event).lands);
    THREAD_LIMIT = 20;
    THREAD_LIMIT_MAX = 200;
  }
});

// src/board/members/calls.ts
function makeCalls(store, rows, packs) {
  const { db, now } = store;
  const transaction = store.tx;
  const bump = store.changes.bump;
  const { runRow, participantById, live } = rows;
  const { packTables, runPackCtx, registry: registry2 } = packs;
  const PROGRESS_VERBS = /* @__PURE__ */ new Set(["post", "done", "setDoing", "endorse"]);
  const SELF_REPORT_VERBS = /* @__PURE__ */ new Set(["post", "setDoing", "endorse"]);
  const countCall = (p, verb, progress = false) => {
    const at = now();
    db.prepare("UPDATE participants SET calls = calls + 1, last_call = ? WHERE id = ?").run(at, p.id);
    if (progress || PROGRESS_VERBS.has(verb)) db.prepare("UPDATE participants SET progress_at = ? WHERE id = ?").run(at, p.id);
    if (!SELF_REPORT_VERBS.has(verb)) db.prepare("UPDATE participants SET board_call_at = ? WHERE id = ?").run(at, p.id);
    db.prepare("INSERT INTO call_log (participant, at, verb) VALUES (?, ?, ?)").run(p.id, at, verb);
    bump(participantById(p.id).repo);
  };
  const verbs = {
    packCall(p, verb, input) {
      const member = p ? participantById(p.id) : null;
      if (member?.ended && verb !== "afterEnd") {
        if (registry2.all().some((k) => Object.hasOwn(k.writes ?? {}, verb))) live(member);
        return null;
      }
      const runId = member ? member.run : typeof input.run === "number" ? input.run : null;
      const packs2 = member ? [registry2.packNamed(member.pack)] : runId !== null && typeof input.seat === "string" ? [registry2.forMember(String(runRow(runId).kind ?? "plan"), db.prepare("SELECT role FROM seats WHERE run = ? AND id = ?").get(runId, input.seat)?.role ?? null).pack] : runId !== null ? [registry2.packNamed(kindPackOf(String(runRow(runId).kind ?? "plan")))] : registry2.all();
      const ctx = runId !== null ? runPackCtx(runId) : null;
      const offers = (k) => !!k && (k.verbs.some((v) => v.name === verb) || Object.hasOwn(k.writes ?? {}, verb));
      const known = registry2.all().some(offers);
      const own = packs2[0];
      if (member && known && !offers(own)) {
        const refusal = { refused: { reason: "no-pack", verb, seatKind: member.verify ? "verifier" : "seat" } };
        return refusal;
      }
      if (member && ctx && own && verb === "beforeEnd") return own.beforeEnd?.(member, ctx) ?? null;
      if (member && ctx && own && verb === "afterEnd") return own.afterEnd?.(member, ctx) ?? {};
      const write = member && own?.writes && Object.hasOwn(own.writes, verb) ? own.writes[verb] : null;
      if (member && write && own && ctx)
        return transaction(() => {
          const out = write.apply(live(member), input, ctx);
          if (write.countedAs !== null) countCall(member, write.countedAs, write.progress);
          return out;
        });
      const answers = packs2.filter((k) => !!k?.run).map((k) => k.run(verb, member, input, ctx, packTables));
      return answers.length <= 1 ? answers[0] ?? null : answers.flat();
    }
  };
  return { ...verbs, countCall };
}
var init_calls = __esm({
  "src/board/members/calls.ts"() {
    "use strict";
    init_pack_bridge();
  }
});

// src/board/board.ts
async function openBoard(dbPath = SQLITE_PATH) {
  const store = await openStore(dbPath);
  const rows = makeRows(store);
  const paths = makePaths(store);
  let packs = null;
  const messages = makeMessages(store, rows, { awaitedWording: (p, cause) => packs.awaitedWording(p, cause) });
  packs = makePackBridge(store, rows, messages, paths);
  const owing = makePhaseReads(store, rows);
  const view = makeMemberView(store, rows, owing, messages, packs);
  const delivery = makeDelivery(store, rows, messages, packs, view);
  const allDoneOnce = makeAllDone(store, messages);
  const calls = makeCalls(store, rows, packs);
  const board = {
    ...makeRuns(store, rows, messages, packs, view),
    ...makeMembers(store, rows, messages, packs, owing, view, delivery),
    ...makePhases(store, rows, messages, owing, delivery, allDoneOnce),
    ...makePause(store, rows, messages, delivery),
    ...makeTalk(store, rows, messages, packs),
    ...makeMemberStates(store, rows, messages, packs, owing, view, allDoneOnce),
    ...makeRetention(store, packs, delivery),
    ...makeSnapshot(store, rows, paths, packs, owing, view, delivery),
    ...makeThreadRead(store, rows),
    ...makePhaseHistory(store, rows),
    deliverMentions: delivery.deliverMentions,
    unreadMentions: delivery.unreadMentions,
    wait: delivery.wait,
    packCall: calls.packCall,
    onChange: (listener) => store.changes.onChange(listener),
    close: () => store.close()
  };
  const { countCall } = calls;
  const transaction = store.tx;
  const counted = (name, verb) => (p, ...rest) => transaction(() => {
    const out = verb(p, ...rest);
    countCall(p, name);
    return out;
  });
  board.setDoing = counted("setDoing", board.setDoing);
  board.end = counted("end", board.end);
  board.post = counted("post", board.post);
  board.phase = counted("phase", board.phase);
  board.pause = counted("pause", board.pause);
  board.resume = counted("resume", board.resume);
  board.done = counted("done", board.done);
  board.endorse = counted("endorse", board.endorse);
  board.wait = counted("wait", board.wait);
  return board;
}
var init_board = __esm({
  "src/board/board.ts"() {
    "use strict";
    init_home2();
    init_store();
    init_rows();
    init_paths();
    init_messages();
    init_pack_bridge();
    init_phase_reads();
    init_member_view();
    init_delivery();
    init_runs();
    init_pause();
    init_members();
    init_phases();
    init_phase_history();
    init_talk();
    init_states();
    init_retention();
    init_snapshot2();
    init_thread_read();
    init_calls();
    init_progress_line();
    init_mentions();
    init_snapshot2();
    init_thread_read();
    init_retention();
  }
});

// ../../node_modules/ws/lib/constants.js
var require_constants = __commonJS({
  "../../node_modules/ws/lib/constants.js"(exports, module) {
    "use strict";
    var BINARY_TYPES = ["nodebuffer", "arraybuffer", "fragments"];
    var hasBlob = typeof Blob !== "undefined";
    if (hasBlob) BINARY_TYPES.push("blob");
    module.exports = {
      BINARY_TYPES,
      EMPTY_BUFFER: Buffer.alloc(0),
      GUID: "258EAFA5-E914-47DA-95CA-C5AB0DC85B11",
      hasBlob,
      kForOnEventAttribute: /* @__PURE__ */ Symbol("kIsForOnEventAttribute"),
      kListener: /* @__PURE__ */ Symbol("kListener"),
      kStatusCode: /* @__PURE__ */ Symbol("status-code"),
      kWebSocket: /* @__PURE__ */ Symbol("websocket"),
      NOOP: () => {
      }
    };
  }
});

// ../../node_modules/ws/lib/buffer-util.js
var require_buffer_util = __commonJS({
  "../../node_modules/ws/lib/buffer-util.js"(exports, module) {
    "use strict";
    var { EMPTY_BUFFER } = require_constants();
    var FastBuffer = Buffer[Symbol.species];
    function concat(list, totalLength) {
      if (list.length === 0) return EMPTY_BUFFER;
      if (list.length === 1) return list[0];
      const target = Buffer.allocUnsafe(totalLength);
      let offset = 0;
      for (let i = 0; i < list.length; i++) {
        const buf = list[i];
        target.set(buf, offset);
        offset += buf.length;
      }
      if (offset < totalLength) {
        return new FastBuffer(target.buffer, target.byteOffset, offset);
      }
      return target;
    }
    function _mask(source, mask, output, offset, length) {
      for (let i = 0; i < length; i++) {
        output[offset + i] = source[i] ^ mask[i & 3];
      }
    }
    function _unmask(buffer, mask) {
      for (let i = 0; i < buffer.length; i++) {
        buffer[i] ^= mask[i & 3];
      }
    }
    function toArrayBuffer(buf) {
      if (buf.length === buf.buffer.byteLength) {
        return buf.buffer;
      }
      return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length);
    }
    function toBuffer(data) {
      toBuffer.readOnly = true;
      if (Buffer.isBuffer(data)) return data;
      let buf;
      if (data instanceof ArrayBuffer) {
        buf = new FastBuffer(data);
      } else if (ArrayBuffer.isView(data)) {
        buf = new FastBuffer(data.buffer, data.byteOffset, data.byteLength);
      } else {
        buf = Buffer.from(data);
        toBuffer.readOnly = false;
      }
      return buf;
    }
    module.exports = {
      concat,
      mask: _mask,
      toArrayBuffer,
      toBuffer,
      unmask: _unmask
    };
    if (!process.env.WS_NO_BUFFER_UTIL) {
      try {
        const bufferUtil = __require("bufferutil");
        module.exports.mask = function(source, mask, output, offset, length) {
          if (length < 48) _mask(source, mask, output, offset, length);
          else bufferUtil.mask(source, mask, output, offset, length);
        };
        module.exports.unmask = function(buffer, mask) {
          if (buffer.length < 32) _unmask(buffer, mask);
          else bufferUtil.unmask(buffer, mask);
        };
      } catch (e) {
      }
    }
  }
});

// ../../node_modules/ws/lib/limiter.js
var require_limiter = __commonJS({
  "../../node_modules/ws/lib/limiter.js"(exports, module) {
    "use strict";
    var kDone = /* @__PURE__ */ Symbol("kDone");
    var kRun = /* @__PURE__ */ Symbol("kRun");
    var Limiter = class {
      /**
       * Creates a new `Limiter`.
       *
       * @param {Number} [concurrency=Infinity] The maximum number of jobs allowed
       *     to run concurrently
       */
      constructor(concurrency) {
        this[kDone] = () => {
          this.pending--;
          this[kRun]();
        };
        this.concurrency = concurrency || Infinity;
        this.jobs = [];
        this.pending = 0;
      }
      /**
       * Adds a job to the queue.
       *
       * @param {Function} job The job to run
       * @public
       */
      add(job) {
        this.jobs.push(job);
        this[kRun]();
      }
      /**
       * Removes a job from the queue and runs it if possible.
       *
       * @private
       */
      [kRun]() {
        if (this.pending === this.concurrency) return;
        if (this.jobs.length) {
          const job = this.jobs.shift();
          this.pending++;
          job(this[kDone]);
        }
      }
    };
    module.exports = Limiter;
  }
});

// ../../node_modules/ws/lib/permessage-deflate.js
var require_permessage_deflate = __commonJS({
  "../../node_modules/ws/lib/permessage-deflate.js"(exports, module) {
    "use strict";
    var zlib = __require("zlib");
    var bufferUtil = require_buffer_util();
    var Limiter = require_limiter();
    var { kStatusCode } = require_constants();
    var FastBuffer = Buffer[Symbol.species];
    var TRAILER = Buffer.from([0, 0, 255, 255]);
    var kPerMessageDeflate = /* @__PURE__ */ Symbol("permessage-deflate");
    var kTotalLength = /* @__PURE__ */ Symbol("total-length");
    var kCallback = /* @__PURE__ */ Symbol("callback");
    var kBuffers = /* @__PURE__ */ Symbol("buffers");
    var kError = /* @__PURE__ */ Symbol("error");
    var zlibLimiter;
    var PerMessageDeflate = class {
      /**
       * Creates a PerMessageDeflate instance.
       *
       * @param {Object} [options] Configuration options
       * @param {(Boolean|Number)} [options.clientMaxWindowBits] Advertise support
       *     for, or request, a custom client window size
       * @param {Boolean} [options.clientNoContextTakeover=false] Advertise/
       *     acknowledge disabling of client context takeover
       * @param {Number} [options.concurrencyLimit=10] The number of concurrent
       *     calls to zlib
       * @param {(Boolean|Number)} [options.serverMaxWindowBits] Request/confirm the
       *     use of a custom server window size
       * @param {Boolean} [options.serverNoContextTakeover=false] Request/accept
       *     disabling of server context takeover
       * @param {Number} [options.threshold=1024] Size (in bytes) below which
       *     messages should not be compressed if context takeover is disabled
       * @param {Object} [options.zlibDeflateOptions] Options to pass to zlib on
       *     deflate
       * @param {Object} [options.zlibInflateOptions] Options to pass to zlib on
       *     inflate
       * @param {Boolean} [isServer=false] Create the instance in either server or
       *     client mode
       * @param {Number} [maxPayload=0] The maximum allowed message length
       */
      constructor(options, isServer, maxPayload) {
        this._maxPayload = maxPayload | 0;
        this._options = options || {};
        this._threshold = this._options.threshold !== void 0 ? this._options.threshold : 1024;
        this._isServer = !!isServer;
        this._deflate = null;
        this._inflate = null;
        this.params = null;
        if (!zlibLimiter) {
          const concurrency = this._options.concurrencyLimit !== void 0 ? this._options.concurrencyLimit : 10;
          zlibLimiter = new Limiter(concurrency);
        }
      }
      /**
       * @type {String}
       */
      static get extensionName() {
        return "permessage-deflate";
      }
      /**
       * Create an extension negotiation offer.
       *
       * @return {Object} Extension parameters
       * @public
       */
      offer() {
        const params = {};
        if (this._options.serverNoContextTakeover) {
          params.server_no_context_takeover = true;
        }
        if (this._options.clientNoContextTakeover) {
          params.client_no_context_takeover = true;
        }
        if (this._options.serverMaxWindowBits) {
          params.server_max_window_bits = this._options.serverMaxWindowBits;
        }
        if (this._options.clientMaxWindowBits) {
          params.client_max_window_bits = this._options.clientMaxWindowBits;
        } else if (this._options.clientMaxWindowBits == null) {
          params.client_max_window_bits = true;
        }
        return params;
      }
      /**
       * Accept an extension negotiation offer/response.
       *
       * @param {Array} configurations The extension negotiation offers/reponse
       * @return {Object} Accepted configuration
       * @public
       */
      accept(configurations) {
        configurations = this.normalizeParams(configurations);
        this.params = this._isServer ? this.acceptAsServer(configurations) : this.acceptAsClient(configurations);
        return this.params;
      }
      /**
       * Releases all resources used by the extension.
       *
       * @public
       */
      cleanup() {
        if (this._inflate) {
          this._inflate.close();
          this._inflate = null;
        }
        if (this._deflate) {
          const callback = this._deflate[kCallback];
          this._deflate.close();
          this._deflate = null;
          if (callback) {
            callback(
              new Error(
                "The deflate stream was closed while data was being processed"
              )
            );
          }
        }
      }
      /**
       *  Accept an extension negotiation offer.
       *
       * @param {Array} offers The extension negotiation offers
       * @return {Object} Accepted configuration
       * @private
       */
      acceptAsServer(offers) {
        const opts = this._options;
        const accepted = offers.find((params) => {
          if (opts.serverNoContextTakeover === false && params.server_no_context_takeover || params.server_max_window_bits && (opts.serverMaxWindowBits === false || typeof opts.serverMaxWindowBits === "number" && opts.serverMaxWindowBits > params.server_max_window_bits) || typeof opts.clientMaxWindowBits === "number" && !params.client_max_window_bits) {
            return false;
          }
          return true;
        });
        if (!accepted) {
          throw new Error("None of the extension offers can be accepted");
        }
        if (opts.serverNoContextTakeover) {
          accepted.server_no_context_takeover = true;
        }
        if (opts.clientNoContextTakeover) {
          accepted.client_no_context_takeover = true;
        }
        if (typeof opts.serverMaxWindowBits === "number") {
          accepted.server_max_window_bits = opts.serverMaxWindowBits;
        }
        if (typeof opts.clientMaxWindowBits === "number") {
          accepted.client_max_window_bits = opts.clientMaxWindowBits;
        } else if (accepted.client_max_window_bits === true || opts.clientMaxWindowBits === false) {
          delete accepted.client_max_window_bits;
        }
        return accepted;
      }
      /**
       * Accept the extension negotiation response.
       *
       * @param {Array} response The extension negotiation response
       * @return {Object} Accepted configuration
       * @private
       */
      acceptAsClient(response) {
        const params = response[0];
        if (this._options.clientNoContextTakeover === false && params.client_no_context_takeover) {
          throw new Error('Unexpected parameter "client_no_context_takeover"');
        }
        if (!params.client_max_window_bits) {
          if (typeof this._options.clientMaxWindowBits === "number") {
            params.client_max_window_bits = this._options.clientMaxWindowBits;
          }
        } else if (this._options.clientMaxWindowBits === false || typeof this._options.clientMaxWindowBits === "number" && params.client_max_window_bits > this._options.clientMaxWindowBits) {
          throw new Error(
            'Unexpected or invalid parameter "client_max_window_bits"'
          );
        }
        return params;
      }
      /**
       * Normalize parameters.
       *
       * @param {Array} configurations The extension negotiation offers/reponse
       * @return {Array} The offers/response with normalized parameters
       * @private
       */
      normalizeParams(configurations) {
        configurations.forEach((params) => {
          Object.keys(params).forEach((key) => {
            let value = params[key];
            if (value.length > 1) {
              throw new Error(`Parameter "${key}" must have only a single value`);
            }
            value = value[0];
            if (key === "client_max_window_bits") {
              if (value !== true) {
                const num = +value;
                if (!Number.isInteger(num) || num < 8 || num > 15) {
                  throw new TypeError(
                    `Invalid value for parameter "${key}": ${value}`
                  );
                }
                value = num;
              } else if (!this._isServer) {
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
              }
            } else if (key === "server_max_window_bits") {
              const num = +value;
              if (!Number.isInteger(num) || num < 8 || num > 15) {
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
              }
              value = num;
            } else if (key === "client_no_context_takeover" || key === "server_no_context_takeover") {
              if (value !== true) {
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
              }
            } else {
              throw new Error(`Unknown parameter "${key}"`);
            }
            params[key] = value;
          });
        });
        return configurations;
      }
      /**
       * Decompress data. Concurrency limited.
       *
       * @param {Buffer} data Compressed data
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @public
       */
      decompress(data, fin, callback) {
        zlibLimiter.add((done) => {
          this._decompress(data, fin, (err, result) => {
            done();
            callback(err, result);
          });
        });
      }
      /**
       * Compress data. Concurrency limited.
       *
       * @param {(Buffer|String)} data Data to compress
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @public
       */
      compress(data, fin, callback) {
        zlibLimiter.add((done) => {
          this._compress(data, fin, (err, result) => {
            done();
            callback(err, result);
          });
        });
      }
      /**
       * Decompress data.
       *
       * @param {Buffer} data Compressed data
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @private
       */
      _decompress(data, fin, callback) {
        const endpoint = this._isServer ? "client" : "server";
        if (!this._inflate) {
          const key = `${endpoint}_max_window_bits`;
          const windowBits = typeof this.params[key] !== "number" ? zlib.Z_DEFAULT_WINDOWBITS : this.params[key];
          this._inflate = zlib.createInflateRaw({
            ...this._options.zlibInflateOptions,
            windowBits
          });
          this._inflate[kPerMessageDeflate] = this;
          this._inflate[kTotalLength] = 0;
          this._inflate[kBuffers] = [];
          this._inflate.on("error", inflateOnError);
          this._inflate.on("data", inflateOnData);
        }
        this._inflate[kCallback] = callback;
        this._inflate.write(data);
        if (fin) this._inflate.write(TRAILER);
        this._inflate.flush(() => {
          const err = this._inflate[kError];
          if (err) {
            this._inflate.close();
            this._inflate = null;
            callback(err);
            return;
          }
          const data2 = bufferUtil.concat(
            this._inflate[kBuffers],
            this._inflate[kTotalLength]
          );
          if (this._inflate._readableState.endEmitted) {
            this._inflate.close();
            this._inflate = null;
          } else {
            this._inflate[kTotalLength] = 0;
            this._inflate[kBuffers] = [];
            if (fin && this.params[`${endpoint}_no_context_takeover`]) {
              this._inflate.reset();
            }
          }
          callback(null, data2);
        });
      }
      /**
       * Compress data.
       *
       * @param {(Buffer|String)} data Data to compress
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @private
       */
      _compress(data, fin, callback) {
        const endpoint = this._isServer ? "server" : "client";
        if (!this._deflate) {
          const key = `${endpoint}_max_window_bits`;
          const windowBits = typeof this.params[key] !== "number" ? zlib.Z_DEFAULT_WINDOWBITS : this.params[key];
          this._deflate = zlib.createDeflateRaw({
            ...this._options.zlibDeflateOptions,
            windowBits
          });
          this._deflate[kTotalLength] = 0;
          this._deflate[kBuffers] = [];
          this._deflate.on("data", deflateOnData);
        }
        this._deflate[kCallback] = callback;
        this._deflate.write(data);
        this._deflate.flush(zlib.Z_SYNC_FLUSH, () => {
          if (!this._deflate) {
            return;
          }
          let data2 = bufferUtil.concat(
            this._deflate[kBuffers],
            this._deflate[kTotalLength]
          );
          if (fin) {
            data2 = new FastBuffer(data2.buffer, data2.byteOffset, data2.length - 4);
          }
          this._deflate[kCallback] = null;
          this._deflate[kTotalLength] = 0;
          this._deflate[kBuffers] = [];
          if (fin && this.params[`${endpoint}_no_context_takeover`]) {
            this._deflate.reset();
          }
          callback(null, data2);
        });
      }
    };
    module.exports = PerMessageDeflate;
    function deflateOnData(chunk) {
      this[kBuffers].push(chunk);
      this[kTotalLength] += chunk.length;
    }
    function inflateOnData(chunk) {
      this[kTotalLength] += chunk.length;
      if (this[kPerMessageDeflate]._maxPayload < 1 || this[kTotalLength] <= this[kPerMessageDeflate]._maxPayload) {
        this[kBuffers].push(chunk);
        return;
      }
      this[kError] = new RangeError("Max payload size exceeded");
      this[kError].code = "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH";
      this[kError][kStatusCode] = 1009;
      this.removeListener("data", inflateOnData);
      this.reset();
    }
    function inflateOnError(err) {
      this[kPerMessageDeflate]._inflate = null;
      if (this[kError]) {
        this[kCallback](this[kError]);
        return;
      }
      err[kStatusCode] = 1007;
      this[kCallback](err);
    }
  }
});

// ../../node_modules/ws/lib/validation.js
var require_validation = __commonJS({
  "../../node_modules/ws/lib/validation.js"(exports, module) {
    "use strict";
    var { isUtf8 } = __require("buffer");
    var { hasBlob } = require_constants();
    var tokenChars = [
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      // 0 - 15
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      // 16 - 31
      0,
      1,
      0,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      1,
      1,
      0,
      1,
      1,
      0,
      // 32 - 47
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      0,
      0,
      0,
      0,
      // 48 - 63
      0,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      // 64 - 79
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      0,
      1,
      1,
      // 80 - 95
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      // 96 - 111
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      1,
      0,
      1,
      0
      // 112 - 127
    ];
    function isValidStatusCode(code) {
      return code >= 1e3 && code <= 1014 && code !== 1004 && code !== 1005 && code !== 1006 || code >= 3e3 && code <= 4999;
    }
    function _isValidUTF8(buf) {
      const len = buf.length;
      let i = 0;
      while (i < len) {
        if ((buf[i] & 128) === 0) {
          i++;
        } else if ((buf[i] & 224) === 192) {
          if (i + 1 === len || (buf[i + 1] & 192) !== 128 || (buf[i] & 254) === 192) {
            return false;
          }
          i += 2;
        } else if ((buf[i] & 240) === 224) {
          if (i + 2 >= len || (buf[i + 1] & 192) !== 128 || (buf[i + 2] & 192) !== 128 || buf[i] === 224 && (buf[i + 1] & 224) === 128 || // Overlong
          buf[i] === 237 && (buf[i + 1] & 224) === 160) {
            return false;
          }
          i += 3;
        } else if ((buf[i] & 248) === 240) {
          if (i + 3 >= len || (buf[i + 1] & 192) !== 128 || (buf[i + 2] & 192) !== 128 || (buf[i + 3] & 192) !== 128 || buf[i] === 240 && (buf[i + 1] & 240) === 128 || // Overlong
          buf[i] === 244 && buf[i + 1] > 143 || buf[i] > 244) {
            return false;
          }
          i += 4;
        } else {
          return false;
        }
      }
      return true;
    }
    function isBlob(value) {
      return hasBlob && typeof value === "object" && typeof value.arrayBuffer === "function" && typeof value.type === "string" && typeof value.stream === "function" && (value[Symbol.toStringTag] === "Blob" || value[Symbol.toStringTag] === "File");
    }
    module.exports = {
      isBlob,
      isValidStatusCode,
      isValidUTF8: _isValidUTF8,
      tokenChars
    };
    if (isUtf8) {
      module.exports.isValidUTF8 = function(buf) {
        return buf.length < 24 ? _isValidUTF8(buf) : isUtf8(buf);
      };
    } else if (!process.env.WS_NO_UTF_8_VALIDATE) {
      try {
        const isValidUTF8 = __require("utf-8-validate");
        module.exports.isValidUTF8 = function(buf) {
          return buf.length < 32 ? _isValidUTF8(buf) : isValidUTF8(buf);
        };
      } catch (e) {
      }
    }
  }
});

// ../../node_modules/ws/lib/receiver.js
var require_receiver = __commonJS({
  "../../node_modules/ws/lib/receiver.js"(exports, module) {
    "use strict";
    var { Writable } = __require("stream");
    var PerMessageDeflate = require_permessage_deflate();
    var {
      BINARY_TYPES,
      EMPTY_BUFFER,
      kStatusCode,
      kWebSocket
    } = require_constants();
    var { concat, toArrayBuffer, unmask } = require_buffer_util();
    var { isValidStatusCode, isValidUTF8 } = require_validation();
    var FastBuffer = Buffer[Symbol.species];
    var GET_INFO = 0;
    var GET_PAYLOAD_LENGTH_16 = 1;
    var GET_PAYLOAD_LENGTH_64 = 2;
    var GET_MASK = 3;
    var GET_DATA = 4;
    var INFLATING = 5;
    var DEFER_EVENT = 6;
    var Receiver2 = class extends Writable {
      /**
       * Creates a Receiver instance.
       *
       * @param {Object} [options] Options object
       * @param {Boolean} [options.allowSynchronousEvents=true] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {String} [options.binaryType=nodebuffer] The type for binary data
       * @param {Object} [options.extensions] An object containing the negotiated
       *     extensions
       * @param {Boolean} [options.isServer=false] Specifies whether to operate in
       *     client or server mode
       * @param {Number} [options.maxPayload=0] The maximum allowed message length
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       */
      constructor(options = {}) {
        super();
        this._allowSynchronousEvents = options.allowSynchronousEvents !== void 0 ? options.allowSynchronousEvents : true;
        this._binaryType = options.binaryType || BINARY_TYPES[0];
        this._extensions = options.extensions || {};
        this._isServer = !!options.isServer;
        this._maxPayload = options.maxPayload | 0;
        this._skipUTF8Validation = !!options.skipUTF8Validation;
        this[kWebSocket] = void 0;
        this._bufferedBytes = 0;
        this._buffers = [];
        this._compressed = false;
        this._payloadLength = 0;
        this._mask = void 0;
        this._fragmented = 0;
        this._masked = false;
        this._fin = false;
        this._opcode = 0;
        this._totalPayloadLength = 0;
        this._messageLength = 0;
        this._fragments = [];
        this._errored = false;
        this._loop = false;
        this._state = GET_INFO;
      }
      /**
       * Implements `Writable.prototype._write()`.
       *
       * @param {Buffer} chunk The chunk of data to write
       * @param {String} encoding The character encoding of `chunk`
       * @param {Function} cb Callback
       * @private
       */
      _write(chunk, encoding, cb) {
        if (this._opcode === 8 && this._state == GET_INFO) return cb();
        this._bufferedBytes += chunk.length;
        this._buffers.push(chunk);
        this.startLoop(cb);
      }
      /**
       * Consumes `n` bytes from the buffered data.
       *
       * @param {Number} n The number of bytes to consume
       * @return {Buffer} The consumed bytes
       * @private
       */
      consume(n) {
        this._bufferedBytes -= n;
        if (n === this._buffers[0].length) return this._buffers.shift();
        if (n < this._buffers[0].length) {
          const buf = this._buffers[0];
          this._buffers[0] = new FastBuffer(
            buf.buffer,
            buf.byteOffset + n,
            buf.length - n
          );
          return new FastBuffer(buf.buffer, buf.byteOffset, n);
        }
        const dst = Buffer.allocUnsafe(n);
        do {
          const buf = this._buffers[0];
          const offset = dst.length - n;
          if (n >= buf.length) {
            dst.set(this._buffers.shift(), offset);
          } else {
            dst.set(new Uint8Array(buf.buffer, buf.byteOffset, n), offset);
            this._buffers[0] = new FastBuffer(
              buf.buffer,
              buf.byteOffset + n,
              buf.length - n
            );
          }
          n -= buf.length;
        } while (n > 0);
        return dst;
      }
      /**
       * Starts the parsing loop.
       *
       * @param {Function} cb Callback
       * @private
       */
      startLoop(cb) {
        this._loop = true;
        do {
          switch (this._state) {
            case GET_INFO:
              this.getInfo(cb);
              break;
            case GET_PAYLOAD_LENGTH_16:
              this.getPayloadLength16(cb);
              break;
            case GET_PAYLOAD_LENGTH_64:
              this.getPayloadLength64(cb);
              break;
            case GET_MASK:
              this.getMask();
              break;
            case GET_DATA:
              this.getData(cb);
              break;
            case INFLATING:
            case DEFER_EVENT:
              this._loop = false;
              return;
          }
        } while (this._loop);
        if (!this._errored) cb();
      }
      /**
       * Reads the first two bytes of a frame.
       *
       * @param {Function} cb Callback
       * @private
       */
      getInfo(cb) {
        if (this._bufferedBytes < 2) {
          this._loop = false;
          return;
        }
        const buf = this.consume(2);
        if ((buf[0] & 48) !== 0) {
          const error = this.createError(
            RangeError,
            "RSV2 and RSV3 must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_RSV_2_3"
          );
          cb(error);
          return;
        }
        const compressed = (buf[0] & 64) === 64;
        if (compressed && !this._extensions[PerMessageDeflate.extensionName]) {
          const error = this.createError(
            RangeError,
            "RSV1 must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_RSV_1"
          );
          cb(error);
          return;
        }
        this._fin = (buf[0] & 128) === 128;
        this._opcode = buf[0] & 15;
        this._payloadLength = buf[1] & 127;
        if (this._opcode === 0) {
          if (compressed) {
            const error = this.createError(
              RangeError,
              "RSV1 must be clear",
              true,
              1002,
              "WS_ERR_UNEXPECTED_RSV_1"
            );
            cb(error);
            return;
          }
          if (!this._fragmented) {
            const error = this.createError(
              RangeError,
              "invalid opcode 0",
              true,
              1002,
              "WS_ERR_INVALID_OPCODE"
            );
            cb(error);
            return;
          }
          this._opcode = this._fragmented;
        } else if (this._opcode === 1 || this._opcode === 2) {
          if (this._fragmented) {
            const error = this.createError(
              RangeError,
              `invalid opcode ${this._opcode}`,
              true,
              1002,
              "WS_ERR_INVALID_OPCODE"
            );
            cb(error);
            return;
          }
          this._compressed = compressed;
        } else if (this._opcode > 7 && this._opcode < 11) {
          if (!this._fin) {
            const error = this.createError(
              RangeError,
              "FIN must be set",
              true,
              1002,
              "WS_ERR_EXPECTED_FIN"
            );
            cb(error);
            return;
          }
          if (compressed) {
            const error = this.createError(
              RangeError,
              "RSV1 must be clear",
              true,
              1002,
              "WS_ERR_UNEXPECTED_RSV_1"
            );
            cb(error);
            return;
          }
          if (this._payloadLength > 125 || this._opcode === 8 && this._payloadLength === 1) {
            const error = this.createError(
              RangeError,
              `invalid payload length ${this._payloadLength}`,
              true,
              1002,
              "WS_ERR_INVALID_CONTROL_PAYLOAD_LENGTH"
            );
            cb(error);
            return;
          }
        } else {
          const error = this.createError(
            RangeError,
            `invalid opcode ${this._opcode}`,
            true,
            1002,
            "WS_ERR_INVALID_OPCODE"
          );
          cb(error);
          return;
        }
        if (!this._fin && !this._fragmented) this._fragmented = this._opcode;
        this._masked = (buf[1] & 128) === 128;
        if (this._isServer) {
          if (!this._masked) {
            const error = this.createError(
              RangeError,
              "MASK must be set",
              true,
              1002,
              "WS_ERR_EXPECTED_MASK"
            );
            cb(error);
            return;
          }
        } else if (this._masked) {
          const error = this.createError(
            RangeError,
            "MASK must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_MASK"
          );
          cb(error);
          return;
        }
        if (this._payloadLength === 126) this._state = GET_PAYLOAD_LENGTH_16;
        else if (this._payloadLength === 127) this._state = GET_PAYLOAD_LENGTH_64;
        else this.haveLength(cb);
      }
      /**
       * Gets extended payload length (7+16).
       *
       * @param {Function} cb Callback
       * @private
       */
      getPayloadLength16(cb) {
        if (this._bufferedBytes < 2) {
          this._loop = false;
          return;
        }
        this._payloadLength = this.consume(2).readUInt16BE(0);
        this.haveLength(cb);
      }
      /**
       * Gets extended payload length (7+64).
       *
       * @param {Function} cb Callback
       * @private
       */
      getPayloadLength64(cb) {
        if (this._bufferedBytes < 8) {
          this._loop = false;
          return;
        }
        const buf = this.consume(8);
        const num = buf.readUInt32BE(0);
        if (num > Math.pow(2, 53 - 32) - 1) {
          const error = this.createError(
            RangeError,
            "Unsupported WebSocket frame: payload length > 2^53 - 1",
            false,
            1009,
            "WS_ERR_UNSUPPORTED_DATA_PAYLOAD_LENGTH"
          );
          cb(error);
          return;
        }
        this._payloadLength = num * Math.pow(2, 32) + buf.readUInt32BE(4);
        this.haveLength(cb);
      }
      /**
       * Payload length has been read.
       *
       * @param {Function} cb Callback
       * @private
       */
      haveLength(cb) {
        if (this._payloadLength && this._opcode < 8) {
          this._totalPayloadLength += this._payloadLength;
          if (this._totalPayloadLength > this._maxPayload && this._maxPayload > 0) {
            const error = this.createError(
              RangeError,
              "Max payload size exceeded",
              false,
              1009,
              "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH"
            );
            cb(error);
            return;
          }
        }
        if (this._masked) this._state = GET_MASK;
        else this._state = GET_DATA;
      }
      /**
       * Reads mask bytes.
       *
       * @private
       */
      getMask() {
        if (this._bufferedBytes < 4) {
          this._loop = false;
          return;
        }
        this._mask = this.consume(4);
        this._state = GET_DATA;
      }
      /**
       * Reads data bytes.
       *
       * @param {Function} cb Callback
       * @private
       */
      getData(cb) {
        let data = EMPTY_BUFFER;
        if (this._payloadLength) {
          if (this._bufferedBytes < this._payloadLength) {
            this._loop = false;
            return;
          }
          data = this.consume(this._payloadLength);
          if (this._masked && (this._mask[0] | this._mask[1] | this._mask[2] | this._mask[3]) !== 0) {
            unmask(data, this._mask);
          }
        }
        if (this._opcode > 7) {
          this.controlMessage(data, cb);
          return;
        }
        if (this._compressed) {
          this._state = INFLATING;
          this.decompress(data, cb);
          return;
        }
        if (data.length) {
          this._messageLength = this._totalPayloadLength;
          this._fragments.push(data);
        }
        this.dataMessage(cb);
      }
      /**
       * Decompresses data.
       *
       * @param {Buffer} data Compressed data
       * @param {Function} cb Callback
       * @private
       */
      decompress(data, cb) {
        const perMessageDeflate = this._extensions[PerMessageDeflate.extensionName];
        perMessageDeflate.decompress(data, this._fin, (err, buf) => {
          if (err) return cb(err);
          if (buf.length) {
            this._messageLength += buf.length;
            if (this._messageLength > this._maxPayload && this._maxPayload > 0) {
              const error = this.createError(
                RangeError,
                "Max payload size exceeded",
                false,
                1009,
                "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH"
              );
              cb(error);
              return;
            }
            this._fragments.push(buf);
          }
          this.dataMessage(cb);
          if (this._state === GET_INFO) this.startLoop(cb);
        });
      }
      /**
       * Handles a data message.
       *
       * @param {Function} cb Callback
       * @private
       */
      dataMessage(cb) {
        if (!this._fin) {
          this._state = GET_INFO;
          return;
        }
        const messageLength = this._messageLength;
        const fragments = this._fragments;
        this._totalPayloadLength = 0;
        this._messageLength = 0;
        this._fragmented = 0;
        this._fragments = [];
        if (this._opcode === 2) {
          let data;
          if (this._binaryType === "nodebuffer") {
            data = concat(fragments, messageLength);
          } else if (this._binaryType === "arraybuffer") {
            data = toArrayBuffer(concat(fragments, messageLength));
          } else if (this._binaryType === "blob") {
            data = new Blob(fragments);
          } else {
            data = fragments;
          }
          if (this._allowSynchronousEvents) {
            this.emit("message", data, true);
            this._state = GET_INFO;
          } else {
            this._state = DEFER_EVENT;
            setImmediate(() => {
              this.emit("message", data, true);
              this._state = GET_INFO;
              this.startLoop(cb);
            });
          }
        } else {
          const buf = concat(fragments, messageLength);
          if (!this._skipUTF8Validation && !isValidUTF8(buf)) {
            const error = this.createError(
              Error,
              "invalid UTF-8 sequence",
              true,
              1007,
              "WS_ERR_INVALID_UTF8"
            );
            cb(error);
            return;
          }
          if (this._state === INFLATING || this._allowSynchronousEvents) {
            this.emit("message", buf, false);
            this._state = GET_INFO;
          } else {
            this._state = DEFER_EVENT;
            setImmediate(() => {
              this.emit("message", buf, false);
              this._state = GET_INFO;
              this.startLoop(cb);
            });
          }
        }
      }
      /**
       * Handles a control message.
       *
       * @param {Buffer} data Data to handle
       * @return {(Error|RangeError|undefined)} A possible error
       * @private
       */
      controlMessage(data, cb) {
        if (this._opcode === 8) {
          if (data.length === 0) {
            this._loop = false;
            this.emit("conclude", 1005, EMPTY_BUFFER);
            this.end();
          } else {
            const code = data.readUInt16BE(0);
            if (!isValidStatusCode(code)) {
              const error = this.createError(
                RangeError,
                `invalid status code ${code}`,
                true,
                1002,
                "WS_ERR_INVALID_CLOSE_CODE"
              );
              cb(error);
              return;
            }
            const buf = new FastBuffer(
              data.buffer,
              data.byteOffset + 2,
              data.length - 2
            );
            if (!this._skipUTF8Validation && !isValidUTF8(buf)) {
              const error = this.createError(
                Error,
                "invalid UTF-8 sequence",
                true,
                1007,
                "WS_ERR_INVALID_UTF8"
              );
              cb(error);
              return;
            }
            this._loop = false;
            this.emit("conclude", code, buf);
            this.end();
          }
          this._state = GET_INFO;
          return;
        }
        if (this._allowSynchronousEvents) {
          this.emit(this._opcode === 9 ? "ping" : "pong", data);
          this._state = GET_INFO;
        } else {
          this._state = DEFER_EVENT;
          setImmediate(() => {
            this.emit(this._opcode === 9 ? "ping" : "pong", data);
            this._state = GET_INFO;
            this.startLoop(cb);
          });
        }
      }
      /**
       * Builds an error object.
       *
       * @param {function(new:Error|RangeError)} ErrorCtor The error constructor
       * @param {String} message The error message
       * @param {Boolean} prefix Specifies whether or not to add a default prefix to
       *     `message`
       * @param {Number} statusCode The status code
       * @param {String} errorCode The exposed error code
       * @return {(Error|RangeError)} The error
       * @private
       */
      createError(ErrorCtor, message, prefix, statusCode, errorCode) {
        this._loop = false;
        this._errored = true;
        const err = new ErrorCtor(
          prefix ? `Invalid WebSocket frame: ${message}` : message
        );
        Error.captureStackTrace(err, this.createError);
        err.code = errorCode;
        err[kStatusCode] = statusCode;
        return err;
      }
    };
    module.exports = Receiver2;
  }
});

// ../../node_modules/ws/lib/sender.js
var require_sender = __commonJS({
  "../../node_modules/ws/lib/sender.js"(exports, module) {
    "use strict";
    var { Duplex } = __require("stream");
    var { randomFillSync } = __require("crypto");
    var PerMessageDeflate = require_permessage_deflate();
    var { EMPTY_BUFFER, kWebSocket, NOOP } = require_constants();
    var { isBlob, isValidStatusCode } = require_validation();
    var { mask: applyMask, toBuffer } = require_buffer_util();
    var kByteLength = /* @__PURE__ */ Symbol("kByteLength");
    var maskBuffer = Buffer.alloc(4);
    var RANDOM_POOL_SIZE = 8 * 1024;
    var randomPool;
    var randomPoolPointer = RANDOM_POOL_SIZE;
    var DEFAULT = 0;
    var DEFLATING = 1;
    var GET_BLOB_DATA = 2;
    var Sender2 = class _Sender {
      /**
       * Creates a Sender instance.
       *
       * @param {Duplex} socket The connection socket
       * @param {Object} [extensions] An object containing the negotiated extensions
       * @param {Function} [generateMask] The function used to generate the masking
       *     key
       */
      constructor(socket, extensions, generateMask) {
        this._extensions = extensions || {};
        if (generateMask) {
          this._generateMask = generateMask;
          this._maskBuffer = Buffer.alloc(4);
        }
        this._socket = socket;
        this._firstFragment = true;
        this._compress = false;
        this._bufferedBytes = 0;
        this._queue = [];
        this._state = DEFAULT;
        this.onerror = NOOP;
        this[kWebSocket] = void 0;
      }
      /**
       * Frames a piece of data according to the HyBi WebSocket protocol.
       *
       * @param {(Buffer|String)} data The data to frame
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @return {(Buffer|String)[]} The framed data
       * @public
       */
      static frame(data, options) {
        let mask;
        let merge = false;
        let offset = 2;
        let skipMasking = false;
        if (options.mask) {
          mask = options.maskBuffer || maskBuffer;
          if (options.generateMask) {
            options.generateMask(mask);
          } else {
            if (randomPoolPointer === RANDOM_POOL_SIZE) {
              if (randomPool === void 0) {
                randomPool = Buffer.alloc(RANDOM_POOL_SIZE);
              }
              randomFillSync(randomPool, 0, RANDOM_POOL_SIZE);
              randomPoolPointer = 0;
            }
            mask[0] = randomPool[randomPoolPointer++];
            mask[1] = randomPool[randomPoolPointer++];
            mask[2] = randomPool[randomPoolPointer++];
            mask[3] = randomPool[randomPoolPointer++];
          }
          skipMasking = (mask[0] | mask[1] | mask[2] | mask[3]) === 0;
          offset = 6;
        }
        let dataLength;
        if (typeof data === "string") {
          if ((!options.mask || skipMasking) && options[kByteLength] !== void 0) {
            dataLength = options[kByteLength];
          } else {
            data = Buffer.from(data);
            dataLength = data.length;
          }
        } else {
          dataLength = data.length;
          merge = options.mask && options.readOnly && !skipMasking;
        }
        let payloadLength = dataLength;
        if (dataLength >= 65536) {
          offset += 8;
          payloadLength = 127;
        } else if (dataLength > 125) {
          offset += 2;
          payloadLength = 126;
        }
        const target = Buffer.allocUnsafe(merge ? dataLength + offset : offset);
        target[0] = options.fin ? options.opcode | 128 : options.opcode;
        if (options.rsv1) target[0] |= 64;
        target[1] = payloadLength;
        if (payloadLength === 126) {
          target.writeUInt16BE(dataLength, 2);
        } else if (payloadLength === 127) {
          target[2] = target[3] = 0;
          target.writeUIntBE(dataLength, 4, 6);
        }
        if (!options.mask) return [target, data];
        target[1] |= 128;
        target[offset - 4] = mask[0];
        target[offset - 3] = mask[1];
        target[offset - 2] = mask[2];
        target[offset - 1] = mask[3];
        if (skipMasking) return [target, data];
        if (merge) {
          applyMask(data, mask, target, offset, dataLength);
          return [target];
        }
        applyMask(data, mask, data, 0, dataLength);
        return [target, data];
      }
      /**
       * Sends a close message to the other peer.
       *
       * @param {Number} [code] The status code component of the body
       * @param {(String|Buffer)} [data] The message component of the body
       * @param {Boolean} [mask=false] Specifies whether or not to mask the message
       * @param {Function} [cb] Callback
       * @public
       */
      close(code, data, mask, cb) {
        let buf;
        if (code === void 0) {
          buf = EMPTY_BUFFER;
        } else if (typeof code !== "number" || !isValidStatusCode(code)) {
          throw new TypeError("First argument must be a valid error code number");
        } else if (data === void 0 || !data.length) {
          buf = Buffer.allocUnsafe(2);
          buf.writeUInt16BE(code, 0);
        } else {
          const length = Buffer.byteLength(data);
          if (length > 123) {
            throw new RangeError("The message must not be greater than 123 bytes");
          }
          buf = Buffer.allocUnsafe(2 + length);
          buf.writeUInt16BE(code, 0);
          if (typeof data === "string") {
            buf.write(data, 2);
          } else {
            buf.set(data, 2);
          }
        }
        const options = {
          [kByteLength]: buf.length,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 8,
          readOnly: false,
          rsv1: false
        };
        if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, buf, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(buf, options), cb);
        }
      }
      /**
       * Sends a ping message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Boolean} [mask=false] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback
       * @public
       */
      ping(data, mask, cb) {
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (byteLength > 125) {
          throw new RangeError("The data size must not be greater than 125 bytes");
        }
        const options = {
          [kByteLength]: byteLength,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 9,
          readOnly,
          rsv1: false
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, false, options, cb]);
          } else {
            this.getBlobData(data, false, options, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(data, options), cb);
        }
      }
      /**
       * Sends a pong message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Boolean} [mask=false] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback
       * @public
       */
      pong(data, mask, cb) {
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (byteLength > 125) {
          throw new RangeError("The data size must not be greater than 125 bytes");
        }
        const options = {
          [kByteLength]: byteLength,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 10,
          readOnly,
          rsv1: false
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, false, options, cb]);
          } else {
            this.getBlobData(data, false, options, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(data, options), cb);
        }
      }
      /**
       * Sends a data message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Object} options Options object
       * @param {Boolean} [options.binary=false] Specifies whether `data` is binary
       *     or text
       * @param {Boolean} [options.compress=false] Specifies whether or not to
       *     compress `data`
       * @param {Boolean} [options.fin=false] Specifies whether the fragment is the
       *     last one
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Function} [cb] Callback
       * @public
       */
      send(data, options, cb) {
        const perMessageDeflate = this._extensions[PerMessageDeflate.extensionName];
        let opcode = options.binary ? 2 : 1;
        let rsv1 = options.compress;
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (this._firstFragment) {
          this._firstFragment = false;
          if (rsv1 && perMessageDeflate && perMessageDeflate.params[perMessageDeflate._isServer ? "server_no_context_takeover" : "client_no_context_takeover"]) {
            rsv1 = byteLength >= perMessageDeflate._threshold;
          }
          this._compress = rsv1;
        } else {
          rsv1 = false;
          opcode = 0;
        }
        if (options.fin) this._firstFragment = true;
        const opts = {
          [kByteLength]: byteLength,
          fin: options.fin,
          generateMask: this._generateMask,
          mask: options.mask,
          maskBuffer: this._maskBuffer,
          opcode,
          readOnly,
          rsv1
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, this._compress, opts, cb]);
          } else {
            this.getBlobData(data, this._compress, opts, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, this._compress, opts, cb]);
        } else {
          this.dispatch(data, this._compress, opts, cb);
        }
      }
      /**
       * Gets the contents of a blob as binary data.
       *
       * @param {Blob} blob The blob
       * @param {Boolean} [compress=false] Specifies whether or not to compress
       *     the data
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @param {Function} [cb] Callback
       * @private
       */
      getBlobData(blob, compress, options, cb) {
        this._bufferedBytes += options[kByteLength];
        this._state = GET_BLOB_DATA;
        blob.arrayBuffer().then((arrayBuffer) => {
          if (this._socket.destroyed) {
            const err = new Error(
              "The socket was closed while the blob was being read"
            );
            process.nextTick(callCallbacks, this, err, cb);
            return;
          }
          this._bufferedBytes -= options[kByteLength];
          const data = toBuffer(arrayBuffer);
          if (!compress) {
            this._state = DEFAULT;
            this.sendFrame(_Sender.frame(data, options), cb);
            this.dequeue();
          } else {
            this.dispatch(data, compress, options, cb);
          }
        }).catch((err) => {
          process.nextTick(onError, this, err, cb);
        });
      }
      /**
       * Dispatches a message.
       *
       * @param {(Buffer|String)} data The message to send
       * @param {Boolean} [compress=false] Specifies whether or not to compress
       *     `data`
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @param {Function} [cb] Callback
       * @private
       */
      dispatch(data, compress, options, cb) {
        if (!compress) {
          this.sendFrame(_Sender.frame(data, options), cb);
          return;
        }
        const perMessageDeflate = this._extensions[PerMessageDeflate.extensionName];
        this._bufferedBytes += options[kByteLength];
        this._state = DEFLATING;
        perMessageDeflate.compress(data, options.fin, (_, buf) => {
          if (this._socket.destroyed) {
            const err = new Error(
              "The socket was closed while data was being compressed"
            );
            callCallbacks(this, err, cb);
            return;
          }
          this._bufferedBytes -= options[kByteLength];
          this._state = DEFAULT;
          options.readOnly = false;
          this.sendFrame(_Sender.frame(buf, options), cb);
          this.dequeue();
        });
      }
      /**
       * Executes queued send operations.
       *
       * @private
       */
      dequeue() {
        while (this._state === DEFAULT && this._queue.length) {
          const params = this._queue.shift();
          this._bufferedBytes -= params[3][kByteLength];
          Reflect.apply(params[0], this, params.slice(1));
        }
      }
      /**
       * Enqueues a send operation.
       *
       * @param {Array} params Send operation parameters.
       * @private
       */
      enqueue(params) {
        this._bufferedBytes += params[3][kByteLength];
        this._queue.push(params);
      }
      /**
       * Sends a frame.
       *
       * @param {(Buffer | String)[]} list The frame to send
       * @param {Function} [cb] Callback
       * @private
       */
      sendFrame(list, cb) {
        if (list.length === 2) {
          this._socket.cork();
          this._socket.write(list[0]);
          this._socket.write(list[1], cb);
          this._socket.uncork();
        } else {
          this._socket.write(list[0], cb);
        }
      }
    };
    module.exports = Sender2;
    function callCallbacks(sender, err, cb) {
      if (typeof cb === "function") cb(err);
      for (let i = 0; i < sender._queue.length; i++) {
        const params = sender._queue[i];
        const callback = params[params.length - 1];
        if (typeof callback === "function") callback(err);
      }
    }
    function onError(sender, err, cb) {
      callCallbacks(sender, err, cb);
      sender.onerror(err);
    }
  }
});

// ../../node_modules/ws/lib/event-target.js
var require_event_target = __commonJS({
  "../../node_modules/ws/lib/event-target.js"(exports, module) {
    "use strict";
    var { kForOnEventAttribute, kListener } = require_constants();
    var kCode = /* @__PURE__ */ Symbol("kCode");
    var kData = /* @__PURE__ */ Symbol("kData");
    var kError = /* @__PURE__ */ Symbol("kError");
    var kMessage = /* @__PURE__ */ Symbol("kMessage");
    var kReason = /* @__PURE__ */ Symbol("kReason");
    var kTarget = /* @__PURE__ */ Symbol("kTarget");
    var kType = /* @__PURE__ */ Symbol("kType");
    var kWasClean = /* @__PURE__ */ Symbol("kWasClean");
    var Event = class {
      /**
       * Create a new `Event`.
       *
       * @param {String} type The name of the event
       * @throws {TypeError} If the `type` argument is not specified
       */
      constructor(type) {
        this[kTarget] = null;
        this[kType] = type;
      }
      /**
       * @type {*}
       */
      get target() {
        return this[kTarget];
      }
      /**
       * @type {String}
       */
      get type() {
        return this[kType];
      }
    };
    Object.defineProperty(Event.prototype, "target", { enumerable: true });
    Object.defineProperty(Event.prototype, "type", { enumerable: true });
    var CloseEvent = class extends Event {
      /**
       * Create a new `CloseEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {Number} [options.code=0] The status code explaining why the
       *     connection was closed
       * @param {String} [options.reason=''] A human-readable string explaining why
       *     the connection was closed
       * @param {Boolean} [options.wasClean=false] Indicates whether or not the
       *     connection was cleanly closed
       */
      constructor(type, options = {}) {
        super(type);
        this[kCode] = options.code === void 0 ? 0 : options.code;
        this[kReason] = options.reason === void 0 ? "" : options.reason;
        this[kWasClean] = options.wasClean === void 0 ? false : options.wasClean;
      }
      /**
       * @type {Number}
       */
      get code() {
        return this[kCode];
      }
      /**
       * @type {String}
       */
      get reason() {
        return this[kReason];
      }
      /**
       * @type {Boolean}
       */
      get wasClean() {
        return this[kWasClean];
      }
    };
    Object.defineProperty(CloseEvent.prototype, "code", { enumerable: true });
    Object.defineProperty(CloseEvent.prototype, "reason", { enumerable: true });
    Object.defineProperty(CloseEvent.prototype, "wasClean", { enumerable: true });
    var ErrorEvent = class extends Event {
      /**
       * Create a new `ErrorEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {*} [options.error=null] The error that generated this event
       * @param {String} [options.message=''] The error message
       */
      constructor(type, options = {}) {
        super(type);
        this[kError] = options.error === void 0 ? null : options.error;
        this[kMessage] = options.message === void 0 ? "" : options.message;
      }
      /**
       * @type {*}
       */
      get error() {
        return this[kError];
      }
      /**
       * @type {String}
       */
      get message() {
        return this[kMessage];
      }
    };
    Object.defineProperty(ErrorEvent.prototype, "error", { enumerable: true });
    Object.defineProperty(ErrorEvent.prototype, "message", { enumerable: true });
    var MessageEvent = class extends Event {
      /**
       * Create a new `MessageEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {*} [options.data=null] The message content
       */
      constructor(type, options = {}) {
        super(type);
        this[kData] = options.data === void 0 ? null : options.data;
      }
      /**
       * @type {*}
       */
      get data() {
        return this[kData];
      }
    };
    Object.defineProperty(MessageEvent.prototype, "data", { enumerable: true });
    var EventTarget = {
      /**
       * Register an event listener.
       *
       * @param {String} type A string representing the event type to listen for
       * @param {(Function|Object)} handler The listener to add
       * @param {Object} [options] An options object specifies characteristics about
       *     the event listener
       * @param {Boolean} [options.once=false] A `Boolean` indicating that the
       *     listener should be invoked at most once after being added. If `true`,
       *     the listener would be automatically removed when invoked.
       * @public
       */
      addEventListener(type, handler, options = {}) {
        for (const listener of this.listeners(type)) {
          if (!options[kForOnEventAttribute] && listener[kListener] === handler && !listener[kForOnEventAttribute]) {
            return;
          }
        }
        let wrapper;
        if (type === "message") {
          wrapper = function onMessage(data, isBinary) {
            const event = new MessageEvent("message", {
              data: isBinary ? data : data.toString()
            });
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else if (type === "close") {
          wrapper = function onClose(code, message) {
            const event = new CloseEvent("close", {
              code,
              reason: message.toString(),
              wasClean: this._closeFrameReceived && this._closeFrameSent
            });
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else if (type === "error") {
          wrapper = function onError(error) {
            const event = new ErrorEvent("error", {
              error,
              message: error.message
            });
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else if (type === "open") {
          wrapper = function onOpen() {
            const event = new Event("open");
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else {
          return;
        }
        wrapper[kForOnEventAttribute] = !!options[kForOnEventAttribute];
        wrapper[kListener] = handler;
        if (options.once) {
          this.once(type, wrapper);
        } else {
          this.on(type, wrapper);
        }
      },
      /**
       * Remove an event listener.
       *
       * @param {String} type A string representing the event type to remove
       * @param {(Function|Object)} handler The listener to remove
       * @public
       */
      removeEventListener(type, handler) {
        for (const listener of this.listeners(type)) {
          if (listener[kListener] === handler && !listener[kForOnEventAttribute]) {
            this.removeListener(type, listener);
            break;
          }
        }
      }
    };
    module.exports = {
      CloseEvent,
      ErrorEvent,
      Event,
      EventTarget,
      MessageEvent
    };
    function callListener(listener, thisArg, event) {
      if (typeof listener === "object" && listener.handleEvent) {
        listener.handleEvent.call(listener, event);
      } else {
        listener.call(thisArg, event);
      }
    }
  }
});

// ../../node_modules/ws/lib/extension.js
var require_extension = __commonJS({
  "../../node_modules/ws/lib/extension.js"(exports, module) {
    "use strict";
    var { tokenChars } = require_validation();
    function push(dest, name, elem) {
      if (dest[name] === void 0) dest[name] = [elem];
      else dest[name].push(elem);
    }
    function parse(header) {
      const offers = /* @__PURE__ */ Object.create(null);
      let params = /* @__PURE__ */ Object.create(null);
      let mustUnescape = false;
      let isEscaping = false;
      let inQuotes = false;
      let extensionName;
      let paramName;
      let start = -1;
      let code = -1;
      let end = -1;
      let i = 0;
      for (; i < header.length; i++) {
        code = header.charCodeAt(i);
        if (extensionName === void 0) {
          if (end === -1 && tokenChars[code] === 1) {
            if (start === -1) start = i;
          } else if (i !== 0 && (code === 32 || code === 9)) {
            if (end === -1 && start !== -1) end = i;
          } else if (code === 59 || code === 44) {
            if (start === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            const name = header.slice(start, end);
            if (code === 44) {
              push(offers, name, params);
              params = /* @__PURE__ */ Object.create(null);
            } else {
              extensionName = name;
            }
            start = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        } else if (paramName === void 0) {
          if (end === -1 && tokenChars[code] === 1) {
            if (start === -1) start = i;
          } else if (code === 32 || code === 9) {
            if (end === -1 && start !== -1) end = i;
          } else if (code === 59 || code === 44) {
            if (start === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            push(params, header.slice(start, end), true);
            if (code === 44) {
              push(offers, extensionName, params);
              params = /* @__PURE__ */ Object.create(null);
              extensionName = void 0;
            }
            start = end = -1;
          } else if (code === 61 && start !== -1 && end === -1) {
            paramName = header.slice(start, i);
            start = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        } else {
          if (isEscaping) {
            if (tokenChars[code] !== 1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (start === -1) start = i;
            else if (!mustUnescape) mustUnescape = true;
            isEscaping = false;
          } else if (inQuotes) {
            if (tokenChars[code] === 1) {
              if (start === -1) start = i;
            } else if (code === 34 && start !== -1) {
              inQuotes = false;
              end = i;
            } else if (code === 92) {
              isEscaping = true;
            } else {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
          } else if (code === 34 && header.charCodeAt(i - 1) === 61) {
            inQuotes = true;
          } else if (end === -1 && tokenChars[code] === 1) {
            if (start === -1) start = i;
          } else if (start !== -1 && (code === 32 || code === 9)) {
            if (end === -1) end = i;
          } else if (code === 59 || code === 44) {
            if (start === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            let value = header.slice(start, end);
            if (mustUnescape) {
              value = value.replace(/\\/g, "");
              mustUnescape = false;
            }
            push(params, paramName, value);
            if (code === 44) {
              push(offers, extensionName, params);
              params = /* @__PURE__ */ Object.create(null);
              extensionName = void 0;
            }
            paramName = void 0;
            start = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        }
      }
      if (start === -1 || inQuotes || code === 32 || code === 9) {
        throw new SyntaxError("Unexpected end of input");
      }
      if (end === -1) end = i;
      const token = header.slice(start, end);
      if (extensionName === void 0) {
        push(offers, token, params);
      } else {
        if (paramName === void 0) {
          push(params, token, true);
        } else if (mustUnescape) {
          push(params, paramName, token.replace(/\\/g, ""));
        } else {
          push(params, paramName, token);
        }
        push(offers, extensionName, params);
      }
      return offers;
    }
    function format(extensions) {
      return Object.keys(extensions).map((extension) => {
        let configurations = extensions[extension];
        if (!Array.isArray(configurations)) configurations = [configurations];
        return configurations.map((params) => {
          return [extension].concat(
            Object.keys(params).map((k) => {
              let values = params[k];
              if (!Array.isArray(values)) values = [values];
              return values.map((v) => v === true ? k : `${k}=${v}`).join("; ");
            })
          ).join("; ");
        }).join(", ");
      }).join(", ");
    }
    module.exports = { format, parse };
  }
});

// ../../node_modules/ws/lib/websocket.js
var require_websocket = __commonJS({
  "../../node_modules/ws/lib/websocket.js"(exports, module) {
    "use strict";
    var EventEmitter = __require("events");
    var https = __require("https");
    var http2 = __require("http");
    var net3 = __require("net");
    var tls = __require("tls");
    var { randomBytes, createHash: createHash2 } = __require("crypto");
    var { Duplex, Readable } = __require("stream");
    var { URL } = __require("url");
    var PerMessageDeflate = require_permessage_deflate();
    var Receiver2 = require_receiver();
    var Sender2 = require_sender();
    var { isBlob } = require_validation();
    var {
      BINARY_TYPES,
      EMPTY_BUFFER,
      GUID,
      kForOnEventAttribute,
      kListener,
      kStatusCode,
      kWebSocket,
      NOOP
    } = require_constants();
    var {
      EventTarget: { addEventListener, removeEventListener }
    } = require_event_target();
    var { format, parse } = require_extension();
    var { toBuffer } = require_buffer_util();
    var closeTimeout = 30 * 1e3;
    var kAborted = /* @__PURE__ */ Symbol("kAborted");
    var protocolVersions = [8, 13];
    var readyStates = ["CONNECTING", "OPEN", "CLOSING", "CLOSED"];
    var subprotocolRegex = /^[!#$%&'*+\-.0-9A-Z^_`|a-z~]+$/;
    var WebSocket3 = class _WebSocket extends EventEmitter {
      /**
       * Create a new `WebSocket`.
       *
       * @param {(String|URL)} address The URL to which to connect
       * @param {(String|String[])} [protocols] The subprotocols
       * @param {Object} [options] Connection options
       */
      constructor(address, protocols, options) {
        super();
        this._binaryType = BINARY_TYPES[0];
        this._closeCode = 1006;
        this._closeFrameReceived = false;
        this._closeFrameSent = false;
        this._closeMessage = EMPTY_BUFFER;
        this._closeTimer = null;
        this._errorEmitted = false;
        this._extensions = {};
        this._paused = false;
        this._protocol = "";
        this._readyState = _WebSocket.CONNECTING;
        this._receiver = null;
        this._sender = null;
        this._socket = null;
        if (address !== null) {
          this._bufferedAmount = 0;
          this._isServer = false;
          this._redirects = 0;
          if (protocols === void 0) {
            protocols = [];
          } else if (!Array.isArray(protocols)) {
            if (typeof protocols === "object" && protocols !== null) {
              options = protocols;
              protocols = [];
            } else {
              protocols = [protocols];
            }
          }
          initAsClient(this, address, protocols, options);
        } else {
          this._autoPong = options.autoPong;
          this._isServer = true;
        }
      }
      /**
       * For historical reasons, the custom "nodebuffer" type is used by the default
       * instead of "blob".
       *
       * @type {String}
       */
      get binaryType() {
        return this._binaryType;
      }
      set binaryType(type) {
        if (!BINARY_TYPES.includes(type)) return;
        this._binaryType = type;
        if (this._receiver) this._receiver._binaryType = type;
      }
      /**
       * @type {Number}
       */
      get bufferedAmount() {
        if (!this._socket) return this._bufferedAmount;
        return this._socket._writableState.length + this._sender._bufferedBytes;
      }
      /**
       * @type {String}
       */
      get extensions() {
        return Object.keys(this._extensions).join();
      }
      /**
       * @type {Boolean}
       */
      get isPaused() {
        return this._paused;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onclose() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onerror() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onopen() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onmessage() {
        return null;
      }
      /**
       * @type {String}
       */
      get protocol() {
        return this._protocol;
      }
      /**
       * @type {Number}
       */
      get readyState() {
        return this._readyState;
      }
      /**
       * @type {String}
       */
      get url() {
        return this._url;
      }
      /**
       * Set up the socket and the internal resources.
       *
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Object} options Options object
       * @param {Boolean} [options.allowSynchronousEvents=false] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Number} [options.maxPayload=0] The maximum allowed message size
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       * @private
       */
      setSocket(socket, head, options) {
        const receiver = new Receiver2({
          allowSynchronousEvents: options.allowSynchronousEvents,
          binaryType: this.binaryType,
          extensions: this._extensions,
          isServer: this._isServer,
          maxPayload: options.maxPayload,
          skipUTF8Validation: options.skipUTF8Validation
        });
        const sender = new Sender2(socket, this._extensions, options.generateMask);
        this._receiver = receiver;
        this._sender = sender;
        this._socket = socket;
        receiver[kWebSocket] = this;
        sender[kWebSocket] = this;
        socket[kWebSocket] = this;
        receiver.on("conclude", receiverOnConclude);
        receiver.on("drain", receiverOnDrain);
        receiver.on("error", receiverOnError);
        receiver.on("message", receiverOnMessage);
        receiver.on("ping", receiverOnPing);
        receiver.on("pong", receiverOnPong);
        sender.onerror = senderOnError;
        if (socket.setTimeout) socket.setTimeout(0);
        if (socket.setNoDelay) socket.setNoDelay();
        if (head.length > 0) socket.unshift(head);
        socket.on("close", socketOnClose);
        socket.on("data", socketOnData);
        socket.on("end", socketOnEnd);
        socket.on("error", socketOnError);
        this._readyState = _WebSocket.OPEN;
        this.emit("open");
      }
      /**
       * Emit the `'close'` event.
       *
       * @private
       */
      emitClose() {
        if (!this._socket) {
          this._readyState = _WebSocket.CLOSED;
          this.emit("close", this._closeCode, this._closeMessage);
          return;
        }
        if (this._extensions[PerMessageDeflate.extensionName]) {
          this._extensions[PerMessageDeflate.extensionName].cleanup();
        }
        this._receiver.removeAllListeners();
        this._readyState = _WebSocket.CLOSED;
        this.emit("close", this._closeCode, this._closeMessage);
      }
      /**
       * Start a closing handshake.
       *
       *          +----------+   +-----------+   +----------+
       *     - - -|ws.close()|-->|close frame|-->|ws.close()|- - -
       *    |     +----------+   +-----------+   +----------+     |
       *          +----------+   +-----------+         |
       * CLOSING  |ws.close()|<--|close frame|<--+-----+       CLOSING
       *          +----------+   +-----------+   |
       *    |           |                        |   +---+        |
       *                +------------------------+-->|fin| - - - -
       *    |         +---+                      |   +---+
       *     - - - - -|fin|<---------------------+
       *              +---+
       *
       * @param {Number} [code] Status code explaining why the connection is closing
       * @param {(String|Buffer)} [data] The reason why the connection is
       *     closing
       * @public
       */
      close(code, data) {
        if (this.readyState === _WebSocket.CLOSED) return;
        if (this.readyState === _WebSocket.CONNECTING) {
          const msg = "WebSocket was closed before the connection was established";
          abortHandshake(this, this._req, msg);
          return;
        }
        if (this.readyState === _WebSocket.CLOSING) {
          if (this._closeFrameSent && (this._closeFrameReceived || this._receiver._writableState.errorEmitted)) {
            this._socket.end();
          }
          return;
        }
        this._readyState = _WebSocket.CLOSING;
        this._sender.close(code, data, !this._isServer, (err) => {
          if (err) return;
          this._closeFrameSent = true;
          if (this._closeFrameReceived || this._receiver._writableState.errorEmitted) {
            this._socket.end();
          }
        });
        setCloseTimer(this);
      }
      /**
       * Pause the socket.
       *
       * @public
       */
      pause() {
        if (this.readyState === _WebSocket.CONNECTING || this.readyState === _WebSocket.CLOSED) {
          return;
        }
        this._paused = true;
        this._socket.pause();
      }
      /**
       * Send a ping.
       *
       * @param {*} [data] The data to send
       * @param {Boolean} [mask] Indicates whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when the ping is sent
       * @public
       */
      ping(data, mask, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof data === "function") {
          cb = data;
          data = mask = void 0;
        } else if (typeof mask === "function") {
          cb = mask;
          mask = void 0;
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        if (mask === void 0) mask = !this._isServer;
        this._sender.ping(data || EMPTY_BUFFER, mask, cb);
      }
      /**
       * Send a pong.
       *
       * @param {*} [data] The data to send
       * @param {Boolean} [mask] Indicates whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when the pong is sent
       * @public
       */
      pong(data, mask, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof data === "function") {
          cb = data;
          data = mask = void 0;
        } else if (typeof mask === "function") {
          cb = mask;
          mask = void 0;
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        if (mask === void 0) mask = !this._isServer;
        this._sender.pong(data || EMPTY_BUFFER, mask, cb);
      }
      /**
       * Resume the socket.
       *
       * @public
       */
      resume() {
        if (this.readyState === _WebSocket.CONNECTING || this.readyState === _WebSocket.CLOSED) {
          return;
        }
        this._paused = false;
        if (!this._receiver._writableState.needDrain) this._socket.resume();
      }
      /**
       * Send a data message.
       *
       * @param {*} data The message to send
       * @param {Object} [options] Options object
       * @param {Boolean} [options.binary] Specifies whether `data` is binary or
       *     text
       * @param {Boolean} [options.compress] Specifies whether or not to compress
       *     `data`
       * @param {Boolean} [options.fin=true] Specifies whether the fragment is the
       *     last one
       * @param {Boolean} [options.mask] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when data is written out
       * @public
       */
      send(data, options, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof options === "function") {
          cb = options;
          options = {};
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        const opts = {
          binary: typeof data !== "string",
          mask: !this._isServer,
          compress: true,
          fin: true,
          ...options
        };
        if (!this._extensions[PerMessageDeflate.extensionName]) {
          opts.compress = false;
        }
        this._sender.send(data || EMPTY_BUFFER, opts, cb);
      }
      /**
       * Forcibly close the connection.
       *
       * @public
       */
      terminate() {
        if (this.readyState === _WebSocket.CLOSED) return;
        if (this.readyState === _WebSocket.CONNECTING) {
          const msg = "WebSocket was closed before the connection was established";
          abortHandshake(this, this._req, msg);
          return;
        }
        if (this._socket) {
          this._readyState = _WebSocket.CLOSING;
          this._socket.destroy();
        }
      }
    };
    Object.defineProperty(WebSocket3, "CONNECTING", {
      enumerable: true,
      value: readyStates.indexOf("CONNECTING")
    });
    Object.defineProperty(WebSocket3.prototype, "CONNECTING", {
      enumerable: true,
      value: readyStates.indexOf("CONNECTING")
    });
    Object.defineProperty(WebSocket3, "OPEN", {
      enumerable: true,
      value: readyStates.indexOf("OPEN")
    });
    Object.defineProperty(WebSocket3.prototype, "OPEN", {
      enumerable: true,
      value: readyStates.indexOf("OPEN")
    });
    Object.defineProperty(WebSocket3, "CLOSING", {
      enumerable: true,
      value: readyStates.indexOf("CLOSING")
    });
    Object.defineProperty(WebSocket3.prototype, "CLOSING", {
      enumerable: true,
      value: readyStates.indexOf("CLOSING")
    });
    Object.defineProperty(WebSocket3, "CLOSED", {
      enumerable: true,
      value: readyStates.indexOf("CLOSED")
    });
    Object.defineProperty(WebSocket3.prototype, "CLOSED", {
      enumerable: true,
      value: readyStates.indexOf("CLOSED")
    });
    [
      "binaryType",
      "bufferedAmount",
      "extensions",
      "isPaused",
      "protocol",
      "readyState",
      "url"
    ].forEach((property) => {
      Object.defineProperty(WebSocket3.prototype, property, { enumerable: true });
    });
    ["open", "error", "close", "message"].forEach((method) => {
      Object.defineProperty(WebSocket3.prototype, `on${method}`, {
        enumerable: true,
        get() {
          for (const listener of this.listeners(method)) {
            if (listener[kForOnEventAttribute]) return listener[kListener];
          }
          return null;
        },
        set(handler) {
          for (const listener of this.listeners(method)) {
            if (listener[kForOnEventAttribute]) {
              this.removeListener(method, listener);
              break;
            }
          }
          if (typeof handler !== "function") return;
          this.addEventListener(method, handler, {
            [kForOnEventAttribute]: true
          });
        }
      });
    });
    WebSocket3.prototype.addEventListener = addEventListener;
    WebSocket3.prototype.removeEventListener = removeEventListener;
    module.exports = WebSocket3;
    function initAsClient(websocket, address, protocols, options) {
      const opts = {
        allowSynchronousEvents: true,
        autoPong: true,
        protocolVersion: protocolVersions[1],
        maxPayload: 100 * 1024 * 1024,
        skipUTF8Validation: false,
        perMessageDeflate: true,
        followRedirects: false,
        maxRedirects: 10,
        ...options,
        socketPath: void 0,
        hostname: void 0,
        protocol: void 0,
        timeout: void 0,
        method: "GET",
        host: void 0,
        path: void 0,
        port: void 0
      };
      websocket._autoPong = opts.autoPong;
      if (!protocolVersions.includes(opts.protocolVersion)) {
        throw new RangeError(
          `Unsupported protocol version: ${opts.protocolVersion} (supported versions: ${protocolVersions.join(", ")})`
        );
      }
      let parsedUrl;
      if (address instanceof URL) {
        parsedUrl = address;
      } else {
        try {
          parsedUrl = new URL(address);
        } catch (e) {
          throw new SyntaxError(`Invalid URL: ${address}`);
        }
      }
      if (parsedUrl.protocol === "http:") {
        parsedUrl.protocol = "ws:";
      } else if (parsedUrl.protocol === "https:") {
        parsedUrl.protocol = "wss:";
      }
      websocket._url = parsedUrl.href;
      const isSecure = parsedUrl.protocol === "wss:";
      const isIpcUrl = parsedUrl.protocol === "ws+unix:";
      let invalidUrlMessage;
      if (parsedUrl.protocol !== "ws:" && !isSecure && !isIpcUrl) {
        invalidUrlMessage = `The URL's protocol must be one of "ws:", "wss:", "http:", "https:", or "ws+unix:"`;
      } else if (isIpcUrl && !parsedUrl.pathname) {
        invalidUrlMessage = "The URL's pathname is empty";
      } else if (parsedUrl.hash) {
        invalidUrlMessage = "The URL contains a fragment identifier";
      }
      if (invalidUrlMessage) {
        const err = new SyntaxError(invalidUrlMessage);
        if (websocket._redirects === 0) {
          throw err;
        } else {
          emitErrorAndClose(websocket, err);
          return;
        }
      }
      const defaultPort = isSecure ? 443 : 80;
      const key = randomBytes(16).toString("base64");
      const request = isSecure ? https.request : http2.request;
      const protocolSet = /* @__PURE__ */ new Set();
      let perMessageDeflate;
      opts.createConnection = opts.createConnection || (isSecure ? tlsConnect : netConnect);
      opts.defaultPort = opts.defaultPort || defaultPort;
      opts.port = parsedUrl.port || defaultPort;
      opts.host = parsedUrl.hostname.startsWith("[") ? parsedUrl.hostname.slice(1, -1) : parsedUrl.hostname;
      opts.headers = {
        ...opts.headers,
        "Sec-WebSocket-Version": opts.protocolVersion,
        "Sec-WebSocket-Key": key,
        Connection: "Upgrade",
        Upgrade: "websocket"
      };
      opts.path = parsedUrl.pathname + parsedUrl.search;
      opts.timeout = opts.handshakeTimeout;
      if (opts.perMessageDeflate) {
        perMessageDeflate = new PerMessageDeflate(
          opts.perMessageDeflate !== true ? opts.perMessageDeflate : {},
          false,
          opts.maxPayload
        );
        opts.headers["Sec-WebSocket-Extensions"] = format({
          [PerMessageDeflate.extensionName]: perMessageDeflate.offer()
        });
      }
      if (protocols.length) {
        for (const protocol of protocols) {
          if (typeof protocol !== "string" || !subprotocolRegex.test(protocol) || protocolSet.has(protocol)) {
            throw new SyntaxError(
              "An invalid or duplicated subprotocol was specified"
            );
          }
          protocolSet.add(protocol);
        }
        opts.headers["Sec-WebSocket-Protocol"] = protocols.join(",");
      }
      if (opts.origin) {
        if (opts.protocolVersion < 13) {
          opts.headers["Sec-WebSocket-Origin"] = opts.origin;
        } else {
          opts.headers.Origin = opts.origin;
        }
      }
      if (parsedUrl.username || parsedUrl.password) {
        opts.auth = `${parsedUrl.username}:${parsedUrl.password}`;
      }
      if (isIpcUrl) {
        const parts = opts.path.split(":");
        opts.socketPath = parts[0];
        opts.path = parts[1];
      }
      let req;
      if (opts.followRedirects) {
        if (websocket._redirects === 0) {
          websocket._originalIpc = isIpcUrl;
          websocket._originalSecure = isSecure;
          websocket._originalHostOrSocketPath = isIpcUrl ? opts.socketPath : parsedUrl.host;
          const headers = options && options.headers;
          options = { ...options, headers: {} };
          if (headers) {
            for (const [key2, value] of Object.entries(headers)) {
              options.headers[key2.toLowerCase()] = value;
            }
          }
        } else if (websocket.listenerCount("redirect") === 0) {
          const isSameHost = isIpcUrl ? websocket._originalIpc ? opts.socketPath === websocket._originalHostOrSocketPath : false : websocket._originalIpc ? false : parsedUrl.host === websocket._originalHostOrSocketPath;
          if (!isSameHost || websocket._originalSecure && !isSecure) {
            delete opts.headers.authorization;
            delete opts.headers.cookie;
            if (!isSameHost) delete opts.headers.host;
            opts.auth = void 0;
          }
        }
        if (opts.auth && !options.headers.authorization) {
          options.headers.authorization = "Basic " + Buffer.from(opts.auth).toString("base64");
        }
        req = websocket._req = request(opts);
        if (websocket._redirects) {
          websocket.emit("redirect", websocket.url, req);
        }
      } else {
        req = websocket._req = request(opts);
      }
      if (opts.timeout) {
        req.on("timeout", () => {
          abortHandshake(websocket, req, "Opening handshake has timed out");
        });
      }
      req.on("error", (err) => {
        if (req === null || req[kAborted]) return;
        req = websocket._req = null;
        emitErrorAndClose(websocket, err);
      });
      req.on("response", (res) => {
        const location = res.headers.location;
        const statusCode = res.statusCode;
        if (location && opts.followRedirects && statusCode >= 300 && statusCode < 400) {
          if (++websocket._redirects > opts.maxRedirects) {
            abortHandshake(websocket, req, "Maximum redirects exceeded");
            return;
          }
          req.abort();
          let addr;
          try {
            addr = new URL(location, address);
          } catch (e) {
            const err = new SyntaxError(`Invalid URL: ${location}`);
            emitErrorAndClose(websocket, err);
            return;
          }
          initAsClient(websocket, addr, protocols, options);
        } else if (!websocket.emit("unexpected-response", req, res)) {
          abortHandshake(
            websocket,
            req,
            `Unexpected server response: ${res.statusCode}`
          );
        }
      });
      req.on("upgrade", (res, socket, head) => {
        websocket.emit("upgrade", res);
        if (websocket.readyState !== WebSocket3.CONNECTING) return;
        req = websocket._req = null;
        const upgrade = res.headers.upgrade;
        if (upgrade === void 0 || upgrade.toLowerCase() !== "websocket") {
          abortHandshake(websocket, socket, "Invalid Upgrade header");
          return;
        }
        const digest = createHash2("sha1").update(key + GUID).digest("base64");
        if (res.headers["sec-websocket-accept"] !== digest) {
          abortHandshake(websocket, socket, "Invalid Sec-WebSocket-Accept header");
          return;
        }
        const serverProt = res.headers["sec-websocket-protocol"];
        let protError;
        if (serverProt !== void 0) {
          if (!protocolSet.size) {
            protError = "Server sent a subprotocol but none was requested";
          } else if (!protocolSet.has(serverProt)) {
            protError = "Server sent an invalid subprotocol";
          }
        } else if (protocolSet.size) {
          protError = "Server sent no subprotocol";
        }
        if (protError) {
          abortHandshake(websocket, socket, protError);
          return;
        }
        if (serverProt) websocket._protocol = serverProt;
        const secWebSocketExtensions = res.headers["sec-websocket-extensions"];
        if (secWebSocketExtensions !== void 0) {
          if (!perMessageDeflate) {
            const message = "Server sent a Sec-WebSocket-Extensions header but no extension was requested";
            abortHandshake(websocket, socket, message);
            return;
          }
          let extensions;
          try {
            extensions = parse(secWebSocketExtensions);
          } catch (err) {
            const message = "Invalid Sec-WebSocket-Extensions header";
            abortHandshake(websocket, socket, message);
            return;
          }
          const extensionNames = Object.keys(extensions);
          if (extensionNames.length !== 1 || extensionNames[0] !== PerMessageDeflate.extensionName) {
            const message = "Server indicated an extension that was not requested";
            abortHandshake(websocket, socket, message);
            return;
          }
          try {
            perMessageDeflate.accept(extensions[PerMessageDeflate.extensionName]);
          } catch (err) {
            const message = "Invalid Sec-WebSocket-Extensions header";
            abortHandshake(websocket, socket, message);
            return;
          }
          websocket._extensions[PerMessageDeflate.extensionName] = perMessageDeflate;
        }
        websocket.setSocket(socket, head, {
          allowSynchronousEvents: opts.allowSynchronousEvents,
          generateMask: opts.generateMask,
          maxPayload: opts.maxPayload,
          skipUTF8Validation: opts.skipUTF8Validation
        });
      });
      if (opts.finishRequest) {
        opts.finishRequest(req, websocket);
      } else {
        req.end();
      }
    }
    function emitErrorAndClose(websocket, err) {
      websocket._readyState = WebSocket3.CLOSING;
      websocket._errorEmitted = true;
      websocket.emit("error", err);
      websocket.emitClose();
    }
    function netConnect(options) {
      options.path = options.socketPath;
      return net3.connect(options);
    }
    function tlsConnect(options) {
      options.path = void 0;
      if (!options.servername && options.servername !== "") {
        options.servername = net3.isIP(options.host) ? "" : options.host;
      }
      return tls.connect(options);
    }
    function abortHandshake(websocket, stream, message) {
      websocket._readyState = WebSocket3.CLOSING;
      const err = new Error(message);
      Error.captureStackTrace(err, abortHandshake);
      if (stream.setHeader) {
        stream[kAborted] = true;
        stream.abort();
        if (stream.socket && !stream.socket.destroyed) {
          stream.socket.destroy();
        }
        process.nextTick(emitErrorAndClose, websocket, err);
      } else {
        stream.destroy(err);
        stream.once("error", websocket.emit.bind(websocket, "error"));
        stream.once("close", websocket.emitClose.bind(websocket));
      }
    }
    function sendAfterClose(websocket, data, cb) {
      if (data) {
        const length = isBlob(data) ? data.size : toBuffer(data).length;
        if (websocket._socket) websocket._sender._bufferedBytes += length;
        else websocket._bufferedAmount += length;
      }
      if (cb) {
        const err = new Error(
          `WebSocket is not open: readyState ${websocket.readyState} (${readyStates[websocket.readyState]})`
        );
        process.nextTick(cb, err);
      }
    }
    function receiverOnConclude(code, reason) {
      const websocket = this[kWebSocket];
      websocket._closeFrameReceived = true;
      websocket._closeMessage = reason;
      websocket._closeCode = code;
      if (websocket._socket[kWebSocket] === void 0) return;
      websocket._socket.removeListener("data", socketOnData);
      process.nextTick(resume, websocket._socket);
      if (code === 1005) websocket.close();
      else websocket.close(code, reason);
    }
    function receiverOnDrain() {
      const websocket = this[kWebSocket];
      if (!websocket.isPaused) websocket._socket.resume();
    }
    function receiverOnError(err) {
      const websocket = this[kWebSocket];
      if (websocket._socket[kWebSocket] !== void 0) {
        websocket._socket.removeListener("data", socketOnData);
        process.nextTick(resume, websocket._socket);
        websocket.close(err[kStatusCode]);
      }
      if (!websocket._errorEmitted) {
        websocket._errorEmitted = true;
        websocket.emit("error", err);
      }
    }
    function receiverOnFinish() {
      this[kWebSocket].emitClose();
    }
    function receiverOnMessage(data, isBinary) {
      this[kWebSocket].emit("message", data, isBinary);
    }
    function receiverOnPing(data) {
      const websocket = this[kWebSocket];
      if (websocket._autoPong) websocket.pong(data, !this._isServer, NOOP);
      websocket.emit("ping", data);
    }
    function receiverOnPong(data) {
      this[kWebSocket].emit("pong", data);
    }
    function resume(stream) {
      stream.resume();
    }
    function senderOnError(err) {
      const websocket = this[kWebSocket];
      if (websocket.readyState === WebSocket3.CLOSED) return;
      if (websocket.readyState === WebSocket3.OPEN) {
        websocket._readyState = WebSocket3.CLOSING;
        setCloseTimer(websocket);
      }
      this._socket.end();
      if (!websocket._errorEmitted) {
        websocket._errorEmitted = true;
        websocket.emit("error", err);
      }
    }
    function setCloseTimer(websocket) {
      websocket._closeTimer = setTimeout(
        websocket._socket.destroy.bind(websocket._socket),
        closeTimeout
      );
    }
    function socketOnClose() {
      const websocket = this[kWebSocket];
      this.removeListener("close", socketOnClose);
      this.removeListener("data", socketOnData);
      this.removeListener("end", socketOnEnd);
      websocket._readyState = WebSocket3.CLOSING;
      let chunk;
      if (!this._readableState.endEmitted && !websocket._closeFrameReceived && !websocket._receiver._writableState.errorEmitted && (chunk = websocket._socket.read()) !== null) {
        websocket._receiver.write(chunk);
      }
      websocket._receiver.end();
      this[kWebSocket] = void 0;
      clearTimeout(websocket._closeTimer);
      if (websocket._receiver._writableState.finished || websocket._receiver._writableState.errorEmitted) {
        websocket.emitClose();
      } else {
        websocket._receiver.on("error", receiverOnFinish);
        websocket._receiver.on("finish", receiverOnFinish);
      }
    }
    function socketOnData(chunk) {
      if (!this[kWebSocket]._receiver.write(chunk)) {
        this.pause();
      }
    }
    function socketOnEnd() {
      const websocket = this[kWebSocket];
      websocket._readyState = WebSocket3.CLOSING;
      websocket._receiver.end();
      this.end();
    }
    function socketOnError() {
      const websocket = this[kWebSocket];
      this.removeListener("error", socketOnError);
      this.on("error", NOOP);
      if (websocket) {
        websocket._readyState = WebSocket3.CLOSING;
        this.destroy();
      }
    }
  }
});

// ../../node_modules/ws/lib/stream.js
var require_stream = __commonJS({
  "../../node_modules/ws/lib/stream.js"(exports, module) {
    "use strict";
    var WebSocket3 = require_websocket();
    var { Duplex } = __require("stream");
    function emitClose(stream) {
      stream.emit("close");
    }
    function duplexOnEnd() {
      if (!this.destroyed && this._writableState.finished) {
        this.destroy();
      }
    }
    function duplexOnError(err) {
      this.removeListener("error", duplexOnError);
      this.destroy();
      if (this.listenerCount("error") === 0) {
        this.emit("error", err);
      }
    }
    function createWebSocketStream2(ws, options) {
      let terminateOnDestroy = true;
      const duplex = new Duplex({
        ...options,
        autoDestroy: false,
        emitClose: false,
        objectMode: false,
        writableObjectMode: false
      });
      ws.on("message", function message(msg, isBinary) {
        const data = !isBinary && duplex._readableState.objectMode ? msg.toString() : msg;
        if (!duplex.push(data)) ws.pause();
      });
      ws.once("error", function error(err) {
        if (duplex.destroyed) return;
        terminateOnDestroy = false;
        duplex.destroy(err);
      });
      ws.once("close", function close() {
        if (duplex.destroyed) return;
        duplex.push(null);
      });
      duplex._destroy = function(err, callback) {
        if (ws.readyState === ws.CLOSED) {
          callback(err);
          process.nextTick(emitClose, duplex);
          return;
        }
        let called = false;
        ws.once("error", function error(err2) {
          called = true;
          callback(err2);
        });
        ws.once("close", function close() {
          if (!called) callback(err);
          process.nextTick(emitClose, duplex);
        });
        if (terminateOnDestroy) ws.terminate();
      };
      duplex._final = function(callback) {
        if (ws.readyState === ws.CONNECTING) {
          ws.once("open", function open() {
            duplex._final(callback);
          });
          return;
        }
        if (ws._socket === null) return;
        if (ws._socket._writableState.finished) {
          callback();
          if (duplex._readableState.endEmitted) duplex.destroy();
        } else {
          ws._socket.once("finish", function finish() {
            callback();
          });
          ws.close();
        }
      };
      duplex._read = function() {
        if (ws.isPaused) ws.resume();
      };
      duplex._write = function(chunk, encoding, callback) {
        if (ws.readyState === ws.CONNECTING) {
          ws.once("open", function open() {
            duplex._write(chunk, encoding, callback);
          });
          return;
        }
        ws.send(chunk, callback);
      };
      duplex.on("end", duplexOnEnd);
      duplex.on("error", duplexOnError);
      return duplex;
    }
    module.exports = createWebSocketStream2;
  }
});

// ../../node_modules/ws/lib/subprotocol.js
var require_subprotocol = __commonJS({
  "../../node_modules/ws/lib/subprotocol.js"(exports, module) {
    "use strict";
    var { tokenChars } = require_validation();
    function parse(header) {
      const protocols = /* @__PURE__ */ new Set();
      let start = -1;
      let end = -1;
      let i = 0;
      for (i; i < header.length; i++) {
        const code = header.charCodeAt(i);
        if (end === -1 && tokenChars[code] === 1) {
          if (start === -1) start = i;
        } else if (i !== 0 && (code === 32 || code === 9)) {
          if (end === -1 && start !== -1) end = i;
        } else if (code === 44) {
          if (start === -1) {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
          if (end === -1) end = i;
          const protocol2 = header.slice(start, end);
          if (protocols.has(protocol2)) {
            throw new SyntaxError(`The "${protocol2}" subprotocol is duplicated`);
          }
          protocols.add(protocol2);
          start = end = -1;
        } else {
          throw new SyntaxError(`Unexpected character at index ${i}`);
        }
      }
      if (start === -1 || end !== -1) {
        throw new SyntaxError("Unexpected end of input");
      }
      const protocol = header.slice(start, i);
      if (protocols.has(protocol)) {
        throw new SyntaxError(`The "${protocol}" subprotocol is duplicated`);
      }
      protocols.add(protocol);
      return protocols;
    }
    module.exports = { parse };
  }
});

// ../../node_modules/ws/lib/websocket-server.js
var require_websocket_server = __commonJS({
  "../../node_modules/ws/lib/websocket-server.js"(exports, module) {
    "use strict";
    var EventEmitter = __require("events");
    var http2 = __require("http");
    var { Duplex } = __require("stream");
    var { createHash: createHash2 } = __require("crypto");
    var extension = require_extension();
    var PerMessageDeflate = require_permessage_deflate();
    var subprotocol = require_subprotocol();
    var WebSocket3 = require_websocket();
    var { GUID, kWebSocket } = require_constants();
    var keyRegex = /^[+/0-9A-Za-z]{22}==$/;
    var RUNNING = 0;
    var CLOSING = 1;
    var CLOSED = 2;
    var WebSocketServer2 = class extends EventEmitter {
      /**
       * Create a `WebSocketServer` instance.
       *
       * @param {Object} options Configuration options
       * @param {Boolean} [options.allowSynchronousEvents=true] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {Boolean} [options.autoPong=true] Specifies whether or not to
       *     automatically send a pong in response to a ping
       * @param {Number} [options.backlog=511] The maximum length of the queue of
       *     pending connections
       * @param {Boolean} [options.clientTracking=true] Specifies whether or not to
       *     track clients
       * @param {Function} [options.handleProtocols] A hook to handle protocols
       * @param {String} [options.host] The hostname where to bind the server
       * @param {Number} [options.maxPayload=104857600] The maximum allowed message
       *     size
       * @param {Boolean} [options.noServer=false] Enable no server mode
       * @param {String} [options.path] Accept only connections matching this path
       * @param {(Boolean|Object)} [options.perMessageDeflate=false] Enable/disable
       *     permessage-deflate
       * @param {Number} [options.port] The port where to bind the server
       * @param {(http.Server|https.Server)} [options.server] A pre-created HTTP/S
       *     server to use
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       * @param {Function} [options.verifyClient] A hook to reject connections
       * @param {Function} [options.WebSocket=WebSocket] Specifies the `WebSocket`
       *     class to use. It must be the `WebSocket` class or class that extends it
       * @param {Function} [callback] A listener for the `listening` event
       */
      constructor(options, callback) {
        super();
        options = {
          allowSynchronousEvents: true,
          autoPong: true,
          maxPayload: 100 * 1024 * 1024,
          skipUTF8Validation: false,
          perMessageDeflate: false,
          handleProtocols: null,
          clientTracking: true,
          verifyClient: null,
          noServer: false,
          backlog: null,
          // use default (511 as implemented in net.js)
          server: null,
          host: null,
          path: null,
          port: null,
          WebSocket: WebSocket3,
          ...options
        };
        if (options.port == null && !options.server && !options.noServer || options.port != null && (options.server || options.noServer) || options.server && options.noServer) {
          throw new TypeError(
            'One and only one of the "port", "server", or "noServer" options must be specified'
          );
        }
        if (options.port != null) {
          this._server = http2.createServer((req, res) => {
            const body = http2.STATUS_CODES[426];
            res.writeHead(426, {
              "Content-Length": body.length,
              "Content-Type": "text/plain"
            });
            res.end(body);
          });
          this._server.listen(
            options.port,
            options.host,
            options.backlog,
            callback
          );
        } else if (options.server) {
          this._server = options.server;
        }
        if (this._server) {
          const emitConnection = this.emit.bind(this, "connection");
          this._removeListeners = addListeners(this._server, {
            listening: this.emit.bind(this, "listening"),
            error: this.emit.bind(this, "error"),
            upgrade: (req, socket, head) => {
              this.handleUpgrade(req, socket, head, emitConnection);
            }
          });
        }
        if (options.perMessageDeflate === true) options.perMessageDeflate = {};
        if (options.clientTracking) {
          this.clients = /* @__PURE__ */ new Set();
          this._shouldEmitClose = false;
        }
        this.options = options;
        this._state = RUNNING;
      }
      /**
       * Returns the bound address, the address family name, and port of the server
       * as reported by the operating system if listening on an IP socket.
       * If the server is listening on a pipe or UNIX domain socket, the name is
       * returned as a string.
       *
       * @return {(Object|String|null)} The address of the server
       * @public
       */
      address() {
        if (this.options.noServer) {
          throw new Error('The server is operating in "noServer" mode');
        }
        if (!this._server) return null;
        return this._server.address();
      }
      /**
       * Stop the server from accepting new connections and emit the `'close'` event
       * when all existing connections are closed.
       *
       * @param {Function} [cb] A one-time listener for the `'close'` event
       * @public
       */
      close(cb) {
        if (this._state === CLOSED) {
          if (cb) {
            this.once("close", () => {
              cb(new Error("The server is not running"));
            });
          }
          process.nextTick(emitClose, this);
          return;
        }
        if (cb) this.once("close", cb);
        if (this._state === CLOSING) return;
        this._state = CLOSING;
        if (this.options.noServer || this.options.server) {
          if (this._server) {
            this._removeListeners();
            this._removeListeners = this._server = null;
          }
          if (this.clients) {
            if (!this.clients.size) {
              process.nextTick(emitClose, this);
            } else {
              this._shouldEmitClose = true;
            }
          } else {
            process.nextTick(emitClose, this);
          }
        } else {
          const server = this._server;
          this._removeListeners();
          this._removeListeners = this._server = null;
          server.close(() => {
            emitClose(this);
          });
        }
      }
      /**
       * See if a given request should be handled by this server instance.
       *
       * @param {http.IncomingMessage} req Request object to inspect
       * @return {Boolean} `true` if the request is valid, else `false`
       * @public
       */
      shouldHandle(req) {
        if (this.options.path) {
          const index = req.url.indexOf("?");
          const pathname = index !== -1 ? req.url.slice(0, index) : req.url;
          if (pathname !== this.options.path) return false;
        }
        return true;
      }
      /**
       * Handle a HTTP Upgrade request.
       *
       * @param {http.IncomingMessage} req The request object
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Function} cb Callback
       * @public
       */
      handleUpgrade(req, socket, head, cb) {
        socket.on("error", socketOnError);
        const key = req.headers["sec-websocket-key"];
        const upgrade = req.headers.upgrade;
        const version = +req.headers["sec-websocket-version"];
        if (req.method !== "GET") {
          const message = "Invalid HTTP method";
          abortHandshakeOrEmitwsClientError(this, req, socket, 405, message);
          return;
        }
        if (upgrade === void 0 || upgrade.toLowerCase() !== "websocket") {
          const message = "Invalid Upgrade header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
          return;
        }
        if (key === void 0 || !keyRegex.test(key)) {
          const message = "Missing or invalid Sec-WebSocket-Key header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
          return;
        }
        if (version !== 13 && version !== 8) {
          const message = "Missing or invalid Sec-WebSocket-Version header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message, {
            "Sec-WebSocket-Version": "13, 8"
          });
          return;
        }
        if (!this.shouldHandle(req)) {
          abortHandshake(socket, 400);
          return;
        }
        const secWebSocketProtocol = req.headers["sec-websocket-protocol"];
        let protocols = /* @__PURE__ */ new Set();
        if (secWebSocketProtocol !== void 0) {
          try {
            protocols = subprotocol.parse(secWebSocketProtocol);
          } catch (err) {
            const message = "Invalid Sec-WebSocket-Protocol header";
            abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
            return;
          }
        }
        const secWebSocketExtensions = req.headers["sec-websocket-extensions"];
        const extensions = {};
        if (this.options.perMessageDeflate && secWebSocketExtensions !== void 0) {
          const perMessageDeflate = new PerMessageDeflate(
            this.options.perMessageDeflate,
            true,
            this.options.maxPayload
          );
          try {
            const offers = extension.parse(secWebSocketExtensions);
            if (offers[PerMessageDeflate.extensionName]) {
              perMessageDeflate.accept(offers[PerMessageDeflate.extensionName]);
              extensions[PerMessageDeflate.extensionName] = perMessageDeflate;
            }
          } catch (err) {
            const message = "Invalid or unacceptable Sec-WebSocket-Extensions header";
            abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
            return;
          }
        }
        if (this.options.verifyClient) {
          const info = {
            origin: req.headers[`${version === 8 ? "sec-websocket-origin" : "origin"}`],
            secure: !!(req.socket.authorized || req.socket.encrypted),
            req
          };
          if (this.options.verifyClient.length === 2) {
            this.options.verifyClient(info, (verified, code, message, headers) => {
              if (!verified) {
                return abortHandshake(socket, code || 401, message, headers);
              }
              this.completeUpgrade(
                extensions,
                key,
                protocols,
                req,
                socket,
                head,
                cb
              );
            });
            return;
          }
          if (!this.options.verifyClient(info)) return abortHandshake(socket, 401);
        }
        this.completeUpgrade(extensions, key, protocols, req, socket, head, cb);
      }
      /**
       * Upgrade the connection to WebSocket.
       *
       * @param {Object} extensions The accepted extensions
       * @param {String} key The value of the `Sec-WebSocket-Key` header
       * @param {Set} protocols The subprotocols
       * @param {http.IncomingMessage} req The request object
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Function} cb Callback
       * @throws {Error} If called more than once with the same socket
       * @private
       */
      completeUpgrade(extensions, key, protocols, req, socket, head, cb) {
        if (!socket.readable || !socket.writable) return socket.destroy();
        if (socket[kWebSocket]) {
          throw new Error(
            "server.handleUpgrade() was called more than once with the same socket, possibly due to a misconfiguration"
          );
        }
        if (this._state > RUNNING) return abortHandshake(socket, 503);
        const digest = createHash2("sha1").update(key + GUID).digest("base64");
        const headers = [
          "HTTP/1.1 101 Switching Protocols",
          "Upgrade: websocket",
          "Connection: Upgrade",
          `Sec-WebSocket-Accept: ${digest}`
        ];
        const ws = new this.options.WebSocket(null, void 0, this.options);
        if (protocols.size) {
          const protocol = this.options.handleProtocols ? this.options.handleProtocols(protocols, req) : protocols.values().next().value;
          if (protocol) {
            headers.push(`Sec-WebSocket-Protocol: ${protocol}`);
            ws._protocol = protocol;
          }
        }
        if (extensions[PerMessageDeflate.extensionName]) {
          const params = extensions[PerMessageDeflate.extensionName].params;
          const value = extension.format({
            [PerMessageDeflate.extensionName]: [params]
          });
          headers.push(`Sec-WebSocket-Extensions: ${value}`);
          ws._extensions = extensions;
        }
        this.emit("headers", headers, req);
        socket.write(headers.concat("\r\n").join("\r\n"));
        socket.removeListener("error", socketOnError);
        ws.setSocket(socket, head, {
          allowSynchronousEvents: this.options.allowSynchronousEvents,
          maxPayload: this.options.maxPayload,
          skipUTF8Validation: this.options.skipUTF8Validation
        });
        if (this.clients) {
          this.clients.add(ws);
          ws.on("close", () => {
            this.clients.delete(ws);
            if (this._shouldEmitClose && !this.clients.size) {
              process.nextTick(emitClose, this);
            }
          });
        }
        cb(ws, req);
      }
    };
    module.exports = WebSocketServer2;
    function addListeners(server, map) {
      for (const event of Object.keys(map)) server.on(event, map[event]);
      return function removeListeners() {
        for (const event of Object.keys(map)) {
          server.removeListener(event, map[event]);
        }
      };
    }
    function emitClose(server) {
      server._state = CLOSED;
      server.emit("close");
    }
    function socketOnError() {
      this.destroy();
    }
    function abortHandshake(socket, code, message, headers) {
      message = message || http2.STATUS_CODES[code];
      headers = {
        Connection: "close",
        "Content-Type": "text/html",
        "Content-Length": Buffer.byteLength(message),
        ...headers
      };
      socket.once("finish", socket.destroy);
      socket.end(
        `HTTP/1.1 ${code} ${http2.STATUS_CODES[code]}\r
` + Object.keys(headers).map((h) => `${h}: ${headers[h]}`).join("\r\n") + "\r\n\r\n" + message
      );
    }
    function abortHandshakeOrEmitwsClientError(server, req, socket, code, message, headers) {
      if (server.listenerCount("wsClientError")) {
        const err = new Error(message);
        Error.captureStackTrace(err, abortHandshakeOrEmitwsClientError);
        server.emit("wsClientError", err, socket, req);
      } else {
        abortHandshake(socket, code, message, headers);
      }
    }
  }
});

// ../../node_modules/ws/wrapper.mjs
var import_stream, import_receiver, import_sender, import_websocket, import_websocket_server;
var init_wrapper = __esm({
  "../../node_modules/ws/wrapper.mjs"() {
    import_stream = __toESM(require_stream(), 1);
    import_receiver = __toESM(require_receiver(), 1);
    import_sender = __toESM(require_sender(), 1);
    import_websocket = __toESM(require_websocket(), 1);
    import_websocket_server = __toESM(require_websocket_server(), 1);
  }
});

// src/server/authority.ts
function makeAuthority(board) {
  const repoOf3 = (run2) => board.runs().find((r) => r.id === run2)?.repo ?? board.repos().find((summary) => summary.runs.some((r) => r.run === run2))?.repo ?? null;
  const groupOf = (run2) => board.runs().find((r) => r.id === run2)?.group ?? board.repos().flatMap((summary) => summary.runs).find((r) => r.run === run2)?.group ?? null;
  const participantOf = (run2, name) => {
    const repo = repoOf3(run2);
    const found = repo === null ? null : board.participant(name, repo);
    return found && found.run === run2 ? found : null;
  };
  const boundTo = (p) => ({ id: p.id, name: p.name, run: p.run, seat: p.seat });
  const who = (bound) => bound ? bound.name : "an anonymous connection";
  const targetName2 = (target) => typeof target?.name === "string" ? target.name : `participant ${String(target?.id)}`;
  const isSelf = (bound, target) => bound !== null && typeof target?.id === "number" && target.id === bound.id;
  const isSeatOfOwnRun = (bound, target) => {
    if (bound?.seat !== ORCHESTRATOR_SEAT || typeof target?.name !== "string" || typeof target.id !== "number") return false;
    return participantOf(bound.run, target.name)?.id === target.id;
  };
  const actsFor = (method, bound, target) => bound === null ? `refused: ${method} acts for ${targetName2(target)}, and this connection names no member` : `refused: ${method} acts for ${targetName2(target)}; this connection is ${bound.name}`;
  const orchestratorOnly = (method, run2, bound) => `refused: ${method} on run ${String(run2)} is its orchestrator's; this connection is ${who(bound)}`;
  const self = (bound, args, method) => isSelf(bound, args[0]) ? null : actsFor(method, bound, args[0]);
  const selfOrOwnRunsOrchestrator = (bound, args, method) => {
    const target = args[0];
    return isSelf(bound, target) || isSeatOfOwnRun(bound, target) ? null : actsFor(method, bound, target);
  };
  const runsOrchestrator = (runAt) => (bound, args, method) => {
    const run2 = runAt(args);
    if (typeof run2 !== "number") return `refused: ${method} names no run`;
    if (groupOf(run2) === ORCHESTRATORS_GROUP) return null;
    return bound?.seat === ORCHESTRATOR_SEAT && bound.run === run2 ? null : orchestratorOnly(method, run2, bound);
  };
  const open = () => null;
  const PACK_VERBS_WITHOUT_MEMBER = {
    // before a join: where the joining seat's folder goes
    place: open,
    // with no run: every repository's folders judged
    prune: open,
    // a read of the runs' seat folders
    worktrees: open,
    // AGENTS EXCEPTION (D24): the code pack's verb name, as packCall receives it
    // writes run state: the run's own orchestrator, or anyone on the orchestrators board (closed with close --force)
    close: runsOrchestrator((args) => args[2]?.run)
  };
  const packCall = (bound, args, method) => {
    if (args[0] != null) return selfOrOwnRunsOrchestrator(bound, args, method);
    const verb = String(args[1]);
    const rule = Object.hasOwn(PACK_VERBS_WITHOUT_MEMBER, verb) ? PACK_VERBS_WITHOUT_MEMBER[verb] : null;
    return rule ? rule(bound, args, method) : `refused: packCall ${verb} needs a member`;
  };
  const METHOD_RULES = {
    // acting
    setDoing: self,
    post: self,
    endorse: self,
    wait: self,
    deliverMentions: self,
    done: self,
    idle: self,
    unreadMentions: self,
    showPhase: self,
    owedPhase: self,
    heldBy: self,
    end: selfOrOwnRunsOrchestrator,
    packCall,
    // orchestrator-only: acting for the orchestrator itself; that it is the orchestrator is the board's own rule
    // (phases.ts phase, pause, resume), whose refusal the CLI words
    phase: self,
    pause: self,
    resume: self,
    closeRun: runsOrchestrator((args) => args[0]),
    reopenRun: runsOrchestrator((args) => args[0]),
    addSeat: runsOrchestrator((args) => args[0]),
    // open: no actor, or read-only
    openRun: open,
    join: open,
    participant: open,
    identify: open,
    currentPhase: open,
    pausedOf: open,
    phaseProgress: open,
    lastActivity: open,
    runs: open,
    roster: open,
    endedMembers: open,
    owingMembers: open,
    repos: open,
    snapshot: open,
    composition: open,
    // reading the thread back: a read, as snapshot is
    phases: open,
    thread: open,
    message: open
  };
  return {
    bind(hello) {
      if (!hello.member) return null;
      const found = participantOf(hello.member.run, hello.member.name);
      return found ? boundTo(found) : "unknown member";
    },
    check(bound, method, args) {
      return METHOD_RULES[method](bound, args, method);
    },
    boundAfter(bound, method, value) {
      if (bound !== null) return bound;
      if (method === "openRun") {
        const opened = value;
        const orchestrator = participantOf(opened.id, `${opened.group}/${ORCHESTRATOR_SEAT}`);
        return orchestrator ? boundTo(orchestrator) : null;
      }
      if (method === "join") return boundTo(value.member);
      return null;
    }
  };
}
var ORCHESTRATOR_SEAT;
var init_authority = __esm({
  "src/server/authority.ts"() {
    "use strict";
    init_wire();
    ORCHESTRATOR_SEAT = "orchestrator";
  }
});

// src/server/instance.ts
import fs21 from "node:fs";
import path24 from "node:path";
async function takeInstance(dataRoot) {
  logStart(dataRoot);
  await takeStartLock(dataRoot);
  const since = (/* @__PURE__ */ new Date()).toISOString();
  const stateFile = serverStateFile(dataRoot);
  let published = null;
  return {
    log(line) {
      try {
        fs21.appendFileSync(serverLogFile(dataRoot), `${(/* @__PURE__ */ new Date()).toISOString()} ${line}
`);
      } catch {
      }
    },
    logVersionRefused(theirs, from) {
      try {
        fs21.appendFileSync(serverLogFile(dataRoot), `swarm server ${process.pid} (version ${boardVersion()}, since ${since}): refused version ${theirs} from ${from}
`);
      } catch {
      }
    },
    publish(state) {
      fs21.mkdirSync(dataRoot, { recursive: true });
      fs21.writeFileSync(stateFile, JSON.stringify(state));
      published = state;
    },
    stopListener: (ticket, stop) => (req, res) => {
      if (req.method === "POST" && req.url === STOP_PATH && req.headers[TICKET_HEADER] === ticket) {
        res.end("stopping");
        stop();
        return;
      }
      res.statusCode = 404;
      res.end();
    },
    release() {
      if (published) {
        try {
          const written = JSON.parse(fs21.readFileSync(stateFile, "utf8"));
          if (written.pid === published.pid && written.port === published.port) fs21.rmSync(stateFile);
        } catch {
        }
      }
      releaseStartLock(dataRoot);
    }
  };
}
async function stopInstance(dataRoot) {
  const file = serverStateFile(dataRoot);
  let state;
  try {
    state = JSON.parse(fs21.readFileSync(file, "utf8"));
  } catch {
    return false;
  }
  try {
    const res = await fetch(`http://127.0.0.1:${state.port}${STOP_PATH}`, { method: "POST", headers: { [TICKET_HEADER]: state.ticket } });
    if (!res.ok) throw new Error(`refused ${res.status}`);
  } catch {
    fs21.rmSync(file, { force: true });
    const holder = serverLockHolder(dataRoot);
    if (holder !== null && liveStartLockHolder(dataRoot) === null) fs21.rmSync(serverStartLock(dataRoot), { force: true });
    return false;
  }
  for (let i = 0; i < 100 && fs21.existsSync(file); i++) await new Promise((r) => setTimeout(r, 50));
  return true;
}
function listen(server, host, port) {
  return bind(server, host, port).then((bound) => FETCH_BLOCKED_PORTS.has(bound) ? new Promise((done) => server.close(() => done())).then(() => listen(server, host, 0)) : bound);
}
function bind(server, host, port) {
  return new Promise((resolve, reject) => {
    const onError = (e) => {
      if (e.code === "EADDRINUSE" && port !== 0) {
        server.off("error", onError);
        resolve(bind(server, host, 0));
      } else reject(e);
    };
    server.once("error", onError);
    server.listen(port, host, () => {
      server.off("error", onError);
      resolve(server.address().port);
    });
  });
}
function logStart(dataRoot) {
  fs21.mkdirSync(dataRoot, { recursive: true });
  fs21.appendFileSync(serverLogFile(dataRoot), `serve: home ${path24.resolve(dataRoot)}, pid ${process.pid}, started by ${process.ppid} ${starterCommandLine()}
`);
}
function starterCommandLine() {
  const passed = process.env[SERVER_STARTER_ENV];
  if (passed) return passed;
  try {
    const read = fs21.readFileSync(`/proc/${process.ppid}/cmdline`, "utf8").split("\0").filter(Boolean).join(" ");
    if (read) return read;
  } catch {
  }
  return "unknown";
}
async function takeStartLock(dataRoot) {
  fs21.mkdirSync(dataRoot, { recursive: true });
  const lock = serverStartLock(dataRoot);
  for (let emptyReads = 0; ; ) {
    try {
      fs21.writeFileSync(lock, String(process.pid), { flag: "wx" });
      return;
    } catch (e) {
      if (e.code !== "EEXIST") throw e;
    }
    const holder = serverLockHolder(dataRoot);
    if (holder === process.pid) return;
    if (holder !== null && liveStartLockHolder(dataRoot) === holder) throw new Error(`swarm: a board server already runs on this data home (pid ${holder})`);
    if (holder === null && ++emptyReads <= LOCK_READ_RETRIES) {
      await new Promise((r) => setTimeout(r, LOCK_READ_RETRY_MS));
      continue;
    }
    await removeStaleStartLock(dataRoot, holder);
    emptyReads = 0;
  }
}
async function removeStaleStartLock(dataRoot, seen) {
  const breaker = `${serverStartLock(dataRoot)}.break`;
  try {
    fs21.writeFileSync(breaker, String(process.pid), { flag: "wx" });
  } catch (e) {
    if (e.code !== "EEXIST") throw e;
    try {
      if (Date.now() - fs21.statSync(breaker).mtimeMs > BREAKER_STALE_MS) fs21.rmSync(breaker, { force: true });
    } catch {
    }
    await new Promise((r) => setTimeout(r, LOCK_READ_RETRY_MS));
    return;
  }
  try {
    if (serverLockHolder(dataRoot) === seen) fs21.rmSync(serverStartLock(dataRoot), { force: true });
  } finally {
    fs21.rmSync(breaker, { force: true });
  }
}
function releaseStartLock(dataRoot) {
  if (serverLockHolder(dataRoot) === process.pid) fs21.rmSync(serverStartLock(dataRoot), { force: true });
}
var STOP_PATH, TICKET_HEADER, LOCK_READ_RETRY_MS, LOCK_READ_RETRIES, BREAKER_STALE_MS, FETCH_BLOCKED_PORTS;
var init_instance = __esm({
  "src/server/instance.ts"() {
    "use strict";
    init_wire();
    init_home();
    STOP_PATH = "/stop";
    TICKET_HEADER = "x-swarm-ticket";
    LOCK_READ_RETRY_MS = 50;
    LOCK_READ_RETRIES = 20;
    BREAKER_STALE_MS = 5e3;
    FETCH_BLOCKED_PORTS = /* @__PURE__ */ new Set([1719, 1720, 1723, 2049, 3659, 4045, 4190, 5060, 5061, 6e3, 6566, 6665, 6666, 6667, 6668, 6669, 6679, 6697, 10080]);
  }
});

// src/server/guarded.ts
function guarded(what, fn) {
  try {
    fn();
  } catch (e) {
    console.error(`swarm server: ${what} failed: ${e.stack ?? e.message}`);
  }
}
var init_guarded = __esm({
  "src/server/guarded.ts"() {
    "use strict";
  }
});

// src/server/presence.ts
function openPresence(board, now) {
  const links = /* @__PURE__ */ new Map();
  const keepLink = (run2, member, link) => {
    const members = links.get(run2) ?? /* @__PURE__ */ new Map();
    links.set(run2, members);
    members.set(member, link);
    guarded("recordLink", () => board.recordLink(run2, member, link));
  };
  const startedAt = now().getTime();
  guarded("recordServerUp", () => board.recordServerUp(startedAt));
  for (const { run: savedRun, member, ...saved } of board.savedLinks())
    keepLink(savedRun, member, saved.connected ? { connected: false, lostAt: startedAt, seenAt: saved.seenAt ?? startedAt, cause: "server-restart" } : saved);
  return {
    linked(m, connected, cause = null) {
      const at = now().getTime();
      trace().event("link", { run: m.run, member: m.name, up: connected, cause });
      keepLink(m.run, seatOf2(m.name), connected ? { connected: true, lostAt: null, seenAt: at, cause: null } : { connected: false, lostAt: at, seenAt: at, cause });
    },
    beat(m) {
      const member = seatOf2(m.name);
      const link = links.get(m.run)?.get(member);
      if (link?.connected) keepLink(m.run, member, { ...link, seenAt: now().getTime() });
    },
    activity(m, reading) {
      guarded("activity", () => board.recordActivity(m.run, seatOf2(m.name), reading, now()));
    },
    joined({ member }) {
      if (!links.get(member.run)?.get(member.seat)?.connected) keepLink(member.run, member.seat, { connected: false, lostAt: null, seenAt: null, cause: null });
    },
    presenceIn: (run2) => (member) => links.get(run2)?.get(member) ?? { connected: false, lostAt: null }
  };
}
var seatOf2;
var init_presence = __esm({
  "src/server/presence.ts"() {
    "use strict";
    init_trace();
    init_guarded();
    seatOf2 = (name) => name.slice(name.lastIndexOf("/") + 1);
  }
});

// src/server/calls.ts
function makeCallTable(d) {
  const calls = /* @__PURE__ */ new Map();
  const callKey = (c, id) => `${c.bound ? `member ${c.bound.id}` : c.anonymousScope} ${id}`;
  const send = (c, f) => {
    if (c.socket.readyState === c.socket.OPEN) c.socket.send(encode(f));
  };
  const answer2 = (rec, text) => {
    rec.answer = text;
    rec.answeredAt = Date.now();
    const took = rec.answeredAt - rec.startedAt;
    trace().event("call", { member: callerName(rec.caller), method: rec.method, startedAt: new Date(rec.startedAt).toISOString(), ms: took, ok: text.includes('"ok":true') });
    if (took >= SLOW_CALL_MS && rec.method !== "wait") d.log(`slow: ${callerName(rec.caller)}, ${rec.method} answered in ${took} ms`);
    rec.cancelWait = null;
    if (rec.caller.socket.readyState === rec.caller.socket.OPEN) rec.caller.socket.send(text);
  };
  const dropWait = (key) => {
    const rec = calls.get(key);
    if (!rec || rec.answer !== null) return;
    calls.delete(key);
    rec.cancelWait?.abort();
  };
  const run2 = (c, call) => {
    const args = Array.isArray(call.args) ? [...call.args] : [];
    const refusal = CALLABLE.has(call.method) ? d.authority.check(c.bound, call.method, args) : null;
    if (refusal) return send(c, { type: "result", id: call.id, ok: false, error: refusal });
    const key = callKey(c, call.id);
    const known = calls.get(key);
    if (known) {
      known.caller = c;
      if (known.answer !== null) c.socket.send(known.answer);
      return;
    }
    const rec = { caller: c, method: String(call.method), startedAt: c.readAt, answer: null, answeredAt: 0, cancelWait: null };
    calls.set(key, rec);
    const fail2 = (error) => answer2(rec, encode({ type: "result", id: call.id, ok: false, error }));
    if (!CALLABLE.has(call.method)) return fail2(`unknown method ${String(call.method)}`);
    if (call.method === "wait") {
      rec.cancelWait = new AbortController();
      args[1] = { ...args[1] ?? {}, signal: rec.cancelWait.signal };
    }
    let out;
    try {
      out = d.board[call.method](...args);
    } catch (e) {
      return fail2(e.message);
    }
    const settle = (value) => {
      if (calls.get(key) !== rec) return;
      c.bound = d.authority.boundAfter(c.bound, call.method, value);
      answer2(rec, encode({ type: "result", id: call.id, ok: true, value: value === void 0 ? null : value }));
      d.after[call.method]?.(args, value);
    };
    if (out instanceof Promise) out.then(settle, (e) => calls.get(key) === rec && fail2(e.message));
    else settle(out);
  };
  const unanswered = (c) => [...calls.values()].filter((r) => r.caller === c && r.answer === null);
  return {
    run: run2,
    cancel: (c, id) => dropWait(callKey(c, id)),
    openCount: (c) => unanswered(c).length,
    busy: (c, quietMs) => [...calls.values()].some((r) => r.caller === c && (r.answer === null || Date.now() - r.answeredAt < quietMs)),
    dropWaits(c) {
      for (const [key, rec] of calls) if (rec.caller === c && rec.answer === null && rec.cancelWait) dropWait(key);
    },
    dropAll() {
      for (const key of [...calls.keys()]) dropWait(key);
    },
    forgetOld() {
      const t = Date.now();
      for (const [key, rec] of calls) if (rec.answer !== null && t - rec.answeredAt > RESULT_CACHE_MS) calls.delete(key);
    }
  };
}
var RESULT_CACHE_MS, SLOW_CALL_MS, CALLABLE, callerName;
var init_calls2 = __esm({
  "src/server/calls.ts"() {
    "use strict";
    init_trace();
    init_wire();
    RESULT_CACHE_MS = 10 * 60 * 1e3;
    SLOW_CALL_MS = 10 * 1e3;
    CALLABLE = new Set(RPC_METHODS);
    callerName = (c) => c.member?.name ?? c.anonymousScope;
  }
});

// src/server/connections.ts
function silentTooLong(now, lastRound, heardAt) {
  const loopBlocked = now - lastRound > PING_EVERY_MS + LOOP_LAG_FORGIVEN_MS;
  return !loopBlocked && now - heardAt > PONG_WITHIN_MS;
}
function makeConnections(d) {
  const { board, calls, presence } = d;
  const speakers = /* @__PURE__ */ new Set();
  let connectionsSeen = 0;
  let lastPingRound = Date.now();
  const send = (s, f) => {
    if (s.socket.readyState === s.socket.OPEN) s.socket.send(encode(f));
  };
  const refuse = (s, reason) => {
    send(s, { type: "refused", reason });
    s.socket.close();
  };
  const dropAs = (s, cause) => {
    if (s.dropCause !== "superseded") s.dropCause = cause;
  };
  const otherLinkOf = (m) => [...speakers].some((o) => o.member?.run === m.run && o.member.name === m.name);
  function greet(s, f) {
    if (f.type !== "hello") {
      s.socket.close();
      return false;
    }
    if (f.ticket !== d.ticket) return refused(s, "ticket");
    if (!serves(d.version, f.version)) {
      d.logVersionRefused(f.version, f.member?.name ?? "a reader");
      if (f.member && !otherLinkOf(f.member)) presence.linked(f.member, false, "version");
      return refused(s, "version");
    }
    const isLink = f.presence !== false;
    const known = isLink && f.member ? board.participant(f.member.name) : null;
    if (known && (known.ended || !board.runs().some((r) => r.id === known.run))) return refused(s, "closed");
    const bound = d.authority.bind(f);
    if (bound === "unknown member") return refused(s, "member");
    s.bound = bound;
    if (isLink && f.member) {
      const member = f.member;
      for (const other of speakers)
        if (f.supersede && other.member && other.member.name === member.name && other.member.run === member.run) {
          dropAs(other, "superseded");
          refuse(other, "superseded");
        }
      s.member = member;
      presence.linked(member, true);
    }
    speakers.add(s);
    const seat = s.member ? board.participant(s.member.name) : null;
    const against = seat ? board.runs().find((r) => r.id === seat.run)?.base : null;
    send(s, { type: "welcome", version: d.version, ...seat?.place && against ? { watched: { dir: seat.place, against } } : {} });
    return true;
  }
  const refused = (s, reason) => {
    refuse(s, reason);
    return false;
  };
  const FRAMES = {
    call: (s, f) => calls.run(s, f),
    cancel: (s, f) => calls.cancel(s, f.id),
    bye: (s) => {
      dropAs(s, "member-closed");
      s.socket.close();
    },
    beat: (s) => s.member && presence.beat(s.member),
    activity: (s, f) => s.member && presence.activity(s.member, f.activity),
    changes: (s, f) => {
      const seat = s.member ? board.participant(s.member.name) : null;
      if (seat) guarded("changes", () => board.packCall(seat, "changes", { files: f.files }));
    },
    subscribe: (s) => {
      s.subscribed = true;
    }
  };
  function closedSocket(s) {
    speakers.delete(s);
    const dropCause = s.dropCause ?? "socket";
    if (s.member || s.logCause) d.log(`close: ${callerName(s)}, cause ${s.logCause ?? dropCause}, ${calls.openCount(s)} call(s) open`);
    const m = s.member;
    if (m && !otherLinkOf(m)) presence.linked(m, false, dropCause);
    calls.dropWaits(s);
  }
  function refuseEndedOnceAnswered(s) {
    if (calls.busy(s, ENDED_LINK_QUIET_MS)) {
      setTimeout(() => s.endedPending && refuseEndedOnceAnswered(s), ENDED_LINK_QUIET_MS);
      return;
    }
    s.endedPending = false;
    s.logCause = "link ended";
    refuse(s, "closed");
  }
  return {
    accept(socket, upgrade) {
      const s = { socket, member: null, bound: null, anonymousScope: `connection ${++connectionsSeen}`, lastPong: Date.now(), subscribed: false, readAt: Date.now() };
      upgrade.socket.prependListener("data", () => s.readAt = Date.now());
      let welcomed = false;
      socket.on("error", (e) => s.logCause = `error: ${e.message}`);
      socket.on("pong", () => s.lastPong = Date.now());
      socket.on("message", (data) => {
        s.lastPong = Date.now();
        let f;
        try {
          f = decode(String(data));
        } catch {
          return socket.close();
        }
        if (!welcomed) {
          welcomed = greet(s, f);
          return;
        }
        FRAMES[f.type]?.(s, f);
      });
      socket.on("close", () => closedSocket(s));
    },
    closeRun(run2) {
      for (const s of speakers)
        if (s.member?.run === run2) {
          s.logCause = "run closed";
          refuse(s, "closed");
        }
    },
    ended(member) {
      for (const s of speakers)
        if (member && s.member?.name === member) {
          s.endedPending = true;
          refuseEndedOnceAnswered(s);
        }
    },
    tellChanged(repo) {
      for (const s of speakers) if (s.subscribed) send(s, { type: "changed", repo });
    },
    pingRound() {
      const t = Date.now();
      const lastRound = lastPingRound;
      lastPingRound = t;
      for (const s of speakers) {
        if (silentTooLong(t, lastRound, s.lastPong)) {
          s.logCause = "ping timeout";
          s.socket.terminate();
        } else s.socket.ping();
      }
    },
    shutdown() {
      for (const s of speakers) {
        dropAs(s, "server-restart");
        refuse(s, "shutdown");
      }
    }
  };
}
var PING_EVERY_MS, PONG_WITHIN_MS, LOOP_LAG_FORGIVEN_MS, ENDED_LINK_QUIET_MS;
var init_connections = __esm({
  "src/server/connections.ts"() {
    "use strict";
    init_calls2();
    init_guarded();
    init_wire();
    PING_EVERY_MS = 10 * 1e3;
    PONG_WITHIN_MS = 25 * 1e3;
    LOOP_LAG_FORGIVEN_MS = 2 * 1e3;
    ENDED_LINK_QUIET_MS = 1e3;
  }
});

// src/server/server.ts
var server_exports = {};
__export(server_exports, {
  onBoardServerClosed: () => onBoardServerClosed,
  silentTooLong: () => silentTooLong,
  startBoardServer: () => startBoardServer,
  stopBoardServer: () => stopBoardServer
});
import crypto3 from "node:crypto";
import http from "node:http";
import path25 from "node:path";
async function startBoardServer(opts) {
  const instance = await takeInstance(opts.dataRoot);
  try {
    return await runBoardServer(opts, instance);
  } catch (e) {
    instance.release();
    throw e;
  }
}
async function runBoardServer(opts, instance) {
  const host = opts.host ?? "127.0.0.1";
  const now = opts.now ?? (() => /* @__PURE__ */ new Date());
  const board = await openBoard(path25.join(opts.dataRoot, "swarm.sqlite"));
  const tracer = makeTracer(opts.dataRoot);
  setTracer(tracer);
  tracer.prune();
  tracer.event("server", { action: "start", pid: process.pid });
  const authority = makeAuthority(board);
  const ticket = crypto3.randomBytes(24).toString("hex");
  const version = boardVersion();
  const presence = openPresence(board, now);
  let connections;
  const after = {
    closeRun: (args) => connections.closeRun(Number(args[0])),
    // V-17 (D56): an ended member's link is told so, and exits 0 on its own before its worktree goes
    end: (args) => connections.ended(args[0]?.name),
    join: (_args, value) => presence.joined(value)
  };
  const calls = makeCallTable({ board, authority, log: instance.log, after });
  connections = makeConnections({ board, authority, calls, presence, ticket, version, log: instance.log, logVersionRefused: instance.logVersionRefused });
  const httpServer = http.createServer(instance.stopListener(ticket, () => void close()));
  const wss = new import_websocket_server.default({ server: httpServer });
  wss.on("connection", (socket, upgrade) => connections.accept(socket, upgrade));
  const port = await listen(httpServer, host, opts.port ?? 0);
  const stateFile = serverStateFile(opts.dataRoot);
  instance.publish({ pid: process.pid, port, ticket, version });
  const stopTellingReaders = board.onChange((repo) => connections.tellChanged(repo));
  let archiveLookedAt = 0;
  const upkeep = setInterval(() => {
    const at = now();
    guarded("upkeep", () => board.upkeepIfDue(at));
    if (at.getTime() - archiveLookedAt >= UPKEEP_EVERY_MS) {
      archiveLookedAt = at.getTime();
      guarded("archive", () => {
        for (const run2 of board.archiveIdle(at))
          guarded(`archive of run ${run2}`, () => {
            trace().event("archived", { run: run2 });
            connections.closeRun(run2);
            board.packCall(null, "close", { run: run2 });
          });
      });
    }
    guarded("liveness", () => {
      for (const r of board.runs()) guarded(`liveness of run ${r.id}`, () => board.livenessTick(r.id, at, presence.presenceIn(r.id)));
    });
    calls.forgetOld();
  }, UPKEEP_LOOK_MS);
  let prunedDay = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const snapshot = setInterval(() => {
    guarded("trace snapshot", () => {
      const day = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
      if (day !== prunedDay) {
        prunedDay = day;
        tracer.prune();
      }
      for (const repo of new Set(board.runs().map((r) => r.repo))) {
        const roster = board.roster(repo);
        for (const run2 of new Set(roster.map((m) => m.run))) {
          const members = roster.filter((m) => m.run === run2);
          const states = {};
          for (const m of members) states[String(m.state)] = (states[String(m.state)] ?? 0) + 1;
          trace().event("snapshot", { run: run2, states, members: members.map((m) => ({ seat: m.seat, state: m.state, unread: m.unread, doing: m.doing })) });
        }
      }
    });
  }, SNAPSHOT_MS);
  const ping = setInterval(() => connections.pingRound(), PING_EVERY_MS);
  let closing = null;
  const close = () => closing ??= (async () => {
    clearInterval(upkeep);
    clearInterval(snapshot);
    setTracer(null);
    clearInterval(ping);
    stopTellingReaders();
    connections.shutdown();
    calls.dropAll();
    const wssClosed = new Promise((r) => wss.close(() => r()));
    const cut = setTimeout(() => wss.clients.forEach((c) => c.terminate()), CLOSE_GRACE_MS);
    await wssClosed;
    clearTimeout(cut);
    await new Promise((r) => httpServer.close(() => r()));
    board.close();
    instance.release();
    closedListeners.forEach((l) => l());
  })();
  const closedListeners = [];
  serversClosed.set(stateFile, closedListeners);
  return { url: `ws://${host}:${port}`, close };
}
function onBoardServerClosed(dataRoot, then) {
  serversClosed.get(serverStateFile(dataRoot))?.push(then);
}
var UPKEEP_LOOK_MS, SNAPSHOT_MS, CLOSE_GRACE_MS, serversClosed, stopBoardServer;
var init_server = __esm({
  "src/server/server.ts"() {
    "use strict";
    init_wrapper();
    init_trace();
    init_board();
    init_authority();
    init_wire();
    init_home();
    init_instance();
    init_presence();
    init_calls2();
    init_connections();
    init_guarded();
    init_connections();
    UPKEEP_LOOK_MS = 1e3;
    SNAPSHOT_MS = 3e4;
    CLOSE_GRACE_MS = 500;
    serversClosed = /* @__PURE__ */ new Map();
    stopBoardServer = stopInstance;
  }
});

// src/cli/dispatch.ts
init_wire();

// src/client/remote.ts
init_proc();
init_wire();
init_home();
import crypto2 from "node:crypto";
import fs7 from "node:fs";
import net2 from "node:net";
import os4 from "node:os";
import path6 from "node:path";

// src/link/link.ts
init_home();
init_git();
init_links();
init_proc();
init_wire();
import crypto from "node:crypto";
import fs6 from "node:fs";
import net from "node:net";
import os3 from "node:os";
import path5 from "node:path";

// src/link/transcripts.ts
import fs5 from "node:fs";

// src/link/shell.ts
function commandFacts(command, tool, binding) {
  const escapes = toolEscapesBackslash(tool);
  const other = binding !== void 0 && actsAsOther(command, binding, escapes);
  const waits = !other && runsVerb(command, "wait", escapes);
  return {
    boardWait: waits,
    boardsOwn: !other && (waits || runsVerb(command, "link", escapes)),
    listener: waits && /\s--mentions(?!\S)/.test(command),
    kill: classifyKill(command)
  };
}
function runsBinding(command, binding, tool) {
  const words = shellWords(command, toolEscapesBackslash(tool));
  let start = 0;
  for (let i = 0; i <= words.length; i++) {
    if (i < words.length && !SEPARATORS.has(words[i])) continue;
    const segment = words.slice(start, i);
    start = i + 1;
    const at = segment.indexOf(binding.verb);
    if (at < 1 || !isSwarmTool(segment[at - 1])) continue;
    const args = segment.slice(at + 1);
    if (binding.verb === "join") {
      if (optionValue(args, ["--run"]) === String(binding.run) && optionValue(args, ["--seat"]) === binding.seat) return true;
    } else if (optionValue(args, ["--group", "--plan"]) === binding.group) return true;
  }
  return false;
}
var SEPARATORS = /* @__PURE__ */ new Set([";", "&&", "||", "|", "&", "\n"]);
function shellWords(command, backslashEscapes) {
  const words = [];
  let word = "";
  let inWord = false;
  const flush = () => {
    if (inWord) words.push(word);
    word = "";
    inWord = false;
  };
  for (let i = 0; i < command.length; i++) {
    const c = command[i];
    if (c === "'" || c === '"') {
      const close = command.indexOf(c, i + 1);
      const end = close < 0 ? command.length : close;
      word += command.slice(i + 1, end);
      inWord = true;
      i = end;
    } else if (backslashEscapes && c === "\\" && i + 1 < command.length && command[i + 1] !== "\n") {
      word += command[++i];
      inWord = true;
    } else if (c === ";" || c === "\n" || c === "|" || c === "&") {
      flush();
      const two = command.slice(i, i + 2);
      if (two === "&&" || two === "||") {
        words.push(two);
        i++;
      } else words.push(c);
    } else if (/\s/.test(c)) flush();
    else {
      word += c;
      inWord = true;
    }
  }
  flush();
  return words;
}
var isSwarmTool = (word) => /(^|[\\/])swarm(\.mjs)?$/i.test(word) || /^\$\{?\w+\}?$/.test(word);
function optionValue(words, names) {
  for (let i = 0; i < words.length; i++) {
    for (const n of names) {
      if (words[i] === n && i + 1 < words.length) return words[i + 1];
      if (words[i].startsWith(n + "=")) return words[i].slice(n.length + 1);
    }
  }
  return void 0;
}
var toolEscapesBackslash = (toolName) => toolName === void 0 || toolName === "Bash";
function runsVerb(command, verb, backslashEscapes) {
  const words = shellWords(command, backslashEscapes);
  return words.some((w, i) => w === verb && i > 0 && isSwarmTool(words[i - 1]));
}
function actsAsOther(command, binding, backslashEscapes) {
  const as = optionValue(shellWords(command, backslashEscapes), ["--as"]);
  if (as === void 0) return false;
  const slash = as.lastIndexOf("/");
  const group = slash < 0 ? null : as.slice(0, slash);
  const seat = as.slice(slash + 1);
  return binding.verb === "join" ? seat !== binding.seat : seat !== "orchestrator" || group !== null && group !== binding.group;
}
var KILL_HEADS = /* @__PURE__ */ new Set(["taskkill", "kill", "pkill", "killall", "stop-process", "spps", "wmic", "invoke-cimmethod", "fuser"]);
var WRAPPER = /^(sudo|xargs|cmd(\.exe)?|\/c|start|call|exec|nohup|foreach-object|%|do|then|-\S+|\d+)$/i;
var PATTERN_FEED = /\b(Get-Process|gps|Get-CimInstance|Get-WmiObject|gwmi|tasklist|pgrep|wmic)\b|(^|[\s|;&(])ps(\s|$)/i;
var PORT_FEED = /\b(Get-NetTCPConnection|netstat|lsof|fuser)\b|(^|[\s|;&(])ss\s/i;
var RUNS_QUOTED = /(?:-command|-c|(?:^|\s)(?:powershell|pwsh|bash|sh|cmd)(?:\.exe)?(?:\s+-\S+)*)\s*$/i;
function commandSegments(text) {
  const out = [];
  let cur = "";
  const flush = () => {
    if (cur.trim()) out.push(cur.trim());
    cur = "";
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"' || c === "'") {
      const close = text.indexOf(c, i + 1);
      const end = close < 0 ? text.length : close;
      const inner = text.slice(i + 1, end);
      if (RUNS_QUOTED.test(cur)) {
        flush();
        out.push(...commandSegments(inner));
      } else cur += ` "${inner.replace(/\s+/g, " ")}" `;
      i = end;
    } else if (";|&\n(){}`".includes(c) || c === "$" && text[i + 1] === "(") flush();
    else cur += c;
  }
  flush();
  return out;
}
function headOf(segment) {
  const words = segment.split(/\s+/).filter(Boolean);
  while (words.length > 1 && WRAPPER.test(words[0])) words.shift();
  if (!words.length) return null;
  const head = words[0].replace(/^.*[\\/]/, "").replace(/\.exe$/i, "").toLowerCase();
  return { head, rest: words.slice(1).join(" ") };
}
function portsOf(command) {
  const found = /* @__PURE__ */ new Set();
  for (const m of command.matchAll(/-LocalPort\s+([\d,\s]+)/gi)) for (const n of m[1].split(/[,\s]+/)) if (n) found.add(Number(n));
  for (const m of command.matchAll(/(?::|-iTCP:)(\d{2,5})\b|\b(\d{2,5})\/tcp\b/gi)) found.add(Number(m[1] ?? m[2]));
  return [...found].filter((n) => n > 0 && n < 65536).sort((a, b) => a - b);
}
var KILL_WAYS = {
  pkill: () => "name",
  killall: () => "name",
  taskkill: (rest, before) => /\/IM\b/i.test(rest) ? "name" : /\/PID\s+\d+(\s|$)/i.test(rest) && !/[$%]/.test(rest) ? before : "fed",
  "stop-process": (rest, before) => /-Name\b|-ProcessName\b/i.test(rest) ? "name" : /-Id\s+[\d,\s]+$/i.test(rest) ? before : "fed",
  kill: (rest, before) => rest.split(/\s+/).every((w) => /^(-\d+|-[A-Z]+|-s|\d+)$/.test(w)) ? before : "fed",
  wmic: (rest, before) => /\b(delete|terminate)\b/i.test(rest) ? "name" : before,
  "invoke-cimmethod": (rest, before) => /terminate/i.test(rest) ? "fed" : before,
  fuser: (rest, before) => /(^|\s)-k\b/.test(rest) ? "fed" : before
};
KILL_WAYS.spps = KILL_WAYS["stop-process"];
function classifyKill(command) {
  if (/(^|[\s\\/"'])swarm(\.mjs)?(["'\s]|$)/i.test(command)) return null;
  let kill = null;
  for (const segment of commandSegments(command)) {
    const h = headOf(segment);
    if (!h || !KILL_HEADS.has(h.head)) continue;
    kill = KILL_WAYS[h.head](h.rest, kill);
    if (kill === "name") break;
  }
  if (kill === "name") return { kind: "pattern" };
  if (kill !== "fed") return null;
  if (PATTERN_FEED.test(command)) return { kind: "pattern" };
  if (PORT_FEED.test(command)) return { kind: "port", ports: portsOf(command) };
  return null;
}

// src/link/activity.ts
function emptyActivity() {
  return { open: /* @__PURE__ */ new Map(), lastTool: null, context: null, contextAt: null, lastLine: null, inTurn: false, endedTurns: 0, background: /* @__PURE__ */ new Map(), boardsOwn: /* @__PURE__ */ new Set(), breach: null, listeners: /* @__PURE__ */ new Set(), listenerEndedAt: null };
}
var SHORT_CHARS = 50;
var short = (text) => text.replace(/\s+/g, " ").trim().slice(0, SHORT_CHARS);
var NO_FACTS = { boardWait: false, boardsOwn: false, listener: false, kill: null };
var FOLDS = {
  tokens: () => {
  },
  foreign: () => {
  },
  notified: (s, e) => {
    for (const id of e.toolUseIds) {
      s.background.delete(id);
      if (s.listeners.delete(id)) s.listenerEndedAt = e.at;
    }
  },
  context: (s, e) => {
    s.context = e.tokens;
    s.contextAt = e.at;
  },
  said: (s, e) => {
    s.lastLine = short(e.text);
  },
  called: (s, e, binding) => {
    const target = short(e.target);
    const facts = e.command === null ? NO_FACTS : commandFacts(e.command, e.tool, binding);
    s.open.set(e.id, { name: e.tool, target, since: e.at, ...facts.boardWait ? { boardWait: true } : {}, ...e.words });
    s.lastTool = target ? `${e.tool} ${target}` : e.tool;
    s.lastLine = s.lastTool;
    if (facts.boardsOwn) s.boardsOwn.add(e.id);
    else if (e.background) s.background.set(e.id, { target, since: e.at, turn: s.endedTurns, output: null, ...e.words });
    if (e.background && facts.listener) s.listeners.add(e.id);
    if (e.stopsTask) {
      for (const [useId, task] of s.background) if (task.taskId === e.stopsTask) s.background.delete(useId);
    }
    if (facts.kill) s.breach = { command: e.command.replace(/\s+/g, " ").trim(), ...facts.kill, at: e.at };
  },
  answered: (s, e) => {
    const call = s.open.get(e.toolUseId);
    if (e.movedToBackground) {
      const { output, taskId } = e.movedToBackground;
      const task = s.background.get(e.toolUseId);
      if (task) s.background.set(e.toolUseId, { ...task, output, taskId });
      else if (call && !s.boardsOwn.has(e.toolUseId))
        s.background.set(e.toolUseId, { target: call.target, since: call.since, turn: s.endedTurns, output, taskId, label: call.label ?? null, command: call.command ?? null });
    }
    s.open.delete(e.toolUseId);
    s.boardsOwn.delete(e.toolUseId);
  },
  // the turn ends on an assistant line not asking for a tool; a line without stop_reason reads as ended (detection first)
  assistantEnded: (s, e) => {
    if (s.inTurn && !e.asksForTool) s.endedTurns++;
    s.inTurn = e.asksForTool;
  },
  userSpoke: (s) => {
    s.inTurn = true;
  }
};
function fold(s, e, binding) {
  const next = { ...s, open: new Map(s.open), background: new Map(s.background), boardsOwn: new Set(s.boardsOwn), listeners: new Set(s.listeners) };
  FOLDS[e.kind](next, e, binding);
  return next;
}
function awaitedBackground(s, mtimeOf2) {
  const latestTurn = s.inTurn ? s.endedTurns : s.endedTurns - 1;
  let oldest = null;
  for (const t of s.background.values()) if (t.turn === latestTurn && (!oldest || t.since < oldest.since)) oldest = t;
  if (!oldest) return null;
  const outputGrewAt = oldest.output ? mtimeOf2(oldest.output) : null;
  return { target: oldest.target, since: oldest.since, outputGrewAt, label: oldest.label ?? null, command: oldest.command ?? null };
}
function activityOf(s, io) {
  let openTool = null;
  for (const t of s.open.values()) if (!openTool || t.since < openTool.since) openTool = t;
  return {
    grewAt: io.grewAt,
    tokens: io.tokens,
    context: s.context,
    contextAt: s.contextAt,
    openTool: openTool && { ...openTool },
    lastTool: s.lastTool,
    finished: io.finished,
    inTurn: s.inTurn,
    lastLine: s.lastLine,
    background: awaitedBackground(s, io.mtimeOf),
    breach: s.breach,
    listener: { running: s.listeners.size > 0, endedAt: s.listenerEndedAt }
  };
}

// src/link/harness/claude-code.ts
import fs4 from "node:fs";
import os2 from "node:os";
import path4 from "node:path";
function transcriptRunsBinding(file, binding) {
  let text;
  try {
    text = fs4.readFileSync(file, "utf8");
  } catch {
    return false;
  }
  const value = binding.verb === "join" ? binding.seat : binding.group;
  if (!text.includes(binding.verb) || !text.includes(value) || !text.includes('"tool_use"')) return false;
  for (const line of text.split("\n")) {
    if (!line.includes('"tool_use"') || !line.includes(binding.verb)) continue;
    let obj;
    try {
      obj = JSON.parse(line);
    } catch {
      continue;
    }
    if (obj.type !== "assistant" || !Array.isArray(obj.message?.content)) continue;
    for (const part of obj.message.content) {
      if (part?.type === "tool_use" && typeof part.input?.command === "string" && runsBinding(part.input.command, binding, part.name)) return true;
    }
  }
  return false;
}
var metaFileOf = (transcript) => transcript.replace(/\.jsonl$/, ".meta.json");
var mtimeOf = (file) => {
  try {
    return fs4.statSync(file).mtimeMs;
  } catch {
    return 0;
  }
};
var MOVED_TO_BACKGROUND = /^\s*(Command running in background with ID:|Command did not complete within its .{0,40}?moved to the background \(ID:|Command was moved to the background \(ID:)/;
var BACKGROUND_ID = /(?:with ID:|\(ID:)\s*([\w-]+)/;
var STOPS_TASK = /* @__PURE__ */ new Set(["TaskStop", "KillShell", "KillBash"]);
var OUTPUT_FILE = /Output is being written to: (.+?)(?=\.\s|\.?\s*$)/m;
var NOTIFIED_TOOL_USE = /<task-notification>[\s\S]*?<tool-use-id>([^<\s]+)<\/tool-use-id>/g;
var USAGE_COUNTS = ["input_tokens", "output_tokens", "cache_creation_input_tokens", "cache_read_input_tokens"];
var LABEL_CHARS = 80;
var COMMAND_CHARS = 500;
var timeOf = (line, fallback) => {
  const t = typeof line.timestamp === "string" ? Date.parse(line.timestamp) : NaN;
  return Number.isFinite(t) ? t : fallback;
};
function textOf(content) {
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return "";
  return content.map((p) => typeof p === "string" ? p : p && typeof p === "object" && typeof p.text === "string" ? p.text : "").join("\n");
}
function notified(text, at) {
  if (!text.includes("<task-notification>")) return [];
  return [{ kind: "notified", toolUseIds: [...text.matchAll(NOTIFIED_TOOL_USE)].map((m) => m[1]), at }];
}
function toolTarget(input) {
  if (input && typeof input === "object") {
    const fields = input;
    const named = ["command", "file_path", "path", "pattern", "url", "query", "description", "prompt"].find((k) => typeof fields[k] === "string");
    return named && fields[named] || JSON.stringify(input);
  }
  return input !== void 0 ? String(input) : "";
}
function callWordsOf(input) {
  const fields = input && typeof input === "object" ? input : {};
  const label = typeof fields.description === "string" && fields.description.trim() ? fields.description.replace(/\s+/g, " ").trim().slice(0, LABEL_CHARS) : null;
  const raw = typeof fields.command === "string" ? fields.command : typeof fields.file_path === "string" ? fields.file_path : null;
  return { label, command: raw === null ? null : raw.trim().slice(0, COMMAND_CHARS) };
}
function tokensOf(usage) {
  let tokens = 0;
  for (const k of USAGE_COUNTS) {
    const n = usage[k];
    if (typeof n === "number" && Number.isFinite(n)) tokens += n;
  }
  return tokens;
}
function assistantEvents(line, content, at) {
  const events = [];
  const usage = line.message?.usage;
  if (usage) {
    const n = (k) => typeof usage[k] === "number" ? usage[k] : 0;
    const tokens = n("input_tokens") + n("cache_creation_input_tokens") + n("cache_read_input_tokens");
    if (tokens > 0) events.push({ kind: "context", tokens, at });
  }
  for (const part of content) {
    if (part?.type === "text" && typeof part.text === "string" && part.text.trim()) events.push({ kind: "said", text: part.text });
    if (part?.type !== "tool_use" || typeof part.id !== "string") continue;
    const name = part.name ?? "?";
    const input = part.input;
    const stopped = STOPS_TASK.has(name) ? input ?? {} : {};
    const stopsTask = typeof stopped.task_id === "string" ? stopped.task_id : typeof stopped.shell_id === "string" ? stopped.shell_id : null;
    const command = typeof input?.command === "string" ? input.command : null;
    events.push({ kind: "called", id: part.id, tool: name, target: toolTarget(part.input), words: callWordsOf(part.input), command, background: input?.run_in_background === true, stopsTask, at });
  }
  events.push({ kind: "assistantEnded", asksForTool: line.message?.stop_reason === "tool_use" });
  return events;
}
function userEvents(line, content, at) {
  const events = typeof line.message?.content === "string" ? notified(line.message.content, at) : [];
  for (const part of content) {
    if (part?.type === "text" && typeof part.text === "string") events.push(...notified(part.text, at));
    if (part?.type !== "tool_result" || typeof part.tool_use_id !== "string") continue;
    const result = textOf(part.content);
    const movedToBackground = MOVED_TO_BACKGROUND.test(result) ? { output: OUTPUT_FILE.exec(result)?.[1]?.trim() ?? null, taskId: BACKGROUND_ID.exec(result)?.[1] ?? null } : null;
    events.push({ kind: "answered", toolUseId: part.tool_use_id, movedToBackground });
  }
  events.push({ kind: "userSpoke" });
  return events;
}
var claudeCode = {
  locate(binding, env) {
    const session = env.CLAUDE_CODE_SESSION_ID;
    if (!session) return null;
    const root = env.SWARM_TRANSCRIPTS_ROOT || path4.join(env.USERPROFILE || env.HOME || os2.homedir(), ".claude", "projects");
    let projects;
    try {
      projects = fs4.readdirSync(root);
    } catch {
      return null;
    }
    const candidates = [];
    for (const project of projects) {
      const main = path4.join(root, project, `${session}.jsonl`);
      if (fs4.existsSync(main)) candidates.push(main);
      const subagents = path4.join(root, project, session, "subagents");
      let names = [];
      try {
        names = fs4.readdirSync(subagents);
      } catch {
      }
      for (const n of names) if (/^agent-.*\.jsonl$/.test(n)) candidates.push(path4.join(subagents, n));
    }
    const newestFirst = candidates.map((file) => ({ file, mtime: mtimeOf(file) })).sort((a, b) => b.mtime - a.mtime);
    for (const { file } of newestFirst) {
      if (this.finished(file) === true) continue;
      if (transcriptRunsBinding(file, binding)) return file;
    }
    return null;
  },
  finished(transcript) {
    let text;
    try {
      text = fs4.readFileSync(metaFileOf(transcript), "utf8");
    } catch {
      return null;
    }
    try {
      return JSON.parse(text).finished === true;
    } catch {
      return false;
    }
  },
  /** One JSON object per line; any line's `message.usage` counts, an assistant or user line says more. */
  decode(text, fallbackAt) {
    let line;
    try {
      line = JSON.parse(text);
    } catch {
      return [{ kind: "foreign" }];
    }
    if (!line || typeof line !== "object" || Array.isArray(line)) return [{ kind: "foreign" }];
    const read = line;
    const events = read.message?.usage ? [{ kind: "tokens", tokens: tokensOf(read.message.usage) }] : [];
    if (read.attachment?.commandMode === "task-notification" && typeof read.attachment.prompt === "string") events.push(...notified(read.attachment.prompt, timeOf(read, fallbackAt)));
    if (read.type !== "assistant" && read.type !== "user") return events;
    const at = timeOf(read, fallbackAt);
    const content = Array.isArray(read.message?.content) ? read.message.content : [];
    return [...events, ...read.type === "assistant" ? assistantEvents(read, content, at) : userEvents(read, content, at)];
  }
};

// src/link/transcripts.ts
var HARNESSES = [claudeCode];
var freshCursor = () => ({ offset: 0, tokens: 0, grewAt: null, ...emptyActivity() });
function locate(binding, env) {
  for (const h of HARNESSES) {
    const found = h.locate(binding, env);
    if (found) return found;
  }
  return null;
}
function readFrom(transcript, cursor) {
  try {
    const fd = fs5.openSync(transcript, "r");
    try {
      const stat = fs5.fstatSync(fd);
      const from = stat.size < cursor.offset ? freshCursor() : cursor;
      const chunk = Buffer.alloc(stat.size - from.offset);
      fs5.readSync(fd, chunk, 0, chunk.length, from.offset);
      return { cursor: from, chunk, mtime: stat.mtimeMs };
    } finally {
      fs5.closeSync(fd);
    }
  } catch {
    return { cursor: freshCursor(), chunk: Buffer.alloc(0), mtime: Date.now() };
  }
}
function decodeLines(chunk, atFileStart, fallbackAt) {
  const end = chunk.lastIndexOf(10);
  if (end < 0) return { events: [], consumed: 0 };
  const events = [];
  let decoded = 0;
  for (const raw of chunk.subarray(0, end).toString("utf8").split("\n")) {
    const text = raw.trim();
    if (!text) continue;
    const lineEvents = claudeCode.decode(text, fallbackAt);
    const foreign = lineEvents.some((e) => e.kind === "foreign");
    if (foreign && decoded === 0 && atFileStart) return { events: [], consumed: 0 };
    if (foreign) continue;
    decoded++;
    events.push(...lineEvents);
  }
  return { events, consumed: end + 1 };
}
function observe(transcript, from, binding) {
  const previous = from;
  const read = readFrom(transcript, previous ?? freshCursor());
  let cursor = { ...read.cursor };
  const { events, consumed } = decodeLines(read.chunk, cursor.offset === 0, read.mtime);
  if (consumed > 0) {
    let state = cursor;
    let tokens = cursor.tokens;
    for (const e of events) {
      if (e.kind === "tokens") tokens += e.tokens;
      else state = fold(state, e, binding);
    }
    cursor = { ...cursor, ...state, offset: cursor.offset + consumed, tokens, grewAt: read.mtime };
  }
  const said = HARNESSES.map((h) => h.finished(transcript)).find((f) => f !== null);
  const activity = activityOf(cursor, {
    grewAt: cursor.grewAt,
    tokens: cursor.tokens,
    finished: said ?? false,
    mtimeOf: (file) => {
      try {
        return fs5.statSync(file).mtimeMs;
      } catch {
        return null;
      }
    }
  });
  return { activity, cursor, grew: cursor.offset !== previous?.offset };
}

// src/link/link.ts
var CHANGES_EVERY_MS = 2e3;
var DEFAULT_TIMING = { reconnectGiveUpMs: 6e4, reconnectEveryMs: 500, idleMs: 2 * 60 * 6e4, stateFileWaitMs: 5e3, watchEveryMs: 1e3, activityGapMs: 3e3, changesEveryMs: CHANGES_EVERY_MS };
function linkPipe(dataRoot, run2, member) {
  const home = crypto.createHash("sha256").update(path5.resolve(dataRoot)).digest("hex").slice(0, 12);
  const name = `swarm-${home}-${run2}-${member.replace(/[^A-Za-z0-9_-]/g, "_")}`;
  return process.platform === "win32" ? `\\\\.\\pipe\\${name}` : path5.join(os3.tmpdir(), `${name}.sock`);
}
function describeStop(stop) {
  if (stop.why === "refused") return `refused ${stop.reason}`;
  if (stop.why === "no server") return `no server for ${Math.round(stop.forMs / 1e3)} s`;
  if (stop.why === "closed") return "run closed";
  return stop.why;
}
function sayStop(dataRoot, member, stop, toServerLog) {
  const line = `link ${member}: ${describeStop(stop)}`;
  process.stderr.write(line + "\n");
  const state = toServerLog ? readServerState(dataRoot) : null;
  if (!state || !isAlive(state.pid)) return;
  try {
    fs6.appendFileSync(serverLogFile(dataRoot), line + "\n");
  } catch {
  }
}
var pause = (ms) => new Promise((r) => setTimeout(r, ms));
var pipeAnswers = (pipe) => new Promise((resolve) => {
  const probe = net.connect(pipe, () => (probe.destroy(), resolve(true)));
  probe.once("error", () => resolve(false));
});
async function listenOnPipe(pipe, onPipe) {
  if (await pipeAnswers(pipe)) return null;
  const tryListen = () => new Promise((resolve) => {
    const server = net.createServer(onPipe);
    server.once("error", () => resolve("taken"));
    server.listen(pipe, () => resolve(server));
  });
  const first = await tryListen();
  if (first !== "taken") return first;
  if (process.platform === "win32" || await pipeAnswers(pipe)) return null;
  fs6.rmSync(pipe, { force: true });
  const second = await tryListen();
  return second === "taken" ? null : second;
}
async function runLink(opts) {
  const timing = { ...DEFAULT_TIMING, ...opts.timing };
  const pipeTaken = () => {
    const stop = { why: "pipe taken" };
    sayStop(opts.dataRoot, opts.member, stop, false);
    return stop;
  };
  if (await pipeAnswers(linkPipe(opts.dataRoot, opts.run, opts.member))) return pipeTaken();
  let state = readServerState(opts.dataRoot);
  for (const startedAt = Date.now(); !state && Date.now() - startedAt < timing.stateFileWaitMs; ) {
    await pause(100);
    state = readServerState(opts.dataRoot);
  }
  if (!state) throw new Error(`no board server state file in ${opts.dataRoot}`);
  const unanswered = /* @__PURE__ */ new Map();
  const pipes = /* @__PURE__ */ new Set();
  let socket = null;
  let welcomed = false;
  let exiting = false;
  let lastStirAt = Date.now();
  let finish;
  const finished = new Promise((r) => finish = r);
  const sendUp = (f) => {
    if (socket && welcomed && socket.readyState === WebSocket.OPEN) socket.send(encode(f));
  };
  let queuedActivity = null;
  let lastActivitySentAt = -Infinity;
  const flushActivity = (now = false) => {
    if (!queuedActivity || !socket || !welcomed || socket.readyState !== WebSocket.OPEN) return;
    if (!now && (socket.bufferedAmount > 0 || Date.now() - lastActivitySentAt < timing.activityGapMs)) return;
    socket.send(encode(queuedActivity));
    lastActivitySentAt = Date.now();
    queuedActivity = null;
  };
  let watched = null;
  let sentChanges = null;
  const watchChanges = () => {
    if (exiting || !watched || !welcomed) return;
    const files = changedSet(watched.dir, watched.against);
    if (!files) return;
    const key = JSON.stringify(files);
    if (key === sentChanges) return;
    sentChanges = key;
    sendUp({ type: "changes", files });
  };
  const resendChanges = () => (sentChanges = null, watchChanges());
  let transcript = null;
  let cursor = null;
  let lastSeen = null;
  const env = opts.env ?? process.env;
  const watchTranscript = () => {
    if (exiting) return;
    transcript ??= locate(opts.binding, env);
    if (!transcript) return;
    const read = observe(transcript, cursor, opts.binding);
    cursor = read.cursor;
    if (read.grew) lastStirAt = Date.now();
    const activity = { ...read.activity, transcript };
    const seen = JSON.stringify(activity);
    if (seen !== lastSeen) {
      lastSeen = seen;
      queuedActivity = { type: "activity", at: Date.now(), activity };
    }
    if (read.activity.finished && !read.activity.background) {
      flushActivity(true);
      return exit({ why: "finished" }, "finished");
    }
    flushActivity();
  };
  const exit = (stop, bye) => {
    if (exiting) return;
    exiting = true;
    if (bye) sendUp({ type: "bye", reason: bye });
    sayStop(opts.dataRoot, opts.member, stop, stop.why !== "no server");
    clearInterval(idleCheck);
    clearInterval(watch);
    clearInterval(changes);
    clearInterval(heartbeat);
    pipeServer?.close();
    for (const p of pipes) p.end();
    socket?.close();
    finish(stop);
  };
  const onDown = (f) => {
    if (f.type === "welcome") {
      welcomed = true;
      watched = f.watched ?? null;
      resendChanges();
      for (const { call } of unanswered.values()) sendUp(call);
      flushActivity();
    } else if (f.type === "refused") {
      const now = readServerState(opts.dataRoot);
      if (f.reason === "version" && now && !serves(now.version, boardVersion())) {
        socket?.close();
        return;
      }
      if (f.reason === "version" && !versionRetried) {
        versionRetried = true;
        console.error(`swarm link ${opts.member} (pid ${process.pid}, version ${boardVersion()}): refused version by the server on port ${socket?.url ?? "?"}; re-reading the state, one retry`);
        socket?.close();
        return;
      }
      if (f.reason === "shutdown" || f.reason === "ticket") {
        socket?.close();
        return;
      }
      exit(f.reason === "closed" ? { why: "closed" } : { why: "refused", reason: f.reason });
    } else if (f.type === "result") {
      const asked = unanswered.get(f.id);
      if (!asked) return;
      unanswered.delete(f.id);
      if (!asked.pipe.destroyed) asked.pipe.write(encode(f) + "\n");
      const endedName = asked.call.args[0]?.name;
      if (asked.call.method === "end" && f.ok && (endedName === void 0 || endedName === opts.member)) exit({ why: "ended" }, "ended");
    }
  };
  const connectOnce = (s) => new Promise((resolve) => {
    welcomed = false;
    let wasWelcomed = false;
    let ws;
    try {
      ws = new WebSocket(`ws://127.0.0.1:${s.port}`);
    } catch {
      return resolve(false);
    }
    socket = ws;
    ws.onopen = () => ws.send(encode({ type: "hello", version: boardVersion(), ticket: s.ticket, member: { name: opts.member, run: opts.run }, supersede: true }));
    ws.onmessage = (ev) => {
      try {
        onDown(decode(String(ev.data)));
      } catch {
      }
      wasWelcomed ||= welcomed;
    };
    let ended = false;
    const endConnection = () => {
      if (ended) return;
      ended = true;
      welcomed = false;
      resolve(wasWelcomed);
    };
    ws.onclose = endConnection;
    ws.onerror = endConnection;
  });
  let versionRetried = false;
  const connectionLoop = async () => {
    let lastAnsweredAt = Date.now();
    let s = state;
    while (!exiting) {
      if (s) {
        const welcomedThisTime = await connectOnce(s);
        if (exiting) return;
        if (welcomedThisTime) lastAnsweredAt = Date.now();
      }
      if (Date.now() - lastAnsweredAt >= timing.reconnectGiveUpMs) return exit({ why: "no server", forMs: Date.now() - lastAnsweredAt });
      await pause(timing.reconnectEveryMs);
      s = readServerState(opts.dataRoot);
      if (s && !serves(s.version, boardVersion())) {
        await connectOnce(s);
        return exit({ why: "new version" });
      }
    }
  };
  const onPipe = (pipe) => {
    pipes.add(pipe);
    let buffered = "";
    pipe.setEncoding("utf8");
    pipe.on("data", (chunk) => {
      buffered += chunk;
      for (let nl = buffered.indexOf("\n"); nl >= 0; nl = buffered.indexOf("\n")) {
        const line = buffered.slice(0, nl).trim();
        buffered = buffered.slice(nl + 1);
        if (!line) continue;
        let f;
        try {
          f = decode(line);
        } catch {
          continue;
        }
        if (f.type === "call") {
          lastStirAt = Date.now();
          unanswered.set(f.id, { call: f, pipe });
          sendUp(f);
        } else if (f.type === "cancel") {
          unanswered.delete(f.id);
          sendUp(f);
        }
      }
    });
    pipe.on("error", () => {
    });
    pipe.on("close", () => {
      pipes.delete(pipe);
      for (const [id, asked] of unanswered) {
        if (asked.pipe !== pipe) continue;
        unanswered.delete(id);
        if (asked.call.method === "wait") sendUp({ type: "cancel", id });
      }
    });
  };
  const pipeServer = await listenOnPipe(linkPipe(opts.dataRoot, opts.run, opts.member), onPipe);
  if (!pipeServer) return pipeTaken();
  const pidFile = linkPidFile(opts.dataRoot, opts.run, opts.member);
  try {
    fs6.mkdirSync(path5.dirname(pidFile), { recursive: true });
    fs6.writeFileSync(pidFile, String(process.pid));
  } catch {
  }
  const dropPid = () => {
    try {
      if (fs6.readFileSync(pidFile, "utf8").trim() === String(process.pid)) fs6.rmSync(pidFile);
    } catch {
    }
  };
  process.once("exit", dropPid);
  void finished.then(dropPid, dropPid);
  const idleCheck = setInterval(() => {
    if (unanswered.size === 0 && Date.now() - lastStirAt >= timing.idleMs) exit({ why: "idle" }, "idle");
  }, Math.min(6e4, Math.max(10, Math.floor(timing.idleMs / 4))));
  const watch = setInterval(watchTranscript, timing.watchEveryMs);
  const changes = setInterval(watchChanges, timing.changesEveryMs);
  const heartbeat = setInterval(() => sendUp({ type: "beat" }), HEARTBEAT_MS);
  if (!serves(state.version, boardVersion())) exit({ why: "server of another version" });
  if (!exiting) {
    void connectionLoop();
    watchTranscript();
  }
  return finished;
}

// src/client/remote.ts
var SERVER_CLOSED_CONNECTION = "swarm: the board server closed the connection";
var START_TIMEOUT_MS = Number(process.env.SWARM_START_TIMEOUT_MS) || 15e3;
var START_POLL_MS = 50;
var entry = () => [process.argv[1]];
function withEnv(vars, start) {
  const before = Object.fromEntries(Object.keys(vars).map((k) => [k, process.env[k]]));
  for (const [k, v] of Object.entries(vars)) process.env[k] = v;
  try {
    return start();
  } finally {
    for (const [k, v] of Object.entries(before)) {
      if (v === void 0) delete process.env[k];
      else process.env[k] = v;
    }
  }
}
var pause2 = (ms) => new Promise((r) => setTimeout(r, ms));
var DETACHED_CWD = os4.tmpdir();
var isCurrent = (s, swarmEntry) => !!s && serves(s.version, boardVersion(swarmEntry)) && isAlive(s.pid);
async function ensureServer(dataRoot, swarmEntry = entry()[0]) {
  const found = readServerState(dataRoot);
  if (found && isCurrent(found, swarmEntry)) return found;
  if (found && found.pid !== process.pid && isAlive(found.pid) && meet(found.version, boardVersion(swarmEntry)) === "other contract") {
    throw new BoardContractMismatch(found.version, boardVersion(swarmEntry));
  }
  if (found && found.pid !== process.pid && isAlive(found.pid)) {
    try {
      process.kill(found.pid);
    } catch {
    }
    for (const until = Date.now() + START_TIMEOUT_MS; isAlive(found.pid) && Date.now() < until; ) await pause2(START_POLL_MS);
  }
  const startedElsewhere = () => liveStartLockHolder(dataRoot) !== null;
  let exited = null;
  const startedAt = Date.now();
  if (!startedElsewhere()) {
    let log = "ignore";
    try {
      fs7.mkdirSync(dataRoot, { recursive: true });
      log = fs7.openSync(serverLogFile(dataRoot), "a");
      fs7.writeSync(log, `--- ${(/* @__PURE__ */ new Date()).toISOString()} pid ${process.pid} starts a server of ${boardVersion(swarmEntry)} (found ${found ? `${found.version}, pid ${found.pid}` : "none"})
`);
    } catch {
    }
    const child = withEnv(
      { SWARMSTORM_HOME: dataRoot, [SERVER_STARTER_ENV]: process.argv.join(" ") },
      () => hiddenSpawn(process.execPath, [swarmEntry, "serve"], { detached: true, cwd: DETACHED_CWD, stdio: ["ignore", log, log], windowsHide: true })
    );
    child.on("exit", (code, signal) => exited = signal ? `it was killed by ${signal}` : `it exited with code ${code}`);
    child.on("error", (e) => exited = e.message);
    child.unref();
    if (typeof log === "number") fs7.closeSync(log);
  }
  for (const until = Date.now() + START_TIMEOUT_MS; Date.now() < until; ) {
    const s = readServerState(dataRoot);
    if (s && isCurrent(s, swarmEntry)) return s;
    if (exited && !startedElsewhere()) break;
    await pause2(START_POLL_MS);
  }
  let said = "";
  try {
    const all2 = fs7.readFileSync(serverLogFile(dataRoot), "utf8").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const lines = all2.slice(all2.map((l) => l.startsWith("--- ")).lastIndexOf(true) + 1);
    said = lines.find((l) => /^(\w*Error|swarm\b)[^:]*:/.test(l)) ?? lines.filter((l) => !/^Node\.js v/.test(l)).pop() ?? "";
  } catch {
  }
  const reason = said || exited || `it did not answer within ${START_TIMEOUT_MS / 1e3} s`;
  throw new Error(`swarm: the board server did not start: ${reason} (waited ${Date.now() - startedAt} ms); run swarm serve to see it`);
}
function bindingOf(member) {
  const [group, id] = splitMember(member.name);
  return id === "orchestrator" ? { verb: "open", group } : { verb: "join", run: member.run, seat: id };
}
function splitMember(name) {
  const at = name.lastIndexOf("/");
  return [name.slice(0, at), name.slice(at + 1)];
}
function connectPipe(pipe) {
  return new Promise((resolve) => {
    const s = net2.createConnection(pipe);
    s.once("connect", () => {
      s.removeAllListeners("error");
      resolve(s);
    });
    s.once("error", () => resolve(null));
  });
}
var linkVerbArgs = (member) => ["link", "--run", String(member.run), "--as", member.name];
var HARNESS_LINK_WAIT_MS = 1e4;
var LINK_DOWN_WAIT_MS = 1e3;
var linkDownMarker = (dataRoot, member) => path6.join(dataRoot, "link-down", `${member.run}-${member.name.replace(/[^A-Za-z0-9_-]/g, "_")}`);
var inHarnessSession = (sessionId = process.env.CLAUDE_CODE_SESSION_ID) => !!sessionId;
async function openLinkPipe(dataRoot, member, harnessWaitMs, downWaitMs = LINK_DOWN_WAIT_MS) {
  const pipe = linkPipe(dataRoot, member.run, member.name);
  const marker = linkDownMarker(dataRoot, member);
  const answered = (s) => {
    try {
      fs7.rmSync(marker, { force: true });
    } catch {
    }
    return s;
  };
  const there = await connectPipe(pipe);
  if (there) return answered(there);
  if (harnessWaitMs != null) {
    const wait = fs7.existsSync(marker) ? Math.min(harnessWaitMs, downWaitMs) : harnessWaitMs;
    for (const until = Date.now() + wait; Date.now() < until; ) {
      await pause2(START_POLL_MS);
      const s = await connectPipe(pipe);
      if (s) return answered(s);
    }
    try {
      fs7.mkdirSync(path6.dirname(marker), { recursive: true });
      fs7.writeFileSync(marker, String(Date.now()));
    } catch {
    }
    return null;
  }
  const child = withEnv(
    { SWARMSTORM_HOME: dataRoot },
    () => hiddenSpawn(process.execPath, [...entry(), ...linkVerbArgs(member)], { detached: true, cwd: DETACHED_CWD, stdio: "ignore", windowsHide: true })
  );
  child.on("error", () => {
  });
  child.unref();
  for (const until = Date.now() + START_TIMEOUT_MS; Date.now() < until; ) {
    const s = await connectPipe(pipe);
    if (s) return s;
    await pause2(START_POLL_MS);
  }
  throw new Error(`swarm: ${member.name}'s link did not start`);
}
function lineFrames(sock, onFrame) {
  let buf = "";
  sock.setEncoding("utf8");
  sock.on("data", (chunk) => {
    buf += chunk;
    for (let nl = buf.indexOf("\n"); nl >= 0; nl = buf.indexOf("\n")) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (line) onFrame(decode(line));
    }
  });
}
function resentCall(p) {
  const { call } = p;
  if (call.type !== "call" || call.method !== "wait") return call;
  const options = call.args[1];
  if (typeof options?.timeoutMs !== "number") return call;
  const remainingMs = Math.max(0, options.timeoutMs - (Date.now() - p.sentAt));
  return { ...call, args: [call.args[0], { ...options, timeoutMs: remainingMs }, ...call.args.slice(2)] };
}
function callsOver(firstSend) {
  let send = firstSend;
  const pending = /* @__PURE__ */ new Map();
  let next = 0;
  const callPrefix = crypto2.randomUUID();
  let closed = null;
  return {
    call(method, args) {
      if (closed) return Promise.reject(new Error(closed));
      const id = `${callPrefix}-${++next}`;
      const given = [...args];
      while (given.length && given[given.length - 1] === void 0) given.pop();
      const frame = { type: "call", id, method, args: given };
      return new Promise((resolve, reject) => {
        pending.set(id, { call: frame, sentAt: Date.now(), resolve, reject });
        send(frame);
      });
    },
    settle(f) {
      if (f.type === "result") {
        const p = pending.get(f.id);
        if (!p) return;
        pending.delete(f.id);
        if (f.ok) p.resolve(f.value);
        else p.reject(new Error(f.error));
      } else if (f.type === "refused") this.fail(`swarm: the board refused the connection: ${f.reason}`);
    },
    fail(why) {
      closed ??= why;
      for (const p of pending.values()) p.reject(new Error(closed));
      pending.clear();
    },
    reroute(to) {
      send = to;
      for (const p of pending.values()) send(resentCall(p));
    }
  };
}
async function connectServer(state, callsFor) {
  const ws = new WebSocket(`ws://127.0.0.1:${state.port}`);
  let handler = () => {
  };
  let closer = () => {
  };
  await new Promise((resolve, reject) => {
    ws.addEventListener("open", () => ws.send(encode({ type: "hello", version: state.version, ticket: state.ticket, ...callsFor ? { member: callsFor, presence: false } : {} })), { once: true });
    ws.addEventListener("message", (ev) => {
      const f = decode(String(ev.data));
      if (f.type === "welcome") resolve();
      else if (f.type === "refused") reject(new Error(`swarm: the board server refused the connection: ${f.reason}`));
      else handler(f);
    });
    ws.addEventListener("error", () => reject(new Error(`swarm: the board server at port ${state.port} does not answer; run swarm serve to see it`)), { once: true });
    ws.addEventListener("close", () => closer());
  });
  return {
    send: (f) => ws.send(encode(f)),
    onFrame: (h) => handler = h,
    onClose: (h) => closer = h,
    close: () => ws.close()
  };
}
function asRemote(call) {
  const board = {};
  for (const m of RPC_METHODS) board[m] = (...a) => call(m, a);
  return board;
}
async function connectBoard(opts) {
  const state = await ensureServer(opts.dataRoot);
  if (opts.member) {
    const member = opts.member;
    const harness = opts.harness ?? inHarnessSession();
    const linkWaitMs = harness ? opts.harnessWaitMs ?? HARNESS_LINK_WAIT_MS : null;
    const firstSock = await openLinkPipe(opts.dataRoot, member, linkWaitMs);
    if (firstSock) {
      let linkSock = firstSock;
      const calls = callsOver((f) => linkSock.write(`${encode(f)}
`));
      let direct = null;
      let closing = false;
      const rerouteAfterLinkClosed = async () => {
        const relaunched = await openLinkPipe(opts.dataRoot, member, HARNESS_LINK_WAIT_MS).catch(() => null);
        if (closing) {
          relaunched?.destroy();
          return;
        }
        if (relaunched) {
          wireLink(relaunched);
          calls.reroute((f) => relaunched.write(`${encode(f)}
`));
          return;
        }
        const conn = await connectServer(await ensureServer(opts.dataRoot), member);
        direct = conn;
        conn.onFrame((f) => calls.settle(f));
        conn.onClose(() => calls.fail(SERVER_CLOSED_CONNECTION));
        calls.reroute(conn.send);
      };
      const wireLink = (sock) => {
        linkSock = sock;
        lineFrames(sock, (f) => calls.settle(f));
        sock.on("close", () => {
          if (closing) return;
          rerouteAfterLinkClosed().catch(() => calls.fail(`swarm: ${member.name}'s link closed the pipe`));
        });
        sock.on("error", () => {
        });
      };
      wireLink(firstSock);
      return Object.assign(asRemote(calls.call), {
        close: () => {
          closing = true;
          linkSock.destroy();
          direct?.close();
        },
        linkMissing: false
      });
    }
  }
  return Object.assign(await serverBoard(state, opts.member), { linkMissing: !!opts.member });
}
async function connectDirectBoard(dataRoot, member) {
  return Object.assign(await serverBoard(await ensureServer(dataRoot), member), { linkMissing: false });
}
async function serverBoard(state, member) {
  const conn = await connectServer(state, member);
  const calls = callsOver(conn.send);
  conn.onFrame((f) => calls.settle(f));
  conn.onClose(() => calls.fail(SERVER_CLOSED_CONNECTION));
  return Object.assign(asRemote(calls.call), { close: conn.close });
}

// src/cli/dispatch.ts
init_git();
init_home();

// src/cli/answer/rules.ts
init_events();
init_kinds();

// src/cli/answer/code.ts
init_events();
init_mentions();

// src/cli/answer/command.ts
init_events();
var FOREGROUND_NOTE = `it holds ${FOREGROUND_WAIT_MS / 1e3} s, as Claude Code detaches a foreground command that runs past 180 s; run it again when it returns empty`;
var shellWord = (w) => /^[\w@%+=:,./-]+$/.test(w) ? w : `"${w.replace(/(["\\$`])/g, "\\$1")}"`;

// src/cli/answer/conversation.ts
init_events();

// src/cli/answer/members.ts
var MEMBERS_WORDING = {
  // ── the link and the listener ──
  linkStart: (link) => `start your link now, in the background (your harness's background task): ${link}`,
  /** break-flow V-29: `end --seat`, to the orchestrator: the state its member was in, and the line it reads now */
  seatEnded: (member, was, told) => `${member} ended; it was ${was}; its next call answers: ${told}`,
  /** break-flow V-41: a lost member's state at its end, never its activity from before it was lost */
  wasLost: (reason) => `lost (${reason})`,
  /** break-flow V-38 (D73): `end --seat orchestrator` while the run is open */
  endOrchestratorRefused: (run2, cli, as) => `end --seat orchestrator: refused, run ${run2} is open: the orchestrator's seat ends with its run: ${cli} close --run ${run2} --as ${as}`,
  /** trust-adaptations#D23 (v1-F1): a join naming another member than the live one whose folder the command runs in */
  joinAsAnotherMember: (joining, owner) => `join: refused: the folder you run in is ${owner}'s, a live member, and a folder joins only as its own member. Join ${joining} from its own folder, or from the project's checkout`,
  // board-fixes#D5: the roster's doing, its age once a minute old, `stale` once its work landed or an event to it came after it
  doingAge: (ms, stale) => {
    const min = Math.floor(Math.max(0, ms) / 6e4);
    const parts = [...min >= 1 ? [`${min} min`] : [], ...stale ? ["stale"] : []];
    return parts.length ? ` (${parts.join(", ")})` : "";
  },
  // product-shape#D1: how full a member is, in thousands of tokens, and how old that reading is (`ago` worded by the caller)
  contextShown: (context, ago2) => context ? `  context ${Math.round(context.tokens / 1e3)}k (${ago2(context.at)} ago)` : "  context unknown",
  /** break-flow V-46: a second link of one member: the first runs on */
  linkRunning: (member) => `${member}'s link already runs: nothing to start`,
  unreadBeforeEnd: (unread, wait) => `you have ${unread} unread mention${unread === 1 ? "" : "s"}: run \`${wait}\` first`,
  /** board-split D30, D38: a member's own end while its run is open */
  endRefused: (run2, wait) => `end: refused, run ${run2} is open: a member never ends itself; your seat stays, wait in the foreground for your next task (${FOREGROUND_NOTE}): ${wait}`,
  swarmStopped: (cli, as) => `no member is moving: read the board (its page, status), then post the next task, open the next phase (${cli} phase <name> "<text>" --as ${as}) or resume the members by message`,
  allJoined: (cli, as) => `every declared seat has joined: post the tasks, or open the first phase (${cli} phase <name> "<text>" --as ${as})`,
  allJoinedTasked: (cli, as) => `every declared seat has joined, its tasks already posted: open the first phase if the run has one (${cli} phase <name> "<text>" --as ${as})`,
  /** break-flow V-17: the end verb as it runs, never "close its seat" */
  lostMove: (cli, seat, as) => `its agent is not running: dispatch it again, or end its seat: ${cli} end --seat ${seat} --as ${as}`,
  /** board-split D36: a member's badge beside its state in the roster, its reason after it */
  badgeShown: (badge) => ` [${badge.name}: ${badge.reason}]`,
  // ── the seat's commands at its join (D21, D36) ──
  /** board-split D11, D12: a verifier's join: no worktree, the merged branch read from where it is served, findings posted */
  verifierAs: (as) => `pass --as ${as} on every call: you have no checkout of your own and hold no files; you judge the branch the phase names, in your own instance, and report by post`,
  verifierCommands: (cli, as) => [
    `${cli} post "@orchestrator <your verdict and findings table>" --as ${as}    # your report: a finding at a stop, or the table at the walk's end`,
    `${cli} post "@<seat> <question>" --about <path> --as ${as}    # a question to a builder about a file`,
    `${cli} done <phase> --as ${as}`
  ],
  seatCommands: (cli, as, holdMs) => [
    `${cli} post "\u2026" --about <D id> --as ${as}`,
    `${cli} agree "\u2026" --about <D id> --as ${as}`,
    `${cli} endorse <seq> --as ${as}`,
    `${cli} wait --mentions --as ${as} --timeout ${holdMs}    # in the foreground, when waiting; ${FOREGROUND_NOTE}`
  ],
  /** a member joining a run already under way: what its seat said and was told before it, read when it needs it */
  seatHistory: (cli, run2, seat) => `before you: what this seat said and was told: ${cli} thread --run ${run2} --with ${seat} --phase all; the run's phases: ${cli} phases --run ${run2}`,
  /** V-42 (D58): a join whose --as names another group than the run's; the corrected line runs as printed */
  joinAsOtherGroup: (given, run2, group, corrected) => `join: refused: --as ${given} is not this seat of run ${run2}, whose group is ${group}: ${corrected}`,
  /** D21, D36: a member of a kind without worktree, at join: the checkout is shared, so every call names it */
  sharedCheckoutAs: (member) => `pass --as ${member} on every call: this checkout is shared, the board cannot tell you apart`,
  /** `end` once the run closed: the close ended the member; it returns its summary */
  closedEndSummary: (run2, member) => `run ${run2} closed: ${member} ended; return your summary now (your link and listener background tasks end on their own, and their end notices are not news)`
};

// src/cli/answer/conversation.ts
var CONVERSATION_WORDING = {
  listenerStart: (wait) => `start your listener now, in the background (your harness's background task): ${wait}`,
  waitNow: (afterPhase, wait) => `${afterPhase ? "only then wait" : "wait now"}, in the foreground (never a background listener: a seat that ends its turn is lost; ${FOREGROUND_NOTE}): ${wait}`,
  rearmBackground: (wait) => `you received a new message: before reading it, start this listener again, in the background while you work, in the foreground when you are waiting (${FOREGROUND_NOTE}): ${wait}`,
  rearmForeground: (wait) => `wait again, in the foreground (${FOREGROUND_NOTE}): ${wait}`,
  rearmOrchestrator: (wait) => `act on it, then start this listener again, in the background: ${wait}`,
  rearmAfterOwed: (owed, wait) => `${owed}
only then wait again, in the foreground (${FOREGROUND_NOTE}): ${wait}`,
  // S30: a member's first wait reads the same as a later one: no "again" for a wait it never made
  nothingYetOrchestrator: (wait) => `nothing yet; wait: ${wait}`,
  nothingYet: (wait) => `nothing yet; wait, in the foreground (${FOREGROUND_NOTE}): ${wait}`,
  superseded: "superseded by a newer wait",
  // G14, S26 (board-split D30): the seat stays; an idle member only waits again, never ends itself (the orchestrator's word ends a seat)
  idle: (wait) => `nothing for you now; the run is open and your seat stays in it: wait again, in the foreground (${FOREGROUND_NOTE}): ${wait}`,
  ended: (run2) => `you have ended in run ${run2}: this listener stops; nothing to re-arm; return your summary now`,
  // V-12: told only to a background listener (the orchestrator's), whose end its harness announces too
  delivered: "these lines are delivered; the task-end notice is the same event",
  // ── a post's @-names (D63) ──
  // S23: an ended member's seat may be joined again, and its join delivers what waited for it (S1)
  mentionEnded: (name) => `@${name} has ended: the post stays on the thread, read at the seat's next join`,
  mentionNotJoined: (name) => `@${name} has not joined yet: the post waits for it, read at its join`,
  // break-flow V-47: a post reaches a lost member's seat, recorded; the agent is not there to read it
  mentionLost: (member, move) => `${member} is lost: the post is recorded, but nothing reads it now; ${move}`,
  /** simple-states: the orchestrator's post to a member whose link is down, by its state */
  postToAway: (member) => `${member} is away: resume it by message so it reads this post`,
  postToLost: (member) => `${member} is lost: dispatch a fresh agent into its seat`,
  mentionNobody: (name, guesses) => `@${name} matched nobody on the board${guesses.length ? `: did you mean ${guesses.join(", ")}?` : ""}`,
  // ── agree ──
  /** S5: every party, the author marked, sorted by name so the line reads the same whoever agrees */
  agreeParties: (author, others) => `parties: ${[.../* @__PURE__ */ new Set([author, ...others])].sort().map((n) => n === author ? `${n} (you)` : n).join(", ")}; woken when its file merges`,
  // ── the line under an event, for the member it woke (D36, D59); the board posts the fact, these word it ──
  backIt: (cli, seq, as) => `back it: ${cli} endorse ${seq} --as ${as}`,
  // board-fixes#D13: a post to one seat is no task unless posted as one
  taskHint: (member) => `a post to ${member} alone: if it is ${member}'s task, post it with --task (or --after <seats> when it waits on others), so the board counts it owed until ${member}'s done`,
  // ── reading the thread back (pull only, in pages) ──
  readWhichRun: (verb) => `${verb}: which run? pass --run <id>, or --as <member>`,
  threadNone: "no post matches",
  /** `words`: the page's own query, re-listed, so the next page reads the same posts */
  threadEarlier: (cli, words, before) => `earlier: ${cli} thread ${words} --before ${before}`,
  threadLater: (cli, words, from) => `later: ${cli} thread ${words} --from ${from}`,
  readPost: (cli) => `a post in full: ${cli} read <seq>`,
  noPost: (seq) => `read: no post #${seq} in this project`,
  /** D49: the exact command that re-arms a wait, and its foreground form, which always holds FOREGROUND_WAIT_MS (F22) */
  waitAgain: (cli, w) => {
    const words = (timeout) => [cli, "wait", ...w.mentions ? ["--mentions"] : [], ...w.as !== void 0 ? ["--as", w.as] : [], ...timeout !== void 0 ? ["--timeout", timeout] : [], ...w.json ? ["--json"] : []].join(" ");
    return { again: words(w.timeout), foreground: `${words(void 0)} --timeout ${FOREGROUND_WAIT_MS}` };
  }
};
var mentionReaches = (mentions2, name) => mentions2.includes(name) || mentions2.includes(`${name.slice(0, name.lastIndexOf("/"))}/*`);
var unreachedMentionLines = (targets) => targets.flatMap((t) => t.state === "away" ? [CONVERSATION_WORDING.postToAway(t.name)] : t.state === "lost" ? [CONVERSATION_WORDING.postToLost(t.name)] : []);
var taskHintLines = (p) => {
  const oneSeat = p.mentions.length === 1 && p.mentions[0].startsWith(`${p.group}/`) && !p.mentions[0].endsWith("/*") && !p.mentions[0].endsWith("/orchestrator");
  return p.orchestrator && p.plain && !p.task && oneSeat ? [CONVERSATION_WORDING.taskHint(p.mentions[0])] : [];
};
var lostMentionLines = (lost, cli, as) => lost.map((member) => CONVERSATION_WORDING.mentionLost(member, MEMBERS_WORDING.lostMove(cli, shellWord(member.slice(member.lastIndexOf("/") + 1)), as)));

// src/cli/answer/phases.ts
var FIRST_PHASE_POINTER = "(its protocol.md's phase table names them)";
var PHASES_WORDING = {
  phaseConfirm: (cli, name, text, flags, as) => `${cli} phase ${name} ${text}${flags} --confirm --as ${as}`,
  /** The opt-in phases, fixed, each with why it would come now: the orchestrator weighs them before every phase opens. */
  phaseOptIns: [
    "prototype: the work adds or changes a screen or a user story; a working prototype first, then the person's go",
    "architecture: a new module, an interface that changes, or a shape still unclear; the system defined first, then the person's go",
    "verify: the result must be seen working; verifiers who built none of it walk the running product",
    "reflect: the same kind of fault keeps coming back; the work paused, every member asked once",
    "simplify: the run nears its close and replaced old code; cut it back, parity verified",
    "the person: a decision outside your authority; pause --person, the decision as its reason"
  ],
  phaseConfirmStep: (name, optIns, confirm) => `phase ${name}: confirm the next phase. Does the run need one of these first?
${optIns.map((o) => `- ${o}`).join("\n")}
- or a phase in your own words.
As planned, open it: ${confirm}`,
  // ── the phase ──
  phaseWhole: (name, text) => `phase ${name}: ${text}`,
  phaseShort: (name, status) => `phase ${name} (unchanged; its text: ${status})`,
  phasePaused: (head, why) => [head, `PAUSED${why}`].filter(Boolean).join("  "),
  // board-split D65: a phase opened during a pause is open, but nothing wakes the members before the resume
  phaseOpenedPaused: (name, run2) => `run ${run2} is paused: phase ${name} is open, and its members hear it at resume`,
  owedOpen: (name, text, done) => `phase ${name} is open and asks: ${text}. Do your part now, then mark it done: ${done}`,
  owedBrief: (name, done) => `you owe phase ${name}: do your part, then mark it done: ${done}`,
  /** board-fixes V1-3 */
  taskStillOpen: (seq, done) => `your task #${seq} is still open: finish it and report, then close it with your next done: ${done}; a later task to you replaces it`,
  doneWaitNext: (wait) => `wait for the next phase, in the foreground (${FOREGROUND_NOTE}): ${wait}`,
  doneNone: "no phase is open: nothing to mark",
  /** simple-states: a member owing nothing (its task merged and reported, its phase done) ends its turn; the board reads it away */
  owesNothingEndTurn: "you owe nothing now: end your turn with your report, without end; the orchestrator resumes you by message with the next task",
  // ── the orchestrator's verbs ──
  phaseHeard: (watch) => watch.length ? `the done of ${watch.join(", ")} wakes you; the board tells you once every member is done` : "the board tells you once every member is done; to hear one done the moment it lands, open the phase with --watch <ids>",
  phaseFor: (only) => only.length ? ` for ${only.join(", ")} alone (the others are not woken and owe no done)` : "",
  circling: (kind, passes) => `${kind} pass ${passes} since the run began or last reflected: closer to the goal, or circling? When the same kinds of fault keep coming back, a reflect phase may serve better than another pass (the orchestrate skill's references/reflect-phase.md).`,
  phaseOpened: (name, forWhom, heard, cli, as, run2) => `phase ${name} is open${forWhom}; ${heard}. Listen in the background: ${cli} wait --mentions --as ${as}. When the board says every member is done, open the next phase: ${cli} phase <name> "<text>" --as ${as}; after the last, ${cli} close --run ${run2} --as ${as}`,
  briefThePerson: "brief the person: the list of what is done since the session began, one short phrase each, then what comes next",
  seatIdleEnded: (seat) => `${seat} ended idle and still owes this phase: dispatch a member into it (join the same seat) or resume it with SendMessage`,
  phaseDoneWhen: (name, done) => `when your part of ${name} is posted: ${done}`,
  openNextPhase: (cli, as, run2) => `open the next phase: ${cli} phase <name> "<text>" --as ${as}; after the last, ${cli} close --run ${run2} --as ${as}`,
  // ── w4 (board-split D62, D47): the done count, the phase that replaces an owed one, the project word ──
  /** a done of the open phase: the one count (owing.ts), the lost named in it */
  /** V-43: with a lost member owing the phase, "every member" is not said: the orchestrator's own line says "but the lost" */
  doneCounted: (phase, progress, all2, lost) => `done ${phase}: ${progress}${all2 ? lost ? "; the orchestrator is told every member present is done, the lost not" : "; the orchestrator is told every member is done" : ""}`,
  /** V-44: `phase --for` with no seat in it */
  phaseNoKind: (name) => `phase ${name}: a phase's name opens on its kind, a word (build, verify, simplify, reflect, or any other), then anything after it: verify-3, build-desk`,
  phaseForEmpty: (name) => `phase ${name}: --for names no seat; name the seats it is for (--for w1,w2), or leave --for out for every member`,
  /** V-35: a member owing the phase just opened whose agent is lost */
  phaseLostMember: (member, move) => `${member} owes this phase and is lost: ${move}`,
  /** V-28: a done from a seat the open phase's count leaves out: recorded, and why it is not counted */
  doneNotOwed: (phase, why) => `done ${phase} recorded; you do not owe ${phase} (it is for ${why.forSeats.join(", ")})`,
  /** a done run again for the same phase: nothing new recorded; for a phase no longer open, what the member owes now */
  doneAlready: (phase, progress, late) => `already done ${phase}${progress ? `: ${progress}` : ""}; nothing new recorded${late && !late.owesNow ? "; you owe nothing now" : ""}`,
  /** V-5: a done for a phase no longer open: recorded; the owed line after it names the phase owed now, else this says none is */
  doneLate: (phase, current2, owesNow) => `done ${phase} recorded late (the open phase is ${current2}; the orchestrator is told)${owesNow ? "" : "; you owe nothing now"}`,
  /** V-6: a phase opened while members still owed the one it replaces */
  phaseStillOwed: (previous, members) => `${members.join(", ")} had not run done for ${previous}; ask each whether its part landed before you count on it`,
  // ── codebase-rework#D13: lines the CLI's verbs wrote themselves before ──
  /** idea 3: the orchestrator's step after `open` of a task or plan run; the reading pointer before the colon, the command last (F6) */
  phaseCommand: (cli, as) => `${cli} phase <name> "<its message>" --as ${as}`,
  firstPhasePhaseless: "next: phaseless: the workers take tasks on call",
  firstPhaseOfProtocol: (protocol, phase) => `next: open ${protocol}'s first phase before any task ${FIRST_PHASE_POINTER}: ${phase}`,
  firstPhaseNoProtocol: (phase) => `next: no protocol, so the workers take tasks on call with no phases; if the approved proposal names a protocol, open its first phase before any task ${FIRST_PHASE_POINTER}: ${phase}`
};
var phaseStep = (name, confirm) => PHASES_WORDING.phaseConfirmStep(name, PHASES_WORDING.phaseOptIns, confirm);
var phaseKind = (name) => /^[a-z]+/i.exec(name)?.[0].toLowerCase() ?? null;
var circlingLine = (earlier, name) => {
  const kind = phaseKind(name);
  if (!kind || kind === "reflect") return null;
  const kinds = earlier.map(phaseKind);
  const passes = kinds.slice(kinds.lastIndexOf("reflect") + 1).filter((k) => k === kind).length + 1;
  return passes % 3 === 0 ? PHASES_WORDING.circling(kind, passes) : null;
};
var PHASELESS = "none";
var firstPhaseLine = (kind, protocol, cli, as) => {
  if (kind !== "task" && kind !== "plan") return null;
  if (protocol === PHASELESS) return PHASES_WORDING.firstPhasePhaseless;
  const phase = PHASES_WORDING.phaseCommand(cli, as);
  return protocol ? PHASES_WORDING.firstPhaseOfProtocol(protocol, phase) : PHASES_WORDING.firstPhaseNoProtocol(phase);
};

// src/cli/answer/run.ts
var RUN_WORDING = {
  /** board-split D55 (amended): `open --stall-ms` under the floor, raised to it */
  stallClamped: (askedMs, floorMs) => `--stall-ms ${askedMs} is under the ${floorMs} ms floor of the stall window: the run uses ${floorMs}`,
  // ── the run's page ──
  /** board-split D41: the run's tab on aiview's board, the board's scoped URL (`#board&project=<name>`, D47), as aiview gives it, with the run in it */
  runBoardUrl: (boardUrl, run2) => `${boardUrl}${boardUrl.includes("#") ? "&" : "#"}run=${run2}`,
  /** trust-adaptations#D5: `close`, `reopen` and `seat add` resolve their caller, and only the run's orchestrator may run them */
  orchestratorOnly: (verb, run2, caller, rerun) => `${verb}: refused: only the orchestrator of run ${run2} may ${verb === "seat add" ? "add a seat to it" : `${verb} it`}${caller ? `, and ${caller} is not` : ""}. Run it as the orchestrator: ${rerun}`,
  closeRun: (cli, run2, as) => `${cli} close --run ${run2} --as ${as}`,
  reopenRun: (cli, run2, as) => `${cli} reopen --run ${run2} --as ${as}`,
  // ── a run idle a day is archived by the board; reopen takes it back up ──
  reopened: (run2) => `run ${run2} reopened: its members ended when it closed, and its posts are as they were`,
  reopenOpen: (run2) => `reopen: run ${run2} is open: there is nothing to reopen`,
  reopenGone: (run2, cli) => `reopen: refused: run ${run2} is unknown, or past the retention and its posts gone; open a new run instead (${cli} open --help)`,
  reopenGroupOpen: (group, open, cli) => `reopen: refused: group ${group} has run ${open} open on this project; carry the work on there, or close it first (${cli} close --run ${open} --as ${group}/orchestrator)`,
  reopenNotLatest: (run2, group, later, reopen) => `reopen: refused: run ${later} of group ${group} came after run ${run2}, and only a group's latest run is reopened: ${reopen}`,
  /** the orchestrator of a closed run, at any of its verbs: the run may have been archived for idleness */
  closedOrchestrator: (run2, reopen, end) => `run ${run2} closed: if its work goes on, reopen it (${reopen}); else run end and return your summary: ${end}; your link and listener background tasks end on their own now, and their end notices are not news`,
  /** board-fixes#D6: the second step of a close, the one that closes */
  closeConfirm: (cli, run2, as) => `${cli} close --run ${run2} --confirm --as ${as}`,
  closeWaitRunning: (run2, owing, finish = "reported, done") => `close: not yet, run ${run2} has members still owing work: ${owing.join(", ")}. Post no new task; let them finish (${finish}), then run close again`,
  closeSteps: (run2, confirm, columns = "| task | seat | state | result |") => `close: one step first. Post the closing table to the run, written from status: one row per task, ${columns}, then the next steps (what is left, what follows). Then close run ${run2}: ${confirm}`,
  seatAdd: (cli, seat, run2, as) => `${cli} seat add ${seat} --run ${run2} --as ${as}`,
  /** break-flow V-29: a seat's state as status prints it, in the roster's word: a seat whose member ended reads ended */
  seatState: (state) => state === "done" ? "ended" : state,
  // board-split D65: a paused run's header in status and roster; on the person, it says whose move it is
  runPausedShown: (paused, onPerson) => paused == null ? "" : onPerson ? `  paused \xB7 on you: ${paused || "your decision"}` : `  paused${paused ? `: ${paused}` : ""}`,
  pauseWhy: (person, text) => person ? `: waiting on the person: ${text || "their decision"}` : text ? `: ${text}` : "",
  pausedAll: (run2, person, cli, as) => `every member of run ${run2} is told to stop and wait${person !== null ? `, waiting on the person: ${person}` : ""}; nothing wakes you but an urgent post until the resume, which gives you every line held meanwhile. Resume, with a message if they need one: ${cli} resume "<message>" --as ${as}`,
  resumed: (run2, held, cli, as) => `run ${run2} resumed${held ? `; ${held} held while paused, above` : ""}; listen again in the background: ${cli} wait --mentions --as ${as}`,
  // ── the run ──
  // the orchestrator's own run is paused: said first at each of its verbs until the resume, so a pause is never forgotten
  stillPaused: (run2, why, cli, as) => `run ${run2} is PAUSED${why}: no member acts on this until you resume (${cli} resume "<message>" --as ${as})`,
  paused: (run2, why, wait) => `run ${run2} is paused${why}. Stop where you are: start nothing new and land nothing; wait in the foreground for the resume (${FOREGROUND_NOTE}): ${wait}`,
  closed: (run2, end) => `run ${run2} closed: run end and return your summary: ${end}; your link and listener background tasks end on their own now, and their end notices are not news`,
  pauseStop: (person, wait) => `${person !== null ? `waiting on the person: ${person || "their decision"}; ` : ""}stop where you are: start nothing new and land nothing; wait in the foreground for the resume (${FOREGROUND_NOTE}): ${wait}`,
  resumeGoOn: "the run resumed: continue where you stopped, as the resume's message says",
  noRunIn: (repo) => `no open run in ${repo}`,
  /** board-split#D28: a run's authority after its title, nothing when it names none */
  authorityShown: (roles) => roles.length ? `  authority ${roles.join(",")}` : "",
  // ── the orchestrators board: every orchestrator registers there, whatever its roles; never closed ──
  orchestratorsOpen: (cli, title, seatsFile) => `${cli} open --kind brainstorm --group orchestrators --title ${title} --seats ${seatsFile}`,
  orchestratorsSeatAdd: (cli, run2, seat, roles) => `${cli} seat add ${seat} --run ${run2}${roles ? ` --role ${roles}` : ""}`,
  orchestratorsNeeded: (open) => `register on the project's orchestrators board, which every orchestrator joins and nobody closes; it is not open yet: open it (the board wrote its seats file, a seat per open run), then join your seat: ${open}`,
  orchestratorsRegister: (board, commands) => `register on the project's orchestrators board, run ${board}, which every orchestrator joins and nobody closes: ${commands.join(" ; ")}`,
  orchestratorsNeverClosed: (cli, run2) => `close: refused: run ${run2} is the project's orchestrators board, which stays open; each orchestrator leaves it with end. Closing it on purpose: ${cli} close --run ${run2} --force`,
  orchestratorsRejoin: (board, joins) => `your seat is on the project's orchestrators board, run ${board}; take it back: ${joins.join(" ; ")}`,
  /** V-18: aiview's project add, with the same env prefix as every other command line */
  aiviewProjectAdd: (envPrefix, launcher, cwd) => `${envPrefix}node ${launcher} project add <slug> --path ${cwd}`,
  // ── T51 (board-split#D58): open and the run's identity ──
  /** a second open of a group already open on the project: refused, as `--as <group>/<seat>` would name two members */
  /** An open that failed after the board began the run: the run closed again, so none is left half-opened. */
  openFailedUndone: (why, run2) => `open: failed (${why}); run ${run2} it began is closed again, no run is left: open again`,
  /** An open that failed and whose run could not be closed again: how to close it by hand. */
  openFailedLeft: (why, group, cli) => `open: failed (${why}), and the run it began for group ${group} could not be closed again: find it (${cli} roster) and close it (${cli} close --run <run> --as ${group}/orchestrator), then open again`,
  groupAlreadyOpen: (group, run2, cli) => `open: refused: group ${group} already has run ${run2} open on this project, and --as ${group}/<seat> names one member. Close it first (${cli} close --run ${run2} --as ${group}/orchestrator), or open under another --group`,
  /** V-16 (AGENTS rule 10): how each declared seat joins, its member running it as printed */
  seatsJoin: (seats, join) => `each seat joins with this, run first by its member, <seat> one of ${seats.join(", ")}: ${join}`,
  seatJoin: (cli, run2, group, doing, seat = "<seat>") => `${cli} join --run ${run2} --seat ${seat} --doing ${doing} --as ${group}/${seat}`
};

// src/cli/answer/wording.ts
var WORDING = {
  // ── commands ──
  /** `wait --mentions`, foreground carrying its hold */
  wait: (cli, as, holdMs) => `${cli} wait --mentions --as ${as}${holdMs ? ` --timeout ${holdMs}` : ""}`,
  done: (cli, phase, as) => `${cli} done ${phase} --as ${as}`,
  status: (cli) => `${cli} status`,
  end: (cli, as) => `${cli} end --as ${as}`,
  // ── a call the server's connection dropped (board-fixes §2) ──
  retryReading: (verb) => `the call did not complete: run the same ${verb} again, as is`,
  retryWriting: (verb, status) => `the ${verb} may or may not have landed: check with ${status} first, and run it again only if it is not there`,
  /** break-flow V-4, V-17 (D61): every verb of a member that has ended, its run still open, answers this first */
  endedMember: (run2) => `you have ended in run ${run2}: nothing more to do here; return your summary now (your link and listener background tasks end on their own, and their end notices are not news)`,
  /** trust-adaptations#D23: `--as` naming another participant than the live member whose folder the command runs in */
  /** `words`: the verb and its arguments as given, each already a shell word; its --as value becomes the owner */
  asAnotherMember: (cli, words, as, owner) => {
    const rerun = words.map((w, i) => words[i - 1] === "--as" ? shellWord(owner) : w);
    return `--as ${as}: refused: the folder you run in is ${owner}'s, and a member acts only as itself. Run it as ${owner}: ${[cli, ...rerun].join(" ")}`;
  },
  /** D65: a verb the member may not run now (paused), refused with the line saying why */
  verbRefused: (verb, why) => `${verb} refused: ${why}`,
  /** board-split D12: a code-pack verb from a member whose seat carries no code pack */
  packVerbRefused: (verb, seatKind) => `${verb}: refused: ${verb} is a worker's verb, and a ${seatKind} holds no files; your verbs are in --help`,
  /** a member's end with messages to it not yet read: it reads them first, its wait returning them at once */
  /** told at every other verb of a worker holding undelivered messages: its listener may have lapsed */
  unreadNow: (unread, wait) => `you have ${unread} unread message${unread === 1 ? "" : "s"} for you: read ${unread === 1 ? "it" : "them"} now, then start your listener again, in the background: ${wait}`,
  breachKill: "you ran a kill by pattern: stop only PIDs you started, and say what you stopped in your report",
  /** board-split D47: `--repo` is read as `--project`, the one word for what a run sits in */
  /** board-split D47 (verify 3 F15): --project names a project as aiview does, or a path in it */
  noProject: (name) => `no project ${name}: --project takes an aiview project's name or a path inside a repository`,
  /** verify 3 F17: roster on a project with no open run says so, never nothing */
  /** verify-decisions F20: a verb run outside any repository names the flag that picks a project */
  notInRepository: (dir) => `${dir} is in no repository: name the project with --project <name> (an aiview project) or --project <path>`,
  /** V-48: a word that is no verb of this CLI, for every caller */
  /** T15: a board server of another wire contract: both versions, and the two ways out. */
  otherBoardContract: (serverVersion, clientVersion, cli) => `swarm: the board server runs ${serverVersion} and this swarm ${clientVersion} (<wire contract>/<release>): another contract, so neither serves the other. Run the same release as the server, or once no run needs it stop it with ${cli} serve stop; the next call starts one of this version`,
  unknownVerb: (word, cli) => `${word}: no such verb; the verbs are in ${cli} --help, the code verbs in ${cli} --help code`,
  ...RUN_WORDING,
  ...MEMBERS_WORDING,
  ...CONVERSATION_WORDING,
  ...PHASES_WORDING
};

// src/cli/answer/code.ts
var CODE_IN_CORE_HELP = {
  codeVerbs: "the merge verbs",
  ontoLine: "          # --onto: the branch a code run's worktrees branch from and merge into, default the checkout's branch",
  pauseRefuses: "merge-lock refused",
  closeRemoves: "removes the run's worktrees that are clean and merged, names those it kept and why",
  joinMakes: "on a code run (plan, task) it names your worktree, <git dir>/swarm/worktrees/<run>/<seat> on branch swarm/<run>-<group>/<seat>, made at join, or reuses it",
  withoutAs: "the member joined from this worktree"
};
var CODE_VERB_USAGE = {
  "merge-lock": {
    lines: () => [
      "  merge-lock [--report <text>|--report-stdin|--report-file <path>] [--onto <branch>] [--as <member>]   # delivers your committed branch, one merge at a time per repository: the board rebases it, fast-forwards and records merged, your report posted to the orchestrator (none given: your commits' subjects; a long one piped in with --report-stdin); only a clean merge passes: a conflict is handed back, nothing merged, the lock released; edit the files it names, then run it again (it stages them and goes on); --onto defaults to the run's own",
      "  merge-lock --lock-only [--onto <branch>] [--as <member>]        # the lock alone, for a merge made by hand, recorded with merged; what a member with no worktree always gets"
    ],
    example: (as) => `merge-lock --onto main --as ${as}`
  },
  merged: {
    lines: () => [
      `  merged  [--as <member>] <sha> --report <text>|- | --report-file <path> [--unlocked <why>]   # records a merge made by hand; refused without the merge lock on a code run (--unlocked: the orchestrator's alone, the why posted in the run); releases the lock, tells who holds a file it changed and who was refused the lock, names whom to tell of a resolved conflict; posts "@orchestrator merged <sha>: <text>", your report and its one wake; --report-file <path>: a long report from a file; --report - merges silently`
    ],
    example: (as) => `merged 1a2b3c4 --report "what I did" --as ${as}`
  },
  // product-shape#D28 (P-4): worktree prune is the code pack's, so its line is in --help code, no longer the core help
  worktree: { lines: () => ["  worktree prune                                                  # removes the board's worktrees of closed runs that are clean and merged; names the others and why"], example: () => "worktree prune" }
};
var CODE_WORDING = {
  // board-fixes#D6: a code run's close: its members finish by merging, the closing table names each merge
  closeFinish: "merged, reported, done",
  closeColumns: "| task | seat | state | merge sha |",
  /** The code help's first line; its verbs' lines are CODE_VERB_USAGE's (D22). */
  usageHead: (cli) => `usage: ${cli} <verb> [--json]        the code verbs; refused on a run whose kind has none; the files you hold are what your worktree changed, read by your link`,
  /** board-split D36: what the code pack says of a member beside its state, on its roster line */
  /** board-split D19 (F9): files a member declared at join that another member held, so not claimed; shown till claimed */
  declaredNotClaimed: (paths) => `  declared, held by another: ${paths.join(", ")}; to share it, tell its holder what you change (post --about it), then claim it`,
  // V-21: printed after the state word, which already reads `merging`
  memberFact: { merging: "holds the merge lock" },
  /** board-split D52 (U-F18): the project's merge lock, beside the named locks in `locks` and `status` */
  mergeLockLine: (project, holder, since, waiters = []) => `merge lock of ${project}  held by ${holder} since ${since}${waiters.length ? `  waiters: ${waiters.join(", ")}` : ""}`,
  // ── the merge (V12: every command runnable as printed) ──
  mergeGranted: (cli, as) => (
    // board-fixes#D11: the tests the task asked for ran before the lock; under it only rebase, quick check, fast-forward
    // the lock alone (--lock-only, or a member with no worktree): the merge is made by hand
    `granted: under the lock only rebase, the task's quick check (the tests covering the files you touched; the tests your task asked for have finished before merge-lock), fast-forward (a long report: --report-file <path> in place of --report), then ${cli} merged <sha> --report "<your report>" --as ${as}`
  ),
  /** board-split#D66 (V-20): the target branch checked out in a worktree refuses every fast-forward into it */
  detach: (worktree) => `git -C ${worktree} switch --detach`,
  ontoCheckedOutAtOpen: (onto, worktree, detach) => `${onto} is checked out at ${worktree}: git refuses a worker's fast-forward into a checked-out branch; detach it before the first merge: ${detach}`,
  ontoCheckedOutAtMerge: (onto, worktree, holder, detach) => `${onto} is checked out at ${worktree}${holder ? ` (${holder}'s worktree)` : ""}: git would refuse your fast-forward; ask the orchestrator to detach it (${detach}), then run merge-lock again`,
  // the delivery: the board rebases and fast-forwards; only a clean merge passes, and what does not is handed back
  // with the lock released. On a conflict the worker's one part is the files: it edits them and runs the call again
  autoConflict: (onto, files, again) => `rebasing onto ${onto} met a conflict in ${files.join(", ")}: nothing merged, the lock released; the rebase is stopped in your worktree with the conflict marked in each file: edit each to what it must be, run no git command, then: ${again}`,
  autoStillConflicted: (files, again) => `still conflicted: ${files.join(", ")} carry conflict markers (<<<<<<< or >>>>>>>); edit each to what it must be, then: ${again}`,
  autoRebaseFailed: (onto, why) => `rebase onto ${onto} failed (${why}); nothing merged, the lock released: commit what is uncommitted, then merge-lock again`,
  autoNothing: (onto) => `nothing to deliver: your branch has no commit ${onto} lacks; the lock released`,
  autoPushFailed: (onto, why) => `fast-forward of ${onto} refused (${why}); nothing merged, the lock released: merge-lock again`,
  autoFreed: (waiters, who) => `${waiters.map((w) => `@${w}`).join(" ")} the merge lock is free: ${who} merged nothing; take it now`,
  // V-27: the command last
  mergeHeld: (holder, wait) => `held by ${holder}: wait for its merged event, then take the lock again: ${wait}`,
  /** V-32 (D69): merged's report refusals, naming --report-file */
  reportMissing: 'merged: --report "<what you did>" is your report to the orchestrator, its one wake (--report-file <path> for a long one); --report - merges silently',
  reportIsAFile: (given) => `merged: --report takes the report's text, and ${given} is a file: pass it as --report-file ${given}`,
  reportFileUnreadable: (file) => `merged: --report-file ${file} cannot be read`,
  reportStdinEmpty: "merged: --report-stdin read no report: pipe it in, a heredoc for a long one",
  // S32: said at the grant, before the rebase and the report, never after the report is written
  conflictsInReport: "if your rebase conflicts in a file another member changed, resolve it and say how in merged's --report",
  tellResolved: (path26, member) => `if you resolved a conflict in ${path26}, tell them: swarm post "@${member} I resolved ${path26}: <how>" --about ${path26}`,
  // ── board-split T52: the lock, the held claim, the unmerged work (V-2, V-7, V-13) ──
  /** V-36 (D71): the paused line of the merge lock's holder: finish that merge, then stop */
  pausedMerging: (run2, why, wait) => `run ${run2} is paused${why}. You hold the merge lock: finish that merge (rebase, quick check, fast-forward, merged), start nothing else, then wait in the foreground for the resume: ${wait}`,
  /** V-36 (D71): the pause's answer names the merge lock's holder, who lands its merge first */
  pauseLockHolder: (holder) => `${holder} holds the merge lock: it finishes that merge, then stops; its merged still lands in the pause`,
  /** V-22: a member refused the merge lock, told it is free (its holder went lost): the command last (rule 10) */
  mergeLockFree: (cli, as) => `it is free: take it now: ${cli} merge-lock --as ${as}`,
  /** V-45: a close while a member of the run holds the merge lock: its merge did not land */
  closedLockHolder: (holder) => `${holder} held the merge lock: its merge did not land; the lock is released, its branch keeps the work`,
  /** V-40: the orchestrator ending a live seat whose branch holds work not merged */
  endSeatUnmerged: (member, unmerged, close) => `end --seat: ${member} is not ended: ${unmerged}. Its member merges it first (tell it on the thread), or the run's close keeps the branch: ${close}`,
  /** V-27: what a seat's branch holds not merged, said once: the branch named by the fact, or before it */
  unmergedFact: (branch, left) => left.startsWith("branch ") ? left : `branch ${branch} has ${left}`,
  /** D59: a member joining a seat whose branch holds work not merged, not holding the merge lock (its last member's
   *  was released when it went lost); the command last */
  lockNotHeldAtJoin: (unmerged, cli, onto, as) => `you do not hold the merge lock; ${unmerged}: take the lock again to merge it: ${cli} merge-lock --onto ${onto} --as ${as}`,
  /** D59: the orchestrator ended a seat whose worktree holds work not merged: accepted, the branch kept */
  endedSeatUnmerged: (member, unmerged) => `${member} ended; ${unmerged}, kept: dispatch a member to the seat to merge it, or merge it yourself`,
  /** D63: a done with commits not merged: accepted, the branch, the count and the merge step named, the command last */
  unmergedAtDone: (unmerged, cli, onto, as) => `${unmerged}: merge it: ${cli} merge-lock --onto ${onto} --as ${as}`,
  // ── spec §7: an overlap, a path two members' worktrees both changed: the one told settles it with the other ──
  overlapSettle: (cli, other, otherName, about, as) => `settle it: ${cli} agree ${other} --with ${otherName} --about ${about} --as ${as}`,
  // ── codebase-rework#D13: lines the CLI's code verbs wrote themselves before ──
  /** a call with no --as from a place no single member joined from (board-split D24: the core says no worktree) */
  whoIsCalling: "who is calling? no single member joined from this worktree; pass --as <group>/<seat>",
  /** a close kept a worktree not clean or not merged: why, and the prune once it is */
  keptWorktree: (worktree, member, why, cli) => `kept ${worktree} (${member}): ${why}; merge it or discard it, then: ${cli} worktree prune`,
  /** join, on a code run: the member's own worktree and how to work there */
  ownWorktreeAs: (own, path26, pathWord, member) => `your worktree: ${path26} (branch ${own.branch} from ${own.base}${own.reused ? ", reused" : ""}). Work there by absolute paths and git -C ${pathWord}, never cd into it; pass --as ${member} on every call`,
  /** the same merge-lock call, as the member runs it again once what was handed back is fixed; `report` its report words */
  mergeLockAgain: (cli, onto, report, as) => [cli, "merge-lock", "--onto", onto, ...report, "--as", as].join(" "),
  /** merged on a code run without the merge lock */
  mergedWithoutLock: (cli, onto, as) => `merged: you do not hold the merge lock; run ${cli} merge-lock --onto ${onto} --as ${as} first, then merge, then merged again`,
  /** end refused: the member's worktree holds work not merged; `step` what it does first, the merge command last */
  endUnmerged: (worktree, left, step, merge) => `end: your worktree ${worktree} holds work not merged: ${left}. ${step}: ${merge}; then end again`,
  endCommitThenMerge: "Commit it, then merge it",
  endMergeIt: "Merge it",
  mergeLockReport: (cli, onto, as) => `${cli} merge-lock --onto ${onto} --report "<what you did>" --as ${as}`
};
var codeCloseStep = (owing, run2, confirm) => owing.length ? WORDING.closeWaitRunning(run2, owing, CODE_WORDING.closeFinish) : WORDING.closeSteps(run2, confirm, CODE_WORDING.closeColumns);
var mentionFrom = (me, member) => {
  const [plan, seat] = [member.slice(0, member.lastIndexOf("/")), member.slice(member.lastIndexOf("/") + 1)];
  return plan === me.plan ? `@${seat}` : `@${planCode(plan)}\xB7${seat}`;
};
var pausedMergingStep = (s) => s.pause ? CODE_WORDING.pausedMerging(s.run, WORDING.pauseWhy(s.pause.person, s.pause.text), WORDING.wait(s.cli, s.as, FOREGROUND_WAIT_MS)) : null;
var MERGE_LOCK2 = "merge-lock";
function codeEventStep(m, me, cli, event = eventOf(m)) {
  if (event === "merged") {
    const free = m.meta && "free" in m.meta ? m.meta.free ?? [] : [];
    return free.includes(me.name) ? CODE_WORDING.mergeLockFree(cli, shellWord(me.name)) : null;
  }
  if (event === "unlocked") {
    if (!m.meta || !("unlocked" in m.meta) || m.meta.unlocked !== MERGE_LOCK2) return void 0;
    return me.seat !== "orchestrator" && m.mentions.includes(me.name) ? CODE_WORDING.mergeLockFree(cli, shellWord(me.name)) : null;
  }
  if (event !== "flag") return void 0;
  const [holder, writer] = m.meta && "holder" in m.meta ? [m.meta.holder, m.meta.writer] : m.mentions;
  if (!m.about || !holder || !writer || me.name !== holder && me.name !== writer) return null;
  const other = me.name === holder ? writer : holder;
  return CODE_WORDING.overlapSettle(cli, shellWord(`${mentionFrom(me, other)} <who changes what>`), shellWord(other), shellWord(m.about), shellWord(me.name));
}
var endUnmergedLine = (worktree, left, merge) => CODE_WORDING.endUnmerged(worktree, left, /uncommitted/.test(left) ? CODE_WORDING.endCommitThenMerge : CODE_WORDING.endMergeIt, merge);

// src/cli/answer/rules.ts
var waitCommand = (s, foreground = false) => WORDING.wait(s.cli, s.as, foreground ? FOREGROUND_WAIT_MS : void 0);
var foregroundBound = (s) => s.seat !== "orchestrator" && !s.ended && (s.listens === "foreground" || s.owesNothing);
var pausedLine = (s) => {
  if (s.seat === "orchestrator" || s.ended || !s.pause) return null;
  if (s.pauseStep) return s.pauseStep;
  return WORDING.paused(s.run, WORDING.pauseWhy(s.pause.person, s.pause.text), waitCommand(s, true));
};
var stillPausedLine = (s) => s.seat !== "orchestrator" || s.ended || !s.pause ? null : WORDING.stillPaused(s.run, WORDING.pauseWhy(s.pause.person, s.pause.text), s.cli, s.as);
var owedLine = (s, opts = {}) => {
  const paused = pausedLine(s);
  if (paused) return paused;
  if (!s.owed) return null;
  const done = WORDING.done(s.cli, s.owed.word, s.as);
  return opts.brief ? WORDING.owedBrief(s.owed.name, done) : WORDING.owedOpen(s.owed.name, s.owed.text, done);
};
var openTaskLine = (s) => pausedLine(s) ?? (s.openTask != null && s.seat !== "orchestrator" ? WORDING.taskStillOpen(s.openTask, WORDING.done(s.cli, s.phase ? shellWord(s.phase.name) : "<phase>", s.as)) : null);
var unreadLine = (s, verb) => s.listens === "background" && verb !== "wait" && verb !== "join" && (s.unread ?? 0) > 0 ? WORDING.unreadNow(s.unread, WORDING.wait(s.cli, s.as)) : null;
var owesNothingLine = (s) => pausedLine(s) ?? (s.owesNothing && s.seat !== "orchestrator" ? (s.unread ?? 0) > 0 ? WORDING.unreadNow(s.unread, WORDING.wait(s.cli, s.as)) : WORDING.owesNothingEndTurn : null);
var listenNow = (s, afterPhase = false) => s.listens === "foreground" ? WORDING.waitNow(afterPhase, waitCommand(s, true)) : WORDING.listenerStart(waitCommand(s));
var nextStep = (s, brief = false) => {
  const paused = pausedLine(s);
  if (paused) return paused;
  const owed = owedLine(s, { brief });
  return owed ? `${owed}
${listenNow(s, true)}` : listenNow(s);
};
var joinStep = (s, showedPosts) => {
  const idleWorker = s.listens === "background" && !showedPosts && !s.owed && !s.pause;
  return idleWorker ? WORDING.nothingYet(waitCommand(s, true)) : nextStep(s);
};
var heardStep = (s) => {
  if (s.ended || s.listenerRunning) return null;
  if (s.owesNothing && s.seat !== "orchestrator" && !s.pause) return null;
  if (s.listens !== "foreground") return pausedLine(s) ?? listenNow(s);
  return pausedLine(s) ?? owedLine(s, { brief: true });
};
var phaseHeaders = (s, showPause = true) => {
  const whole = s.phase ? WORDING.phaseWhole(s.phase.name, s.phase.text) : null;
  const short2 = s.phase && s.phaseFirst === false ? WORDING.phaseShort(s.phase.name, WORDING.status(s.cli)) : whole;
  const first = s.phaseFirst !== false;
  if (!s.pause || !showPause) return { printed: short2, full: whole, first };
  const why = WORDING.pauseWhy(s.pause.person, s.pause.text);
  return { printed: WORDING.phasePaused(short2, why), full: WORDING.phasePaused(whole, why), first };
};
var closeStep = (owing, run2, confirm, code) => code ? codeCloseStep(owing, run2, confirm) : owing.length ? WORDING.closeWaitRunning(run2, owing) : WORDING.closeSteps(run2, confirm);
var closedLine = (s) => s.seat === "orchestrator" ? WORDING.closedOrchestrator(s.run, WORDING.reopenRun(s.cli, s.run, s.as), WORDING.end(s.cli, s.as)) : WORDING.closed(s.run, WORDING.end(s.cli, s.as));
var gateLine = (s, listener = false) => {
  if (s.closed) return closedLine(s);
  if (!s.ended || s.seat === "orchestrator") return null;
  return listener ? WORDING.ended(s.run) : WORDING.endedMember(s.run);
};
function eventStep(m, me, cli, event = eventOf(m)) {
  const as = shellWord(me.name);
  const orchestrator = me.seat === "orchestrator";
  const own = m.from === me.name;
  const meta = m.meta ?? null;
  switch (event) {
    case "agreement":
      return profileOf(me.kind).member === "seat" && !orchestrator && !own ? WORDING.backIt(cli, m.seq, as) : null;
    case "phase": {
      const name = meta && "phase" in meta ? meta.phase : null;
      if (!name || orchestrator || own) return null;
      return WORDING.phaseDoneWhen(name, WORDING.done(cli, shellWord(name), as));
    }
    case "pause": {
      if (orchestrator || own) return null;
      const pause3 = meta && "person" in meta ? meta : null;
      return WORDING.pauseStop(pause3?.person ? pause3.text : null, WORDING.wait(cli, as, FOREGROUND_WAIT_MS));
    }
    case "resume":
      return orchestrator || own ? null : WORDING.resumeGoOn;
    case "all-done":
      return orchestrator ? WORDING.openNextPhase(cli, as, m.run) : null;
    case "stopped":
      return orchestrator ? WORDING.swarmStopped(cli, as) : null;
    case "all-joined":
      if (!orchestrator) return null;
      return meta && "tasked" in meta && meta.tasked ? WORDING.allJoinedTasked(cli, as) : WORDING.allJoined(cli, as);
    case "breach": {
      const member = meta && "breach" in meta ? meta.breach : null;
      return member === me.name ? WORDING.breachKill : null;
    }
    case "lost": {
      const seat = /^lost [^/\s]+\/([^:\s]+):/.exec(m.body)?.[1];
      return orchestrator ? WORDING.lostMove(cli, shellWord(seat ?? "<seat>"), as) : null;
    }
    default:
      return codeEventStep(m, me, cli, event) ?? null;
  }
}
var READING_VERBS = /* @__PURE__ */ new Set(["status", "roster", "read", "wait", "doing"]);
var closedConnectionHint = (verb, cli) => READING_VERBS.has(verb) ? WORDING.retryReading(verb) : WORDING.retryWriting(verb, WORDING.status(cli));

// src/cli/answer/situation.ts
init_kinds();
async function readSituation(board, me, opts) {
  const runs = await board.runs();
  const run2 = runs.find((r) => r.id === me.run);
  const shown = opts.show ? await board.showPhase(me) : null;
  const phase = shown ? shown.phase : await board.currentPhase(me.run);
  const owed = run2 ? await board.owedPhase(me) : null;
  const profile = profileOf(me.kind);
  const own = run2 && me.seat !== "orchestrator" && !me.ended ? (await board.roster(me.repo)).find((r) => r.name === me.name) : void 0;
  return {
    cli: opts.cli,
    as: opts.word(me.name),
    run: me.run,
    seat: me.seat,
    ended: !!me.ended,
    listenerRunning: !!me.listening,
    listens: me.seat === "orchestrator" ? "orchestrator" : profile.member === "worker" ? "background" : "foreground",
    wholeThread: !!profile.wholeThread,
    closed: !run2,
    pause: run2 && run2.paused != null ? { text: run2.paused, person: !!run2.pausedPerson } : null,
    phase: phase ? { name: phase.name, text: phase.text } : null,
    owed: owed ? { name: owed.name, text: owed.text, word: opts.word(owed.name) } : null,
    phaseFirst: shown ? shown.first : null,
    // board-fixes#D5: an open task owes, phase or not
    owesNothing: owed == null && own?.fact == null && own?.task == null,
    openTask: own?.task ?? null,
    unread: run2 && !me.ended ? await board.unreadMentions(me) : 0
  };
}

// src/cli/answer/orchestrators.ts
init_wire();
var seatOf = (r) => ({ id: r.group, ...r.authority?.length ? { role: r.authority.join(",") } : {}, blockers: [] });
function orchestratorsLines(runs, cli, writeSeats, only) {
  const byRepo = /* @__PURE__ */ new Map();
  for (const r of runs) byRepo.set(r.repo, [...byRepo.get(r.repo) ?? [], r]);
  const lines = [];
  for (const repoRuns of byRepo.values()) {
    const teams = repoRuns.filter((r) => r.group !== ORCHESTRATORS_GROUP && (only === void 0 || r.id === only));
    if (teams.length === 0) continue;
    const board = repoRuns.find((r) => r.group === ORCHESTRATORS_GROUP);
    if (board) {
      const seated = new Set((board.seats ?? []).map((s) => s.id));
      const missing = teams.filter((t) => !seated.has(t.group));
      if (missing.length === 0) {
        if (only !== void 0) lines.push(WORDING.orchestratorsRejoin(board.id, teams.map((t) => WORDING.seatJoin(cli, board.id, ORCHESTRATORS_GROUP, shellWord("orchestrating"), shellWord(t.group)))));
        continue;
      }
      lines.push(
        WORDING.orchestratorsRegister(
          board.id,
          missing.map((t) => {
            const seat = seatOf(t);
            return `${WORDING.orchestratorsSeatAdd(cli, board.id, shellWord(seat.id), seat.role)} ; ${WORDING.seatJoin(cli, board.id, ORCHESTRATORS_GROUP, shellWord("orchestrating"), shellWord(seat.id))}`;
          })
        )
      );
    } else {
      const seatsFile = writeSeats(repoRuns[0].repo, teams.map(seatOf));
      lines.push(WORDING.orchestratorsNeeded(WORDING.orchestratorsOpen(cli, shellWord("Orchestrators"), shellWord(seatsFile))));
    }
  }
  return lines;
}

// src/cli/answer/usage.ts
init_stall();
init_board();
var CORE_VERB_USAGE = {
  open: {
    lines: () => [
      "  open    --kind plan|brainstorm|task --group <slug> --title <t> --seats <file.json> [--link <url>] [--stall-ms <ms>] [--protocol <name>] [--authority <role,role>] [--onto <branch>]   # opens a run, registers the project's board in aiview, prints the run id, the board's URL, then the line that starts your link (orchestrator)",
      CODE_IN_CORE_HELP.ontoLine,
      `          # --stall-ms: a working member with no sign of progress this long posts stalled, default and floor ${STALL_MS_DEFAULT} ms; ends on the command that starts your link`,
      "          # --plan <slug> --seats <file.json>: the same as --kind plan --group <slug> --seats <file.json>",
      '          # the seats file: [{"id", "role"?, "area"?, "blockers": [...], "link"?: "<URL>"}]'
    ],
    example: () => `open --kind task --group my-team --title "the work" --seats seats.json`
  },
  seat: {
    lines: () => ["  seat    add <id> --run <id> [--role <r>] [--area <a>] [--blockers a,b] [--link <url>] [--as <member>]   # adds a seat mid-run (orchestrator; any team orchestrator on the orchestrators board)"],
    example: () => "seat add w1 --run 3 --as my-team/orchestrator"
  },
  phase: {
    lines: () => [
      "  phase   <name> <text> [--for <seat>,\u2026] [--watch <seat>,\u2026] [--confirm] [--as <member>]   # without --confirm: the opt-in phases to weigh and the confirming call; with it, opens phase <name>; the current phase ends with it: a separator on the thread that wakes every member of the run (orchestrator)",
      "          # --for: only those seats are woken and owe done (all-done counts them alone); the others read the phase as their next header"
    ],
    example: (as) => `phase build "build the slices" --as ${as}`
  },
  pause: {
    lines: () => [`  pause   [<text>] [--as <member>]                               # every member stops where it is and waits; ${CODE_IN_CORE_HELP.pauseRefuses}, no stalled or lost alert until resume; with --person it waits on the person, the text its reason (orchestrator)`]
  },
  resume: { lines: () => ["  resume  [<message>] [--as <member>]                             # lifts the pause; every member wakes on the message and continues (orchestrator)"] },
  done: { lines: () => ["  done    <phase> [--as <member>]                                 # your part of the current phase is in: tells the orchestrator; when every member is done, the board tells it"] },
  close: {
    lines: () => [`  close   --run <id> [--force] [--as <member>]                    # (orchestrator; --force for the orchestrators board, else refused); ${CODE_IN_CORE_HELP.closeRemoves}`],
    example: () => "close --run 3 --as my-team/orchestrator"
  },
  reopen: {
    lines: () => ["  reopen  --run <id> [--as <member>]                              # takes a closed run back up, the latest of its group: a run idle a day is archived by the board on its own; prints how each seat rejoins (orchestrator)"],
    example: () => "reopen --run 3 --as my-team/orchestrator"
  },
  join: {
    lines: () => [`  join    --run <id> --seat <id> --doing <t> [--files "<path>,<path>,\u2026"]   # a file not there yet is one you create, declared from the project's root; prints the roster, how you listen (a seat waits in the foreground, a worker listens in the background), then the command that starts your link; ${CODE_IN_CORE_HELP.joinMakes}`],
    example: () => `join --run 3 --seat w1 --doing "joining" --as my-team/w1`
  },
  doing: { lines: () => ["  doing   [--as <member>] <text>"] },
  post: {
    lines: () => ["  post    [--as <member>] <body> | --file <path> [--about <path|decision id>] [--urgent] [--task] [--after <seats>]   # prints the seq; --task (orchestrator): the post is the one seat it mentions's task, owed until its done; --after w1,w2 implies it and wakes that seat as each of them lands its work, is done or leaves; --urgent (orchestrator only) wakes every waiter of the run, a pause included; --file for a long body (tables, quotes), never through shell quoting"]
  },
  agree: { lines: () => ["  agree   [--as <member>] <terms> [--about <path|decision id>] [--with <seat>[,<seat>]]  # prints the seq; parties: its @-mentions, --with, else the file's other holders"] },
  endorse: { lines: () => ["  endorse [--as <member>] <seq>                                   # backs an agreement; prints the endorsement's seq"] },
  wait: {
    lines: () => [
      "  wait    [--as <member>] [--timeout <ms>] [--mentions]           # blocks until a message to you (a mention, an event addressed to you) or an urgent post, then says how to re-arm; nothing on timeout or end; a newer wait supersedes it",
      "          # once your run is closed, wait, roster --as, post, agree, endorse, doing and done answer: run <id> closed: run end \u2026",
      "          # --mentions: you listen while you work rather than wait; a seat's run: the wake brings every unread post of the run"
    ]
  },
  roster: { lines: () => ["  roster  [--project <path>] [--as <member>]"] },
  phases: { lines: () => ["  phases  [--run <id>] [--as <member>]                             # the run's phases, one line each: opened when, its posts, urgent posts and members done"] },
  thread: {
    lines: () => [
      "  thread  [--run <id>] [--phase current|all|<name>] [--by <seat>] [--to <seat>] [--with <seat>] [--about <path|decision id>] [--limit <n>] [--before <seq>] [--from <seq>] [--events] [--as <member>]",
      `          # reads the thread back, one line per post, the last ${THREAD_LIMIT} of the current phase by default; --with: a seat's posts and those to it; prints the next page's command`
    ]
  },
  read: { lines: () => ["  read    <seq>                                                   # one post in full"] },
  end: {
    lines: () => [
      "  end     [--as <member>]                                         # once your run is closed; refused to a member while it is open (a member never ends itself)",
      "  end     --seat <id> [--as <member>]                              # ends a seat's member while the run is open, its context spent, before a fresh agent joins it (orchestrator)"
    ]
  },
  "log-level": { lines: () => ["  log-level [off|info|debug|debug-extended]                       # info (default): the swarm's health as logfmt lines in <data home>/swarm-server.log; debug: every event too, in <data home>/logs/<day>/events.jsonl; debug-extended: each post's text too; 30 days kept"] },
  status: { lines: () => ["  status                                                          # data home, open runs, each run's phase and its n/m done; a run idle a day is archived on its own (reopen takes it back up); each run not on the orchestrators board, with the command registering it"] }
};
var HIDDEN_VERB_USAGE = {
  serve: { lines: (cli) => [`usage: ${cli} serve [stop]   # the board server of the data home, started on demand by any verb; \`serve stop\` ends it`] },
  link: { lines: (cli) => [`usage: ${cli} link --run <id> --as <member>   # a member's link, started by its agent from the line join or open prints`] }
};
var VERB_USAGE = { ...CORE_VERB_USAGE, ...CODE_VERB_USAGE, ...HIDDEN_VERB_USAGE };
var coreUsage = (cli) => [
  `usage: ${cli} <verb> [--json]        (${cli} --help code: ${CODE_IN_CORE_HELP.codeVerbs})`,
  ...Object.values(CORE_VERB_USAGE).flatMap((u) => u.lines(cli)),
  `a member is <group>/<seat>, the orchestrator <group>/orchestrator; without --as, ${CODE_IN_CORE_HELP.withoutAs}`
].join("\n");
var codeUsage = (cli) => [CODE_WORDING.usageHead(cli), ...Object.values(CODE_VERB_USAGE).flatMap((u) => u.lines(cli))].join("\n");
var hiddenUsage = (cli, verb) => HIDDEN_VERB_USAGE[verb].lines(cli).join("\n");
var verbHelp = (cli, verb, as) => {
  const usage = Object.hasOwn(VERB_USAGE, verb) ? VERB_USAGE[verb] : void 0;
  const line = usage?.lines(cli).find((l) => l.startsWith(`  ${verb} `));
  if (!line) return coreUsage(cli);
  const own = `usage: ${cli} ${line.trim().replace(/\s+#.*$/, "")}`;
  const example = usage?.example?.(as);
  return example ? `${own}
e.g. ${cli} ${example}` : own;
};

// src/cli/answer/index.ts
var shownLines = (shown) => shown.flatMap((m) => m.next ? [m.text, m.next] : [m.text]);
function answer(r, s) {
  const a = answerOf(r, s);
  const unread = unreadLine(s, r.verb);
  if (unread && !a.lines.some((l) => l.includes(" wait --mentions "))) a.lines.push(unread);
  const reminder = stillPausedLine(s);
  return reminder ? { ...a, lines: [reminder, ...a.lines], paused: reminder } : a;
}
function answerOf(r, s) {
  switch (r.verb) {
    case "wait": {
      if (r.outcome === "superseded") return { lines: [WORDING.superseded], next: null, phase: null };
      if (r.outcome === "ended") return { lines: [WORDING.ended(s.run)], next: null, phase: null };
      if (r.outcome === "empty") {
        const next2 = r.idle ? (
          // simple-states: an idle wait of a member owing nothing ends its turn; one owing waits again
          owesNothingLine(s) ?? WORDING.idle(r.foregroundAgain)
        ) : pausedLine(s) ?? (s.seat === "orchestrator" ? WORDING.nothingYetOrchestrator(r.again) : WORDING.nothingYet(r.foregroundAgain));
        return { lines: [next2], next: next2, phase: null };
      }
      const headers = phaseHeaders(s, !pausedLine(s));
      const owes = r.phaseEvent && !s.wholeThread || !headers.first ? null : owedLine(s, { brief: true });
      const paused = pausedLine(s);
      const rearm = paused ? paused : s.listens === "foreground" ? owes ? WORDING.rearmAfterOwed(owes, r.foregroundAgain) : WORDING.rearmForeground(r.foregroundAgain) : s.listens === "orchestrator" ? WORDING.rearmOrchestrator(r.again) : WORDING.rearmBackground(r.foregroundAgain);
      const next = owes && !paused && s.listens !== "foreground" ? `${rearm}
${owes}` : rearm;
      const phase = headers.first && !r.phaseEvent ? headers.printed : null;
      const shown = paused ? r.shown.map((m) => m.event === "pause" ? { ...m, next: null } : m) : r.shown;
      const lines = [
        ...s.listens === "foreground" && phase ? [phase] : [],
        next,
        ...s.listens !== "foreground" && phase ? [phase] : [],
        ...shownLines(shown),
        // V-12: only a background listener's end is announced again by its harness
        ...r.mentionsOnly && s.listens === "orchestrator" ? [WORDING.delivered] : []
      ];
      return { lines, next, phase: headers.full };
    }
    case "done": {
      if (r.none) return { lines: [WORDING.doneNone], next: null, phase: null };
      const next = owedLine(s, { brief: true }) ?? openTaskLine(s) ?? owesNothingLine(s) ?? WORDING.doneWaitNext(waitCommand(s, true));
      return { lines: [r.line, ...r.facts ?? [], next], next, phase: null };
    }
    case "heard": {
      const next = heardStep(s);
      return { lines: [...r.lines, ...next ? [next] : []], next, phase: null };
    }
    case "join": {
      const headers = phaseHeaders(s);
      const next = joinStep(s, r.shown.length > 0);
      const header = headers.printed && !(s.owed && !pausedLine(s)) ? [headers.printed] : [];
      return { lines: [...r.head, ...header, ...shownLines(r.shown), ...r.tail, next], next, phase: headers.full };
    }
  }
}

// src/cli/context.ts
init_home2();
import fs15 from "node:fs";
import path18 from "node:path";
init_home();
init_place();

// src/cli/verbs/run/aiview.ts
init_proc();
import fs13 from "node:fs";
import path16 from "node:path";
function aiviewLauncher(toolRoot2) {
  const file = process.env.SWARM_AIVIEW ?? path16.join(toolRoot2, "..", "aiview", "aiview.mjs");
  return fs13.existsSync(file) ? file : null;
}
var callAiview = (launcher, cwd, argv) => {
  const r = hiddenSpawnSync(process.execPath, [launcher, ...argv, "--json"], { cwd, encoding: "utf8" });
  if (r.status !== 0) return { ok: false, error: `aiview ${argv[0]} failed: ${(r.stderr || r.stdout).trim()}` };
  try {
    return { ok: true, out: JSON.parse(r.stdout.trim().split("\n").pop() ?? "") };
  } catch {
    return { ok: false, error: `aiview ${argv[0]}: unreadable output ${r.stdout.trim()}` };
  }
};
function boardHome(input) {
  const launcher = aiviewLauncher(input.toolRoot);
  if (!launcher) return { found: false, reason: "aiview not found", launcher: null };
  const status = callAiview(launcher, input.cwd, ["status"]);
  if (!status.ok) return { found: false, reason: status.error, launcher: null };
  const project = status.out.cwdProject;
  if (!project) return { found: false, reason: `no aiview project for ${input.cwd}`, launcher };
  return { found: true, launcher, project };
}
function registerBoard(input) {
  const { home } = input;
  if (!home.found) return { registered: false, reason: home.reason };
  const board = callAiview(home.launcher, input.cwd, ["board", "--repo", input.repo, "--project", home.project]);
  if (!board.ok) return { registered: false, reason: board.error };
  const out = board.out;
  return { registered: true, url: out.url, repos: out.repos };
}
function projectPaths(input) {
  const launcher = aiviewLauncher(input.toolRoot);
  if (!launcher) return null;
  const listed = callAiview(launcher, input.cwd, ["project"]);
  if (!listed.ok || !Array.isArray(listed.out)) return null;
  const projects = listed.out;
  const same2 = (slug) => process.platform === "win32" ? slug.toLowerCase() === input.name.toLowerCase() : slug === input.name;
  return projects.find((p) => same2(p.slug))?.paths ?? null;
}
function projectNamer(input) {
  const launcher = aiviewLauncher(input.toolRoot);
  const listed = launcher ? callAiview(launcher, input.cwd, ["project"]) : null;
  const projects = listed?.ok && Array.isArray(listed.out) ? listed.out : [];
  const norm = (p) => {
    const forward = path16.resolve(p).split("\\").join("/").replace(/\/+$/, "");
    return process.platform === "win32" ? forward.toLowerCase() : forward;
  };
  const covers = (root, checkout) => checkout === root || checkout.startsWith(`${root}/`);
  return (repo) => {
    const checkout = norm(path16.basename(repo).toLowerCase() === ".git" ? path16.dirname(repo) : repo);
    return projects.find((p) => p.paths.some((root) => covers(norm(root), checkout)))?.slug ?? input.fallback(repo);
  };
}

// src/cli/args.ts
var VALUE_FLAGS = /* @__PURE__ */ new Set([
  "--plan",
  "--title",
  "--run",
  "--area",
  "--state",
  "--doing",
  "--file",
  "--as",
  "--about",
  "--with",
  "--timeout",
  "--project",
  "--port",
  "--onto",
  "--kind",
  "--group",
  "--seats",
  "--seat",
  "--on",
  "--blockers",
  "--role",
  "--link",
  "--since",
  "--watch",
  "--after",
  // board-fixes V1-1: post --after w1,w2 takes its seats as a value, never into the body
  "--person",
  "--report",
  "--report-file",
  "--unlocked",
  // thread: its filters and its paging
  "--phase",
  "--by",
  "--to",
  "--from",
  "--before",
  "--limit"
]);
var LIST_FLAGS = /* @__PURE__ */ new Set(["--files", "--for"]);
function parseArgs(argv) {
  const [verb, ...rest] = argv;
  const listed = /* @__PURE__ */ new Set();
  let inList = false;
  rest.forEach((a, i) => {
    if (a.startsWith("--")) inList = LIST_FLAGS.has(a);
    else if (inList) listed.add(i);
  });
  return {
    verb,
    rest,
    positional: rest.filter((a, i) => !a.startsWith("--") && !VALUE_FLAGS.has(rest[i - 1] ?? "") && !listed.has(i)),
    flag: (name) => {
      const i = rest.indexOf(name);
      const value = i >= 0 ? rest[i + 1] : void 0;
      return value === void 0 || value.startsWith("--") ? void 0 : value;
    },
    flags: (name) => rest.flatMap((a, i) => a === name && rest[i + 1] ? [rest[i + 1]] : []),
    list: (name) => {
      const out = [];
      let on = false;
      for (const a of rest) {
        if (a.startsWith("--")) on = a === name;
        else if (on) out.push(...a.split(",").map((x) => x.trim()).filter(Boolean));
      }
      return out;
    },
    has: (name) => rest.includes(name)
  };
}

// src/cli/fail.ts
var CliError = class extends Error {
};
var fail = (msg) => {
  throw new CliError(msg);
};

// src/cli/paths.ts
init_board();
init_home();
init_git();
init_place();
init_proc();
import { createHash } from "node:crypto";
import fs14 from "node:fs";
import path17 from "node:path";
var fwd = (p) => p.split("\\").join("/");
var SKILL_IN_REPO = path17.join("skills", "companions", "swarm-board");
var swarmBoardFolderAbove = (from) => {
  for (let dir = from; ; dir = path17.dirname(dir)) {
    if (fs14.existsSync(path17.join(dir, "swarm.mjs"))) return dir;
    if (fs14.existsSync(path17.join(dir, SKILL_IN_REPO, "swarm.mjs"))) return path17.join(dir, SKILL_IN_REPO);
    if (path17.dirname(dir) === dir) return from;
  }
};
var toolRoot = () => process.env.SWARM_ROOT ?? swarmBoardFolderAbove(path17.dirname(path17.resolve(process.argv[1])));
var projectNameOf = () => projectNamer({ toolRoot: toolRoot(), cwd: process.cwd(), fallback: projectFolderName });
function repoOf2(dir) {
  return repoOf(dir) ?? fail(`not in a git repository: ${dir}`);
}
var repoRelative = (root, abs) => relativeIn(root, abs);
function changedIn(worktree) {
  if (!fs14.existsSync(worktree)) return [];
  const r = hiddenSpawnSync("git", ["--no-optional-locks", "status", "--porcelain", "-z", "--untracked-files=all"], { cwd: worktree, encoding: "utf8" });
  if (r.status !== 0) return fail(`git status failed in ${worktree}: ${r.stderr.trim()}`);
  const parts = r.stdout.split("\0");
  const out = [];
  for (let i = 0; i < parts.length; i++) {
    const e = parts[i];
    if (e.length < 4) continue;
    out.push(e.slice(3));
    if (/[RC]/.test(e.slice(0, 2)) && parts[i + 1]) out.push(parts[++i]);
  }
  return out;
}
function branchChangedIn(worktree, onto) {
  const base = git(worktree, "merge-base", "--end-of-options", onto, "HEAD") ?? fail(`no merge base between ${onto} and HEAD in ${worktree}: is --onto the branch you merge into?`);
  const r = hiddenSpawnSync("git", ["diff", "--name-only", "-z", "--no-renames", "--end-of-options", `${base}..HEAD`], { cwd: worktree, encoding: "utf8" });
  if (r.status !== 0) return fail(`git diff failed in ${worktree}: ${r.stderr.trim()}`);
  const committed = r.stdout.split("\0").filter(Boolean);
  return [.../* @__PURE__ */ new Set([...committed, ...changedIn(worktree)])];
}
function commitChanged(worktree, sha) {
  if (!worktree) return [];
  const r = gitAnswer(worktree, "diff", "--name-only", "-z", "--no-renames", "--end-of-options", `${sha}^1`, sha);
  return r.status === 0 ? r.stdout.split("\0").filter(Boolean) : [];
}
var writeOrchestratorSeats = (repo, seats) => {
  const project = path17.basename(path17.dirname(repo)).replace(/[^\w.-]/g, "_");
  const file = path17.join(DATA_ROOT, "orchestrators", `${project}-${createHash("sha1").update(repo).digest("hex").slice(0, 8)}.seats.json`);
  fs14.mkdirSync(path17.dirname(file), { recursive: true });
  fs14.writeFileSync(file, `${JSON.stringify(seats, null, 2)}
`);
  return file.split(path17.sep).join("/");
};

// src/cli/context.ts
var EXIT = { ok: 0, error: 1, conflict: 2, paused: 4, ontoCheckedOut: 5 };
function contextFor(argv) {
  const args = parseArgs(argv);
  const asJson = args.has("--json");
  const cli = [...HOME_OVERRIDE ? [`SWARMSTORM_HOME=${shellWord(fwd(HOME_OVERRIDE))}`] : [], "node", shellWord(fwd(process.argv[1]))].join(" ");
  const ctx = {
    args,
    verb: args.verb ?? "",
    asJson,
    cli,
    board: void 0,
    linkToStart: null,
    callerWorktree: null,
    exitCode: EXIT.ok,
    emit(json, human) {
      if (asJson) console.log(JSON.stringify(json));
      else if (typeof human === "string") {
        if (human) console.log(human);
      } else human();
    },
    emitAnswer(json, a, withPhase = true) {
      ctx.emit({ ...json, ...withPhase ? { phase: a.phase ?? null } : {}, ...a.next ? { next: a.next } : {}, ...a.paused ? { paused: a.paused } : {} }, () => {
        for (const l of a.lines) console.log(l);
      });
    },
    /** A verb that heard from the member (D9): its result lines, then the step the answer rules give (D1). */
    async emitHeard(p, json, result) {
      const lines = typeof result === "string" ? [result] : result;
      const a = answer({ verb: "heard", lines }, await ctx.situation(p));
      ctx.emit({ ...json, ...a.next ? { next: a.next } : {}, ...a.paused ? { paused: a.paused } : {} }, () => {
        for (const l of lines) console.log(l);
        ctx.tellLinkToStart(console.log);
        for (const l of a.lines.slice(lines.length)) console.log(l);
      });
    },
    need: (flag) => args.flag(flag) ?? fail(`${flag} is required
${ctx.verbHelp()}`),
    runArg() {
      const raw = ctx.need("--run");
      const id = Number(raw);
      if (!Number.isInteger(id)) fail(`--run takes a run id, got ${raw}`);
      return id;
    },
    /** A positive whole number flag (a seq, a limit); undefined when absent. */
    seqFlag(flag) {
      const raw = args.flag(flag);
      if (raw === void 0) return void 0;
      const n = Number(raw.replace(/^#/, ""));
      return Number.isInteger(n) && n > 0 ? n : fail(`${flag} takes a positive number, got ${raw}`);
    },
    /** The run a read names: --run, else the caller's own (--as, or the member joined from this worktree). */
    readRun: async (verb) => args.flag("--run") !== void 0 ? ctx.runArg() : (await ctx.placedCaller())?.run ?? fail(WORDING.readWhichRun(verb)),
    /** The repository `--project` names (D47, verify 3 F15): a path inside one, else an aiview project's name, the first
     *  of its paths that is a repository; the cwd's without the flag. An unknown one fails `no project <name>`. */
    projectRepo() {
      const asked = args.flag("--project");
      if (asked === void 0) return repoOf(process.cwd()) ?? fail(WORDING.notInRepository(process.cwd()));
      if (fs15.existsSync(asked)) return repoOf2(path18.resolve(asked)) ?? fail(WORDING.noProject(asked));
      const covered = projectPaths({ toolRoot: toolRoot(), cwd: process.cwd(), name: asked }) ?? [];
      const repo = covered.filter((p) => fs15.existsSync(p)).map((p) => repoOf2(p)).find((r) => r !== null);
      return repo ?? fail(WORDING.noProject(asked));
    },
    asWord: () => shellWord(args.flag("--as") ?? "<group>/<seat>"),
    verbHelp: () => verbHelp(cli, ctx.verb, ctx.asWord()),
    /** V1: an argument error: what is wrong, the verb's usage, and one corrected form to copy. */
    usageError: (what, usage, example) => fail(`${what}
usage: ${cli} ${usage}
e.g. ${cli} ${example}`),
    /** The caller: --as names it; otherwise the member that joined from this worktree, asked of the server
     *  directly (D29). From then on the verb's calls go through that member's link. */
    async caller() {
      const p = await ctx.placedCaller() ?? fail(CODE_WORDING.whoIsCalling);
      const direct = ctx.board;
      if (p.place && fs15.existsSync(p.place)) ctx.callerWorktree = p.place;
      const member = { name: p.name, run: p.run };
      ctx.board = p.ended || !(await direct.runs()).some((r) => r.id === p.run) ? await connectDirectBoard(DATA_ROOT, member) : await connectBoard({ dataRoot: DATA_ROOT, member });
      if (ctx.board.linkMissing) ctx.linkToStart = member;
      direct.close();
      return p;
    },
    /** Who is calling, from --as and from the worktree the command runs in (trust-adaptations#D23): a live member's worktree
     *  acts only as that member; `identify` never returns an ended one, so a fresh agent taking a seat back passes. Null:
     *  no --as, and no member joined from here. */
    async placedCaller() {
      const as = args.flag("--as");
      const wt = worktreeOf(process.cwd());
      const owner = wt ? await ctx.board.identify({ place: wt }) : null;
      if (!as) return owner;
      const p = await ctx.board.participant(as, repoOf(process.cwd())) ?? fail(`unknown member ${as}`);
      if (owner && owner.name !== p.name) fail(WORDING.asAnotherMember(cli, process.argv.slice(2).map(shellWord), as, owner.name));
      return p;
    },
    /** `close`, `reopen` and `seat add` (trust-adaptations#D5): the run's orchestrator alone, its calls declared on a direct
     *  connection (a closing run's link is told to stop); the orchestrators board stays open to every team orchestrator. */
    async orchestratorOf(verb, run2, rerun) {
      const group = (await ctx.board.runs()).find((r) => r.id === run2)?.group ?? (await ctx.board.repos()).flatMap((s) => s.runs).find((r) => r.run === run2)?.group ?? null;
      if (group === ORCHESTRATORS_GROUP) return;
      const orchestrator = group ? `${group}/orchestrator` : "<group>/orchestrator";
      const p = await ctx.placedCaller();
      if (!p || p.seat !== "orchestrator" || p.run !== run2) fail(WORDING.orchestratorOnly(verb, run2, p?.name ?? null, rerun(orchestrator)));
      const direct = ctx.board;
      ctx.board = await connectDirectBoard(DATA_ROOT, { name: p.name, run: run2 });
      direct.close();
    },
    /** The member's situation, read once per verb, for the answer rules (board-rework D1). `show`: the verb shows the phase. */
    async situation(p, show = false) {
      const s = await readSituation(ctx.board, p, { cli, word: shellWord, show });
      const merging = s.pause && p.pack != null && p.seat !== "orchestrator" && await ctx.board.packCall(p, "held-merge-lock", {}) != null;
      return merging ? { ...s, pauseStep: pausedMergingStep(s) } : s;
    },
    /** break-flow D61: the gate before every member verb, core and code pack. True, having printed the closed or ended
     *  line, when `p`'s run is closed or `p` has ended: the verb writes nothing more. */
    async answeredGate(p, listener = false) {
      const s = await ctx.situation(p);
      const line = gateLine(s, listener);
      if (!line) return false;
      ctx.emit({ run: p.run, ...s.closed ? { closed: true } : { ended: true }, next: line }, line);
      return true;
    },
    /** True, having printed the paused line with exit 4, when `p`'s run is paused: the verb does nothing. */
    async refusedPaused(p) {
      const line = pausedLine(await ctx.situation(p));
      if (!line) return false;
      ctx.exitCode = EXIT.paused;
      ctx.emit({ run: p.run, paused: true, refused: ctx.verb, next: line }, WORDING.verbRefused(ctx.verb, line));
      return true;
    },
    /** The link line of join and open, before any listener or wait line (D32, swarm-relay D33, AGENTS rule 10): the member's
     *  link, run as its agent's own background task, so a stopped agent takes it down; a verb that finds none spawns one
     *  detached outside a harness session, and inside one ends on this line (D39). */
    startLinkLine: (member) => WORDING.linkStart([cli, ...linkVerbArgs(member).map(shellWord)].join(" ")),
    /** The link line, printed once per answer wherever it first fits (v1-F6), then forgotten. */
    tellLinkToStart(print) {
      if (!ctx.linkToStart) return;
      print(ctx.startLinkLine(ctx.linkToStart));
      ctx.linkToStart = null;
    },
    /** An open run by id; null when closed or unknown. */
    runOf: async (id) => (await ctx.board.runs()).find((r) => r.id === id) ?? null,
    pathsRoot: () => ctx.callerWorktree ?? worktreeOf(process.cwd())
  };
  return ctx;
}

// src/cli/dispatch.ts
function refuseOptionLikeRefs(ctx) {
  const onto = ctx.args.flag("--onto");
  if (onto !== void 0) refArg(onto, "--onto");
  if (ctx.verb === "merged" && ctx.args.positional[0] !== void 0) refArg(ctx.args.positional[0], "merged: the sha");
}
async function runAsItsCaller(verb, ctx) {
  if (verb.who === "anyone") return verb.run(ctx);
  if (verb.who === "member-if-as") {
    const p2 = ctx.args.flag("--as") ? await ctx.caller() : null;
    if (p2 && await ctx.answeredGate(p2)) return;
    return verb.run(ctx, p2);
  }
  const p = await ctx.caller();
  if (verb.who !== "caller" && await ctx.answeredGate(p, verb.who === "listener")) return;
  if (verb.refusedPaused && await ctx.refusedPaused(p)) return;
  return verb.run(ctx, p);
}
async function dispatch(argv, verbs) {
  const ctx = contextFor(argv);
  if (!ctx.args.verb) {
    console.error(coreUsage(ctx.cli));
    return EXIT.error;
  }
  if ((ctx.verb === "serve" || ctx.verb === "link") && (ctx.args.has("--help") || ctx.args.has("-h"))) {
    console.log(hiddenUsage(ctx.cli, ctx.verb));
    return EXIT.ok;
  }
  if (ctx.verb === "--help" || ctx.verb === "-h") {
    console.log(ctx.args.positional[0] === "code" ? codeUsage(ctx.cli) : coreUsage(ctx.cli));
    return EXIT.ok;
  }
  const verb = verbs.find((v) => v.names.includes(ctx.verb));
  if (!verb) {
    console.error(WORDING.unknownVerb(ctx.verb, ctx.cli));
    return EXIT.error;
  }
  try {
    refuseOptionLikeRefs(ctx);
    if (verb.server === "board") ctx.board = await connectBoard({ dataRoot: DATA_ROOT });
    await runAsItsCaller(verb, ctx);
    ctx.tellLinkToStart(ctx.asJson ? console.error : console.log);
    return ctx.exitCode;
  } catch (e) {
    if (e instanceof BoardContractMismatch) {
      console.error(WORDING.otherBoardContract(e.serverVersion, e.clientVersion, ctx.cli));
      return EXIT.error;
    }
    const said = e.message;
    console.error(e instanceof CliError || said.startsWith("swarm: ") ? said : `swarm: ${said}`);
    if (said === SERVER_CLOSED_CONNECTION) console.error(closedConnectionHint(ctx.verb, ctx.cli));
    return EXIT.error;
  } finally {
    ctx.board?.close();
  }
}

// src/cli/pack-calls.ts
init_git();
init_place();
import fs16 from "node:fs";
import path19 from "node:path";
var isPackRefusal = (fact) => typeof fact === "object" && fact !== null && "refused" in fact;
function refusedCodeVerb(fact) {
  const r = fact.refused;
  throw new Error(r.reason === "git" ? `worktree: ${r.detail}` : WORDING.packVerbRefused(r.verb, r.seatKind));
}
function refuseWithoutPack(p, verb) {
  if (p.pack === null) refusedCodeVerb({ refused: { reason: "no-pack", verb, seatKind: p.verify ? "verifier" : "seat" } });
}
async function packVerb(ctx, p, verb, input = {}) {
  const fact = await ctx.board.packCall(p, verb, input);
  return isPackRefusal(fact) ? refusedCodeVerb(fact) : fact;
}
async function memberWorktree(ctx, runId, seat) {
  const run2 = await ctx.runOf(runId);
  if (!run2 || !run2.seats.some((s) => s.id === seat)) return null;
  const cwd = process.cwd();
  const base = run2.base ?? baseAt(cwd);
  if (!base || !worktreeOf(cwd)) return null;
  const place = await ctx.board.packCall(null, "place", { run: run2.id, seat, cwd });
  if (!place) return null;
  if (repoOf2(cwd) !== run2.repo) fail(`join: run ${runId} is on ${run2.repo}; join from a checkout of that repository`);
  return { ...place, base };
}
async function madeWorktree(ctx, p, verb) {
  if (p.place && fs16.existsSync(p.place)) return;
  const cwd = worktreeOf(process.cwd()) && repoOf2(process.cwd()) === p.repo ? process.cwd() : path19.dirname(p.repo);
  const made = await packVerb(ctx, p, verb, { cwd });
  if (made?.made) ctx.callerWorktree = p.place;
}
async function mergeLocksHeld(ctx) {
  const projects = [...new Set((await ctx.board.runs()).map((r) => r.repo))];
  const lockOf = async (project) => {
    try {
      return (await ctx.board.snapshot(project)).lock ?? null;
    } catch {
      return null;
    }
  };
  const held = await Promise.all(projects.map(async (project) => ({ project, lock: await lockOf(project) })));
  return held.flatMap((h) => h.lock ? [{ project: h.project, holder: h.lock.holder, since: h.lock.since, waiters: h.lock.waiters ?? [] }] : []);
}
var stdinReport;
function reportGiven(ctx) {
  if (ctx.args.has("--report-stdin")) {
    if (stdinReport === void 0) {
      try {
        stdinReport = fs16.readFileSync(0, "utf8").trim();
      } catch {
        stdinReport = "";
      }
    }
    return stdinReport || fail(CODE_WORDING.reportStdinEmpty);
  }
  const reportFile = ctx.args.flag("--report-file");
  let fromFile;
  if (reportFile !== void 0) {
    try {
      fromFile = fs16.readFileSync(path19.resolve(reportFile), "utf8").trim();
    } catch {
      fail(CODE_WORDING.reportFileUnreadable(reportFile));
    }
  }
  const given = ctx.args.flag("--report")?.trim();
  if (given && given !== "-" && fs16.existsSync(path19.resolve(given)) && fs16.statSync(path19.resolve(given)).isFile()) fail(CODE_WORDING.reportIsAFile(given));
  return fromFile || given || void 0;
}

// src/cli/verbs/run/close.ts
async function closeVerb(ctx) {
  const run2 = ctx.runArg();
  const closing = (await ctx.board.runs()).find((r) => r.id === run2);
  const plan = closing?.plan ?? null;
  if (plan === ORCHESTRATORS_GROUP && !ctx.args.has("--force")) fail(WORDING.orchestratorsNeverClosed(ctx.cli, run2));
  await ctx.orchestratorOf("close", run2, (as) => WORDING.closeRun(ctx.cli, run2, as));
  if (plan !== ORCHESTRATORS_GROUP && !ctx.args.has("--confirm")) {
    const confirm = WORDING.closeConfirm(ctx.cli, run2, shellWord(ctx.args.flag("--as") ?? `${plan ?? "<group>"}/orchestrator`));
    fail(closeStep(await ctx.board.owingMembers(run2), run2, confirm, closing?.kindPack != null));
  }
  const lockHolder = plan ? (await mergeLocksHeld(ctx)).find((l) => l.holder.startsWith(`${plan}/`))?.holder ?? null : null;
  await ctx.board.closeRun(run2);
  const swept = await ctx.board.packCall(null, "close", { run: run2 }) ?? [];
  const kept = swept.filter((w) => !w.removed);
  ctx.emit({ run: run2, state: "closed", ...lockHolder ? { lockHolder } : {}, removed: swept.filter((w) => w.removed).map((w) => w.worktree), kept: kept.map((w) => ({ worktree: w.worktree, member: w.member, why: w.why })) }, () => {
    console.log(`run ${run2} closed`);
    if (lockHolder) console.log(CODE_WORDING.closedLockHolder(lockHolder));
    const n = swept.length - kept.length;
    if (n) console.log(`${n} worktree${n === 1 ? "" : "s"} removed (branches kept)`);
    for (const w of kept) console.log(CODE_WORDING.keptWorktree(w.worktree, w.member, w.why, ctx.cli));
  });
}

// src/cli/verbs/run/reopen.ts
async function reopenVerb(ctx) {
  const run2 = ctx.runArg();
  const project = (await ctx.board.repos()).find((s) => s.runs.some((r) => r.run === run2));
  const closed = project?.runs.find((r) => r.run === run2) ?? fail(WORDING.reopenGone(run2, ctx.cli));
  if (closed.open) fail(WORDING.reopenOpen(run2));
  const group = closed.group;
  const orchestrator = shellWord(`${group}/orchestrator`);
  const open = project.runs.find((r) => r.group === group && r.open);
  if (open) fail(WORDING.reopenGroupOpen(group, open.run, ctx.cli));
  const later = project.runs.filter((r) => r.group === group && r.run > run2).at(-1);
  if (later) fail(WORDING.reopenNotLatest(run2, group, later.run, WORDING.reopenRun(ctx.cli, later.run, orchestrator)));
  await ctx.orchestratorOf("reopen", run2, (as) => WORDING.reopenRun(ctx.cli, run2, as));
  const reopened = await ctx.board.reopenRun(run2);
  const link = ctx.startLinkLine({ name: `${group}/orchestrator`, run: run2 });
  const seatIds = reopened.seats.map((s) => s.id);
  const seatsJoin = seatIds.length ? WORDING.seatsJoin(seatIds, WORDING.seatJoin(ctx.cli, run2, shellWord(group), shellWord("back after the reopen"))) : null;
  const orchestrators = orchestratorsLines(await ctx.board.runs(), ctx.cli, writeOrchestratorSeats, run2);
  const lines = [WORDING.reopened(run2), link, seatsJoin, ...orchestrators].filter((l) => l !== null);
  ctx.emit({ run: run2, state: "open", group, link, seats: seatIds, orchestrators }, lines.join("\n"));
}

// src/cli/verbs/members/doing.ts
async function doingVerb(ctx, p) {
  const text = ctx.args.positional.join(" ") || fail("doing: what?");
  await ctx.board.setDoing(p, text);
  await ctx.emitHeard(p, { member: p.name, doing: text }, `${p.name} doing: ${text}`);
}

// src/cli/verbs/phases/done.ts
init_board();
async function doneVerb(ctx, p) {
  const name = ctx.args.positional[0] ?? ctx.usageError("done: which phase?", "done <phase> --as <member>", `done ${(await ctx.board.currentPhase(p.run))?.name ?? "<phase>"} --as ${ctx.asWord()}`);
  const unmerged = await ctx.board.packCall(p, "unmerged", {});
  let r;
  try {
    r = await ctx.board.done(p, name, unmerged ? { unmerged: unmerged.branch } : void 0);
  } catch (e) {
    if (!/no phase is open/.test(e.message)) throw e;
    ctx.emit({ member: p.name, phase: name, done: null, none: true }, WORDING.doneNone);
    return;
  }
  const open = (await ctx.board.currentPhase(p.run))?.name ?? name;
  const line = r.notOwed ? WORDING.doneNotOwed(name, r.notOwed) : r.already ? WORDING.doneAlready(name, r.late ? null : progressText(r.progress), r.late ? { owesNow: r.owesNow } : null) : r.late ? WORDING.doneLate(name, open, r.owesNow) : WORDING.doneCounted(name, progressText(r.progress), r.all, r.progress.gone.length > 0);
  const facts = unmerged ? [CODE_WORDING.unmergedAtDone(CODE_WORDING.unmergedFact(unmerged.branch, unmerged.left), ctx.cli, shellWord(unmerged.onto ?? "<branch>"), shellWord(p.name))] : [];
  const a = answer({ verb: "done", phase: name, line, facts }, await ctx.situation(p));
  ctx.emitAnswer({ member: p.name, phase: name, done: r.progress.done, of: r.progress.of, gone: r.progress.gone, all: r.all, already: r.already, late: r.late, owes: r.owesNow }, a, false);
}

// src/cli/verbs/members/end.ts
init_events();

// src/cli/lines.ts
init_board();
init_events();

// src/cli/format.ts
var seqLine = (m) => `#${m.seq}`;
var fullText = (m) => {
  const kind = m.kind === "msg" ? "" : ` (${m.kind})`;
  const about = m.about ? ` about ${m.about}` : "";
  return `#${m.seq} ${m.from}${kind}${about}  ${m.at}
${m.body}${m.answer ? `
${m.answer}` : ""}`;
};

// src/cli/lines.ts
var ago = (at) => {
  if (at == null) return "never";
  const s = Math.max(0, Math.floor((Date.now() - at) / 1e3));
  return s < 120 ? `${s}s` : s < 7200 ? `${Math.floor(s / 60)}m` : `${Math.floor(s / 3600)}h`;
};
var stateLine = (r, ages = false) => `${r.state}${r.activity ? ` (${r.activity})` : ""}` + (ages ? `  progress ${ago(r.progressAt)}${r.progressAt == null ? "" : " ago"}, link ${ago(r.aliveAt)}${r.aliveAt == null ? "" : " ago"}` : "");
var stateAndContextLine = (r, ages = false) => `${stateLine(r, ages)}${WORDING.contextShown(r.context, ago)}`;
var HELD_SHOWN = 3;
var heldLine = (files) => {
  const shown = files.slice(0, HELD_SHOWN).map((f) => f.path).join(", ");
  return files.length > HELD_SHOWN ? `${shown} +${files.length - HELD_SHOWN} more (${files.length})` : shown;
};
var rosterLine = (r, roster, ages = false) => {
  const files = heldLine(r.held);
  const holderOf = (file) => roster.find((o) => o.name !== r.name && o.held.some((h) => h.path.toLowerCase() === file.toLowerCase()))?.name;
  const mine = new Set(r.held.map((h) => h.path).map((p) => p.split("\\").join("/").toLowerCase()));
  const unclaimed = r.files.map((f) => f.path.split("\\").join("/")).filter((f) => !mine.has(f.toLowerCase())).flatMap((f) => holderOf(f) ? [`${f} (${holderOf(f)})`] : []);
  const declared = unclaimed.length ? CODE_WORDING.declaredNotClaimed(unclaimed) : "";
  const who = r.seat === "orchestrator" ? r.name : `${r.nick} \xB7 ${r.name}`;
  const fact = r.fact ? `  ${CODE_WORDING.memberFact[r.fact]}` : "";
  return `${who}  run ${r.run}  ${stateAndContextLine(r, ages)}${fact}${r.badge ? WORDING.badgeShown(r.badge) : ""}${r.unread ? `  ${r.unread} unread` : ""}  doing: ${r.doing || "-"}${WORDING.doingAge(Date.now() - r.doingAt, r.doingStale)}${files ? `  files: ${files}` : ""}${declared}`;
};
var phaseSuffix = (phase, progress) => phase ? `  phase ${phase.name}: ${phase.text}${progress ? `  ${progressText(progress)}` : ""}` : "";
var shortAt = (at) => at.slice(5, 16).replace("T", " ");
var shownOf = (d) => d.full.map((m) => ({ text: fullText(m), next: m.endorse ?? null, event: eventOf(m) }));

// src/cli/verbs/members/end.ts
async function endVerb(ctx, asker) {
  if ((await ctx.board.runs()).every((r) => r.id !== asker.run)) {
    const line = WORDING.closedEndSummary(asker.run, asker.name);
    ctx.linkToStart = null;
    ctx.emit({ member: asker.name, ended: true, closed: true, next: line }, line);
    return;
  }
  const endedSeat = ctx.args.flag("--seat");
  if (endedSeat !== void 0 && asker.seat !== "orchestrator") fail(`end --seat: only the orchestrator ends a seat; ${asker.name} is not ${asker.plan}/orchestrator`);
  if (endedSeat === "orchestrator") fail(WORDING.endOrchestratorRefused(asker.run, ctx.cli, shellWord(asker.name)));
  if (endedSeat === void 0 && asker.seat !== "orchestrator") fail(WORDING.endRefused(asker.run, WORDING.wait(ctx.cli, shellWord(asker.name), FOREGROUND_WAIT_MS)));
  const p = endedSeat === void 0 ? asker : await ctx.board.participant(`${asker.plan}/${endedSeat}`) ?? fail(`end --seat: no member in seat ${endedSeat} of run ${asker.run}`);
  if (p.ended) return;
  const unread = endedSeat === void 0 ? await ctx.board.unreadMentions(p) : 0;
  if (unread > 0) fail(WORDING.unreadBeforeEnd(unread, WORDING.wait(ctx.cli, shellWord(p.name))));
  const base = (await ctx.runOf(p.run))?.base ?? null;
  const refusal = await ctx.board.packCall(p, "beforeEnd", {});
  const lostSeat = refusal && endedSeat !== void 0 && (await ctx.board.composition(p.run)).entries.some((e) => e.seat === endedSeat && e.state === "lost");
  const unmergedKept = lostSeat ? await ctx.board.packCall(p, "unmerged", {}) : null;
  if (refusal && !lostSeat && endedSeat !== void 0) {
    const live = await ctx.board.packCall(p, "unmerged", {});
    fail(CODE_WORDING.endSeatUnmerged(p.name, CODE_WORDING.unmergedFact(live?.branch ?? "", live?.left ?? refusal.left), WORDING.closeRun(ctx.cli, p.run, shellWord(asker.name))));
  }
  if (refusal && !lostSeat) {
    fail(endUnmergedLine(refusal.worktree, refusal.left, CODE_WORDING.mergeLockReport(ctx.cli, base ?? "<branch>", shellWord(p.name))));
  }
  const before = endedSeat === void 0 ? null : (await ctx.board.roster(p.repo)).find((r) => r.name === p.name) ?? null;
  await ctx.board.end(p);
  ctx.linkToStart = null;
  const after = await ctx.board.packCall(p, "afterEnd", {}) ?? {};
  const mine = after.worktree ?? null;
  const removal = after.why ?? null;
  ctx.emit({ member: p.name, ended: true, ...mine ? { worktree: mine, removed: removal === null } : {} }, () => {
    const was = before?.badge?.name === "lost" ? WORDING.wasLost(before.badge.reason) : before ? stateLine(before) : "";
    console.log(before ? WORDING.seatEnded(p.name, was, WORDING.endedMember(p.run)) : `${p.name} ended`);
    if (mine) console.log(removal === null ? `worktree ${mine} removed (branch kept)` : `worktree ${mine} kept: ${removal}; the orchestrator's close sweeps it`);
    if (unmergedKept) console.log(CODE_WORDING.endedSeatUnmerged(p.name, CODE_WORDING.unmergedFact(unmergedKept.branch, unmergedKept.left)));
  });
}

// src/cli/verbs/conversation/endorse.ts
async function endorseVerb(ctx, p) {
  const raw = (ctx.args.positional[0] ?? fail("endorse: which seq?")).replace(/^#/, "");
  const seq = Number(raw);
  if (!Number.isInteger(seq)) fail(`endorse takes a seq, got ${raw}`);
  const m = await ctx.board.endorse(p, seq);
  await ctx.emitHeard(p, { seq: m.seq, endorses: m.endorses, run: m.run }, seqLine(m));
}

// src/cli/verbs/members/join.ts
init_events();
import path21 from "node:path";

// src/cli/verbs/members/guides.ts
import fs17 from "node:fs";
import path20 from "node:path";
function flowItems(list) {
  const items = [];
  let item = "";
  let quote = null;
  let braces = 0;
  for (const c of list) {
    if (quote) quote = c === quote ? null : quote;
    else if (c === '"' || c === "'") quote = c;
    else if (c === "{") braces++;
    else if (c === "}") braces = Math.max(0, braces - 1);
    else if (c === "," && braces === 0) {
      items.push(item);
      item = "";
      continue;
    }
    item += c;
  }
  return [...items, item];
}
function parseGuide(text, folder, fallback = null) {
  const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text)?.[1];
  if (!fm) return null;
  const lines = fm.split(/\r?\n/);
  const unquote = (s) => s.trim().replace(/^["'](.*)["']$/, "$1");
  let skill = folder;
  let paths = null;
  for (let i = 0; i < lines.length; i++) {
    const m = /^(\w[\w-]*):\s*(.*)$/.exec(lines[i]);
    if (!m) continue;
    if (m[1] === "name" && m[2].trim()) skill = unquote(m[2]);
    if (m[1] !== "paths") continue;
    const v = m[2].trim();
    if (v.startsWith("[")) paths = flowItems(v.replace(/^\[|\]$/g, "")).map(unquote).filter(Boolean);
    else if (v) paths = [unquote(v)];
    else {
      paths = [];
      while (i + 1 < lines.length && /^\s*-\s*/.test(lines[i + 1])) paths.push(unquote(lines[++i].replace(/^\s*-\s*/, "")));
    }
  }
  if (!paths?.length) paths = fallback;
  if (!paths?.length) return null;
  return { name: folder.replace(/^guide-/, ""), skill, paths };
}
function guidesIn(dir, keep, fallback = () => null) {
  let folders;
  try {
    folders = fs17.readdirSync(dir).filter(keep).sort();
  } catch {
    return [];
  }
  const out = [];
  for (const f of folders) {
    try {
      const g = parseGuide(fs17.readFileSync(path20.join(dir, f, "SKILL.md"), "utf8"), f, fallback(f));
      if (g) out.push(g);
    } catch {
    }
  }
  return out;
}
var SHIPPED_GUIDE_PATHS = ["**/*.{ts,tsx,js,jsx,mjs,cjs,py,go,rs,java,kt,cs,rb,php,swift,c,cpp,h}"];
var SHIPPED_GUIDES = /* @__PURE__ */ new Set(["guide-complexity", "guide-deepen-module", "guide-screaming-architecture"]);
function discoverGuides(toolRoot2, repoRoot) {
  const shipped = guidesIn(path20.resolve(toolRoot2, "..", "..", "..", "skills", "guides"), () => true, (f) => SHIPPED_GUIDES.has(f) ? SHIPPED_GUIDE_PATHS : null);
  const project = repoRoot ? guidesIn(path20.join(repoRoot, ".claude", "skills"), (f) => f.startsWith("guide-")) : [];
  const names = new Set(project.map((g) => g.name));
  return [...shipped.filter((g) => !names.has(g.name)), ...project];
}
var guidesLine = (guides) => guides.length ? `guides for this work: ${guides.map((g) => `${g.name} (${g.skill})`).join(", ")}; load each before editing` : null;

// src/cli/verbs/members/join.ts
init_place();
async function joinVerb(ctx) {
  const joinAs = ctx.args.flag("--as");
  const joinRun = await ctx.runOf(ctx.runArg());
  if (joinAs !== void 0 && joinRun && joinAs !== `${joinRun.group}/${joinedSeat(ctx)}`)
    fail(WORDING.joinAsOtherGroup(joinAs, joinRun.id, joinRun.group, WORDING.seatJoin(ctx.cli, joinRun.id, shellWord(joinRun.group), shellWord(ctx.need("--doing")), shellWord(joinedSeat(ctx)))));
  const joinName = `${joinRun?.group ?? ""}/${joinedSeat(ctx)}`;
  const here = worktreeOf(process.cwd());
  const owner = joinRun && here ? await ctx.board.identify({ place: here }) : null;
  if (owner && owner.name !== joinName) fail(WORDING.joinAsAnotherMember(joinName, owner.name));
  const own = await memberWorktree(ctx, ctx.runArg(), joinedSeat(ctx));
  const joined = await ctx.board.join({
    run: ctx.runArg(),
    seat: joinedSeat(ctx),
    doing: ctx.need("--doing"),
    files: [...ctx.args.list("--files"), ...ctx.args.flags("--file")].map((spec) => parseFile(ctx, spec)),
    place: own?.path ?? worktreeOf(process.cwd()) ?? void 0
  });
  const { member, roster, composition } = joined;
  if (own) await madeWorktree(ctx, member, "join");
  const guidesAtJoin = own ? guidesLine(guidesHere(member)) : null;
  const link = ctx.startLinkLine({ name: member.name, run: member.run });
  const shared = member.pack === null;
  const verifier = shared && member.verify;
  const as = verifier ? WORDING.verifierAs(member.name) : shared ? WORDING.sharedCheckoutAs(member.name) : own ? CODE_WORDING.ownWorktreeAs(own, fwd(own.path), shellWord(fwd(own.path)), member.name) : null;
  const unmergedNow = !shared && own?.reused ? await ctx.board.packCall(member, "unmerged", {}) : null;
  const lockNotHeld = unmergedNow && await ctx.board.packCall(member, "held-merge-lock", {}) == null;
  const lockNotHeldLine = lockNotHeld && own ? CODE_WORDING.lockNotHeldAtJoin(CODE_WORDING.unmergedFact(unmergedNow.branch, unmergedNow.left), ctx.cli, shellWord(own.base), shellWord(member.name)) : null;
  const commands = verifier ? WORDING.verifierCommands(ctx.cli, shellWord(member.name)) : shared ? seatCommands(ctx, member.name) : null;
  const drawing = POSTS_MARKDOWN;
  const waiting = await ctx.board.deliverMentions(member);
  const rosterNow = waiting.full.length ? await ctx.board.roster(member.repo) : roster;
  const head = [`you are ${member.name}, ${member.nick}: @${member.seat} or @${member.nick.replace(/\s+/g, "")} mentions you`, ...composition.lines, ...rosterNow.map((r) => rosterLine(r, rosterNow))];
  const history = joined.entry === "back" || await ctx.board.currentPhase(member.run) !== null ? WORDING.seatHistory(ctx.cli, member.run, member.seat) : null;
  const tail = [...as ? [as] : [], ...guidesAtJoin ? [guidesAtJoin] : [], ...history ? [history] : [], ...lockNotHeldLine ? [lockNotHeldLine] : [], ...commands ?? [], ...drawing ? [drawing] : [], link];
  const statedByJoin = /* @__PURE__ */ new Set(["phase", "pause"]);
  const shown = shownOf({ full: waiting.full.filter((m) => !statedByJoin.has(eventOf(m) ?? "")) });
  const a = answer({ verb: "join", head, shown, tail }, await ctx.situation(member));
  ctx.emitAnswer({ member: member.name, nick: member.nick, roster: rosterNow, composition, ...shared ? { as: member.name, commands } : {}, ...own ? { worktree: own.path, branch: own.branch, as: member.name } : {}, ...lockNotHeldLine ? { lockNotHeld: true } : {}, ...drawing ? { drawing } : {}, link }, a);
}
function joinedSeat(ctx) {
  const seat = ctx.args.flag("--seat");
  return seat ?? fail(`--seat is required
${ctx.verbHelp()}`);
}
var POSTS_MARKDOWN = "posts are markdown, rendered on the board: steps as a list, options as a table, a task or a report in short headed parts, a flow or a structure as a mermaid block; more than one line goes through post --file <path>";
var seatCommands = (ctx, as) => WORDING.seatCommands(ctx.cli, shellWord(as), FOREGROUND_WAIT_MS);
var guidesHere = (p) => discoverGuides(toolRoot(), p.place ?? worktreeOf(process.cwd()));
var parseFile = (ctx, spec) => ({ path: repoRelative(ctx.pathsRoot(), declaredPath(spec)) });
var declaredPath = (file, root = worktreeOf(process.cwd())) => {
  const { abs, missing } = resolveIn(root, file);
  return missing.length && root ? path21.resolve(root, file) : abs;
};

// src/cli/verbs/members/link.ts
init_home();
init_proc();
var relaunchLink = async () => {
  await new Promise((r) => setTimeout(r, 300));
  const child = hiddenSpawn(process.execPath, process.argv.slice(1), { stdio: "inherit" });
  return new Promise((resolve) => child.on("exit", (code) => resolve(code ?? 1)));
};
async function linkVerb(ctx) {
  try {
    const member = { name: ctx.args.flag("--as") ?? "", run: Number(ctx.args.flag("--run")) };
    const stop = await runLink({ dataRoot: DATA_ROOT, member: member.name, run: member.run, binding: bindingOf(member) });
    if (stop.why === "new version") process.exit(await relaunchLink());
    if (stop.why === "pipe taken") console.log(WORDING.linkRunning(member.name));
    if (stop.why === "closed") console.log(WORDING.closed(member.run, WORDING.end(ctx.cli, shellWord(member.name))));
    process.exit(0);
  } catch (e) {
    console.error(`swarm link: ${e.message}`);
    process.exit(1);
  }
}

// src/cli/verbs/log-level.ts
init_home();
init_trace();
async function logLevelVerb(ctx) {
  const word = ctx.args.positional[0];
  if (word !== void 0) {
    if (!TRACE_LEVELS.includes(word)) fail(`log-level: ${word} is none of ${TRACE_LEVELS.join(", ")}`);
    writeTraceLevel(DATA_ROOT, word);
  }
  const level = readTraceLevel(DATA_ROOT);
  ctx.emit({ level, logs: traceRoot(DATA_ROOT) }, `log level ${level}: ${traceRoot(DATA_ROOT)}`);
}

// src/cli/verbs/code/merge-lock.ts
init_events();
init_git();
init_proc();
import fs18 from "node:fs";
import path22 from "node:path";

// src/cli/verbs/code/conflicts.ts
init_git();
var MERGE_TREE_SINCE = [2, 38];
var REBASE_START = /^(?:pull --)?rebase(?: -[a-z]+)? \(start\):/;
function gitHasMergeTree(worktree) {
  const m = (git(worktree, "version") ?? "").match(/(\d+)\.(\d+)/);
  if (!m) return false;
  const [major, minor] = [Number(m[1]), Number(m[2])];
  return major > MERGE_TREE_SINCE[0] || major === MERGE_TREE_SINCE[0] && minor >= MERGE_TREE_SINCE[1];
}
function headReflog(worktree) {
  const r = gitAnswer(worktree, "reflog", "show", "--format=%H%x09%gs", "HEAD");
  if (r.status !== 0) return null;
  return r.stdout.split(/\r?\n/).filter(Boolean).map((line) => {
    const [commit, ...subject] = line.split("	");
    return { commit, subject: subject.join("	") };
  });
}
function headReflogLength(worktree) {
  try {
    return headReflog(worktree)?.length ?? null;
  } catch {
    return null;
  }
}
function conflictsOf(worktree, onto, reflogMark) {
  try {
    if (!gitHasMergeTree(worktree)) return { unknown: "old-git" };
    const reflog = headReflog(worktree);
    if (!reflog || reflog.length < reflogMark) return { unknown: "no-reflog" };
    const start = reflog.slice(0, reflog.length - reflogMark).findIndex((e) => REBASE_START.test(e.subject));
    if (start < 0) return { files: [] };
    const before = reflog[start + 1];
    const target = reflog[start].commit || onto;
    if (!before || !target) return { unknown: "no-reflog" };
    const r = gitAnswer(worktree, "merge-tree", "--write-tree", "--name-only", "--no-messages", "-z", "--end-of-options", before.commit, target);
    if (r.status === 0) return { files: [] };
    if (r.status !== 1) return { unknown: "no-reflog" };
    const [, ...paths] = r.stdout.split("\0").filter(Boolean);
    return { files: [...new Set(paths)] };
  } catch {
    return { unknown: "no-reflog" };
  }
}
var MERGE_CONFLICTS_ENV = "SWARM_MERGE_CONFLICTS";

// src/cli/verbs/code/merge-lock.ts
async function mergeLockVerb(ctx, p) {
  const onto = ctx.args.flag("--onto") ?? (await ctx.runOf(p.run))?.base ?? ctx.need("--onto");
  await madeWorktree(ctx, p, "merge-lock");
  const holding = p.place ? worktreeHolding(p.place, onto) : null;
  if (holding) {
    ctx.exitCode = EXIT.ontoCheckedOut;
    const holder = (await ctx.board.roster(p.repo)).find((r2) => r2.worktree && path22.resolve(r2.worktree).toLowerCase() === path22.resolve(holding).toLowerCase());
    const line = CODE_WORDING.ontoCheckedOutAtMerge(onto, holding, holder?.name ?? null, CODE_WORDING.detach(shellWord(holding)));
    ctx.emit({ member: p.name, granted: false, checkedOutAt: holding, next: line }, line);
    return;
  }
  const ontoRef = p.place && fs18.existsSync(p.place) ? baseRef(p.place, onto) : onto;
  const deliver = !!p.place && !ctx.args.has("--lock-only");
  if (deliver) reportGiven(ctx);
  const piped = deliver && ctx.args.has("--report-stdin") ? reportGiven(ctx) : void 0;
  const reportArgs = piped !== void 0 ? ["--report", piped] : ctx.args.flag("--report-file") !== void 0 ? ["--report-file", path22.resolve(ctx.args.flag("--report-file"))] : ctx.args.flag("--report") !== void 0 ? ["--report", ctx.args.flag("--report")] : [];
  const again = () => CODE_WORDING.mergeLockAgain(ctx.cli, shellWord(onto), piped !== void 0 ? ["--report-stdin"] : reportArgs.map(shellWord), shellWord(p.name));
  const unmergedIn = (wt) => (git(wt, "diff", "--name-only", "--diff-filter=U") ?? "").split("\n").filter(Boolean);
  const rebasingIn = (wt) => ["rebase-merge", "rebase-apply"].some((dir) => {
    const at = git(wt, "rev-parse", "--git-path", dir);
    return !!at && fs18.existsSync(path22.resolve(wt, at));
  });
  const handedBackFile = (wt) => {
    const at = git(wt, "rev-parse", "--git-path", "swarm-handed-back");
    return at ? path22.resolve(wt, at) : null;
  };
  const handedBack = (wt) => {
    try {
      return JSON.parse(fs18.readFileSync(handedBackFile(wt), "utf8"));
    } catch {
      return [];
    }
  };
  const handBack = (wt, files) => {
    const at = handedBackFile(wt);
    if (at) fs18.writeFileSync(at, JSON.stringify([.../* @__PURE__ */ new Set([...handedBack(wt), ...files])]));
  };
  const conflictHandedBack = (wt, files, granted) => {
    handBack(wt, files);
    ctx.exitCode = EXIT.conflict;
    const line = CODE_WORDING.autoConflict(onto, files, again());
    ctx.emit({ member: p.name, granted, merged: false, conflicts: files, next: line }, line);
  };
  if (deliver && p.place && rebasingIn(p.place)) {
    const wt = p.place;
    const open = unmergedIn(wt);
    const marked = open.filter((f) => {
      try {
        return /^(<<<<<<<|>>>>>>>)( |$)/m.test(fs18.readFileSync(path22.join(wt, f), "utf8"));
      } catch {
        return false;
      }
    });
    if (marked.length) {
      ctx.exitCode = EXIT.conflict;
      const line = CODE_WORDING.autoStillConflicted(marked, again());
      ctx.emit({ member: p.name, granted: false, merged: false, conflicts: marked, next: line }, line);
      return;
    }
    if (open.length) hiddenSpawnSync("git", ["add", "-A", "--end-of-options", ...open], { cwd: wt, encoding: "utf8" });
    const on = hiddenSpawnSync("git", ["-c", "core.editor=true", "rebase", "--continue"], { cwd: wt, encoding: "utf8" });
    if (on.status !== 0) {
      const next = unmergedIn(wt);
      if (next.length) {
        conflictHandedBack(wt, next, false);
        return;
      }
      fail(CODE_WORDING.autoRebaseFailed(onto, `${on.stderr ?? ""}${on.stdout ?? ""}`.trim().split("\n").at(-1) ?? "git refused"));
    }
  }
  const changed = p.place ? branchChangedIn(p.place, ontoRef) : [];
  const reflogMark = p.place ? headReflogLength(p.place) ?? void 0 : void 0;
  const heldBefore = deliver ? await packVerb(ctx, p, "held-merge-lock", {}) : null;
  const r = await packVerb(ctx, p, "lock-merge", { onto, reflogMark, ...p.place ? { files: changed } : {} });
  if (deliver && r.granted && p.place) {
    const wt = p.place;
    const out = (line, code, extra = {}) => {
      ctx.exitCode = code;
      ctx.emit({ member: p.name, granted: true, merged: false, ...extra, next: line }, line);
    };
    const freeLock = async () => {
      const freed = await packVerb(ctx, p, "release-merge-lock", {});
      if (freed?.waiters.length) await ctx.board.post(p, CODE_WORDING.autoFreed(freed.waiters, p.name), { kind: "msg" });
    };
    const release = async (line, code) => {
      await freeLock();
      out(line, code);
    };
    const sh = (argv, opts = {}) => hiddenSpawnSync(argv[0], argv.slice(1), { cwd: wt, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, ...opts });
    const rb = sh(["git", "rebase", "--end-of-options", ontoRef]);
    if (rb.status !== 0) {
      const unmerged = unmergedIn(wt);
      if (unmerged.length) {
        await freeLock();
        conflictHandedBack(wt, unmerged, true);
        return;
      }
      if (rebasingIn(wt)) sh(["git", "rebase", "--abort"]);
      await release(CODE_WORDING.autoRebaseFailed(onto, `${rb.stderr ?? ""}${rb.stdout ?? ""}`.trim().split("\n").at(-1) ?? "git refused"), 1);
      return;
    }
    const subjects = (git(wt, "log", "--reverse", "--format=%s", "--end-of-options", `${ontoRef}..HEAD`) ?? "").split("\n").filter(Boolean);
    const unrecorded = !subjects.length && !!heldBefore?.files?.length;
    if (!subjects.length && !unrecorded) {
      await release(CODE_WORDING.autoNothing(onto), 0);
      return;
    }
    const report = reportArgs.length ? reportArgs : ["--report", subjects.length ? `delivered: ${subjects.join("; ")}` : "delivered"];
    const ff = sh(["git", "push", ".", `HEAD:${onto}`]);
    if (ff.status !== 0) {
      await release(CODE_WORDING.autoPushFailed(onto, `${ff.stderr ?? ""}`.trim().split("\n").at(-1) ?? "git refused"), 1);
      return;
    }
    const resolved = { files: handedBack(wt) };
    const sha = git(wt, "rev-parse", "HEAD") ?? fail("merge-lock: no HEAD after the fast-forward");
    const m = hiddenSpawnSync(process.execPath, [...process.execArgv, process.argv[1], "merged", sha, ...report, "--as", p.name, ...ctx.args.has("--json") ? ["--json"] : []], { cwd: wt, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, env: { ...process.env, [MERGE_CONFLICTS_ENV]: JSON.stringify(resolved) } });
    process.stdout.write(m.stdout ?? "");
    process.stderr.write(m.stderr ?? "");
    ctx.exitCode = m.status ?? 1;
    const kept = handedBackFile(wt);
    if (m.status === 0 && kept) fs18.rmSync(kept, { force: true });
    return;
  }
  const unreadAtLock = unreadLine(await ctx.situation(p), "merge-lock");
  ctx.emit({ member: p.name, ...r }, () => {
    if (r.granted) console.log(CODE_WORDING.conflictsInReport);
    if (unreadAtLock) console.log(unreadAtLock);
    console.log(r.granted ? CODE_WORDING.mergeGranted(ctx.cli, shellWord(p.name)) : CODE_WORDING.mergeHeld(r.holder, WORDING.wait(ctx.cli, shellWord(p.name), FOREGROUND_WAIT_MS)));
  });
}

// src/cli/verbs/code/merged.ts
init_git();
async function mergedVerb(ctx, p) {
  refuseWithoutPack(p, "merged");
  const sha = ctx.args.positional[0] ?? fail("merged: which sha?");
  const report = reportGiven(ctx) ?? fail(CODE_WORDING.reportMissing);
  const lock = await packVerb(ctx, p, "held-merge-lock", {});
  const unlocked = ctx.args.flag("--unlocked")?.trim();
  if (!lock && p.pack !== null) {
    if (unlocked === void 0) {
      return fail(CODE_WORDING.mergedWithoutLock(ctx.cli, shellWord((await ctx.runOf(p.run))?.base ?? "<branch>"), shellWord(p.name)));
    }
    if (!p.name.endsWith("/orchestrator")) fail("merged: --unlocked is the orchestrator's alone; take the merge lock: merge-lock --onto <branch>");
    if (!unlocked) fail('merged: --unlocked "<why>" says why the merge skipped the lock');
  }
  if (lock?.onto && p.place && !git(p.place, "rev-parse", "--verify", "-q", "--end-of-options", `${sha}^{commit}`))
    fail(`merged: ${sha} is no commit git knows in ${fwd(p.place)}; give the sha you pushed onto ${lock.onto}: git -C ${fwd(p.place)} rev-parse --short HEAD`);
  if (lock?.onto && p.place && gitAnswer(p.place, "merge-base", "--is-ancestor", "--end-of-options", sha, lock.onto).status !== 0)
    fail(`merged: ${sha} is not on ${lock.onto}; fast-forward it first: git -C ${fwd(p.place)} push . HEAD:${lock.onto}, then merged again`);
  const handed = process.env[MERGE_CONFLICTS_ENV];
  const conflicts = handed ? JSON.parse(handed) : p.place && lock && lock.reflogMark !== null ? conflictsOf(p.place, lock.onto ?? "", lock.reflogMark) : void 0;
  const files = lock ? lock.files ?? await ctx.board.heldBy(p) : commitChanged(p.place ?? ctx.pathsRoot(), sha);
  const sharers = await packVerb(ctx, p, "merged", { sha, files, conflicts });
  const reported = report === "-" ? null : await ctx.board.post(p, `@orchestrator merged ${sha}: ${report}`, { kind: "msg" });
  if (!lock && unlocked) await ctx.board.post(p, `merged ${sha} without the merge lock: ${unlocked}`, { kind: "msg" });
  const ended = new Set(await ctx.board.endedMembers(p.repo));
  const tell = sharers.filter((o) => !ended.has(o.member)).map((o) => CODE_WORDING.tellResolved(o.path, o.member));
  const after = await ctx.situation(p);
  const endTurn = (reported ? owesNothingLine(after) : null) ?? unreadLine(after, "merged");
  ctx.emit({ member: p.name, sha, files, tell, ...reported ? { reported: reported.seq } : {}, ...endTurn ? { next: endTurn } : {} }, () => {
    console.log(`merged ${sha}: lock released${reported ? `; reported as #${reported.seq}` : ""}`);
    for (const line of tell) console.log(line);
    if (endTurn) console.log(endTurn);
  });
}

// src/cli/verbs/run/open.ts
init_kinds();
init_stall();
init_home2();
init_home();
import fs19 from "node:fs";
import path23 from "node:path";
init_git();
async function openVerb(ctx) {
  const { kind, group } = openKindAndGroup(ctx);
  const seatsFile = ctx.args.flag("--seats") ?? fail(`open: --seats <file.json> is required
${ctx.verbHelp()}`);
  const rawStall = ctx.args.flag("--stall-ms");
  const stallMs = rawStall === void 0 ? void 0 : Number(rawStall);
  if (stallMs !== void 0 && !(Number.isInteger(stallMs) && stallMs > 0)) fail(`--stall-ms takes a positive whole number of ms, got ${rawStall}`);
  const stallClamped = stallMs !== void 0 && stallMs < stallMsFloor() ? WORDING.stallClamped(stallMs, stallMsFloor()) : null;
  const protocol = ctx.args.flag("--protocol");
  const rawAuthority = ctx.args.flag("--authority");
  const authority = rawAuthority === void 0 ? [] : rawAuthority.split(",").map((role) => role.trim()).filter(Boolean);
  const badRole = authority.find((role) => !/^[a-z0-9][a-z0-9-]*$/.test(role));
  if (badRole !== void 0) fail(`--authority takes roles in lower case, digits and dashes, comma-separated (architect,tech-lead), got ${badRole}`);
  if (protocol !== void 0 && !/^[a-z0-9][a-z0-9-]*$/.test(protocol)) fail(`--protocol takes a name in lower case, digits and dashes (build-verify), got ${protocol}`);
  const home = boardHome({ toolRoot: toolRoot(), cwd: process.cwd() });
  if (!home.found && home.launcher)
    fail(
      `open: no aiview project covers ${process.cwd()}, so the run's board would show nowhere. Declare it, then open again:
  ${WORDING.aiviewProjectAdd(HOME_OVERRIDE ? `SWARMSTORM_HOME=${shellWord(fwd(HOME_OVERRIDE))} ` : "", shellWord(fwd(home.launcher)), shellWord(fwd(process.cwd())))}`
    );
  const openRepo = repoOf2(process.cwd());
  const sameGroup = (await ctx.board.runs()).find((r) => r.repo === openRepo && r.group === group);
  if (sameGroup) fail(WORDING.groupAlreadyOpen(group, sameGroup.id, ctx.cli));
  const title = ctx.need("--title");
  const seats = readSeats(seatsFile);
  let began = false;
  try {
    await openAndAnswer();
  } catch (err) {
    if (!began) throw err;
    const undone = await undoOpen(ctx, openRepo, group, err instanceof Error ? err.message : String(err));
    if (undone === null) throw err;
    fail(undone);
  }
  async function openAndAnswer() {
    began = true;
    const run2 = await ctx.board.openRun({
      repo: openRepo,
      kind,
      group,
      title,
      link: ctx.args.flag("--link") ?? null,
      seats,
      ...stallMs !== void 0 ? { stallMs: Math.max(stallMs, stallMsFloor()) } : {},
      ...protocol !== void 0 ? { protocol } : {},
      authority,
      // what a code run's worktrees branch from and merge into: --onto, else the checkout's branch
      base: ctx.args.flag("--onto") ?? baseAt(process.cwd())
    });
    const link = ctx.startLinkLine({ name: `${run2.group}/orchestrator`, run: run2.id });
    const doc = registerBoard({ home, cwd: process.cwd(), repo: run2.repo });
    const next = firstPhaseLine(run2.kind, protocol ?? null, ctx.cli, shellWord(`${run2.group}/orchestrator`));
    const orchestrators = orchestratorsLines(await ctx.board.runs(), ctx.cli, writeOrchestratorSeats, run2.id);
    const seatIds = run2.seats.map((s) => s.id);
    const seatsJoin = seatIds.length ? WORDING.seatsJoin(seatIds, WORDING.seatJoin(ctx.cli, run2.id, shellWord(run2.group), shellWord("waiting for a task"))) : null;
    const holding = profileOf(run2.kind).member === "worker" && run2.base ? worktreeHolding(process.cwd(), run2.base) : null;
    const detachLine = holding ? CODE_WORDING.ontoCheckedOutAtOpen(run2.base, holding, CODE_WORDING.detach(shellWord(holding))) : null;
    const lines = (url) => [String(run2.id), stallClamped, url, link, seatsJoin, detachLine, ...orchestrators, next].filter((l) => l !== null).join("\n");
    if (!doc.registered) {
      console.error(`swarm: ${doc.reason}: the run is open; its board is read in aiview once aiview is installed and knows this project`);
      ctx.emit({ run: run2.id, repo: run2.repo, kind: run2.kind, group: run2.group, plan: run2.plan, url: null, link, orchestrators, ...next ? { next } : {} }, lines(null));
      return;
    }
    const runUrl = WORDING.runBoardUrl(doc.url, run2.id);
    ctx.emit({ run: run2.id, repo: run2.repo, kind: run2.kind, group: run2.group, plan: run2.plan, url: runUrl, link, orchestrators, ...next ? { next } : {} }, lines(runUrl));
  }
}
function openKindAndGroup(ctx) {
  const raw = ctx.args.flag("--kind") ?? "plan";
  let kind;
  try {
    kind = profileOf(raw).kind;
  } catch (e) {
    return fail(`open: ${e.message}`);
  }
  const plan = ctx.args.flag("--plan");
  if (plan !== void 0 && kind !== "plan") fail(`open: --plan means --kind plan; a ${kind} run takes --group <slug>`);
  const group = ctx.args.flag("--group") ?? plan ?? fail(`open: --group <slug> is required (or --plan <slug> for a plan run)
${ctx.verbHelp()}`);
  return { kind, group };
}
var seatsFail = (what) => fail(`${what}
e.g. a seats file: [{"id": "w1", "role": "builder", "blockers": []}, {"id": "v1", "role": "verifier", "blockers": []}]`);
function readSeats(file) {
  let raw;
  try {
    raw = JSON.parse(fs19.readFileSync(path23.resolve(file), "utf8"));
  } catch (e) {
    return seatsFail(`cannot read seats from ${file}: ${e.message}`);
  }
  const list = Array.isArray(raw) ? raw : raw.seats;
  if (!Array.isArray(list)) return seatsFail(`${file}: expected an array of {id, role, area, blockers}`);
  return list.map((s) => {
    if (typeof s.id !== "string") seatsFail(`${file}: a seat without an id`);
    if ("title" in s) seatsFail(`${file}: unknown field title in ${s.id}; a seat has id, role, area`);
    if ("transcript" in s) seatsFail(`${file}: unknown field transcript in ${s.id}`);
    return {
      id: String(s.id),
      ...typeof s.role === "string" && s.role ? { role: s.role } : {},
      ...typeof s.area === "string" && s.area ? { area: s.area } : {},
      blockers: Array.isArray(s.blockers) ? s.blockers.map(String) : [],
      link: typeof s.link === "string" && s.link ? s.link : null
    };
  });
}
async function undoOpen(ctx, repo, group, why) {
  try {
    ctx.board.close();
    ctx.board = await connectBoard({ dataRoot: DATA_ROOT });
    const begun = (await ctx.board.runs()).find((r) => r.repo === repo && r.group === group);
    if (!begun) return null;
    ctx.board.close();
    ctx.board = await connectDirectBoard(DATA_ROOT, { name: `${group}/orchestrator`, run: begun.id });
    await ctx.board.closeRun(begun.id);
    return WORDING.openFailedUndone(why, begun.id);
  } catch {
    return WORDING.openFailedLeft(why, group, ctx.cli);
  }
}

// src/cli/verbs/run/pause.ts
async function pauseVerb(ctx, p) {
  const person = ctx.verb === "pause" && ctx.args.has("--person") ? ctx.args.flag("--person") ?? ctx.args.positional.join(" ") : void 0;
  const text = person ?? ctx.args.positional.join(" ");
  const cli = ctx.cli;
  if (ctx.verb === "pause") {
    const m2 = await ctx.board.pause(p, text, person !== void 0 ? { person: true } : void 0);
    const next2 = WORDING.pausedAll(m2.run, person !== void 0 ? text : null, cli, shellWord(p.name));
    const holder = (await mergeLocksHeld(ctx)).find((l) => l.holder.startsWith(`${p.plan}/`))?.holder ?? null;
    const merging = holder ? CODE_WORDING.pauseLockHolder(holder) : null;
    ctx.emit({ seq: m2.seq, run: m2.run, paused: true, person: person !== void 0, ...holder ? { merging: holder } : {}, next: next2 }, () => {
      console.log(seqLine(m2));
      if (merging) console.log(merging);
      console.log(next2);
    });
    return;
  }
  const m = await ctx.board.resume(p, text);
  const next = WORDING.resumed(m.run, m.held.length, cli, shellWord(p.name));
  ctx.emit({ seq: m.seq, run: m.run, paused: false, held: m.held, next }, () => {
    console.log(seqLine(m));
    for (const line of m.held) console.log(line);
    console.log(next);
  });
}

// src/cli/verbs/phases/phase.ts
async function phaseVerb(ctx, p) {
  const [name, ...said] = ctx.args.positional;
  if (!name) fail(`phase: which phase?
${ctx.verbHelp()}`);
  if (!phaseKind(name)) fail(WORDING.phaseNoKind(name));
  const text = said.join(" ") || fail(`phase ${name}: what does it ask?`);
  const watch = ctx.args.list("--watch");
  const only = ctx.args.list("--for");
  if (ctx.args.has("--for") && !only.length) fail(WORDING.phaseForEmpty(name));
  if (!ctx.args.has("--confirm") && p.seat === "orchestrator") {
    const flags = (only.length ? ` --for ${only.join(",")}` : "") + (watch.length ? ` --watch ${watch.join(",")}` : "");
    fail(phaseStep(name, WORDING.phaseConfirm(ctx.cli, shellWord(name), shellWord(text), flags, shellWord(p.name))));
  }
  const previous = (await ctx.board.currentPhase(p.run))?.name ?? null;
  const m = await ctx.board.phase(p, name, text, watch.length || only.length ? { ...watch.length ? { watch } : {}, ...only.length ? { for: only } : {} } : void 0);
  const stillOwed = previous !== null && m.stillOwed.length ? WORDING.phaseStillOwed(previous, m.stillOwed) : null;
  const cli = ctx.cli;
  const next = WORDING.phaseOpened(name, WORDING.phaseFor(only), WORDING.phaseHeard(watch), cli, shellWord(p.name), m.run);
  const brief = WORDING.briefThePerson;
  const pausedNow = (await ctx.board.runs()).find((r) => r.id === m.run)?.paused != null;
  const opened = await ctx.board.phaseProgress(m.run);
  const idleEnded = (opened?.idleEnded ?? []).map((s) => WORDING.seatIdleEnded(s.slice(s.lastIndexOf("/") + 1)));
  const seatOf3 = (member) => member.slice(member.lastIndexOf("/") + 1);
  const lostLines = (opened?.gone ?? []).map((member) => WORDING.phaseLostMember(member, WORDING.lostMove(cli, shellWord(seatOf3(member)), shellWord(p.name))));
  const pausedLine2 = pausedNow ? WORDING.phaseOpenedPaused(name, m.run) : null;
  const circling = circlingLine(m.earlier, name);
  ctx.emit({ seq: m.seq, run: m.run, phase: name, brief, idleEnded, stillOwed: m.stillOwed, lost: lostLines, next, ...circling ? { circling } : {}, ...pausedLine2 ? { paused: pausedLine2 } : {} }, () => {
    console.log(seqLine(m));
    if (pausedLine2) console.log(pausedLine2);
    if (stillOwed) console.log(stillOwed);
    for (const line of lostLines) console.log(line);
    for (const line of idleEnded) console.log(line);
    console.log(brief);
    if (circling) console.log(circling);
    console.log(next);
  });
}

// src/cli/verbs/phases/phases.ts
async function phasesVerb(ctx) {
  const run2 = await ctx.readRun("phases");
  const list = await ctx.board.phases(ctx.projectRepo(), run2);
  ctx.emit({ run: run2, phases: list }, () => {
    if (!list.length) console.log(`run ${run2}: no phase opened yet`);
    for (const o of list)
      console.log(`#${o.seq}  ${o.name}  opened ${shortAt(o.at)}  ${o.posts} post${o.posts === 1 ? "" : "s"}${o.urgent ? `  ${o.urgent} urgent` : ""}${o.done === null ? "" : `  ${o.done} done`}${o.current ? "  (current)" : ""}`);
  });
}

// src/cli/verbs/conversation/post.ts
import fs20 from "node:fs";
init_mentions();
init_place();
async function postVerb(ctx, p) {
  const file = ctx.args.flag("--file");
  const body = (file ? fs20.readFileSync(file, "utf8").trim() : ctx.args.positional.join(" ")) || fail(`${ctx.verb}: nothing to say`);
  const urgent = ctx.args.has("--urgent");
  if (urgent && ctx.verb !== "post") fail("--urgent is for post");
  if (ctx.verb !== "agree" && ctx.args.has("--with")) fail("--with is for agree");
  if (urgent && p.seat !== "orchestrator") fail("--urgent is the orchestrator's: it wakes every waiter of the run, even in a pause; ask @orchestrator on the thread instead");
  const after = ctx.args.flags("--after").flatMap((w) => w.split(",")).filter(Boolean);
  const task = ctx.args.has("--task") || after.length > 0;
  if (task && ctx.verb !== "post") fail("--task and --after are for post");
  if (task && urgent) fail("--task: a task is a plain post, never --urgent");
  const m = await ctx.board.post(p, body, {
    ...task ? { task: true, after } : {},
    about: aboutArg(ctx),
    kind: ctx.verb === "agree" ? "agreement" : urgent ? "urgent" : "msg",
    // every --with counts, each a seat or a comma list of seats (S5)
    ...ctx.verb === "agree" && ctx.args.has("--with") ? { with: ctx.args.flags("--with").flatMap((w) => w.split(",")) } : {}
  });
  const unmatched = await unmatchedLines(ctx, p, body);
  const named = p.seat === "orchestrator" && m.mentions?.length ? (await ctx.board.roster(p.repo)).filter((r) => r.name !== p.name && mentionReaches(m.mentions, r.name)) : [];
  const unreached = unreachedMentionLines(named);
  const lostNamed = named.filter((r) => r.badge?.name === "lost" && !(unreached.length && r.state === "lost")).map((r) => r.name);
  const lostMentioned = [...lostMentionLines(lostNamed, ctx.cli, shellWord(p.name)), ...unreached];
  const json = { seq: m.seq, mentions: m.mentions, run: m.run, ...unmatched.length ? { unmatched } : {}, ...lostMentioned.length ? { lost: lostMentioned } : {} };
  const human = [
    seqLine(m),
    // posting is claiming (D7)
    ...unmatched,
    ...lostMentioned,
    ...ctx.verb === "agree" && m.mentions?.length ? [WORDING.agreeParties(p.name, m.mentions)] : [],
    ...taskHintLines({ orchestrator: p.seat === "orchestrator", plain: ctx.verb === "post" && !urgent, task, mentions: m.mentions ?? [], group: p.plan })
  ];
  await ctx.emitHeard(p, json, human);
}
async function unmatchedLines(ctx, p, body) {
  const roster = await ctx.board.roster(p.repo);
  const members = roster.filter((r) => r.seat !== "orchestrator");
  const plans = [...new Set(roster.map((r) => r.plan))];
  const names = new Map(members.map((r) => [nameHandle(r.nick), r.name]));
  const nickOf = new Map(members.map((r) => [r.name, r.nick.replace(/\s+/g, "")]));
  const ended = new Set(await ctx.board.endedMembers(p.repo));
  const declared = new Set((await ctx.board.runs()).filter((r) => r.repo === p.repo).flatMap((r) => r.seats.map((s) => `${r.group}/${s.id}`)));
  return unmatchedMentions(body, p.plan, plans, names).map(({ name, closest }) => {
    const member = name.includes("/") ? name : `${p.plan}/${name}`;
    if (ended.has(member)) return WORDING.mentionEnded(name);
    if (declared.has(member)) return WORDING.mentionNotJoined(name);
    return WORDING.mentionNobody(name, closest.map((c) => nickOf.has(c) ? `@${c} or @${nickOf.get(c)}` : `@${c}`));
  });
}
function aboutArg(ctx) {
  const about = ctx.args.flag("--about");
  if (about === void 0 || !/[\/]/.test(about)) return about;
  const { abs, missing } = resolveIn(ctx.pathsRoot(), about, { create: ctx.args.has("--new") });
  if (missing.length) fail(`no such file: ${missing.join(" nor ")}; pass --new if you are creating it (--about takes a file not yet on disk with --new)`);
  return repoRelative(ctx.pathsRoot(), abs);
}

// src/cli/verbs/conversation/read.ts
async function readVerb(ctx) {
  const seq = Number(String(ctx.args.positional[0] ?? "").replace(/^#/, ""));
  if (!Number.isInteger(seq) || seq <= 0) fail(`read: which post? read <seq>, the number thread prints
${ctx.verbHelp()}`);
  const m = await ctx.board.message(ctx.projectRepo(), seq) ?? fail(WORDING.noPost(seq));
  ctx.emit(m, () => {
    console.log(`#${m.seq} ${m.at}  ${m.from}${m.mentions.length ? ` \u2192 ${m.mentions.join(", ")}` : ""}${m.about ? `  [${m.about}]` : ""}${m.kind === "msg" ? "" : `  (${m.event ?? m.kind})`}  run ${m.run}`);
    console.log(m.body);
  });
}

// src/cli/verbs/members/roster.ts
async function rosterVerb(ctx, _asker) {
  const repo = ctx.projectRepo();
  const roster = await ctx.board.roster(repo);
  const runs = new Map((await ctx.board.runs()).filter((r) => r.repo === repo).map((r) => [r.id, r]));
  const progress = new Map(await Promise.all([...runs.keys()].map(async (id) => [id, await ctx.board.phaseProgress(id)])));
  const merge = (await mergeLocksHeld(ctx)).filter((m) => m.project === repo);
  const mergeHeld = merge.map((m) => ({ name: "merge", member: m.holder, run: roster.find((r) => r.name === m.holder)?.run ?? 0, since: m.since, note: null, waiters: m.waiters }));
  const compositions = new Map(await Promise.all([...runs.keys()].map(async (id) => [id, await ctx.board.composition(id)])));
  ctx.emit({ repo, roster, compositions: [...compositions.values()], runs: [...runs.values()].map((r) => ({ run: r.id, title: r.title, authority: r.authority, phase: r.phase, progress: progress.get(r.id) ?? null })), locks: mergeHeld, mergeLocks: merge }, () => {
    const projectName = projectNameOf();
    for (const m of merge) console.log(`lock ${CODE_WORDING.mergeLockLine(projectName(m.project), m.holder, m.since, m.waiters)}`);
    if (!runs.size) console.log(WORDING.noRunIn(projectName(repo)));
    let shown = null;
    for (const r of roster) {
      const run2 = runs.get(r.run);
      if (run2 && r.run !== shown) console.log(`run ${run2.id}  ${run2.title}${WORDING.authorityShown(run2.authority)}${phaseSuffix(run2.phase, progress.get(run2.id) ?? null)}${WORDING.runPausedShown(run2.paused, run2.pausedPerson)}`);
      shown = r.run;
      console.log(rosterLine(r, roster, true));
      if (roster.filter((x) => x.run === r.run).at(-1) === r) for (const l of compositions.get(r.run)?.lines ?? []) console.log(`  seat ${l}`);
    }
  });
}

// src/cli/verbs/run/seat.ts
async function seatVerb(ctx) {
  if (ctx.args.positional[0] === "add") {
    const id = ctx.args.positional[1] ?? fail(`seat add: which id?
${ctx.verbHelp()}`);
    const run2 = ctx.runArg();
    await ctx.orchestratorOf("seat add", run2, (as) => WORDING.seatAdd(ctx.cli, shellWord(id), run2, as));
    const role = ctx.args.flag("--role");
    const area = ctx.args.flag("--area");
    const added = await ctx.board.addSeat(run2, {
      id,
      ...role ? { role } : {},
      ...area ? { area } : {},
      blockers: ctx.args.list("--blockers"),
      link: ctx.args.flag("--link") ?? null
    });
    ctx.emit({ run: run2, seat: added }, `${id} added`);
    return;
  }
  fail(`seat: add <id>, the one thing it does
${ctx.verbHelp()}`);
}

// src/cli/verbs/serve.ts
init_home();
async function serveVerb(ctx) {
  const { startBoardServer: startBoardServer2, stopBoardServer: stopBoardServer2, onBoardServerClosed: onBoardServerClosed2 } = await Promise.resolve().then(() => (init_server(), server_exports));
  if (ctx.args.positional[0] === "stop") process.exit(await stopBoardServer2(DATA_ROOT) ? 0 : 1);
  const server = await startBoardServer2({ dataRoot: DATA_ROOT });
  onBoardServerClosed2(DATA_ROOT, () => process.exit(0));
  console.log(server.url);
}

// src/cli/verbs/run/status.ts
init_home2();
init_home();
async function statusVerb(ctx) {
  const runs = await ctx.board.runs();
  const membersOf = async (r) => (await ctx.board.roster(r.repo)).filter((m) => m.run === r.id).map((m) => ({ name: m.name, nick: m.nick, worktree: m.worktree, state: m.state, activity: m.activity, context: m.context, progressAt: m.progressAt, aliveAt: m.aliveAt, files: m.held }));
  const cli = ctx.cli;
  const open = await Promise.all(
    runs.map(async (r) => {
      const lastActivity = await ctx.board.lastActivity(r.id);
      return { run: r.id, kind: r.kind, protocol: r.protocol ?? null, authority: r.authority, group: r.plan, title: r.title, phase: r.phase, progress: await ctx.board.phaseProgress(r.id), members: await membersOf(r), lastActivity };
    })
  );
  const merge = await mergeLocksHeld(ctx);
  const orchestrators = orchestratorsLines(runs, cli, writeOrchestratorSeats);
  ctx.emit({ home: DATA_ROOT, sqlite: SQLITE_PATH, runs: runs.length, open, mergeLocks: merge, orchestrators }, () => {
    console.log(`home    ${DATA_ROOT}`);
    console.log(`sqlite  ${SQLITE_PATH}`);
    const projectName = projectNameOf();
    for (const m of merge) console.log(`lock    ${CODE_WORDING.mergeLockLine(projectName(m.project), m.holder, m.since, m.waiters)}`);
    if (!runs.length) console.log("no open run");
    for (const [i, r] of runs.entries()) {
      console.log(`run ${r.id}  ${r.kind}  ${r.plan}  ${r.title}${WORDING.authorityShown(r.authority)}${phaseSuffix(r.phase, open[i].progress)}${WORDING.runPausedShown(r.paused, r.pausedPerson)}  ${projectName(r.repo)}`);
      for (const s of r.seats) console.log(`  ${s.id} ${WORDING.seatState(s.state)}${s.role ? `  ${s.role}` : ""}${s.blockers.length ? `  blocked by ${s.blockers.join(", ")}` : ""}`);
      for (const m of open[i].members) {
        const files = heldLine(m.files);
        console.log(`  ${m.name}  ${stateAndContextLine(m, true)}${files ? `  files: ${files}` : ""}`);
      }
    }
    for (const line of orchestrators) console.log(line);
  });
}

// src/cli/verbs/conversation/thread.ts
var THREAD_EXCERPT = 100;
async function threadVerb(ctx) {
  const run2 = await ctx.readRun("thread");
  const q = {
    phase: ctx.args.flag("--phase"),
    from: ctx.seqFlag("--from"),
    before: ctx.seqFlag("--before"),
    limit: ctx.seqFlag("--limit"),
    by: ctx.args.flag("--by"),
    to: ctx.args.flag("--to"),
    with: ctx.args.flag("--with"),
    about: ctx.args.flag("--about"),
    events: ctx.args.has("--events")
  };
  const page = await ctx.board.thread(ctx.projectRepo(), run2, q);
  const cli = ctx.cli;
  const words = [
    `--run ${run2}`,
    `--phase ${page.phase?.name ?? "all"}`,
    ...["--by", "--to", "--with", "--about", "--limit"].flatMap((f) => ctx.args.flag(f) === void 0 ? [] : [`${f} ${shellWord(ctx.args.flag(f))}`]),
    ...q.events ? ["--events"] : []
  ].join(" ");
  ctx.emit(page, () => {
    console.log(`run ${run2}  ${page.title}  \xB7  ${page.phase ? `phase ${page.phase.name} from #${page.phase.seq}` : "the whole run"}  \xB7  ${page.posts.length} of ${page.matched} post${page.matched === 1 ? "" : "s"}`);
    if (!page.posts.length) console.log(WORDING.threadNone);
    const group = `${page.group}/`;
    const short2 = (n) => n === `${group}*` ? "all" : n.startsWith(group) ? n.slice(group.length) : n;
    for (const m of page.posts) {
      const to = m.mentions.length ? ` \u2192 ${m.mentions.map(short2).join(",")}` : "";
      const tag = m.kind === "agreement" ? "agree: " : m.kind === "urgent" ? "URGENT: " : m.kind === "event" ? `(${m.event ?? "event"}) ` : "";
      const text = m.body.replace(/\s+/g, " ").trim();
      console.log(`#${m.seq} ${shortAt(m.at)}  ${short2(m.from)}${to}${m.about ? ` [${m.about}]` : ""}  ${tag}${text.length > THREAD_EXCERPT ? `${text.slice(0, THREAD_EXCERPT)}\u2026` : text}`);
    }
    if (page.earlier !== null) console.log(WORDING.threadEarlier(cli, words, page.earlier));
    if (page.later !== null) console.log(WORDING.threadLater(cli, words, page.later));
    if (page.posts.length) console.log(WORDING.readPost(cli));
  });
}

// src/cli/verbs/conversation/wait.ts
init_events();
async function waitVerb(ctx, p) {
  const raw = ctx.args.flag("--timeout");
  const timeout = raw === void 0 ? void 0 : Number(raw);
  if (timeout !== void 0 && !(timeout >= 0)) ctx.usageError(`--timeout takes milliseconds, got ${raw}`, "wait [--mentions] [--timeout <ms>] --as <member>", `wait --mentions --timeout ${FOREGROUND_WAIT_MS} --as ${ctx.asWord()}`);
  const mentionsOnly = ctx.args.has("--mentions");
  const timeoutMs = timeout ?? (foregroundBound(await ctx.situation(p)) ? FOREGROUND_WAIT_MS : void 0);
  const delivered = await ctx.board.wait(p, { timeoutMs, mentionsOnly });
  if (delivered.ended) {
    ctx.emit(delivered, WORDING.ended(p.run));
    return;
  }
  const d = withNext(ctx, p, delivered, (await ctx.situation(p)).pauseStep ?? null);
  if (await ctx.answeredGate(p, true)) return;
  if (d.superseded) {
    ctx.emit(d, answer({ verb: "wait", outcome: "superseded" }, await ctx.situation(p)).lines[0]);
    return;
  }
  const { again, foreground: foregroundAgain } = WORDING.waitAgain(ctx.cli, { mentions: mentionsOnly, as: ctx.args.flag("--as") ? shellWord(ctx.args.flag("--as")) : void 0, timeout: raw, json: ctx.asJson });
  if (!d.full.length) {
    const ended = (await ctx.board.participant(p.name))?.ended ?? true;
    if (ended) {
      ctx.emit(d, answer({ verb: "wait", outcome: "ended" }, await ctx.situation(p)).lines[0]);
      return;
    }
    const idle = mentionsOnly && await ctx.board.idle(p);
    const a2 = answer({ verb: "wait", outcome: "empty", idle, again, foregroundAgain }, await ctx.situation(p));
    ctx.emit({ ...d, ...idle ? { idle: true } : {}, next: a2.next }, a2.next);
    return;
  }
  const phaseEvent = d.full.some((m) => eventOf(m) === "phase");
  const a = answer({ verb: "wait", outcome: "woke", again, foregroundAgain, phaseEvent, mentionsOnly, shown: shownOf(d) }, await ctx.situation(p, true));
  ctx.emit({ phase: a.phase, next: a.next, ...d, ...a.lines.includes(WORDING.delivered) ? { delivered: WORDING.delivered } : {} }, () => {
    for (const l of a.lines) console.log(l);
  });
}
var withNext = (ctx, me, d, pausedMerging) => ({
  ...d,
  full: d.full.map((m) => {
    const line = pausedMerging && eventOf(m) === "pause" ? pausedMerging : eventStep(m, me, ctx.cli);
    return line ? { ...m, endorse: line } : m;
  })
});

// src/cli/verbs/code/worktree.ts
async function worktreeVerb(ctx) {
  if (ctx.args.positional[0] !== "prune") fail(`worktree: the one subcommand is prune
${ctx.verbHelp()}`);
  const repos = (await ctx.board.runs()).map((r) => r.repo);
  const out = await ctx.board.packCall(null, "prune", { repos }) ?? [];
  const kept = out.filter((o) => !o.removed);
  ctx.emit({ removed: out.filter((o) => o.removed).map((o) => o.worktree), kept }, () => {
    console.log(`${out.length - kept.length} worktree${out.length - kept.length === 1 ? "" : "s"} removed (branches kept)`);
    for (const k of kept) console.log(`kept ${k.worktree}: ${k.why}`);
  });
}

// src/cli/verbs/index.ts
var VERBS = [
  { names: ["open"], server: "board", help: "core", who: "anyone", run: openVerb },
  { names: ["seat"], server: "board", help: "core", who: "anyone", run: seatVerb },
  { names: ["phase"], server: "board", help: "core", who: "caller", run: phaseVerb },
  { names: ["pause", "resume"], server: "board", help: "core", who: "caller", run: pauseVerb },
  { names: ["done"], server: "board", help: "core", who: "member", run: doneVerb },
  // its refusal of the orchestrators board comes before the orchestrator check, so it is the handler's
  { names: ["close"], server: "board", help: "core", who: "anyone", run: closeVerb },
  { names: ["reopen"], server: "board", help: "core", who: "anyone", run: reopenVerb },
  { names: ["join"], server: "board", help: "core", who: "anyone", run: joinVerb },
  { names: ["doing"], server: "board", help: "core", who: "member", refusedPaused: true, run: doingVerb },
  { names: ["post", "agree"], server: "board", help: "core", who: "member", run: postVerb },
  { names: ["endorse"], server: "board", help: "core", who: "member", run: endorseVerb },
  { names: ["wait"], server: "board", help: "core", who: "listener", run: waitVerb },
  { names: ["roster"], server: "board", help: "core", who: "member-if-as", run: rosterVerb },
  { names: ["phases"], server: "board", help: "core", who: "anyone", run: phasesVerb },
  { names: ["thread"], server: "board", help: "core", who: "anyone", run: threadVerb },
  { names: ["read"], server: "board", help: "core", who: "anyone", run: readVerb },
  { names: ["end"], server: "board", help: "core", who: "caller", run: endVerb },
  { names: ["log-level"], server: "none", help: "core", who: "anyone", run: logLevelVerb },
  { names: ["status"], server: "board", help: "core", who: "anyone", run: statusVerb },
  { names: ["merge-lock"], server: "board", help: "code", who: "member", refusedPaused: true, run: mergeLockVerb },
  { names: ["merged"], server: "board", help: "code", who: "member", run: mergedVerb },
  { names: ["worktree"], server: "board", help: "code", who: "anyone", run: worktreeVerb },
  { names: ["serve"], server: "self", help: "hidden", who: "anyone", run: serveVerb },
  { names: ["link"], server: "self", help: "hidden", who: "anyone", run: linkVerb }
];

// src/cli/index.ts
process.exitCode = await dispatch(process.argv.slice(2), VERBS);
