// The feedback note end to end, each test in a data home of its own: what is written, what is refused, and that a note
// survives aiview being absent or failing.
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";

const TOOL = path.join(import.meta.dirname, "feedback.mjs");

function dataHome(t, aiview = "no-aiview.mjs") {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "feedback-"));
  t.after(() => fs.rmSync(home, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }));
  const env = { ...process.env, SWARMSTORM_HOME: home, SWARM_AIVIEW: path.join(home, aiview) };
  const file = path.join(home, "docs", "swarmstorm", "swarmstorm-feedback.report.md");
  return { home, env, file, run: (args, input) => spawnSync(process.execPath, [TOOL, ...args], { env, input, encoding: "utf8" }) };
}

test("a note says when, its kind, who, the version and the text; the next one is added after it", (t) => {
  const { run, file } = dataHome(t);
  const first = run(["wait came back empty; I polled status", "--kind", "bug", "--from", "w3"]);
  assert.equal(first.status, 0, first.stderr);
  assert.match(first.stdout, /^noted in .*swarmstorm-feedback\.report\.md: .*Nothing was sent/);
  assert.equal(run(["a shorter roster"]).status, 0);
  const text = fs.readFileSync(file, "utf8");
  assert.equal(text.match(/^# /gm).length, 1);
  assert.match(text, /^## \d{4}-\d\d-\d\d \d\d:\d\d UTC · bug · w3\n\nswarmstorm \S.*\n\n> wait came back empty; I polled status$/m);
  assert.match(text, /^## .* · friction\n\n.*\n\n> a shorter roster$/m);
  assert.ok(text.indexOf("wait came back") < text.indexOf("a shorter roster"));
});

test("a piped note keeps its lines, its own headings inside its entry", (t) => {
  const { run, file } = dataHome(t);
  assert.equal(run(["--stdin", "--kind", "idea"], "# One link\n\nfor both\n").status, 0);
  const text = fs.readFileSync(file, "utf8");
  assert.match(text, /> # One link\n>\n> for both\n/);
  assert.equal(text.match(/^## /gm).length, 1);
});

test("nothing to write, an unknown kind or flag: refused, exit 2, nothing written", (t) => {
  const { run, file } = dataHome(t);
  for (const args of [[], ["  "], ["x", "--kind", "rant"], ["x", "--loud"], ["x", "--from"]]) assert.equal(run(args).status, 2, args.join(" "));
  assert.equal(fs.existsSync(file), false);
});

test("aiview failing does not lose the note or fail the call", (t) => {
  const { run, home, file } = dataHome(t, "broken.mjs");
  fs.writeFileSync(path.join(home, "broken.mjs"), "console.error('index locked'); process.exit(1);");
  const r = run(["kept anyway"]);
  assert.equal(r.status, 0);
  assert.match(r.stderr, /kept, but aiview did not list it: index locked/);
  assert.match(fs.readFileSync(file, "utf8"), /> kept anyway/);
});

test("agents writing at once: every note is there, whole", async (t) => {
  const { env, file } = dataHome(t);
  await Promise.all(Array.from({ length: 6 }, (_, i) => new Promise((done) => spawn(process.execPath, [TOOL, `note ${i} end`], { env }).on("exit", done))));
  const text = fs.readFileSync(file, "utf8");
  for (let i = 0; i < 6; i++) assert.match(text, new RegExp(`^> note ${i} end$`, "m"));
  assert.equal(text.match(/^# /gm).length, 1);
});
