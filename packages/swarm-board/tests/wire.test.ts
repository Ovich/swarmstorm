// The frames (swarm-relay D4, D28): one JSON text each; an unknown type refused on decode.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { BUILT_VERSION_FILE, RPC_METHODS, WIRE_MAJOR, boardVersion, decode, encode, meet, serves, type Frame } from "../src/contract/wire.ts";
import { serverStateFile } from "../src/host/home.ts";

test("a frame round-trips through encode and decode", () => {
  const frames: Frame[] = [
    { type: "hello", version: "v", ticket: "s", member: { name: "p/S1", run: 3 }, supersede: true },
    { type: "call", id: "c1", method: "post", args: [{ name: "p/S1" }, "hi"] },
    { type: "result", id: "c1", ok: false, error: "no" },
    { type: "refused", reason: "shutdown" },
  ];
  for (const f of frames) assert.deepEqual(decode(encode(f)), f);
});

test("decode throws on an unknown type and on text that is not JSON", () => {
  assert.throws(() => decode(JSON.stringify({ type: "shout" })), /unknown frame type: shout/);
  assert.throws(() => decode(JSON.stringify([1])), /unknown frame type/);
  assert.throws(() => decode("{"));
});

test("the methods kept off the wire are not callable", () => {
  for (const m of ["onChange", "close", "livenessTick", "upkeepIfDue", "prune", "flagStale"]) assert.ok(!(RPC_METHODS as readonly string[]).includes(m), m);
});

/** A launcher with a built CLI declaring `release` of contract `wire`, as build.mjs writes it. */
function launcherDeclaring(dir: string, name: string, wire: number, release: string): string {
  const launcher = path.join(dir, name, "swarm.mjs");
  fs.mkdirSync(path.join(dir, name, "dist-cli"), { recursive: true });
  fs.writeFileSync(launcher, "launcher");
  fs.writeFileSync(path.join(dir, name, "dist-cli", "cli.mjs"), `build ${name}`);
  fs.writeFileSync(path.join(dir, name, "dist-cli", BUILT_VERSION_FILE), JSON.stringify({ wire, release }));
  return launcher;
}

test("T15: a launcher's version is the contract and release its build declares, whatever its path or bytes", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "swarm-wire-"));
  try {
    const npmCache = launcherDeclaring(dir, "npm-cache", WIRE_MAJOR, "2.4.74");
    const plugin = launcherDeclaring(dir, "plugin", WIRE_MAJOR, "2.4.74");
    assert.equal(boardVersion(npmCache), `${WIRE_MAJOR}/2.4.74`);
    assert.equal(boardVersion(npmCache), boardVersion(plugin));
    assert.equal(serverStateFile(dir), path.join(dir, "swarm-server.json"));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("T15: the source declares this contract and the collection's release", () => {
  const source = path.resolve(import.meta.dirname, "..", "src", "cli", "index.ts");
  const release = JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, "..", "..", "..", ".claude-plugin", "plugin.json"), "utf8")).version;
  assert.equal(boardVersion(source), `${WIRE_MAJOR}/${release}`);
});

test("T15: how a server meets a client: same, newer, older, or another contract", () => {
  assert.equal(meet("1/2.4.74", "1/2.4.74"), "same");
  assert.equal(meet("1/2.5.0", "1/2.4.74"), "server newer");
  assert.equal(meet("1/2.4.10", "1/2.4.9"), "server newer", "numeric, not text, order");
  assert.equal(meet("1/2.4.74", "1/2.5.0"), "server older");
  assert.equal(meet("1/2.5.0-rc1", "1/2.5.0"), "server older", "a prerelease comes before its release");
  assert.equal(meet("2/3.0.0", "1/2.4.74"), "other contract");
  assert.equal(meet("0123456789abcdef", "1/2.4.74"), "server older", "a server of before T15 is replaced once");
  assert.equal(meet("1/2.4.74", "0123456789abcdef"), "other contract", "a client of before T15 is refused");
});

test("a server serves its own release only: never an older client (refused, it never stops the server), a newer one (which replaces it) or another contract", () => {
  assert.ok(serves("1/2.4.74", "1/2.4.74"));
  assert.ok(!serves("1/2.5.0", "1/2.4.74"), "an older client is refused");
  assert.ok(!serves("1/2.4.74", "1/2.5.0"));
  assert.ok(!serves("2/3.0.0", "1/2.4.74"));
});
