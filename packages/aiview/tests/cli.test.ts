import { describe, test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const CLI = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "src", "cli", "index.ts");

let toolRoot: string;

// AIVIEW_ROOT = where the code/dist would be; SWARMSTORM_HOME = where the data goes.
// The suite points both at one temp dir so a run leaves nothing in the real home.
const run = (...argv: string[]) =>
  spawnSync(process.execPath, [CLI, ...argv], {
    encoding: "utf8",
    env: { ...process.env, AIVIEW_ROOT: toolRoot, SWARMSTORM_HOME: toolRoot },
  });

const write = (rel: string, content: string): string => {
  const abs = path.join(toolRoot, rel);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, content);
  return abs;
};

beforeEach(() => {
  toolRoot = fs.mkdtempSync(path.join(os.tmpdir(), "aiview-cli-"));
});

afterEach(() => {
  // Windows may briefly hold handles of a just-killed child; a leaked temp dir
  // must not fail the suite.
  for (let i = 0; ; i++) {
    try {
      fs.rmSync(toolRoot, { recursive: true, force: true });
      return;
    } catch {
      if (i >= 5) {
        console.warn(`cleanup: temp dir left behind: ${toolRoot}`);
        return;
      }
      spawnSync(process.execPath, ["-e", "setTimeout(()=>{},200)"]);
    }
  }
});

/** Stop the detached server a test started, and wait for it to be gone so afterEach can
 *  delete the temp dir. */
const stopServer = (): void => {
  const pid = Number(fs.readFileSync(path.join(toolRoot, "aiview.pid"), "utf8"));
  try {
    process.kill(pid);
  } catch {}
  const t0 = Date.now();
  for (;;) {
    try {
      process.kill(pid, 0);
    } catch {
      break; // gone
    }
    if (Date.now() - t0 > 5000) break;
    spawnSync(process.execPath, ["-e", "setTimeout(()=>{},100)"]);
  }
};

test("status --json reports sqlite path and count", () => {
  const r = run("status", "--json");
  assert.equal(r.status, 0, r.stderr);
  const out = JSON.parse(r.stdout);
  assert.equal(out.sqlite, path.join(toolRoot, "aiview.sqlite"));
  assert.equal(out.documents, 0);
});

test("add registers, list shows it, remove drops it", () => {
  const f = write("docs/P/x.brainstorm.md", "# Board X\n");
  const added = run("add", f, "--tag", "proj");
  assert.equal(added.status, 0, added.stderr);
  assert.match(added.stdout, /#1 {2}brainstorm \[proj\]/);
  assert.match(added.stdout, /Board X/);

  const listed = run("list", "--project", "P");
  assert.match(listed.stdout, /Board X/);

  const filtered = run("list", "--project", "P", "--kind", "spec");
  assert.equal(filtered.stdout.trim(), "");

  const removed = run("remove", "#1");
  assert.match(removed.stdout, /removed #1/);
  assert.equal(JSON.parse(run("status", "--json").stdout).documents, 0);
});

test("add --group registers membership and shows it", () => {
  const board = write("docs/x.brainstorm.md", "# Board\n");
  const spec = write("docs/x.spec.md", "# Spec\n");
  const r1 = run("add", board, "--group", "topic", "--group-title", "The Topic");
  assert.equal(r1.status, 0, r1.stderr);
  assert.match(r1.stdout, /group:topic/);
  const r2 = run("add", spec, "--group", "topic");
  assert.match(r2.stdout, /group:topic/);
});

test("add without kind fails with the mandatory-kind message", () => {
  const f = write("plain.md", "# T\n");
  const r = run("add", f);
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /kind is mandatory/);
});

test("remove of unknown ref reports, exits 0", () => {
  const r = run("remove", "#99");
  assert.equal(r.status, 0);
  assert.match(r.stderr, /not in index/);
});

test("update: kind, tags, group round-trip without remove/re-add", () => {
  const f = write("docs/x.preview.md", "# X\n");
  run("add", f);
  const updated = run("update", "#1", "--kind", "pdf", "--tag", "extra", "--group", "g1", "--group-title", "Group One", "--json");
  assert.equal(updated.status, 0, updated.stderr);
  const d = JSON.parse(updated.stdout);
  assert.equal(d.kind, "pdf");
  assert.ok(d.tags.includes("extra"));
  assert.equal(d.group_slug, "g1");
  const ungrouped = JSON.parse(run("update", "#1", "--untag", "extra", "--ungroup", "--json").stdout);
  assert.equal(ungrouped.group_slug, null);
  assert.ok(!ungrouped.tags.includes("extra"));
});

test("status --json: down, then stale pidfile detected", () => {
  const down = JSON.parse(run("status", "--json").stdout);
  assert.equal(down.server.running, false);
  assert.equal(down.server.stale, false);
  // stale: a pidfile pointing at a dead pid
  fs.writeFileSync(path.join(toolRoot, "aiview.pid"), "999999");
  fs.writeFileSync(path.join(toolRoot, "aiview.port"), "4599");
  const stale = JSON.parse(run("status", "--json").stdout);
  assert.equal(stale.server.running, false);
  assert.equal(stale.server.stale, true);
});

test("open: registers, starts a detached server, second open reuses it", () => {
  const f = write("docs/o.spec.md", "# O\n");
  const first = run("open", f, "--port", "0", "--json");
  assert.equal(first.status, 0, first.stderr);
  const r1 = JSON.parse(first.stdout);
  assert.match(r1.url, /^http:\/\/localhost:\d+\/#doc=1$/);
  assert.equal(r1.server.running, true);
  try {
    const second = run("open", f, "--json");
    const r2 = JSON.parse(second.stdout);
    assert.equal(r2.url, r1.url); // idempotent: same server, same doc, same URL
  } finally {
    stopServer();
  }
});

// The installed collection: a skill folder under a plugin whose manifest carries the
// version, inside the suite's temp dir so no test reads a real manifest.
const installedSkill = (): string => path.join(toolRoot, "plugin", "skills", "companions", "aiview");
const install = (version: string): void => {
  write("plugin/.claude-plugin/plugin.json", JSON.stringify({ version }));
  fs.mkdirSync(installedSkill(), { recursive: true });
};
const runInstalled = (...argv: string[]) =>
  spawnSync(process.execPath, [CLI, ...argv], {
    encoding: "utf8",
    env: { ...process.env, AIVIEW_ROOT: installedSkill(), SWARMSTORM_HOME: toolRoot },
  });
const openJson = (...argv: string[]) => {
  const r = runInstalled("open", ...argv, "--json");
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(r.stdout) as { url: string; server: { pid: number; port: number; version: string | null } };
};
const isGone = (pid: number): boolean => {
  try {
    process.kill(pid, 0);
    return false;
  } catch {
    return true;
  }
};

test("a server records its version", () => {
  install("1.0.0");
  const f = write("docs/v.spec.md", "# V\n");
  try {
    const r = openJson(f, "--port", "0");
    assert.equal(r.server.version, "1.0.0");
    assert.equal(fs.readFileSync(path.join(toolRoot, "aiview.version"), "utf8"), "1.0.0");
  } finally {
    stopServer();
  }
});

test("open reuses a server of the same version", () => {
  install("1.0.0");
  const f = write("docs/v.spec.md", "# V\n");
  try {
    const first = openJson(f, "--port", "0");
    const second = openJson(f);
    assert.equal(second.server.pid, first.server.pid);
    assert.equal(second.url, first.url);
  } finally {
    stopServer();
  }
});

test("open replaces a server of another version", () => {
  install("1.0.0");
  const f = write("docs/v.spec.md", "# V\n");
  try {
    const old = openJson(f, "--port", "0");
    install("1.1.0");
    const current = openJson(f);
    assert.notEqual(current.server.pid, old.server.pid);
    assert.ok(isGone(old.server.pid), "the older server is stopped");
    assert.equal(current.server.port, old.server.port, "the installed one takes its port");
    assert.equal(current.server.version, "1.1.0");
    assert.equal(current.url, old.url);
  } finally {
    stopServer();
  }
});

test("open of an older release uses the newer server of its major, and leaves it running", () => {
  install("1.1.0");
  const f = write("docs/v.spec.md", "# V\n");
  try {
    const newer = openJson(f, "--port", "0");
    install("1.0.0");
    const older = openJson(f);
    assert.equal(older.server.pid, newer.server.pid);
    assert.equal(older.url, newer.url);
  } finally {
    stopServer();
  }
});

test("open never stops a server of a newer major: the older CLI is refused, told to ask for the update, and the refusal is logged", () => {
  install("2.0.0");
  const f = write("docs/v.spec.md", "# V\n");
  try {
    const newer = openJson(f, "--port", "0");
    install("1.0.0");
    const r = runInstalled("open", f, "--json");
    assert.equal(r.status, 1);
    assert.match(r.stderr, /the server runs swarmstorm 2\.0\.0, newer than this one \(1\.0\.0\); an older swarmstorm never stops a newer server/);
    assert.match(r.stderr, /claude plugin marketplace update swarmstorm/);
    assert.ok(!isGone(newer.server.pid), "the newer server keeps running");
    const logged = fs.readdirSync(toolRoot).find((n) => n === "aiview-version-refusals.log");
    assert.ok(logged, "the refusal is logged in the data home");
    assert.match(fs.readFileSync(path.join(toolRoot, logged), "utf8"), /of 1\.0\.0 refused: the server .* runs 2\.0\.0, newer/);
  } finally {
    stopServer();
  }
});

test("open replaces a server with no version recorded", () => {
  install("1.0.0");
  const f = write("docs/v.spec.md", "# V\n");
  try {
    const old = openJson(f, "--port", "0");
    fs.rmSync(path.join(toolRoot, "aiview.version")); // a server from before versions were recorded
    const current = openJson(f);
    assert.notEqual(current.server.pid, old.server.pid);
    assert.ok(isGone(old.server.pid), "the unversioned server is stopped");
    assert.equal(current.server.version, "1.0.0");
  } finally {
    stopServer();
  }
});

test("serve --detach replaces a server of another version", () => {
  install("1.0.0");
  const f = write("docs/v.spec.md", "# V\n");
  try {
    const old = openJson(f, "--port", "0");
    install("2.0.0");
    const r = runInstalled("serve", "--detach", "--json");
    assert.equal(r.status, 0, r.stderr);
    const server = (JSON.parse(r.stdout) as { server: { pid: number; version: string } }).server;
    assert.notEqual(server.pid, old.server.pid);
    assert.ok(isGone(old.server.pid), "the older server is stopped");
    assert.equal(server.version, "2.0.0");
  } finally {
    stopServer();
  }
});

test("status reports the version", () => {
  install("1.0.0");
  const f = write("docs/v.spec.md", "# V\n");
  try {
    openJson(f, "--port", "0");
    const json = runInstalled("status", "--json");
    assert.equal(json.status, 0, json.stderr);
    assert.equal(JSON.parse(json.stdout).server.version, "1.0.0");
    assert.match(runInstalled("status").stdout, /up \(pid \d+, port \d+, version 1\.0\.0\)/);
  } finally {
    stopServer();
  }
});

test("show: names are held to the page the person sees, and the link is the pointer", () => {
  write("docs/tools.prototype.html", `<!doctype html><html><body><span data-component="Pill">v1</span></body></html>`);
  const host = write(
    "docs/host.prototype.html",
    `<!doctype html><html><head><title>Host</title></head><body>` +
      `<div data-component="PrototypeBar"><button data-aiview-variant="empty" aria-pressed="true">Empty</button><button data-aiview-variant="step-2">Step 2</button></div>` +
      `<header data-component="ApplicationStrip">strip</header><div data-bind="tools.prototype.html#Pill"></div></body></html>`,
  );

  const unregistered = run("show", host, "--component", "ApplicationStrip");
  assert.equal(unregistered.status, 1);
  assert.match(unregistered.stderr, /not registered/);

  const first = run("open", host, "--port", "0", "--json");
  assert.equal(first.status, 0, first.stderr);
  try {
    const listed = JSON.parse(run("components", host, "--json").stdout);
    assert.deepEqual(listed.page, ["PrototypeBar", "ApplicationStrip", "Pill"], "the names show accepts, the bound one included");
    assert.deepEqual(listed.variants, ["empty", "step-2"]);

    const invented = run("show", host, "--component", "ShellMiddle");
    assert.equal(invented.status, 1);
    assert.match(invented.stderr, /no component named ShellMiddle in this prototype; it has: .*ApplicationStrip.*Pill/);

    const variant = run("show", host, "--component", "Pill", "--variant", "loading");
    assert.equal(variant.status, 1);
    assert.match(variant.stderr, /no variant named loading in this prototype; it has: empty, step-2/);

    const shown = run("show", "#1", "--component", "ApplicationStrip", "--component", "Pill", "--variant", "step-2", "--json");
    assert.equal(shown.status, 0, shown.stderr);
    const r = JSON.parse(shown.stdout);
    assert.match(r.url, /^http:\/\/localhost:\d+\/#doc=1&show=ApplicationStrip,Pill&variant=step-2$/);
    assert.equal(r.tabs, 0, "nobody is looking: the agent hands over the link");

    const done = run("show", "--done", "--json");
    assert.equal(done.status, 0, done.stderr);
    assert.deepEqual(JSON.parse(done.stdout), { done: true, tabs: 0 });
  } finally {
    stopServer();
  }
});

test("an unknown verb is one this version does not know: the npm line, the verbs it knows, and fails", () => {
  const r = run("frobnicate");
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /^swarmstorm .+ does not know frobnicate: a typo, or a verb newer than this CLI \(the release may not be on npm yet\)$/m);
  assert.match(r.stderr, /\(node \S+ --help\)$/m);
  assert.match(r.stderr, /^the verbs it knows: .*\badd\b/m);
});

test("project add creates the record and its docs directory; list shows it", () => {
  const covered = path.resolve(path.sep, "CIIP"); // absolute on this OS
  const added = run("project", "add", "CIIP", "--title", "CIIP", "--path", covered, "--json");
  assert.equal(added.status, 0, added.stderr);
  const p = JSON.parse(added.stdout);
  assert.equal(p.slug, "CIIP");
  assert.deepEqual(p.paths, [covered]);
  assert.ok(fs.existsSync(path.join(toolRoot, "docs", "CIIP")), "project add makes <docs>/<slug>/");

  const listed = run("project", "list", "--json");
  assert.deepEqual(JSON.parse(listed.stdout).map((x: { slug: string }) => x.slug), ["CIIP"]);
});

test("a document filed under <docs>/<slug>/ takes that project, no flag needed", () => {
  const f = write("docs/CIIP/a.spec.md", "# A\n");
  const d = JSON.parse(run("add", f, "--json").stdout);
  assert.equal(d.project, "CIIP");
});

test("--project overrides where the file sits", () => {
  const f = write("docs/CIIP/b.spec.md", "# B\n");
  assert.equal(JSON.parse(run("add", f, "--project", "Roster", "--json").stdout).project, "Roster");
});

/** `argv` run from `cwd`, the CLI's working directory standing for the agent's. */
const runIn = (cwd: string, ...argv: string[]) =>
  spawnSync(process.execPath, [CLI, ...argv], { encoding: "utf8", cwd, env: { ...process.env, AIVIEW_ROOT: toolRoot, SWARMSTORM_HOME: toolRoot } });

test("no verb reads a global active project (board-split D41): use and list --all are refused", () => {
  run("project", "add", "CIIP");
  const use = run("use", "CIIP");
  assert.equal(use.status, 1);
  assert.match(use.stderr, /aiview use is gone: .*this directory or --project <slug>/);
  const all = run("list", "--all");
  assert.equal(all.status, 1);
  assert.match(all.stderr, /list --all is gone/);
  // F12: a user line names no plan or decision id
  for (const line of [use.stderr, all.stderr]) assert.doesNotMatch(line, /board-split|\bD\d+\b/);
});

test("no verb reads a global active project (board-split D41): the project shown last scopes nothing", () => {
  run("project", "add", "CIIP");
  run("add", write("docs/CIIP/a.spec.md", "# A\n"));
  // the last open recorded CIIP as the project a new tab starts on
  const index = path.join(toolRoot, "aiview.sqlite");
  assert.ok(fs.existsSync(index));
  const recorded = spawnSync(process.execPath, ["--experimental-sqlite", "-e", `const {DatabaseSync}=require("node:sqlite");new DatabaseSync(${JSON.stringify(index)}).prepare("INSERT OR REPLACE INTO state (key, value) VALUES ('active_project','CIIP')").run()`], { encoding: "utf8" });
  assert.equal(recorded.status, 0, recorded.stderr);
  for (const verb of [["list"], ["path", "x.spec.md"]]) {
    const r = run(...verb);
    assert.equal(r.status, 1, `${verb[0]} answered from the recorded project: ${r.stdout}`);
    assert.match(r.stderr, /no aiview project for .*pass --project <slug>.*\nknown: CIIP/s);
  }
  assert.equal(JSON.parse(run("status", "--json").stdout).project, null);
});

test("list is the project of this directory, else --project", () => {
  const ciip = path.join(toolRoot, "repos", "ciip");
  fs.mkdirSync(ciip, { recursive: true });
  run("project", "add", "CIIP", "--path", ciip);
  run("add", write("docs/CIIP/a.spec.md", "# A\n"));
  run("add", write("docs/JOBS/b.spec.md", "# B\n"));
  assert.equal(JSON.parse(runIn(ciip, "list", "--json").stdout).length, 1);
  assert.equal(JSON.parse(runIn(ciip, "list", "--json").stdout)[0].project, "CIIP");
  assert.equal(JSON.parse(run("list", "--project", "JOBS", "--json").stdout)[0].project, "JOBS");
});

test("status --json reports where to write: the project the cwd is in, none outside one", () => {
  const ciip = path.join(toolRoot, "repos", "ciip");
  fs.mkdirSync(ciip, { recursive: true });
  run("project", "add", "CIIP", "--path", ciip);
  const s = JSON.parse(runIn(ciip, "status", "--json").stdout);
  assert.equal(s.project, "CIIP");
  assert.equal(s.projectDocs, path.join(toolRoot, "docs", "CIIP"));
  const outside = JSON.parse(run("status", "--json").stdout);
  assert.equal(outside.project, null);
  assert.equal(outside.projectDocs, null);
});

test("project rm is refused while documents reference it", () => {
  run("add", write("docs/CIIP/a.spec.md", "# A\n"));
  const refused = run("project", "rm", "CIIP");
  assert.notEqual(refused.status, 0);
  assert.match(refused.stderr, /still has 1 document\./);

  run("remove", "#1");
  const gone = run("project", "rm", "CIIP");
  assert.equal(gone.status, 0, gone.stderr);
  assert.deepEqual(JSON.parse(run("project", "list", "--json").stdout), []);
});

test("move --project refiles a document into another project, file and row together", () => {
  run("project", "add", "CIIP");
  run("project", "add", "Swarmstorm");
  const f = write("docs/CIIP/a.spec.md", "# A\n");
  run("add", f, "--tag", "keep", "--group", "g", "--group-title", "Group G");

  const moved = JSON.parse(run("move", "#1", "--project", "Swarmstorm", "--json").stdout).moved[0];
  assert.equal(moved.project, "Swarmstorm");
  assert.equal(moved.file_path, "docs/Swarmstorm/a.spec.md");
  assert.ok(fs.existsSync(path.join(toolRoot, "docs", "Swarmstorm", "a.spec.md")), "the file moved");
  assert.ok(!fs.existsSync(f), "the original is gone");
  // reclassifying must not cost the metadata that made the document findable
  assert.equal(moved.id, 1);
  assert.ok(moved.tags.includes("keep"));
  assert.equal(moved.group_slug, "g");
});

test("move --project refuses an unknown project rather than inventing one", () => {
  run("project", "add", "CIIP");
  const f = write("docs/CIIP/a.spec.md", "# A\n");
  run("add", f);
  const r = run("move", "#1", "--project", "Ghost");
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /no such project: Ghost/);
  assert.ok(fs.existsSync(f), "a refused move leaves the file alone");
  assert.equal(JSON.parse(run("list", "--project", "CIIP", "--json").stdout)[0].project, "CIIP");
});

test("bare move pulls a stray back into its own project's directory", () => {
  run("project", "add", "CIIP");
  const stray = write("elsewhere/a.spec.md", "# A\n");
  run("add", stray, "--project", "CIIP");
  const moved = JSON.parse(run("move", "#1", "--json").stdout).moved[0];
  assert.equal(moved.file_path, "docs/CIIP/a.spec.md");
});

describe("move a workbench", () => {
  const runWith = (preload: string[], ...argv: string[]) =>
    spawnSync(process.execPath, [...preload, CLI, ...argv], {
      encoding: "utf8",
      env: { ...process.env, AIVIEW_ROOT: toolRoot, SWARMSTORM_HOME: toolRoot },
    });
  const at = (...p: string[]) => path.join(toolRoot, "docs", ...p);
  const bench = (name: string, withSidecar: boolean) => {
    run("project", "add", "A");
    run("project", "add", "B");
    const page = write(`docs/A/${name}.workbench.html`, "<title>b</title>");
    if (withSidecar) {
      write(`docs/A/${name}.workbench/manifest.json`, "{}");
      write(`docs/A/${name}.workbench/data/t/r/x.json`, "1");
    }
    run("add", page);
    return page;
  };

  test("the page and its sidecar move together", () => {
    const page = bench("one", true);
    assert.equal(run("move", "#1", "--project", "B").status, 0);
    assert.ok(fs.existsSync(at("B", "one.workbench.html")));
    assert.ok(fs.existsSync(at("B", "one.workbench", "data", "t", "r", "x.json")));
    assert.ok(!fs.existsSync(page));
    assert.ok(!fs.existsSync(at("A", "one.workbench")));
  });

  test("without a sidecar, the page alone moves", () => {
    bench("two", false);
    assert.equal(run("move", "#1", "--project", "B").status, 0);
    assert.ok(fs.existsSync(at("B", "two.workbench.html")));
    assert.ok(!fs.existsSync(at("B", "two.workbench")));
  });

  test("a destination taken: nothing moves", () => {
    const page = bench("three", true);
    fs.mkdirSync(at("B", "three.workbench"), { recursive: true });
    run("move", "#1", "--project", "B");
    assert.ok(fs.existsSync(page));
    assert.ok(fs.existsSync(at("A", "three.workbench", "manifest.json")));
    assert.ok(!fs.existsSync(at("B", "three.workbench.html")));
    assert.equal(JSON.parse(run("list", "--project", "A", "--json").stdout)[0].project, "A");
  });

  test("across volumes (EXDEV): copied, then the source removed", () => {
    const page = bench("four", true);
    const exdev = `data:text/javascript,${encodeURIComponent(
      'import fs from "node:fs"; fs.renameSync = () => { const e = new Error("EXDEV"); e.code = "EXDEV"; throw e; };',
    )}`;
    assert.equal(runWith(["--import", exdev], "move", "#1", "--project", "B").status, 0);
    assert.ok(fs.existsSync(at("B", "four.workbench.html")));
    assert.ok(fs.existsSync(at("B", "four.workbench", "data", "t", "r", "x.json")));
    assert.ok(!fs.existsSync(page));
    assert.ok(!fs.existsSync(at("A", "four.workbench")));
  });

  test("an orphan (moved on disk, the row stale) is re-pointed", () => {
    const page = bench("five", true);
    fs.mkdirSync(at("B"), { recursive: true });
    fs.renameSync(page, at("B", "five.workbench.html"));
    fs.renameSync(at("A", "five.workbench"), at("B", "five.workbench"));
    const moved = JSON.parse(run("move", "#1", "--project", "B", "--json").stdout).moved[0];
    assert.equal(moved.abs_path, at("B", "five.workbench.html"));
    assert.ok(fs.existsSync(at("B", "five.workbench", "manifest.json")));
  });
});

test("update --project points at move instead of silently doing nothing", () => {
  run("project", "add", "CIIP");
  run("add", write("docs/CIIP/a.spec.md", "# A\n"));
  const r = run("update", "#1", "--project", "Swarmstorm");
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /use: aiview move #1 --project <slug>/);
});

test("path: the tool joins the location, so no caller ever builds one", () => {
  run("project", "add", "CIIP");

  const p = run("path", "2026-08-25-topic.spec.md", "--project", "CIIP", "--json");
  assert.equal(p.status, 0, p.stderr);
  const out = JSON.parse(p.stdout);
  // joined with THIS platform's separator, under THIS machine's home
  assert.equal(out.path, path.join(toolRoot, "docs", "CIIP", "2026-08-25-topic.spec.md"));
  assert.equal(out.dir, path.join(toolRoot, "docs", "CIIP"));
  assert.equal(out.project, "CIIP");
  assert.ok(fs.existsSync(out.dir), "the directory is ready to be written into");

  // a caller that passes a path by mistake still gets a correctly located file
  assert.equal(
    JSON.parse(run("path", "some/wrong/place/2026-08-25-topic.spec.md", "--project", "CIIP", "--json").stdout).path,
    out.path,
  );

  // --project targets another project
  run("project", "add", "JOBS");
  assert.equal(
    JSON.parse(run("path", "x.spec.md", "--project", "JOBS", "--json").stdout).dir,
    path.join(toolRoot, "docs", "JOBS"),
  );
});

test("path #<id>: a registered doc's id names its file", () => {
  const f = write("docs/P/y.plan.md", "# Plan Y\n");
  const added = run("add", f);
  assert.equal(added.status, 0, added.stderr);
  const id = /#(\d+)/.exec(added.stdout)![1];
  for (const ref of [`#${id}`, id]) {
    const r = run("path", ref, "--json");
    assert.equal(r.status, 0, r.stderr);
    const out = JSON.parse(r.stdout);
    assert.equal(fs.realpathSync(out.path), fs.realpathSync(f));
    assert.equal(out.project, "P");
  }
  const missing = run("path", "#9999");
  assert.notEqual(missing.status, 0);
  assert.match(missing.stderr, /no document #9999/);
});

test("path: the project the cwd is in, --project over it", () => {
  const ciipRepo = path.join(toolRoot, "repos", "ciip");
  fs.mkdirSync(path.join(ciipRepo, "sub"), { recursive: true });
  run("project", "add", "CIIP", "--path", ciipRepo);
  run("project", "add", "JOBS");
  const inCiip = runIn(path.join(ciipRepo, "sub"), "path", "x.spec.md", "--json");
  assert.equal(inCiip.status, 0, inCiip.stderr);
  assert.equal(JSON.parse(inCiip.stdout).project, "CIIP");
  assert.equal(JSON.parse(runIn(ciipRepo, "path", "x.spec.md", "--project", "JOBS", "--json").stdout).project, "JOBS");
});

test("a verb's user error is one line, no stack", () => {
  for (const r of [run("open", path.join(toolRoot, "missing.md")), run("add", write("plain.md", "# T\n"))]) {
    assert.equal(r.status, 1);
    assert.equal(r.stderr.trim().split(/\r?\n/).length, 1, r.stderr);
    assert.doesNotMatch(r.stderr, /\n\s+at /);
  }
});

test("path refuses when there is nothing to resolve against", () => {
  const noProject = run("path", "x.spec.md");
  assert.notEqual(noProject.status, 0);
  assert.match(noProject.stderr, /no aiview project for /);

  run("project", "add", "CIIP");
  const ghost = run("path", "x.spec.md", "--project", "Ghost");
  assert.notEqual(ghost.status, 0);
  assert.match(ghost.stderr, /no such project: Ghost/);
});

test("components: what a prototype offers and pulls; check: whether a host resolves", () => {
  const tools = write(
    "docs/JOBS/tools.prototype.html",
    `<html><body><div data-component="Pill" onclick="x()">p</div><span data-component="Dot">.</span><div data-bind="other.html#Thing"></div></body></html>`,
  );
  const r = run("components", tools, "--json");
  assert.equal(r.status, 0, r.stderr);
  const c = JSON.parse(r.stdout);
  assert.deepEqual(c.offers.map((o: { name: string }) => o.name), ["Pill", "Dot"]);
  assert.deepEqual(c.offers[0].warnings, ["root carries inline handler onclick"]);
  assert.deepEqual(c.pulls, [{ ref: "other.html#Thing", file: "other.html", name: "Thing" }]);
  const text = run("components", tools).stdout;
  assert.match(text, /offers\s+Pill\s+<div>\s+!! root carries inline handler onclick/);
  assert.match(text, /pulls\s+Thing\s+from other\.html/);

  const good = write("docs/JOBS/host.prototype.html", `<html><body><div data-bind="tools.prototype.html#Dot"></div></body></html>`);
  const ok = run("check", good, "--json");
  assert.equal(ok.status, 0, ok.stderr);
  assert.deepEqual(JSON.parse(ok.stdout), { file: "host.prototype.html", bound: 1, sources: ["tools.prototype.html"], errors: [], warnings: [] });
  assert.match(run("check", good).stdout, /1 bound from 1 source: tools\.prototype\.html\s+ok/);

  const bad = write("docs/JOBS/bad.prototype.html", `<html><body><div data-bind="tools.prototype.html#Nope"></div><div data-bind="missing.html#A"></div></body></html>`);
  const fail = run("check", bad);
  assert.equal(fail.status, 1);
  assert.match(fail.stdout, /error\s+tools\.prototype\.html#Nope: Component Nope not in tools\.prototype\.html/);
  assert.match(fail.stdout, /error\s+missing\.html#A: Not found: missing\.html/);

  assert.equal(run("check", path.join(toolRoot, "nope.html")).status, 1);
  assert.equal(run("components", write("docs/x.md", "# md")).status, 1);
});

test("plan check: warns on unconfirmed agent defaults, never fails the run", () => {
  const head = (status: string) =>
    `# p, plan\n\n> **Status**: ${status}\n\n## 8. Decisions\n| id | Kind | Decision | Status | Source | Slice |\n|---|---|---|---|---|---|\n| D1 | contract | x | agreed | agent default | 1 |\n`;
  const md = write("docs/JOBS/p.plan.md", head(`approved: Ada, 2026-10-14, "yes"`));
  const r = run("plan", "check", md);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /warn\s+line 3\s+approved, but 1 agent default\(s\) were never confirmed: D1 \(contract\)/);
  const j = JSON.parse(run("plan", "check", md, "--json").stdout);
  assert.equal(j.findings.length, 1);
  assert.deepEqual(j.defaults.map((d: { id: string }) => d.id), ["D1"]);

  const ok = write("docs/JOBS/q.plan.md", head(`approved: Ada, 2026-10-14, "yes"; defaults confirmed: D1`));
  assert.match(run("plan", "check", ok).stdout, /ok\s+approved, 1 decisions, 1 agent default\(s\), all confirmed/);
  assert.match(run("plan", "check", write("docs/JOBS/r.plan.md", head("draft"))).stdout, /to list at approval: D1/);
});

test("board --repo adds the repository to the project's board once, makes the project active and prints the board link scoped to the project (board-split#D41)", () => {
  assert.equal(run("project", "add", "p", "--path", toolRoot).status, 0);
  const [one, two] = ["one", "two"].map((n) => {
    fs.mkdirSync(path.join(toolRoot, "r", n, ".git"), { recursive: true });
    return path.join(toolRoot, "r", n, ".git").split("\\").join("/");
  });
  const first = run("board", "--repo", one, "--project", "p", "--port", "0", "--json");
  try {
    assert.equal(first.status, 0, first.stderr);
    const out = JSON.parse(first.stdout) as { project: string; repos: string[]; url: string };
    assert.equal(out.project, "p");
    assert.deepEqual(out.repos, [one]);
    assert.match(out.url, /^http:\/\/localhost:\d+\/#board&project=p$/);
    const again = JSON.parse(run("board", "--repo", one, "--project", "p", "--json").stdout) as { repos: string[] };
    assert.deepEqual(again.repos, [one]);
    const second = JSON.parse(run("board", "--repo", two, "--project", "p", "--json").stdout) as { repos: string[] };
    assert.deepEqual(second.repos, [one, two]);
    // no document stands for the board
    assert.deepEqual(JSON.parse(run("list", "--project", "p", "--json").stdout), []);
  } finally {
    stopServer();
  }
});

test("board with no project for the directory and none named exits 1 saying how to declare one", () => {
  const r = spawnSync(process.execPath, [CLI, "board", "--repo", "C:/r/.git"], {
    encoding: "utf8",
    cwd: os.tmpdir(),
    env: { ...process.env, AIVIEW_ROOT: toolRoot, SWARMSTORM_HOME: toolRoot },
  });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no aiview project for .*aiview project add/);
});

test("V5: project add --path . stores the absolute path, never a literal '.'", () => {
  const added = run("project", "add", "dotted", "--path", ".", "--json");
  assert.equal(added.status, 0, added.stderr);
  const [stored] = JSON.parse(added.stdout).paths as string[];
  assert.ok(path.isAbsolute(stored), stored);
  assert.notEqual(stored, ".");
});

test("serve --detach records the server's own pid, even over a stale pid file a live process holds (Q3)", async () => {
  // a pid file left behind, naming a process alive and not a server: this test's own
  write("aiview.pid", String(process.pid));
  const r = run("serve", "--detach", "--port", "0", "--json");
  assert.equal(r.status, 0, r.stderr);
  const { server } = JSON.parse(r.stdout) as { server: { pid: number; port: number; running: boolean } };
  try {
    assert.equal(server.running, true);
    assert.notEqual(server.pid, process.pid);
    assert.equal(Number(fs.readFileSync(path.join(toolRoot, "aiview.pid"), "utf8")), server.pid);
    assert.equal((await fetch(`http://127.0.0.1:${server.port}/api/documents`)).status, 200);
  } finally {
    stopServer();
  }
  // the pid recorded was the one serving: once it is stopped, the port answers no more
  await assert.rejects(fetch(`http://127.0.0.1:${server.port}/api/documents`));
});

test("a dead server's pid taken by another program after a restart: status says down, serve starts a new server, the program is left alone", () => {
  const program = spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)"], { stdio: "ignore" });
  // an older version, the one a newer CLI stops and replaces; nothing listens on port 1
  for (const [name, text] of [["pid", String(program.pid)], ["port", "1"], ["version", "0.0.1"], ["token", "x"]]) write(`aiview.${name}`, text);
  try {
    assert.match(run("status").stdout, /^server +down \(stale pidfile\)$/m);
    const r = run("serve", "--detach", "--port", "0", "--json");
    assert.equal(r.status, 0, r.stderr);
    const { server } = JSON.parse(r.stdout) as { server: { pid: number; running: boolean } };
    assert.equal(server.running, true);
    assert.notEqual(server.pid, program.pid);
    assert.doesNotThrow(() => process.kill(program.pid!, 0), "the program holding the pid was stopped");
    assert.match(run("status").stdout, new RegExp(`^server +up \\(pid ${server.pid},`, "m"));
  } finally {
    stopServer();
    program.kill();
  }
});

test("the CLI's POSTs reach a live server with the token it wrote (trust-adaptations#D4)", async () => {
  const r = run("serve", "--detach", "--port", "0", "--json");
  assert.equal(r.status, 0, r.stderr);
  const { server } = JSON.parse(r.stdout) as { server: { port: number } };
  const tokenFile = path.join(toolRoot, "aiview.token");
  try {
    assert.match(fs.readFileSync(tokenFile, "utf8"), /^[0-9a-f]{64}$/);
    const opened = run("open", write("docs/t.spec.md", "# T\n"), "--json");
    assert.equal(opened.status, 0, opened.stderr);
    // the server answered /api/open: no tab on the project, and under the suite's AIVIEW_NO_BROWSER=1 it may open
    // no browser, so it says so and why (v1-F5), never that a tab opened
    const answer = JSON.parse(opened.stdout) as { opened: boolean; browserRefusal: string | null };
    assert.equal(answer.opened, false);
    assert.match(answer.browserRefusal ?? "", /AIVIEW_NO_BROWSER=1/);
    const told = run("open", write("docs/t.spec.md", "# T\n"));
    assert.equal(told.status, 0, told.stderr);
    assert.match(told.stdout, /no tab showed [^\n]+, and no browser opened \(AIVIEW_NO_BROWSER=1\): give the person the link/);
    assert.doesNotMatch(told.stdout, /opened a new one/);
    const bare = await fetch(`http://127.0.0.1:${server.port}/api/index-changed`, { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
    assert.equal(bare.status, 403, "without the token the same POST is refused");
  } finally {
    stopServer();
  }
});
