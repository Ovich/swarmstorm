// The feedback note end to end, each test in a data home of its own: what is written and what is refused.
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";

const TOOL = path.join(import.meta.dirname, "feedback.mjs");

function dataHome(t) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "feedback-"));
  t.after(() => fs.rmSync(home, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }));
  const env = { ...process.env, SWARMSTORM_HOME: home };
  const file = path.join(home, "feedback.jsonl");
  const notes = () => fs.readFileSync(file, "utf8").trimEnd().split("\n").map((l) => JSON.parse(l));
  return { home, env, file, notes, run: (args, input) => spawnSync(process.execPath, [TOOL, ...args], { env, input, encoding: "utf8" }) };
}

test("a note says when, its kind, who, the version and the text; the next one is added after it", (t) => {
  const { run, notes, home } = dataHome(t);
  const first = run(["wait came back empty; I polled status", "--kind", "bug", "--from", "w3"]);
  assert.equal(first.status, 0, first.stderr);
  assert.match(first.stdout, /^noted in .*feedback\.jsonl: .*Nothing was sent/);
  assert.equal(run(["a shorter roster"]).status, 0);
  const [one, two, ...more] = notes();
  assert.equal(more.length, 0);
  assert.match(one.at, /^\d{4}-\d\d-\d\dT/);
  assert.ok(one.version && one.platform && one.node);
  assert.deepEqual([one.kind, one.from, one.text], ["bug", "w3", "wait came back empty; I polled status"]);
  assert.deepEqual([two.kind, two.from, two.text], ["friction", null, "a shorter roster"]);
  assert.deepEqual(fs.readdirSync(home), ["feedback.jsonl"], "the log and nothing else");
});

test("a piped note keeps its lines, in one line of the log", (t) => {
  const { run, notes } = dataHome(t);
  assert.equal(run(["--stdin", "--kind", "idea"], "# One link\n\nfor both\n").status, 0);
  assert.deepEqual(notes().map((n) => n.text), ["# One link\n\nfor both"]);
});

test("nothing to write, an unknown kind or flag: refused, exit 2, nothing written", (t) => {
  const { run, file } = dataHome(t);
  for (const args of [[], ["  "], ["x", "--kind", "rant"], ["x", "--loud"], ["x", "--from"]]) assert.equal(run(args).status, 2, args.join(" "));
  assert.equal(fs.existsSync(file), false);
});

test("agents writing at once: every note is there, whole", async (t) => {
  const { env, notes } = dataHome(t);
  await Promise.all(Array.from({ length: 6 }, (_, i) => new Promise((done) => spawn(process.execPath, [TOOL, `note ${i} end`], { env }).on("exit", done))));
  assert.deepEqual(notes().map((n) => n.text).sort(), Array.from({ length: 6 }, (_, i) => `note ${i} end`));
});

test("list shows the open notes; close takes one off with why, and never twice", (t) => {
  const { run, notes } = dataHome(t);
  assert.equal(run(["list"]).stdout, "no open note\n");
  run(["first", "--kind", "bug", "--from", "w3"]);
  run(["second"]);
  assert.match(run(["list"]).stdout, /^#2 friction, .+: second\n#1 bug, w3, .+: first\n$/);
  assert.equal(run(["close", "1", "fixed in 2.5.11"]).stdout, "note 1 closed: fixed in 2.5.11\n");
  assert.match(run(["list"]).stdout, /^#2 [^\n]+\n$/);
  assert.match(run(["close", "1", "again"]).stderr, /note 1 is closed already: fixed in 2\.5\.11/);
  assert.equal(notes().length, 3, "a refused close adds no line");
});

test("report prints the issue and a link opening it filled in, sending and writing nothing; a text given takes the note's place", (t) => {
  const { run, notes } = dataHome(t);
  run(["secret-project: it's 100% & broken", "--kind", "bug"]);
  const linkOf = (r) => new URL(/^https:\S+\/new\?\S+$/m.exec(r.stdout)[0]).searchParams;
  assert.equal(linkOf(run(["report", "1"])).get("title"), "bug: secret-project: it's 100% & broken");
  const clean = run(["report", "#1", "--stdin"], "it is broken\non two lines\n");
  assert.equal(linkOf(clean).get("title"), "bug: it is broken");
  assert.match(linkOf(clean).get("body"), /^it is broken\non two lines\n\nswarmstorm /);
  assert.doesNotMatch(clean.stdout, /secret-project/);
  assert.equal(notes().length, 1);
});

test("report and close without a number, or with one no note has, are refused; a note may open on a verb's word", (t) => {
  const { run, notes } = dataHome(t);
  for (const args of [["report"], ["close"], ["report", "1"], ["close", "7", "x"]]) assert.equal(run(args).status, 2, args.join(" "));
  assert.equal(run(["report", "is", "slow"]).status, 0);
  assert.deepEqual(notes().map((n) => n.text), ["report is slow"]);
  assert.equal(run(["close", "1"]).status, 2, "no why");
  assert.equal(run(["report", "1", "x".repeat(8000)]).status, 2, "too long for a link");
});
