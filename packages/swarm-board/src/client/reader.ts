// The BoardReader: the board as aiview reads it (swarm-relay D23), the one module of swarm aiview
// imports. A client of the board server, read-only: an anonymous connection (a Hello with no
// member), the reading calls, and a `subscribe` that makes the server push `changed` after each
// commit. Hides the server's start when none answers, the connection and its reconnecting.
// The client loads only when a reader opens: the board page imports this module for its types and
// pure helpers, and a browser cannot evaluate the client's node modules.
import type { BoardSnapshot, RepoSummary } from "../board/board.ts";
import type { Frame, RpcMethod } from "../contract/wire.ts";

export type { BoardSnapshot, Liveness, Phase, PhaseProgress, RepoSummary, RunSummary, SnapshotMember, SnapshotEvent } from "../board/board.ts";
// The pure helpers the board page needs, so the page too reaches swarm through this door (D18).
export { planCode, nameHandle, parseMentions, BOARD_AUTHOR } from "../board/conversation/mentions.ts";
export type { Kind } from "../contract/kinds.ts";

/** board-split D47: a project as aiview reads it, the one word; `RepoSummary` is its older name, kept for readers built on it. */
type ProjectSummary = RepoSummary;

export interface BoardReader {
  /** Most recently active first, as Board.repos(). */
  repos(): Promise<RepoSummary[]>;
  /** board-split D47: the same as repos(), by the one word. */
  projects(): Promise<ProjectSummary[]>;
  /** Rejects "no project <key>", as Board.snapshot() throws. */
  snapshot(repo: string): Promise<BoardSnapshot>;
  // both reject with BoardServerNewer (`serverVersion`, `clientVersion`) once a newer release took the server over
  /** The listener hears the repository of each commit, and every repository once after a reconnect. Returns the unsubscribe. */
  onChange(listener: (repo: string) => void): () => void;
  close(): void;
}

/** How long the reader waits before it tries the server again, once the connection dropped. */
const RECONNECT_MS = 200;

/** How long it waits instead once the server is of a newer release: only a program of that release can read it, and each
 *  try is a line in the server's log. */
const OUTDATED_RETRY_MS = 60_000;

/** The calls a reader makes: reading only, never a write. */
const READING: readonly RpcMethod[] = ["repos", "snapshot"];

/** Opens the reader on the data home's board server, started first when none answers, as the CLI
 *  does. `swarmEntry`: the swarm launcher the server is started and versioned from. */
export async function openBoardReader(opts: { dataRoot: string; swarmEntry?: string }): Promise<BoardReader> {
  const { ensureServer, connectServer } = await import("./remote.ts");
  const { BoardServerNewer } = await import("../contract/wire.ts");
  type Connection = Awaited<ReturnType<typeof connectServer>>;

  const listeners = new Set<(repo: string) => void>();
  const pending = new Map<string, { resolve: (v: unknown) => void; reject: (e: Error) => void }>();
  let next = 0;
  let closed = false;
  /** Set while the server running is of a newer release than this reader: every call answers it, none waits. */
  let outdated: Error | null = null;
  /** The calls waiting for a connection, refused together when the server turns out newer. */
  const waiting = new Set<(e: Error) => void>();
  /** The repositories this reader answered about, told when it can no longer read them. */
  const known = new Set<string>();

  const tell = (repo: string): void => {
    for (const l of [...listeners]) l(repo);
  };
  const onFrame = (f: Frame): void => {
    if (f.type === "changed") return tell(f.repo);
    if (f.type !== "result") return;
    const p = pending.get(f.id);
    if (!p) return;
    pending.delete(f.id);
    if (f.ok) p.resolve(f.value);
    else p.reject(new Error(f.error));
  };

  const connect = async (): Promise<Connection> => {
    const conn = await connectServer(await ensureServer(opts.dataRoot, opts.swarmEntry));
    conn.onFrame(onFrame);
    conn.send({ type: "subscribe" });
    conn.onClose(() => {
      // the calls in flight are lost with the connection; the next ones wait for the new one
      for (const p of pending.values()) p.reject(new Error("swarm: the board server closed the connection"));
      pending.clear();
      if (closed) return;
      connection = reconnect();
    });
    return conn;
  };
  const reconnect = async (): Promise<Connection> => {
    for (;;) {
      // a minute's wait never holds a process that is done
      await new Promise((r) => (outdated ? setTimeout(r, OUTDATED_RETRY_MS).unref() : setTimeout(r, RECONNECT_MS)));
      if (closed) throw new Error("the reader is closed");
      try {
        const conn = await connect();
        outdated = null;
        // what moved while the server was away is unknown: every repository is told once
        const repos = (await callOn<RepoSummary[]>(conn, "repos", [])).map((r) => r.repo);
        for (const repo of repos) tell(repo);
        return conn;
      } catch (e) {
        if (!(e instanceof BoardServerNewer) || outdated) continue;
        outdated = e;
        for (const refuse of waiting) refuse(e);
        waiting.clear();
        for (const repo of known) tell(repo);
      }
    }
  };
  let connection: Promise<Connection> = connect();
  await connection;

  function callOn<T>(conn: Connection, method: RpcMethod, args: unknown[]): Promise<T> {
    if (!READING.includes(method)) return Promise.reject(new Error(`the reader does not call ${method}`));
    return new Promise<T>((resolve, reject) => {
      const id = `reader-${process.pid}-${++next}`;
      pending.set(id, { resolve: resolve as (v: unknown) => void, reject });
      try {
        conn.send({ type: "call", id, method, args });
      } catch (e) {
        pending.delete(id);
        reject(e as Error);
      }
    });
  }
  const call = <T>(method: RpcMethod, args: unknown[]): Promise<T> => {
    if (outdated) return Promise.reject(outdated);
    let refuse!: (e: Error) => void;
    const refused = new Promise<never>((_, reject) => (refuse = reject));
    waiting.add(refuse);
    return Promise.race([connection, refused]).then((conn) => callOn<T>(conn, method, args)).finally(() => waiting.delete(refuse));
  };

  return {
    repos: () => call("repos", []),
    projects: () => call("repos", []),
    snapshot: (repo) => (known.add(repo), call("snapshot", [repo])),
    onChange(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    close() {
      closed = true;
      listeners.clear();
      void connection.then((c) => c.close(), () => {});
    },
  };
}
