// sync-version --check on a scratch repository: the skills' pattern passes; a bare call, an exact pin and another
// major each fail naming file:line. node --test scripts/sync-version.test.mjs
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "sync-version.mjs");

function scratchRepo(skillText) {
  const root = mkdtempSync(join(tmpdir(), "sync-version-"));
  const write = (file, text) => {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), text);
  };
  write(".claude-plugin/plugin.json", JSON.stringify({ version: "2.5.0" }));
  write("packages/cli/package.json", `${JSON.stringify({ name: "swarmstorm", version: "2.5.0" }, null, 2)}\n`);
  write("packages/tools/index.mjs", 'export const TOOLS = {\n  "net-lines": {\n  },\n  rules: {\n  },\n};\n');
  write("skills/demo/SKILL.md", skillText);
  return root;
}

const check = (root) => spawnSync(process.execPath, [SCRIPT, "--check", "--root", root], { encoding: "utf8" });

const PATTERN = '**The tool**: `T="npx -y swarmstorm@2"`, then `$T <tool> …`.\n\n```sh\n$T swarm wait --mentions\n$T net-lines main\n```\nThe swarmstorm repository.\n';

test("the skills' pattern passes", () => {
  const root = scratchRepo(PATTERN);
  try {
    const r = check(root);
    assert.equal(r.status, 0, r.stderr);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

for (const [name, planted, expected] of [
  ["a bare call", "run `swarmstorm net-lines main`\n", /skills\/demo\/SKILL\.md:\d+: 'swarmstorm net-lines' is a bare call/],
  ["a bare companion call", "then swarmstorm aiview open x\n", /'swarmstorm aiview' is a bare call/],
  ["an exact pin", 'T="npx -y swarmstorm@2.5.0"\n', /swarmstorm@2\.5\.0 is an exact pin/],
  ["another major", 'T="npx -y swarmstorm@1"\n', /swarmstorm@1 is not the plugin's major 2/],
]) {
  test(`--check fails on ${name}, naming file:line`, () => {
    const root = scratchRepo(PATTERN + planted);
    try {
      const r = check(root);
      assert.equal(r.status, 1);
      assert.match(r.stderr, expected);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
}

test("--check fails when packages/cli is not at the plugin's version", () => {
  const root = scratchRepo(PATTERN);
  try {
    writeFileSync(join(root, "packages/cli/package.json"), `${JSON.stringify({ name: "swarmstorm", version: "2.4.0" }, null, 2)}\n`);
    assert.match(check(root).stderr, /packages\/cli\/package\.json: not at 2\.5\.0/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
