// Finding and reading a member's transcript (link/transcripts.ts): one case per S14 criterion,
// against fixture sessions under SWARM_TRANSCRIPTS_ROOT.
import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { locate, newSearch, observe } from "../src/link/transcripts.ts";
import { commandFacts } from "../src/link/shell.ts";
import { claudeCode } from "../src/link/harness/claude-code.ts";
import { bashCall, jsonl, prompt, textLine, toolCall, toolResult, writeMain, writeSubagent } from "./fixtures/transcripts.ts";

const SESSION = "11111111-aaaa-bbbb-cccc-000000000001";
const OTHER = "22222222-aaaa-bbbb-cccc-000000000002";
const PROJECT = "C--repos-one";
let root: string;
let env: NodeJS.ProcessEnv;

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "swarm-transcripts-"));
  env = { CLAUDE_CODE_SESSION_ID: SESSION, SWARM_TRANSCRIPTS_ROOT: root };
});
afterEach(() => fs.rmSync(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }));

const join = (seat: string, run = 68) => ({ verb: "join" as const, run, seat });

test("locate finds the subagent whose Bash ran join, flags in any order, quoted or not, ended by ; && or the end", () => {
  const forms = [
    `node swarm.mjs join --run 68 --seat S11 --doing "x"`,
    `$S join --seat 'S11' --run "68"; echo hi`,
    `node /p/swarm.mjs join --doing y --seat=S11 --run=68&& git status`,
    `swarm join --run 68 --seat S11`,
  ];
  forms.forEach((command, i) => {
    const r = fs.mkdtempSync(path.join(os.tmpdir(), "swarm-transcripts-form-"));
    try {
      const file = writeSubagent(r, PROJECT, SESSION, `a${i}`, [prompt("brief"), bashCall(command)], {});
      assert.equal(locate(join("S11"), { ...env, SWARM_TRANSCRIPTS_ROOT: r }), file, command);
    } finally {
      fs.rmSync(r, { recursive: true, force: true });
    }
  });
});

test("locate finds the main transcript for open with that group", () => {
  const file = writeMain(root, PROJECT, SESSION, [bashCall(`node swarm.mjs open --group swarm-link --kind plan`)]);
  assert.equal(locate({ verb: "open", group: "swarm-link" }, env), file);
});

test("an orchestrator that took the run over, and never ran open, is found by the link it started; before the one that opened it", () => {
  const orchestrator = { verb: "open" as const, group: "g", run: 68 };
  const opener = writeMain(root, PROJECT, SESSION, [bashCall("swarm open --group g --kind task")]);
  assert.equal(locate(orchestrator, env), opener);
  writeSubagent(root, PROJECT, SESSION, "worker", [bashCall("swarm link --run 68 --as g/w1")], {});
  writeSubagent(root, PROJECT, SESSION, "otherRun", [bashCall("swarm link --run 67 --as g/orchestrator")], {});
  assert.equal(locate(orchestrator, env), opener);
  const taker = writeSubagent(root, PROJECT, SESSION, "taker", [bashCall("node /p/swarmstorm.mjs swarm link --run 68 --as g/orchestrator")], {}, 1_700_000_000);
  assert.equal(locate(orchestrator, env), taker);
});

test("a search that found nothing reads only what was appended since; a truncated file is read again", (t) => {
  const file = writeSubagent(root, PROJECT, SESSION, "long", Array.from({ length: 200 }, (_, i) => textLine(`line ${i} é`)), {});
  const search = newSearch();
  let bytes = 0;
  const readSync = fs.readSync;
  t.mock.method(fs, "readSync", ((...args: Parameters<typeof fs.readSync>) => {
    const n = readSync(...args);
    bytes += n;
    return n;
  }) as typeof fs.readSync);
  assert.equal(locate(join("S11"), env, search), null);
  assert.equal(bytes, fs.statSync(file).size);
  bytes = 0;
  assert.equal(locate(join("S11"), env, search), null);
  assert.equal(bytes, 0, "nothing appended: nothing read");
  const added = jsonl([bashCall("swarm join --run 68 --seat S11")]);
  fs.appendFileSync(file, added.slice(0, 40));
  assert.equal(locate(join("S11"), env, search), null, "a line half written is not lost");
  fs.appendFileSync(file, added.slice(40));
  assert.equal(locate(join("S11"), env, search), file);
  fs.writeFileSync(file, jsonl([textLine("anew")]));
  assert.equal(locate(join("S11"), env, search), null);
});

test("locate returns null for a mention in text, another session, another seat or run, and S1 when S11 is asked", () => {
  writeSubagent(root, PROJECT, SESSION, "text", [prompt("run `swarm join --run 68 --seat S11` first"), textLine("I will run swarm join --run 68 --seat S11")], {});
  writeSubagent(root, PROJECT, OTHER, "other", [bashCall("swarm join --run 68 --seat S11")], {});
  writeSubagent(root, PROJECT, SESSION, "seat", [bashCall("swarm join --run 68 --seat S12")], {});
  writeSubagent(root, PROJECT, SESSION, "run", [bashCall("swarm join --run 67 --seat S11")], {});
  assert.equal(locate(join("S11"), env), null);
  const short = writeSubagent(root, PROJECT, SESSION, "short", [bashCall("swarm join --run 68 --seat S1")], {});
  assert.equal(locate(join("S11"), env), null);
  assert.equal(locate(join("S1"), env), short);
});

test("two transcripts holding the same join: the newest not finished", () => {
  const older = writeSubagent(root, PROJECT, SESSION, "old", [bashCall("swarm join --run 68 --seat S11")], {}, 1_700_000_000);
  writeSubagent(root, PROJECT, SESSION, "done", [bashCall("swarm join --run 68 --seat S11")], { finished: true }, 1_700_000_200);
  const newer = writeSubagent(root, PROJECT, SESSION, "new", [bashCall("swarm join --run 68 --seat S11")], {}, 1_700_000_100);
  assert.equal(locate(join("S11"), env), newer);
  fs.utimesSync(older, 1_700_000_300, 1_700_000_300);
  assert.equal(locate(join("S11"), env), older);
});

test("observe on a growing file reads only the appended lines, moves grewAt, and counts tokens as liveness.ts does", () => {
  const u = { input_tokens: 10, output_tokens: 5, cache_creation_input_tokens: 100, cache_read_input_tokens: 1000 };
  const file = writeMain(root, PROJECT, SESSION, [textLine("a", u)]);
  fs.utimesSync(file, 1_700_000_000, 1_700_000_000);
  const first = observe(file, null);
  assert.equal(first.activity.grewAt, 1_700_000_000_000);
  assert.equal(observe(file, first.cursor).grew, false, "the whole file read: nothing left");
  fs.appendFileSync(file, jsonl([textLine("b", u)]));
  fs.utimesSync(file, 1_700_000_050, 1_700_000_050);
  const second = observe(file, first.cursor);
  assert.equal(second.activity.grewAt, 1_700_000_050_000);
  assert.equal(observe(file, second.cursor).grew, false, "the whole file read: nothing left");
  const whole = observe(file, null).activity;
  assert.equal(second.activity.tokens, whole.tokens);
  assert.equal(second.activity.tokens, 2230);
  // nothing appended: grewAt stays
  assert.equal(observe(file, second.cursor).activity.grewAt, 1_700_000_050_000);
});

test("observe reports the open tool call with its name, a 50-character target and its start; null once its result is written", () => {
  const command = "x".repeat(80);
  const file = writeMain(root, PROJECT, SESSION, [toolCall("Bash", { command }, "toolu_open", "2026-10-22T10:00:00.000Z")]);
  const a = observe(file, null);
  assert.deepEqual(a.activity.openTool, { name: "Bash", target: "x".repeat(50), since: Date.parse("2026-10-22T10:00:00.000Z"), label: null, command });
  fs.appendFileSync(file, jsonl([toolResult("toolu_open")]));
  assert.equal(observe(file, a.cursor).activity.openTool, null);
});

test("context is the last assistant line's input + cache_creation + cache_read tokens", () => {
  const file = writeMain(root, PROJECT, SESSION, [
    textLine("a", { input_tokens: 1, output_tokens: 1, cache_creation_input_tokens: 1, cache_read_input_tokens: 1 }),
    textLine("b", { input_tokens: 3, output_tokens: 999, cache_creation_input_tokens: 20, cache_read_input_tokens: 400 }),
  ]);
  assert.equal(observe(file, null).activity.context, 423);
});

test("finished follows meta.json; no meta.json at all: the locator reports null", async () => {
  const done = writeSubagent(root, PROJECT, SESSION, "done", [textLine("a")], { finished: true });
  const running = writeSubagent(root, PROJECT, SESSION, "running", [textLine("a")], {});
  const bare = writeSubagent(root, PROJECT, SESSION, "bare", [textLine("a")], null);
  assert.equal(observe(done, null).activity.finished, true);
  assert.equal(observe(running, null).activity.finished, false);
  assert.equal(claudeCode.finished(bare), null);
});

test("no CLAUDE_CODE_SESSION_ID: locate returns null without reading", () => {
  writeMain(root, PROJECT, SESSION, [bashCall("swarm join --run 68 --seat S11")]);
  const readdir = fs.readdirSync;
  let reads = 0;
  (fs as { readdirSync: unknown }).readdirSync = (...a: unknown[]) => {
    reads++;
    return (readdir as (...x: unknown[]) => unknown)(...a);
  };
  try {
    assert.equal(locate(join("S11"), { SWARM_TRANSCRIPTS_ROOT: root }), null);
  } finally {
    (fs as { readdirSync: unknown }).readdirSync = readdir;
  }
  assert.equal(reads, 0);
});

test("observe reports a background wait --mentions as a running listener until its notification, then when it ended (D4)", () => {
  const listen = "node swarm.mjs wait --mentions --as p/S1";
  const file = writeMain(root, PROJECT, SESSION, [
    toolCall("Bash", { command: "node swarm.mjs wait --as p/S1" }, "toolu_fg", "2026-10-22T10:00:00.000Z"),
    toolResult("toolu_fg"),
    toolCall("Bash", { command: listen, run_in_background: true }, "toolu_listen", "2026-10-22T10:00:02.000Z"),
  ]);
  const first = observe(file, null);
  assert.deepEqual(first.activity.listener, { running: true, endedAt: null });
  const notified = "<task-notification>\n<task-id>x</task-id>\n<tool-use-id>toolu_listen</tool-use-id>\n<status>completed</status>\n</task-notification>";
  fs.appendFileSync(file, jsonl([{ type: "user", timestamp: "2026-10-22T10:01:00.000Z", message: { role: "user", content: notified } }]));
  const second = observe(file, first.cursor);
  assert.deepEqual(second.activity.listener, { running: false, endedAt: Date.parse("2026-10-22T10:01:00.000Z") });
  // a foreground wait --mentions is no listener
  const fg = writeMain(root, PROJECT, OTHER, [toolCall("Bash", { command: listen }, "toolu_fg2", "2026-10-22T10:00:00.000Z")]);
  assert.deepEqual(observe(fg, null).activity.listener, { running: false, endedAt: null });
});

test("S27 (board-split D25): a wait run --as another member is that member's: plain work for this link, never its wait or listener", () => {
  const binding = { verb: "join" as const, run: 3, seat: "v1" };
  const file = writeMain(root, PROJECT, SESSION, [
    toolCall("Bash", { command: "swarm wait --mentions --as vb4/s1" }, "toolu_other", "2026-10-22T10:00:00.000Z"),
  ]);
  const other = observe(file, null, binding).activity.openTool!;
  assert.equal(other.boardWait, undefined, "another seat's wait is work");
  fs.appendFileSync(file, jsonl([toolResult("toolu_other"), toolCall("Bash", { command: "swarm wait --mentions --as g/v1" }, "toolu_own", "2026-10-22T10:01:00.000Z")]));
  assert.equal(observe(file, null, binding).activity.openTool!.boardWait, true, "its own seat's wait is waiting");
  // a wait `--as` another member is never this member's wait
  assert.equal(commandFacts("swarm wait --as g/orchestrator", "Bash", { verb: "open", group: "g" }).boardWait, true);
  assert.equal(commandFacts("swarm wait --as h/orchestrator", "Bash", { verb: "open", group: "g" }).boardWait, false);
  assert.equal(commandFacts("swarm wait --mentions", "Bash", binding).boardWait, true);
});

test("S22 (board-split D25): a joining subagent's transcript, written after the link first looks, is found on a later look", () => {
  assert.equal(locate(join("S22"), env), null);
  writeSubagent(root, PROJECT, SESSION, "late", [bashCall("swarm join --run 68 --seat S22 --doing x --as g/S22")], {}, 1_700_000_000);
  assert.ok(locate(join("S22"), env)?.endsWith("agent-late.jsonl"));
});

test("D45: observe carries a call's own description and whole command, for the open call and the background task", () => {
  const long = `cd app && CI=1 npm run build -- --mode production ${"x".repeat(60)}`;
  const file = writeMain(root, PROJECT, SESSION, [
    toolCall("Bash", { command: "npm test", description: "Run the  suite", run_in_background: true }, "toolu_bg", "2026-10-22T10:00:00.000Z"),
    toolResult("toolu_bg"),
    toolCall("Bash", { command: long, description: "Build the viewer" }, "toolu_fg", "2026-10-22T10:00:01.000Z"),
  ]);
  const { activity } = observe(file, null);
  assert.equal(activity.openTool!.label, "Build the viewer");
  assert.equal(activity.openTool!.command, long);
  assert.equal(activity.background!.label, "Run the suite");
  assert.equal(activity.background!.command, "npm test");
  // a call with no description has no label: the card makes its short form
  const bare = writeMain(root, PROJECT, OTHER, [toolCall("Read", { file_path: "/r/src/a.ts" }, "toolu_r", "2026-10-22T10:00:00.000Z")]);
  assert.equal(observe(bare, null).activity.openTool!.label, null);
  assert.equal(observe(bare, null).activity.openTool!.command, "/r/src/a.ts");
});

test("U-F30: a background task stopped by its id (TaskStop, no notification) and a call the harness moved to the background are tracked to their end", () => {
  const file = writeMain(root, PROJECT, SESSION, [
    toolCall("Bash", { command: "npm test", run_in_background: true }, "toolu_bg", "2026-10-22T10:00:00.000Z"),
    { type: "user", timestamp: "2026-10-22T10:00:01.000Z", message: { role: "user", content: [{ type: "tool_result", tool_use_id: "toolu_bg", content: "Command running in background with ID: bt6khp5a9. Output is being written to: C:\t\bt6khp5a9.output" }] } },
  ]);
  const first = observe(file, null);
  assert.equal(first.activity.background?.target, "npm test");
  fs.appendFileSync(file, jsonl([
    toolCall("TaskStop", { task_id: "bt6khp5a9" }, "toolu_stop", "2026-10-22T10:01:00.000Z"),
    { type: "user", timestamp: "2026-10-22T10:01:01.000Z", message: { role: "user", content: [{ type: "tool_result", tool_use_id: "toolu_stop", content: '{"message":"Successfully stopped task: bt6khp5a9"}' }] } },
  ]));
  const stopped = observe(file, first.cursor);
  assert.equal(stopped.activity.background, null, "stopped: no background task left");
  // the harness's own move: the call is a background task until its notification
  fs.appendFileSync(file, jsonl([
    toolCall("Bash", { command: "node scripts/liveness-scenario.mjs" }, "toolu_long", "2026-10-22T10:02:00.000Z"),
    { type: "user", timestamp: "2026-10-22T10:05:00.000Z", message: { role: "user", content: [{ type: "tool_result", tool_use_id: "toolu_long", content: "Command was moved to the background (ID: b78ut7py5) after running for 180s. Output is being written to: C:\t\b78ut7py5.output. You will be notified when it completes." }] } },
  ]));
  const moved = observe(file, stopped.cursor);
  assert.equal(moved.activity.background?.target, "node scripts/liveness-scenario.mjs");
  const notified = "<task-notification>\n<task-id>b78ut7py5</task-id>\n<tool-use-id>toolu_long</tool-use-id>\n<status>completed</status>\n</task-notification>";
  fs.appendFileSync(file, jsonl([{ type: "user", timestamp: "2026-10-22T10:06:00.000Z", message: { role: "user", content: notified } }]));
  assert.equal(observe(file, moved.cursor).activity.background, null);
});

test("U-F30: the member's own link and listener, run in the background with an env prefix or after a cd, are never its background activity", () => {
  const cli = "SWARMSTORM_HOME=C:/h node C:/x/skills/agent/swarm-board/swarm.mjs";
  const file = writeMain(root, PROJECT, SESSION, [
    toolCall("Bash", { command: `${cli} link --run 7 --as g/w3`, run_in_background: true }, "toolu_link", "2026-10-22T10:00:00.000Z"),
    toolResult("toolu_link"),
    toolCall("Bash", { command: `cd C:/repo && ${cli} wait --mentions --as g/w3`, run_in_background: true }, "toolu_listen", "2026-10-22T10:00:01.000Z"),
    toolResult("toolu_listen"),
  ]);
  assert.equal(observe(file, null).activity.background, null);
});
