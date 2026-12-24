// The feedback question: put to a member under its failed call and at its merge, once an hour in all, to a member only.
import { SKILL_HOME } from "./fixtures/skill-home.ts";
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { dueHourly } from "../src/host/hourly.ts";
import { stopBoardServer } from "../src/server/server.ts";
import { LINES, makeRepo, openTwoMembers } from "./fixtures/worktrees.ts";

const home = fs.mkdtempSync(path.join(os.tmpdir(), "swarm-feedback-offer-"));
after(async () => {
  await stopBoardServer(home);
  fs.rmSync(home, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
});

test("due once an hour for each reader; a file past reading counts as never told", () => {
  const file = path.join(home, "told.json");
  assert.equal(dueHourly(file, "g/w1", 1_000), true);
  assert.equal(dueHourly(file, "g/w1", 1_000 + 59 * 60_000), false);
  assert.equal(dueHourly(file, "g/w2", 2_000), true);
  assert.equal(dueHourly(file, "g/w1", 1_000 + 60 * 60_000), true);
  fs.writeFileSync(file, "{half");
  assert.equal(dueHourly(file, "g/w1", 5_000), true);
});

test("a member's failed call offers it once; a call with no member, or from a checkout, never", () => {
  const call = (args: string[], npx: string | undefined) => {
    const env: NodeJS.ProcessEnv = { ...process.env, SWARMSTORM_HOME: home, SWARMSTORM_NPX: npx };
    if (npx === undefined) delete env.SWARMSTORM_NPX;
    const r = spawnSync(process.execPath, [path.join(SKILL_HOME, "swarm.mjs"), ...args], { env, encoding: "utf8", cwd: home });
    assert.notEqual(r.status, 0);
    return r.stderr;
  };
  const NPX = "npx -y swarmstorm@2.5.8";
  const offered = /^Did swarmstorm itself get in your way .* feedback "<what happened, .* --from w9\. Nothing to report: go on\.$/m;
  assert.doesNotMatch(call(["doing", "x", "--as", "g/w9"], undefined), /feedback/);
  assert.match(call(["doing", "x", "--as", "g/w9"], NPX), offered);
  assert.doesNotMatch(call(["doing", "x", "--as", "g/w9"], NPX), /feedback/);
  assert.doesNotMatch(call(["close"], NPX), /feedback/);
  // asked for as a swarm verb: the answer gives the command it is
  assert.match(call(["feedback", "x"], NPX), /not a swarm verb but a tool of its own: \S*\s?npx -y swarmstorm@2\.5\.8 feedback "<what happened>"$/m);
});

test("a worker's merge asks it, before the line saying what to do next; its next merge within the hour does not", () => {
  const saved = process.env.SWARMSTORM_NPX;
  process.env.SWARMSTORM_NPX = "npx -y swarmstorm@2.5.8";
  const r = makeRepo("swarm-feedback-merge-");
  try {
    openTwoMembers(r);
    const merge = (file: string): string => {
      r.commitFile(r.wtA, file, LINES);
      return r.cli(r.wtA, "merge-lock", "--onto", "main", "--report", "the page", "--as", "review-tool/S3");
    };
    const first = merge("src/new.ts").trimEnd().split("\n");
    const asked = first.findIndex((l) => l.startsWith("Did swarmstorm itself get in your way"));
    assert.ok(asked > 0, first.join("\n"));
    assert.ok(asked < first.length - 1, "the next step stays last");
    assert.doesNotMatch(merge("src/newer.ts"), /Did swarmstorm/);
  } finally {
    if (saved === undefined) delete process.env.SWARMSTORM_NPX;
    else process.env.SWARMSTORM_NPX = saved;
    r.cleanup();
  }
});
