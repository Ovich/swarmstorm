// workbench/scripts/data-folder.mjs
import { createHash, randomBytes } from "node:crypto";
import {
  closeSync,
  existsSync,
  mkdirSync as mkdirSync2,
  openSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmdirSync,
  statSync,
  unlinkSync,
  utimesSync,
  writeFileSync
} from "node:fs";
import { basename, dirname, join as join2 } from "node:path";

// help.mjs
import { copyFileSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
function isProgram(moduleUrl) {
  const program = process.argv[1] && resolve(process.argv[1]).toLowerCase();
  return program === fileURLToPath(moduleUrl).toLowerCase();
}
function answerCopyTo(fileName, moduleUrl) {
  const at = process.argv.indexOf("--copy-to");
  if (at < 0 || !isProgram(moduleUrl)) return;
  const dir = process.argv[at + 1];
  if (!dir) {
    console.error("usage: --copy-to <dir>");
    process.exit(2);
  }
  mkdirSync(dir, { recursive: true });
  const copy = resolve(join(dir, fileName));
  copyFileSync(fileURLToPath(moduleUrl), copy);
  console.log(copy);
  process.exit(0);
}
function answerHelp(usage, moduleUrl) {
  const asked = process.argv.slice(2).some((arg) => arg === "--help" || arg === "-h");
  if (!asked || !isProgram(moduleUrl)) return;
  process.stdout.write(`${usage.trim()}
`);
  process.exit(0);
}

// workbench/scripts/data-folder.mjs
answerHelp(
  "swarmstorm workbench-data-folder: a library, not a command. Copy it into the bench skill's scripts/ (swarmstorm workbench-data-folder --copy-to <dir>) and import it from the feed:\n  derived feed  writeDerived(page, feed) -> { written, kept, pruned }\n  log feed      appendEntry(page, entry) -> n (1-based), annotate(page, n, notes)\n  any reader    readManifest(page) -> the committed manifest, or null",
  import.meta.url
);
answerCopyTo("data-folder.mjs", import.meta.url);
var SCHEMA = 1;
var DEFAULT_KEEP_RUNS = 5;
var LOCK_HEARTBEAT_MS = 5e3;
var LOCK_STALE_MS = 6e4;
var LOCK_POLL_MS = 100;
var RENAME_RETRIES = 5;
var RENAME_RETRY_MS = 50;
var NAME = /^[A-Za-z0-9_-][A-Za-z0-9._-]*(\/[A-Za-z0-9_-][A-Za-z0-9._-]*)*$/;
var DEVICE = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;
var fail = (path, message) => {
  throw new Error(`data folder, ${path}: ${message}`);
};
var sleepMs = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
function sidecarOf(page) {
  return join2(dirname(page), basename(page).replace(/\.html?$/i, ""));
}
function checkName(name, where) {
  const bad = (why) => fail(where, `bad name ${JSON.stringify(name)}: ${why}`);
  if (typeof name !== "string" || !NAME.test(name)) bad("outside [A-Za-z0-9._-] segments joined by /");
  for (const segment of name.split("/")) {
    if (segment.endsWith(".")) bad("a segment ends in a dot");
    if (DEVICE.test(segment.split(".")[0])) bad("a Windows device name");
  }
}
function renameWithRetry(from, to) {
  for (let attempt = 0; ; attempt++) {
    try {
      return renameSync(from, to);
    } catch (e) {
      if (!["EPERM", "EBUSY", "EACCES"].includes(e.code) || attempt >= RENAME_RETRIES) {
        fail(to, `rename failed after ${attempt + 1} attempts: ${e.message}`);
      }
      sleepMs(RENAME_RETRY_MS * (attempt + 1));
    }
  }
}
var writeAtomically = (path, bytes) => {
  mkdirSync2(dirname(path), { recursive: true });
  const tmp = `${path}.${process.pid}.${randomBytes(4).toString("hex")}.tmp`;
  writeFileSync(tmp, bytes);
  renameWithRetry(tmp, path);
};
function withSidecarLock(page, work) {
  const folder = sidecarOf(page);
  mkdirSync2(folder, { recursive: true });
  const lock = join2(folder, ".lock");
  for (; ; ) {
    try {
      const fd = openSync(lock, "wx");
      writeFileSync(fd, JSON.stringify({ pid: process.pid, at: (/* @__PURE__ */ new Date()).toISOString() }));
      closeSync(fd);
      break;
    } catch (e) {
      if (e.code !== "EEXIST") throw e;
      let age = 0;
      try {
        age = Date.now() - statSync(lock).mtimeMs;
      } catch {
        continue;
      }
      if (age > LOCK_STALE_MS) {
        try {
          unlinkSync(lock);
        } catch {
        }
        continue;
      }
      sleepMs(LOCK_POLL_MS);
    }
  }
  let touchedAt = Date.now();
  const touch = () => {
    if (Date.now() - touchedAt < LOCK_HEARTBEAT_MS) return;
    touchedAt = Date.now();
    const now = /* @__PURE__ */ new Date();
    utimesSync(lock, now, now);
  };
  try {
    return work(touch);
  } finally {
    try {
      unlinkSync(lock);
    } catch {
    }
  }
}
function readManifest(page) {
  const path = join2(sidecarOf(page), "manifest.json");
  if (!existsSync(path)) return null;
  return JSON.parse(readFileSync(path, "utf8"));
}
var hash8 = (bytes) => createHash("sha256").update(bytes).digest("hex").slice(0, 8);
var toBytes = (value) => Buffer.from(JSON.stringify(value), "utf8");
var checkFeed = (page, feed) => {
  const shared = feed.shared ?? {};
  for (const name of Object.keys(shared)) checkName(name, `${page} shared`);
  for (const [tab, runs] of Object.entries(feed.tabs ?? {})) {
    checkName(tab, `${page} tab`);
    if (!Array.isArray(runs)) fail(page, `tab ${tab}: runs must be an array`);
    for (const run of runs) {
      checkName(run.name, `${page} tab ${tab} run`);
      for (const file of Object.keys(run.files ?? {})) checkName(file, `${page} run ${tab}/${run.name} file`);
    }
  }
};
var namedBy = (manifest) => {
  const names = /* @__PURE__ */ new Set();
  if (!manifest) return names;
  for (const entry of Object.values(manifest.shared ?? {})) names.add(entry.file);
  for (const [tab, { runs }] of Object.entries(manifest.tabs ?? {})) {
    for (const run of runs) {
      names.add(run.file);
      for (const file of run.files ?? []) names.add(`data/${tab}/${run.name}/${file}`);
    }
  }
  return names;
};
var listFiles = (root, under) => {
  const found = [];
  const walk = (rel) => {
    const abs = join2(root, rel);
    if (!existsSync(abs)) return;
    for (const entry of readdirSync(abs, { withFileTypes: true })) {
      const child = `${rel}/${entry.name}`;
      if (entry.isDirectory()) walk(child);
      else found.push(child);
    }
  };
  walk(under);
  return found;
};
var removeEmptyDirs = (abs) => {
  if (!existsSync(abs)) return;
  for (const entry of readdirSync(abs, { withFileTypes: true })) {
    if (entry.isDirectory()) removeEmptyDirs(join2(abs, entry.name));
  }
  if (readdirSync(abs).length === 0) rmdirSync(abs);
};
function writeDerived(page, feed) {
  checkFeed(page, feed);
  const keepRuns = feed.keepRuns ?? DEFAULT_KEEP_RUNS;
  const folder = sidecarOf(page);
  return withSidecarLock(page, (touch) => {
    const previous = readManifest(page);
    if (previous && previous.kind !== "derived") fail(folder, `a ${previous.kind} sidecar is appended to, never rewritten`);
    let written = 0;
    let kept = 0;
    const writeHashed = (prefix, value) => {
      const bytes = toBytes(value);
      const file = `${prefix}.${hash8(bytes)}.json`;
      if (existsSync(join2(folder, file))) kept++;
      else {
        writeAtomically(join2(folder, file), bytes);
        written++;
      }
      touch();
      return { file, bytes: bytes.length };
    };
    const manifest = { schema: SCHEMA, kind: "derived", fedAt: (/* @__PURE__ */ new Date()).toISOString(), shared: {}, tabs: {} };
    for (const [name, value] of Object.entries(feed.shared ?? {})) {
      manifest.shared[name] = writeHashed(`shared/${name}`, value);
    }
    const dropped = /* @__PURE__ */ new Set();
    for (const [tab, runs] of Object.entries(feed.tabs ?? {})) {
      const live = runs.slice(0, keepRuns);
      for (const run of runs.slice(keepRuns)) dropped.add(`data/${tab}/${run.name}/`);
      manifest.tabs[tab] = {
        runs: live.map((run) => {
          const dir = `data/${tab}/${run.name}`;
          const files = Object.entries(run.files ?? {});
          for (const [file, value] of files) {
            const path = join2(folder, dir, file);
            const bytes = toBytes(value);
            if (existsSync(path) && readFileSync(path).equals(bytes)) kept++;
            else {
              writeAtomically(path, bytes);
              written++;
            }
            touch();
          }
          const entry = { name: run.name, ...run.stopped !== void 0 && { stopped: run.stopped }, ...writeHashed(`${dir}/run`, run.run) };
          return { ...entry, files: files.map(([file]) => file) };
        })
      };
    }
    writeAtomically(join2(folder, "manifest.json"), Buffer.from(JSON.stringify(manifest, null, 1), "utf8"));
    written++;
    touch();
    const keep = namedBy(manifest);
    for (const name of namedBy(previous)) {
      if (![...dropped].some((dir) => name.startsWith(dir))) keep.add(name);
    }
    let pruned = 0;
    for (const file of [...listFiles(folder, "data"), ...listFiles(folder, "shared")]) {
      if (keep.has(file)) continue;
      unlinkSync(join2(folder, file));
      pruned++;
      touch();
    }
    removeEmptyDirs(join2(folder, "data"));
    removeEmptyDirs(join2(folder, "shared"));
    return { written, kept, pruned };
  });
}
var logFile = (dir, n) => `data/${dir}/${String(n).padStart(6, "0")}.json`;
var writeManifest = (folder, manifest) => writeAtomically(join2(folder, "manifest.json"), Buffer.from(JSON.stringify(manifest, null, 1), "utf8"));
var readLogManifest = (page, folder) => {
  const manifest = readManifest(page) ?? { schema: SCHEMA, kind: "log", count: 0, notes: [] };
  if (manifest.kind !== "log") fail(folder, `a ${manifest.kind} sidecar is written whole, never appended to`);
  return manifest;
};
function appendEntry(page, entry) {
  const folder = sidecarOf(page);
  return withSidecarLock(page, (touch) => {
    const manifest = readLogManifest(page, folder);
    const n = manifest.count + 1;
    writeAtomically(join2(folder, logFile("entries", n)), toBytes(entry));
    touch();
    writeManifest(folder, { ...manifest, count: n });
    return n;
  });
}
function annotate(page, n, notes) {
  const folder = sidecarOf(page);
  withSidecarLock(page, (touch) => {
    const manifest = readLogManifest(page, folder);
    if (!Number.isInteger(n) || n < 1 || n > manifest.count) fail(folder, `no entry ${n} to annotate (count ${manifest.count})`);
    const path = join2(folder, logFile("notes", n));
    const merged = { ...existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : {}, ...notes };
    writeAtomically(path, toBytes(merged));
    touch();
    if (!manifest.notes.includes(n)) writeManifest(folder, { ...manifest, notes: [...manifest.notes, n].sort((a, b) => a - b) });
  });
}
export {
  annotate,
  appendEntry,
  checkName,
  readManifest,
  renameWithRetry,
  sidecarOf,
  withSidecarLock,
  writeDerived
};
