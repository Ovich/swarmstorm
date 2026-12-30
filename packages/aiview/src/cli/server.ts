// The CLI's side of the aiview server: asking it, telling it what moved, building the UI it
// serves, and starting, reusing or replacing it.
import { spawnSync } from "node:child_process"; // AGENTS EXCEPTION (D39): the raw starter of the line marked so
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { hiddenSpawn, hiddenSpawnSync, isAlive } from "swarm-board/src/host/proc.ts";
import { compareReleases } from "swarm-board/src/host/release.ts";
import { TOOL_ROOT, type Index } from "../store/index-db.ts";
import { DATA_ROOT, defaultPort, firstFreePort } from "../host/home.ts";
import { readServerStatus, readServerToken, PID_FILE, PORT_FILE, type ServerStatus } from "../host/serverstate.ts";
import { TOKEN_HEADER } from "../server/guard.ts";
import { collectionVersion } from "../host/collectionversion.ts";
import type { ShowResponse } from "../contract/api.ts";
import { fail } from "./context.ts";

/** POST to the running server, synchronously (the CLI has no event loop to await on).
 *  false = no server, or it refused; the caller decides whether that matters. */
function postToServer(route: string, body: unknown): boolean {
  return askServer(route, body) !== null;
}

/** The same POST, with the server's answer: its body on a 200, null on anything else. */
export function askServer(route: string, body: unknown): string | null {
  const st = readServerStatus();
  if (!st.running || st.port === null) return null;
  const r = post(st.port, route, body);
  return r.status === 0 ? r.stdout : null;
}

/** One POST to `port`, by a child of its own: exit 0 and the body on a 200, 1 on anything else, null when no answer came in time. */
function post(port: number, route: string, body: unknown): { status: number | null; stdout: string } {
  const b = JSON.stringify(body);
  // the Host the server admits, and the token it wrote (trust-adaptations#D4)
  const headers = {
    host: `127.0.0.1:${port}`,
    "content-type": "application/json",
    "content-length": Buffer.byteLength(b),
    [TOKEN_HEADER]: readServerToken() ?? "",
  };
  return hiddenSpawnSync(
    process.execPath,
    [
      "-e",
      `const b=${JSON.stringify(b)};const q=require('node:http').request(
         {host:'127.0.0.1',port:${port},path:${JSON.stringify(route)},method:'POST',
          headers:${JSON.stringify(headers)}},
         r=>{r.pipe(process.stdout);r.on('end',()=>process.exitCode=r.statusCode===200?0:1)});
       q.on('error',()=>process.exit(1));q.end(b);`,
    ],
    { timeout: 5000, encoding: "utf8" },
  );
}

/** The server's files, checked against who answers: a live pid proves nothing, since after a machine's restart another
 *  program can hold it. Down and stale when no aiview server answers at the port with the token the files give. `silent`:
 *  the port took the call and said nothing in time, a server too busy to be judged. */
export function checkedServerStatus(): ServerStatus & { silent?: true } {
  const st = readServerStatus();
  if (!st.running || st.port === null) return st;
  // the harmless POST every release answers: an open tab reads its list again
  const r = post(st.port, "/api/index-changed", {});
  if (r.status === null) return { ...st, silent: true };
  return r.status === 0 && r.stdout.includes('"ok":true') ? st : { ...st, running: false, stale: true };
}

/** The server's answer to a move of the tabs, null when no server answered. */
export function askServerToMove(route: string, body: unknown): ShowResponse | null {
  const answer = askServer(route, body);
  return answer === null ? null : (JSON.parse(answer) as ShowResponse);
}

/** Records `slug` as the project shown last, the one a new tab starts on (board-split#D41), through the server when
 *  one is up, else in the index directly. It moves no tab and scopes no verb. */
export function recordRecentProject(index: Index, slug: string): void {
  if (!postToServer("/api/recent-project", { project: slug })) index.recordRecentProject(slug);
}

/** Tell an open tab that one document's pending cards moved. Reuses the `changed`
 *  event, so the tab reloads through the path the file watcher already uses. */
export function notifyPendingChanged(documentId: number): void {
  postToServer("/api/pending-changed", { id: documentId });
}

/** Tell an open tab that the document list moved. The CLI writes sqlite in its own
 *  process, so without this a newly registered document is invisible until a refresh. */
export function notifyIndexChanged(): void {
  postToServer("/api/index-changed", {});
}

/** The aiview package's source in a checkout, from the skill folder: `<repo>/packages/aiview`. */
const SOURCE_PACKAGE = path.resolve(TOOL_ROOT, "..", "..", "..", "packages", "aiview");

/** dist/ missing but the app source present -> build once; on failure, print the command. */
export function ensureDist(): void {
  if (fs.existsSync(path.join(TOOL_ROOT, "dist", "index.html"))) return;
  if (!fs.existsSync(path.join(SOURCE_PACKAGE, "app", "index.html"))) return; // no app source: legacy ui
  console.error("aiview: dist/ missing — building the UI once…");
  const npm = process.platform === "win32" ? "npm.cmd" : "npm";
  const r = spawnSync(npm, ["run", "build"], { cwd: SOURCE_PACKAGE, stdio: "inherit", shell: process.platform === "win32" });  // AGENTS EXCEPTION (D39): the person watches the build's output in this console
  if (r.status !== 0) fail(`aiview: UI build failed. Run: npm install && npm run build  (in ${SOURCE_PACKAGE})`);
}

/** Spawn a detached server and wait for its portfile. Returns the actual port. */
function spawnDetachedServer(port: number): number {
  // the files of an earlier server go first: a stale pid a process of another kind now holds must never read as this one
  try {
    fs.rmSync(PORT_FILE, { force: true });
    fs.rmSync(PID_FILE, { force: true });
  } catch {}
  // re-invoke the current entry (aiview.mjs in real use, the TS source under test)
  const child = hiddenSpawn(process.execPath, [process.argv[1], "serve", "--port", String(port)], {
    detached: true,
    stdio: "ignore",
    // never inside the package: on Windows a process's cwd cannot be renamed, so npm could not update the package while
    // the server ran (EBUSY), and every session stayed on the release the server started from
    cwd: os.tmpdir(),
  });
  child.unref();
  const t0 = Date.now();
  for (;;) {
    const st = readServerStatus();
    // up once the files are the child's own: the pid recorded is the server's (Q3)
    if (st.running && st.port !== null && st.pid === child.pid) return st.port;
    if (Date.now() - t0 > 10_000) fail(`aiview: server did not come up within 10s (port ${port} may be in use — retry with --port <n>)`);
    // synchronous CLI: a short busy-wait poll is fine here
    pause(120);
  }
}

/** Busy-wait a little: the CLI is synchronous and has no event loop to sleep on. */
const pause = (ms: number): void => {
  hiddenSpawnSync(process.execPath, ["-e", `setTimeout(()=>{},${ms})`]);
};

/** Stop the server at this pid and wait until it is gone; its files may stay behind (on
 *  Windows the kill skips its exit hook), and read as stale once the pid is dead. */
function stopServerProcess(pid: number): void {
  try {
    process.kill(pid);
  } catch {}
  const t0 = Date.now();
  while (isAlive(pid)) {
    if (Date.now() - t0 > 5_000) fail(`aiview: the running server (pid ${pid}) is an older version and did not stop within 5s; stop it and retry`);
    pause(100);
  }
}

/** The port of a server running the installed collection: the running one when its
 *  version is the installed one, else a fresh one. A running server of an older version,
 *  or with none recorded, is stopped and replaced on its own port; one of a newer version is
 *  never stopped: it serves this older CLI too within one major, and refuses it across majors, the refusal
 *  logged in the data home, so the newest release running stays the one server. With no installed version to compare against, any
 *  running server is reused. `asked` is the `--port` flag. */
export function portOfInstalledServer(asked: string | undefined): number {
  const wanted = asked ?? process.env.AIVIEW_PORT;
  const st = checkedServerStatus();
  // V2: a derived port another process already holds is passed over for the next free one; an asked port is kept as asked
  if (!st.running || st.port === null || st.pid === null) return spawnDetachedServer(wanted !== undefined ? Number(wanted) : firstFreePort(defaultPort()));
  const installed = collectionVersion(TOOL_ROOT);
  if (installed === null || st.version === installed) return st.port;
  if (st.version && compareReleases(st.version, installed) > 0) {
    if (majorOf(st.version) === majorOf(installed)) return st.port;
    try {
      fs.appendFileSync(REFUSALS_LOG, `${new Date().toISOString()} pid ${process.pid} of ${installed} refused: the server (pid ${st.pid}) runs ${st.version}, newer; an older aiview never stops it\n`);
    } catch {}
    fail(newerServerLine(st.version, installed));
  }
  // only a server that answered as ours is ever stopped: the pid of one that did not could be any program's
  if (st.silent) fail(`aiview: the running server (pid ${st.pid}, port ${st.port}) is an older version and does not answer; stop it and retry`);
  stopServerProcess(st.pid);
  return spawnDetachedServer(st.port);
}

/** What a release must share for a newer server to serve an older CLI: the CLI and the server only gain within it (AGENTS rule 18). */
const majorOf = (release: string): string => release.split(".")[0];

/** Where an older CLI's refusal is kept, beside the server's own files, for the person to read later. */
const REFUSALS_LOG = path.join(DATA_ROOT, "aiview-version-refusals.log");

/** What an older CLI reads when a server of a newer major runs: it never stops it; the agent asks the person to update. */
export const newerServerLine = (server: string, mine: string): string =>
  `aiview: the server runs swarmstorm ${server}, newer than this one (${mine}); an older swarmstorm never stops a newer server, so this call did nothing. Tell the person this session runs an old swarmstorm and ask them to update it: claude plugin marketplace update swarmstorm, then update the plugin and start a new session. Logged in ${REFUSALS_LOG.split("\\").join("/")}`;

/** What the agent reads of a move sent to its project's tabs (D41); a browser the server may not open says why
 *  (trust-adaptations v1-F5). */
export const movedLine = (r: ShowResponse, project: string, verb: string): string => {
  if (r.browserRefusal) return noBrowserLine(project, r.browserRefusal);
  if (r.opened) return `no tab showed ${project}: opened a new one`;
  return `${verb} in ${r.tabs} open tab${r.tabs > 1 ? "s" : ""} on ${project}`;
};

/** What the agent reads when no tab shows `project` and no browser may open: the reason, and the link to hand over. */
export const noBrowserLine = (project: string, refusal: string): string =>
  `no tab showed ${project}, and no browser opened (${refusal}): give the person the link`;
