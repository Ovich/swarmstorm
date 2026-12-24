// Council condition 2: run from the npm package, every command the CLI prints names its exact version through npx,
// never a path; from a checkout, node and the launcher.
import { test } from "node:test";
import assert from "node:assert/strict";
import { companionCommand, cliVersion, feedbackAhead, feedbackQuestion } from "../src/cli/answer/command.ts";

test("from the npm package: npx -y swarmstorm@<exact> <companion>, and the version it names", () => {
  const saved = { npx: process.env.SWARMSTORM_NPX, version: process.env.SWARMSTORM_VERSION };
  process.env.SWARMSTORM_NPX = "npx -y swarmstorm@2.5.1";
  process.env.SWARMSTORM_VERSION = "2.5.1";
  try {
    assert.equal(companionCommand("swarm", "C:\\x\\swarm.mjs"), "npx -y swarmstorm@2.5.1 swarm");
    assert.equal(companionCommand("aiview", "/x/aiview.mjs"), "npx -y swarmstorm@2.5.1 aiview");
    assert.equal(cliVersion(), "2.5.1");
    for (const said of [feedbackQuestion, feedbackAhead])
      assert.match(said("SWARMSTORM_HOME=/x npx -y swarmstorm@2.5.1 swarm", "w3")[0], /known ones too: SWARMSTORM_HOME=\/x npx -y swarmstorm@2\.5\.1 feedback "<what happened, [^"]*>" --kind "<bug, friction or idea>" --from w3/);
  } finally {
    for (const [key, value] of [["SWARMSTORM_NPX", saved.npx], ["SWARMSTORM_VERSION", saved.version]] as const)
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
  }
});

test("from a checkout: node and the launcher, forward slashes", () => {
  const saved = process.env.SWARMSTORM_NPX;
  delete process.env.SWARMSTORM_NPX;
  try {
    assert.equal(companionCommand("swarm", "C:\\x y\\swarm.mjs"), 'node "C:/x y/swarm.mjs"');
    assert.deepEqual([...feedbackQuestion("node swarm.mjs", "w3"), ...feedbackAhead("node swarm.mjs", "w3")], [], "a checkout has no such command to run");
  } finally {
    if (saved !== undefined) process.env.SWARMSTORM_NPX = saved;
  }
});
