// U-F14 (board-split T36), T15: clients of different builds on one data home. A newer release replaces the server once
// (D28), an older one of its contract is served, the same release from another path shares it, another contract is
// refused; the server log is appended, never truncated, so who started which build, and what it found, stays readable.
import { SKILL_HOME } from "./fixtures/skill-home.ts";
import { test, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { openBoardReader } from "../src/client/reader.ts";
import { ensureServer } from "../src/client/remote.ts";
import { stopBoardServer } from "../src/server/server.ts";
import { endProcess } from "./fixtures/server.ts";
import { BUILT_VERSION_FILE, BoardContractMismatch, WIRE_MAJOR, boardVersion, readServerState } from "../src/contract/wire.ts";
import { serverLogFile } from "../src/host/home.ts";

const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "swarm-builds-"));
after(() => fs.rmSync(scratch, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }));

/** A copy of this tool's launcher and bundle at `name`, its build declaring `release` of contract `wire`. */
const buildCopy = (name: string, release: string, wire: number = WIRE_MAJOR): string => {
  const root = path.join(scratch, name);
  fs.mkdirSync(path.join(root, "dist-cli"), { recursive: true });
  fs.copyFileSync(path.join(SKILL_HOME, "swarm.mjs"), path.join(root, "swarm.mjs"));
  fs.copyFileSync(path.join(SKILL_HOME, "dist-cli", "cli.mjs"), path.join(root, "dist-cli", "cli.mjs"));
  fs.writeFileSync(path.join(root, "dist-cli", BUILT_VERSION_FILE), JSON.stringify({ wire, release }));
  return path.join(root, "swarm.mjs");
};

/** Ends every server started on `home`, one still booting too: an older page's reader starts one while the newer takes
 *  over, which on a loaded machine reaches the start lock only once the test's own server gave it up, and stays. */
async function endServersOf(home: string): Promise<void> {
  const read = (): string => {
    try {
      return fs.readFileSync(serverLogFile(home), "utf8");
    } catch {
      return ""; // refused before any server started
    }
  };
  const started = (log: string): number => log.match(/^--- .* starts a server of /gm)?.length ?? 0;
  const booted = (log: string): number[] => [...log.matchAll(/^serve: home .*, pid (\d+), started by /gm)].map((m) => Number(m[1]));
  let log = read();
  for (const until = Date.now() + 20_000; booted(log).length < started(log) && Date.now() < until; log = read()) await new Promise((r) => setTimeout(r, 50));
  for (const pid of booted(log)) if (pid !== process.pid) endProcess(pid);
}

/** A data home of its own per test, its servers ended after. */
async function withHome(name: string, body: (home: string) => Promise<void>): Promise<void> {
  const home = path.join(scratch, `home-${name}`);
  try {
    await body(home);
  } finally {
    await stopBoardServer(home);
    await endServersOf(home);
  }
}

test("U-F14, T15: a newer release replaces the server once; the log keeps both starts and what each found", { timeout: 60_000 }, () =>
  withHome("newer", async (home) => {
    const [older, newer] = [buildCopy("older", "2.4.74"), buildCopy("newer", "2.5.0")];
    const first = await ensureServer(home, older);
    assert.equal(first.version, boardVersion(older));
    const second = await ensureServer(home, newer);
    assert.equal(second.version, boardVersion(newer));
    assert.notEqual(second.pid, first.pid);
    // once: the newer server stays, the older client served by it
    assert.equal((await ensureServer(home, older)).pid, second.pid);
    const log = fs.readFileSync(serverLogFile(home), "utf8");
    assert.match(log, new RegExp(`^--- \\S+ pid ${process.pid} starts a server of ${boardVersion(older)} \\(found none\\)$`, "m"));
    assert.match(log, new RegExp(`^--- \\S+ pid ${process.pid} starts a server of ${boardVersion(newer)} \\(found ${first.version}, pid ${first.pid}\\)$`, "m"));
    assert.equal(log.match(/ starts a server of /g)?.length, 2);
  }));

test("a page's reader of an older release keeps reading when a newer release takes the server over", { timeout: 60_000 }, () =>
  withHome("reader", async (home) => {
    const [older, newer] = [buildCopy("reader-older", "2.4.74"), buildCopy("reader-newer", "2.5.0")];
    await ensureServer(home, older);
    const reader = await openBoardReader({ dataRoot: home, swarmEntry: older });
    try {
      assert.deepEqual(await reader.repos(), []);
      const taken = await ensureServer(home, newer);
      // a call cut off with the old connection is asked again; the reader reconnects by itself
      let read: unknown = null;
      for (const until = Date.now() + 5_000; !Array.isArray(read) && Date.now() < until; ) read = await reader.repos().catch((e: unknown) => e);
      assert.deepEqual(read, []);
      assert.equal(readServerState(home)?.pid, taken.pid, "the newer server stays");
    } finally {
      reader.close();
    }
  }));

test("T15: an older client of the same contract is served by a newer server, never replaces it", { timeout: 60_000 }, () =>
  withHome("older", async (home) => {
    const newer = await ensureServer(home, buildCopy("served-newer", "2.5.0"));
    const older = await ensureServer(home, buildCopy("served-older", "2.0.1"));
    assert.equal(older.pid, newer.pid);
    assert.equal(older.version, newer.version);
  }));

test("T15: two clients of one release from different paths (npm cache, plugin) share one server", { timeout: 60_000 }, () =>
  withHome("same", async (home) => {
    const fromNpm = await ensureServer(home, buildCopy("npm-cache", "2.4.74"));
    const fromPlugin = await ensureServer(home, buildCopy("plugin", "2.4.74"));
    assert.equal(fromPlugin.pid, fromNpm.pid);
  }));

test("T15: a client of another wire contract is refused, naming both versions, and the server keeps running", { timeout: 60_000 }, () =>
  withHome("contract", async (home) => {
    const running = await ensureServer(home, buildCopy("contract-one", "2.4.74"));
    const other = buildCopy("contract-two", "3.0.0", WIRE_MAJOR + 1);
    await assert.rejects(ensureServer(home, other), (e: unknown) => e instanceof BoardContractMismatch && e.serverVersion === running.version && e.clientVersion === boardVersion(other));
    assert.equal((await ensureServer(home, buildCopy("contract-one-again", "2.4.74"))).pid, running.pid);
  }));
