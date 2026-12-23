// Claude Code, the one harness the link reads (codebase-rework#D15, swarm-relay#D8, #D10): where its transcripts
// live, its word that an agent finished, and its JSONL lines decoded into transcript events. One adapter counts the
// tokens and decodes the lines, so both read the same lines. Claude Code's own wording is read here only: if it
// drifts, a task reads quiet, never missed.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { TranscriptEvent } from "../activity.ts";
import { runsBinding, startsLink, type Binding } from "../shell.ts";

/** What a search for one binding has read, by transcript: the next unread byte and what the lines before it ran. The
 *  link looks each second until it finds its own: each look reads only what was appended since the last. */
type SearchedFile = { offset: number; ranBinding: boolean; startedLink: boolean };
export type TranscriptSearch = Map<string, SearchedFile>;

export interface Harness {
  /** The newest transcript, a finished one skipped, whose agent started this binding's link, else ran its verb; null
   *  when not (yet) found. `search`: the looks before this one, for the same binding. */
  locate(b: Binding, env: NodeJS.ProcessEnv, search: TranscriptSearch): string | null;
  /** The harness's own word that the agent ended; null when it keeps none. */
  finished(t: string): boolean | null;
  /** One complete line of a transcript as events; `fallbackAt` dates a line that carries no time. */
  decode(line: string, fallbackAt: number): TranscriptEvent[];
}

/** How much of a transcript the search holds in memory at once; a longer line grows it for that line. */
const SEARCH_CHUNK_BYTES = 1024 * 1024;

/** Runs `onLine` on each complete line of `file` from byte `from` on, a chunk at a time; the byte after the last one. */
function eachLineFrom(file: string, from: number, onLine: (line: string) => void): number {
  const fd = fs.openSync(file, "r");
  try {
    const size = fs.fstatSync(fd).size;
    let offset = from;
    let length = SEARCH_CHUNK_BYTES;
    while (offset < size) {
      const chunk = Buffer.alloc(Math.min(length, size - offset));
      const read = fs.readSync(fd, chunk, 0, chunk.length, offset);
      const end = chunk.subarray(0, read).lastIndexOf(0x0a);
      if (end < 0) {
        if (read === 0 || offset + read >= size) break; // the last line, still being written
        length *= 2;
        continue;
      }
      for (const line of chunk.toString("utf8", 0, end).split("\n")) onLine(line);
      offset += end + 1;
      length = SEARCH_CHUNK_BYTES;
    }
    return offset;
  } finally {
    fs.closeSync(fd);
  }
}

/** Reads what was appended to `file` since the last look, and what its shell tool_uses (any tool whose input has a
 *  string `command`) ran for `binding`, all looks together. An unreadable file keeps what it had. */
function searchFile(file: string, binding: Binding, search: TranscriptSearch): SearchedFile {
  let seen = search.get(file) ?? { offset: 0, ranBinding: false, startedLink: false };
  try {
    if (fs.statSync(file).size < seen.offset) seen = { offset: 0, ranBinding: false, startedLink: false };
    seen.offset = eachLineFrom(file, seen.offset, (line) => {
      // the cheap test before any parsing
      if (!line.includes('"tool_use"') || !(line.includes(binding.verb) || line.includes("link"))) return;
      let obj: { type?: string; message?: { content?: unknown } };
      try {
        obj = JSON.parse(line);
      } catch {
        return;
      }
      if (obj.type !== "assistant" || !Array.isArray(obj.message?.content)) return;
      for (const part of obj.message.content as { type?: string; name?: string; input?: { command?: unknown } }[]) {
        if (part?.type !== "tool_use" || typeof part.input?.command !== "string") continue;
        seen.ranBinding ||= runsBinding(part.input.command, binding, part.name);
        seen.startedLink ||= startsLink(part.input.command, binding, part.name);
      }
    });
  } catch {
    // unreadable: looked at again next time
  }
  search.set(file, seen);
  return seen;
}

/** The metadata file the harness keeps beside a transcript. */
/** how much later than the harness's word the agent's last line may be written, the two being one moment (659 agents: 0.1 s) */
const FINISHED_WORD_LAG_MS = 2_000;
const metaFileOf = (transcript: string): string => transcript.replace(/\.jsonl$/, ".meta.json");

const mtimeOf = (file: string): number => {
  try {
    return fs.statSync(file).mtimeMs;
  } catch {
    return 0;
  }
};

// ── a line's wording ──

const MOVED_TO_BACKGROUND = /^\s*(Command running in background with ID:|Command did not complete within its .{0,40}?moved to the background \(ID:|Command was moved to the background \(ID:)/;
/** U-F30: the harness's id of a background task, as its result names it; a stop names the same id. */
const BACKGROUND_ID = /(?:with ID:|\(ID:)\s*([\w-]+)/;
/** U-F30: the calls that stop a background task by its id (no `<task-notification>` follows one). */
const STOPS_TASK = new Set(["TaskStop", "KillShell", "KillBash"]);
const OUTPUT_FILE = /Output is being written to: (.+?)(?=\.\s|\.?\s*$)/m;
const NOTIFIED_TOOL_USE = /<task-notification>[\s\S]*?<tool-use-id>([^<\s]+)<\/tool-use-id>/g;
const USAGE_COUNTS = ["input_tokens", "output_tokens", "cache_creation_input_tokens", "cache_read_input_tokens"];
const LABEL_CHARS = 80;
const COMMAND_CHARS = 500;

type TranscriptLine = {
  type?: string;
  timestamp?: unknown;
  message?: { content?: unknown; usage?: Record<string, unknown>; stop_reason?: unknown };
  attachment?: { commandMode?: unknown; prompt?: unknown };
};
type ContentPart = { type?: string; id?: string; name?: string; input?: unknown; tool_use_id?: string; text?: unknown; content?: unknown };

const timeOf = (line: { timestamp?: unknown }, fallback: number): number => {
  const t = typeof line.timestamp === "string" ? Date.parse(line.timestamp) : NaN;
  return Number.isFinite(t) ? t : fallback;
};

/** The text of a tool_result's or user line's content, string or parts. */
function textOf(content: unknown): string {
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return "";
  return content.map((p) => (typeof p === "string" ? p : p && typeof p === "object" && typeof (p as { text?: unknown }).text === "string" ? (p as { text: string }).text : "")).join("\n");
}

/** The background tasks a `<task-notification>` in this text names (either notification form, addendum F1). */
function notified(text: string, at: number): TranscriptEvent[] {
  if (!text.includes("<task-notification>")) return [];
  return [{ kind: "notified", toolUseIds: [...text.matchAll(NOTIFIED_TOOL_USE)].map((m) => m[1]), at }];
}

/** A tool call's main input as text: the command, the file, the pattern… */
function toolTarget(input: unknown): string {
  if (input && typeof input === "object") {
    const fields = input as Record<string, unknown>;
    const named = ["command", "file_path", "path", "pattern", "url", "query", "description", "prompt"].find((k) => typeof fields[k] === "string");
    return (named && (fields[named] as string)) || JSON.stringify(input);
  }
  return input !== undefined ? String(input) : "";
}

/** board-split D45: the call's own `description` and its whole command or input, for the card. */
function callWordsOf(input: unknown): { label: string | null; command: string | null } {
  const fields = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
  const label = typeof fields.description === "string" && fields.description.trim() ? fields.description.replace(/\s+/g, " ").trim().slice(0, LABEL_CHARS) : null;
  const raw = typeof fields.command === "string" ? fields.command : typeof fields.file_path === "string" ? fields.file_path : null;
  return { label, command: raw === null ? null : raw.trim().slice(0, COMMAND_CHARS) };
}

/** The four usage counts of a line, summed: the counter that moves while the member works. */
function tokensOf(usage: Record<string, unknown>): number {
  let tokens = 0;
  for (const k of USAGE_COUNTS) {
    const n = usage[k];
    if (typeof n === "number" && Number.isFinite(n)) tokens += n;
  }
  return tokens;
}

function assistantEvents(line: TranscriptLine, content: ContentPart[], at: number): TranscriptEvent[] {
  const events: TranscriptEvent[] = [];
  const usage = line.message?.usage;
  if (usage) {
    const n = (k: string) => (typeof usage[k] === "number" ? (usage[k] as number) : 0);
    const tokens = n("input_tokens") + n("cache_creation_input_tokens") + n("cache_read_input_tokens");
    // product-shape#D2: a line counting nothing (Claude Code's `<synthetic>`) says nothing of how full the member is
    if (tokens > 0) events.push({ kind: "context", tokens, at });
  }
  for (const part of content) {
    if (part?.type === "text" && typeof part.text === "string" && part.text.trim()) events.push({ kind: "said", text: part.text });
    if (part?.type !== "tool_use" || typeof part.id !== "string") continue;
    const name = part.name ?? "?";
    const input = part.input as { command?: unknown; run_in_background?: unknown; task_id?: unknown; shell_id?: unknown } | undefined;
    const stopped = STOPS_TASK.has(name) ? (input ?? {}) : {};
    const stopsTask = typeof stopped.task_id === "string" ? stopped.task_id : typeof stopped.shell_id === "string" ? stopped.shell_id : null;
    const command = typeof input?.command === "string" ? input.command : null;
    events.push({ kind: "called", id: part.id, tool: name, target: toolTarget(part.input), words: callWordsOf(part.input), command, background: input?.run_in_background === true, stopsTask, at });
  }
  events.push({ kind: "assistantEnded", asksForTool: line.message?.stop_reason === "tool_use" });
  return events;
}

function userEvents(line: TranscriptLine, content: ContentPart[], at: number): TranscriptEvent[] {
  const events: TranscriptEvent[] = typeof line.message?.content === "string" ? notified(line.message.content, at) : [];
  for (const part of content) {
    if (part?.type === "text" && typeof part.text === "string") events.push(...notified(part.text, at));
    if (part?.type !== "tool_result" || typeof part.tool_use_id !== "string") continue;
    const result = textOf(part.content);
    const movedToBackground = MOVED_TO_BACKGROUND.test(result) ? { output: OUTPUT_FILE.exec(result)?.[1]?.trim() ?? null, taskId: BACKGROUND_ID.exec(result)?.[1] ?? null } : null;
    events.push({ kind: "answered", toolUseId: part.tool_use_id, movedToBackground });
  }
  events.push({ kind: "userSpoke" });
  return events;
}

/** Claude Code: `<root>/<project>/<session>.jsonl` and `<root>/<project>/<session>/subagents/agent-*.jsonl`, each with its `.meta.json` beside. */
export const claudeCode: Harness = {
  locate(binding, env, search) {
    const session = env.CLAUDE_CODE_SESSION_ID;
    if (!session) return null;
    const root = env.SWARM_TRANSCRIPTS_ROOT || path.join(env.USERPROFILE || env.HOME || os.homedir(), ".claude", "projects");
    let projects: string[];
    try {
      projects = fs.readdirSync(root);
    } catch {
      return null;
    }
    const candidates: string[] = [];
    for (const project of projects) {
      const main = path.join(root, project, `${session}.jsonl`);
      if (fs.existsSync(main)) candidates.push(main);
      const subagents = path.join(root, project, session, "subagents");
      let names: string[] = [];
      try {
        names = fs.readdirSync(subagents);
      } catch {
        // no subagents in this project's session
      }
      for (const n of names) if (/^agent-.*\.jsonl$/.test(n)) candidates.push(path.join(subagents, n));
    }
    const newestFirst = candidates.map((file) => ({ file, mtime: mtimeOf(file) })).sort((a, b) => b.mtime - a.mtime);
    let ran: string | null = null;
    for (const { file } of newestFirst) {
      if (this.finished(file) === true) continue;
      const seen = searchFile(file, binding, search);
      if (seen.startedLink) return file;
      if (seen.ranBinding) {
        ran ??= file;
        // a member's binding is its join alone: nothing older can say more
        if (binding.verb === "join") break;
      }
    }
    return ran;
  },
  finished(transcript) {
    let text: string;
    // the word is written with the agent's last line: one older than the transcript is from a turn since resumed
    if (mtimeOf(transcript) - mtimeOf(metaFileOf(transcript)) > FINISHED_WORD_LAG_MS) return fs.existsSync(metaFileOf(transcript)) ? false : null;
    try {
      text = fs.readFileSync(metaFileOf(transcript), "utf8");
    } catch {
      return null; // no meta.json: the harness keeps no word on this one
    }
    try {
      return (JSON.parse(text) as { finished?: unknown }).finished === true;
    } catch {
      return false;
    }
  },
  /** One JSON object per line; any line's `message.usage` counts, an assistant or user line says more. */
  decode(text, fallbackAt) {
    let line: unknown;
    try {
      line = JSON.parse(text);
    } catch {
      return [{ kind: "foreign" }];
    }
    if (!line || typeof line !== "object" || Array.isArray(line)) return [{ kind: "foreign" }];
    const read = line as TranscriptLine;
    const events: TranscriptEvent[] = read.message?.usage ? [{ kind: "tokens", tokens: tokensOf(read.message.usage) }] : [];
    // a mid-turn notification arrives as an attachment line: it closes its task, never counts for the turn (F1)
    if (read.attachment?.commandMode === "task-notification" && typeof read.attachment.prompt === "string") events.push(...notified(read.attachment.prompt, timeOf(read, fallbackAt)));
    if (read.type !== "assistant" && read.type !== "user") return events;
    const at = timeOf(read, fallbackAt);
    const content = Array.isArray(read.message?.content) ? (read.message.content as ContentPart[]) : [];
    return [...events, ...(read.type === "assistant" ? assistantEvents(read, content, at) : userEvents(read, content, at))];
  },
};
