// U-F14 (board-split T36), T15: clients of different builds on one data home. A newer release replaces the server once
// (D28), an older one is refused and never stops it, the same release from another path shares it, another contract is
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
import { BUILT_VERSION_FILE, BoardContractMismatch, BoardServerNewer, WIRE_MAJOR, boardVersion, readServerState } from "../src/contract/wire.ts";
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

/** A data home of its own per test, its server stopped after. */
async function withHome(name: string, body: (home: string) => Promise<void>): Promise<void> {
  const home = path.join(scratch, `home-${name}`);
  try {
    await body(home);
  } finally {
    await stopBoardServer(home);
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
    // once: the newer server stays; the older client is refused, never replaces it
    await assert.rejects(ensureServer(home, older), (e: unknown) => e instanceof BoardServerNewer);
    assert.equal(readServerState(home)?.pid, second.pid);
    const log = fs.readFileSync(serverLogFile(home), "utf8");
    assert.match(log, new RegExp(`^--- \\S+ pid ${process.pid} starts a server of ${boardVersion(older)} \\(found none\\)$`, "m"));
    assert.match(log, new RegExp(`^--- \\S+ pid ${process.pid} starts a server of ${boardVersion(newer)} \\(found ${first.version}, pid ${first.pid}\\)$`, "m"));
    assert.equal(log.match(/ starts a server of /g)?.length, 2);
  }));

test("a page's reader of an older release is answered at once when a newer server takes over, and does not flood the log", { timeout: 60_000 }, () =>
  withHome("reader", async (home) => {
    const [older, newer] = [buildCopy("reader-older", "2.4.74"), buildCopy("reader-newer", "2.5.0")];
    await ensureServer(home, older);
    const reader = await openBoardReader({ dataRoot: home, swarmEntry: older });
    try {
      assert.deepEqual(await reader.repos(), []);
      await ensureServer(home, newer);
      const isNewer = (e: unknown) => e instanceof BoardServerNewer && e.serverVersion === boardVersion(newer);
      const failure = async () => reader.repos().then(() => null, (e: unknown) => e);
      // the call cut off with the connection, or one asked while it reconnects: then every one names the newer release
      let last: unknown = null;
      for (const until = Date.now() + 5_000; !isNewer(last) && Date.now() < until; ) last = await failure();
      assert.ok(isNewer(last), String(last));
      await new Promise((r) => setTimeout(r, 1_500));
      assert.ok(isNewer(await failure()));
      assert.equal(fs.readFileSync(serverLogFile(home), "utf8").match(/ refused: the server runs /g)?.length, 1);
    } finally {
      reader.close();
    }
  }));

test("an older client never stops a newer server: refused, naming both releases, the refusal in the server log", { timeout: 60_000 }, () =>
  withHome("older", async (home) => {
    const newer = await ensureServer(home, buildCopy("served-newer", "2.5.0"));
    const older = buildCopy("served-older", "2.0.1");
    await assert.rejects(ensureServer(home, older), (e: unknown) => e instanceof BoardServerNewer && e.serverVersion === newer.version && e.clientVersion === boardVersion(older));
    assert.equal(readServerState(home)?.pid, newer.pid);
    assert.match(fs.readFileSync(serverLogFile(home), "utf8"), new RegExp(`of ${boardVersion(older)} refused: the server runs ${newer.version}, newer; an older client never stops it`));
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
