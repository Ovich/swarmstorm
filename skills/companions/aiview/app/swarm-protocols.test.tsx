// The swarm protocols on the board page (swarm-protocols S5.1, S9.1, S10.1; D14, D27, D29-D33): the conversation cut
// into phase sections, the protocol chip, the member cards' activity and ear, a settled flag laid out as a post and its
// references as links. Read through conversation(), narrow(), activityOf(), callAge() and the rendered components.
import { afterEach, describe, expect, test, vi } from "vitest";
import { act, cleanup, render, screen, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { BoardSnapshot, Phase, RunSummary, SnapshotEvent, SnapshotRunner } from "../../swarm/src/board/snapshot.ts";
import type { BoardState } from "./hooks/useBoard.ts";
import { activityOf, callAge, conversation, narrow, QUIET_MS, STALE_MS, TIPS, type Item } from "./lib/board/view.ts";
import { Conversation } from "./components/viewers/board/Conversation.tsx";
import { AgentStrip } from "./components/viewers/board/AgentStrip.tsx";
import { PHASED, PROTOCOL_RUN, REPOS } from "./board-fixtures.ts";

vi.mock("mermaid", () => ({
  default: { initialize: () => {}, render: async () => ({ svg: "<svg></svg>" }) },
}));
vi.stubGlobal("matchMedia", () => ({ matches: false }));

const source = vi.hoisted(() => ({ boards: {} as Record<string, BoardSnapshot> }));
vi.mock("./hooks/useBoard.ts", () => ({
  useBoard: (q: { repo: string | null; run: number | null }): BoardState => {
    const all = Object.values(source.boards);
    const snapshot = q.run !== null ? (all.find((b) => b.runs.some((r) => r.run === q.run)) ?? null) : (all[0] ?? null);
    return { repos: REPOS.filter((r) => source.boards[r.repo]), snapshot, error: snapshot ? null : "none", connection: "live" };
  },
}));
import { BoardView } from "./components/viewers/board/BoardView.tsx";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

// ── a snapshot built here ───────────────────────────────────────────────────────────

const T0 = Date.parse("2026-10-16T10:00:00Z");
const iso = (ms: number): string => new Date(ms).toISOString();
const RUN: RunSummary = { run: 1, kind: "brainstorm", plan: "idea", group: "idea", code: "ID", title: "Idea", link: null, protocol: "rounds", open: true, runners: 2, done: 0, of: 2 };
let seq = 0;
const post = (from: string, body: string, phase: number | null, over: Partial<SnapshotEvent> = {}): SnapshotEvent => ({
  seq: ++seq, at: iso(T0), kind: "msg", from, body, about: null, run: 1, channel: 1, phase, ...over,
});
const phase = (ord: number, name: string, blind: boolean, open: boolean): Phase => ({
  run: 1, ord, name, blind, who: ["a", "b"], openedAt: iso(T0), closedAt: open ? null : iso(T0),
});
const snap = (events: SnapshotEvent[], phases: Phase[], over: Partial<BoardSnapshot> = {}): BoardSnapshot => ({
  repo: "/r/.git", name: "r", runs: [RUN], lock: null, roster: [], events, queues: {}, files: [], flags: [], phases, ...over,
});
const ALL = { run: null, follow: null };
const shape = (items: Item[]): string[] => items.map((i) => (i.kind === "phase" ? `[${i.ord} ${i.name}${i.blind ? " blind" : ""}]` : i.text));

// ── Board view: conversation() ──────────────────────────────────────────────────────

describe("Board view: conversation() groups by phase (US2)", () => {
  test("items-grouped-under-phase-header: each phase's header before its first item, in phase order", () => {
    const events = [post("idea/a", "before", null), post("idea/a", "one", 1), post("idea/b", "two", 1), post("idea/a", "three", 2)];
    expect(shape(conversation(snap(events, [phase(1, "openings", true, false), phase(2, "critique", false, true)]), ALL))).toEqual([
      "before",
      "[1 openings blind]",
      "one",
      "two",
      "[2 critique]",
      "three",
    ]);
  });

  test("blind-header-marked: a header carries its phase's blind flag and whether it is open", () => {
    const items = conversation(snap([post("idea/a", "one", 1), post("idea/a", "two", 2)], [phase(1, "openings", true, false), phase(2, "critique", false, true)]), ALL);
    const headers = items.filter((i): i is Extract<Item, { kind: "phase" }> => i.kind === "phase");
    expect(headers.map((h) => [h.ord, h.blind, h.open])).toEqual([
      [1, true, false],
      [2, false, true],
    ]);
  });

  test("post-outside-phase-no-header and run-without-phases-as-before: no phase, no header", () => {
    const events = [post("idea/a", "one", null), post("idea/b", "two", null)];
    const items = conversation(snap(events, []), ALL);
    expect(items.some((i) => i.kind === "phase")).toBe(false);
    expect(shape(items)).toEqual(["one", "two"]);
    // a snapshot from before swarm-protocols, with no phases list at all, reads the same
    const { phases: _, ...old } = snap(events, []);
    expect(shape(conversation(old as BoardSnapshot, ALL))).toEqual(["one", "two"]);
  });

  test("no-join-across-header: one member's consecutive messages do not join across a phase header", () => {
    const events = [post("idea/a", "end of one", 1), post("idea/a", "start of two", 2), post("idea/a", "more of two", 2)];
    const items = conversation(snap(events, [phase(1, "one", false, false), phase(2, "two", false, true)]), ALL);
    const joined = items.filter((i) => i.kind === "message").map((i) => (i.kind === "message" ? i.joined : null));
    expect(joined).toEqual([false, false, true]);
  });

  test("empty-phase-header-dropped: a phase whose items a filter drops loses its header (D27)", () => {
    const events = [post("idea/a", "talk", 1), post("idea/b", "agreed", 2, { kind: "agreement" })];
    const items = conversation(snap(events, [phase(1, "openings", false, false), phase(2, "verdict", false, true)]), ALL);
    const kept = narrow(items, { kind: "agreements", file: null });
    expect(kept.filter((i) => i.kind === "phase").map((i) => (i.kind === "phase" ? i.name : null))).toEqual(["verdict"]);
  });
});

// ── Conversation and the run's chip, rendered ───────────────────────────────────────

describe("Conversation: phase headers rendered (US2)", () => {
  const renderPhased = () => render(<Conversation items={conversation(PHASED, ALL)} archived={null} fresh={new Set()} />);

  test("phase-header-renders-name: one PhaseHeader per phase, its name in it", () => {
    renderPhased();
    const headers = document.querySelectorAll('[data-component="PhaseHeader"]');
    expect([...headers].map((h) => h.querySelector(".name")!.textContent)).toEqual(["openings", "critique"]);
  });

  test("blind-marker-only-on-blind: the blind word, with its tip, on the blind phase's header only", () => {
    renderPhased();
    const [blind, open] = [...document.querySelectorAll<HTMLElement>('[data-component="PhaseHeader"]')];
    expect(within(blind).getByText("blind").closest("[data-tip]")!.getAttribute("data-tip")).toBe(TIPS.blind);
    expect(within(open).queryByText("blind")).toBeNull();
  });
});

describe("the protocol chip beside the run's title (D14)", () => {
  const showRun = (board: BoardSnapshot, run: number) => {
    source.boards = { [board.repo]: board };
    return render(<BoardView repos={[board.repo]} run={run} />);
  };

  test("protocol-chip-beside-title and chip-shows-current-phase: the run's tab reads its label, then its open phase", () => {
    showRun(PHASED, PROTOCOL_RUN.run);
    const tab = screen.getByRole("navigation", { name: "Runs" }).querySelector('[data-component="RunTab"][aria-pressed="true"]')!;
    expect(tab.textContent).toContain(PROTOCOL_RUN.title);
    expect(tab.querySelector('[data-component="ProtocolChip"]')!.textContent).toBe("rounds · critique");
  });

  test("no-chip-without-protocol: a run opened with no protocol and no phase has no chip", () => {
    const plain: BoardSnapshot = { ...PHASED, runs: [{ ...PROTOCOL_RUN, protocol: null }], phases: [], events: PHASED.events.map((e) => ({ ...e, phase: null })) };
    showRun(plain, PROTOCOL_RUN.run);
    expect(document.querySelector('[data-component="ProtocolChip"]')).toBeNull();
  });
});

// ── Member activity: activityOf, callAge (D29, D30, D32) ────────────────────────────

const member = (over: Partial<SnapshotRunner> = {}, actAgoMs = 0): SnapshotRunner => ({
  runner: "idea/a", nick: "Sleepy Otter", plan: "idea", slice: "a", title: "the advocate", doing: "Answering the skeptic", state: "working",
  stale: false, files: [], joined: iso(T0 - 3_600_000), ended: null, calls: 3, listening: false, on: [], lastCall: iso(T0), lastAct: iso(T0 - actAgoMs), ...over,
});

describe("activityOf and callAge (US5)", () => {
  test("working-under-5-min, quiet-at-5, stale-at-10: read from lastAct, never lastCall", () => {
    expect(activityOf(member({}, QUIET_MS - 1), T0)).toBe("working");
    expect(activityOf(member({}, QUIET_MS), T0)).toBe("quiet");
    expect(activityOf(member({}, STALE_MS - 1), T0)).toBe("quiet");
    expect(activityOf(member({}, STALE_MS), T0)).toBe("stale");
    // a pending wait keeps lastCall fresh; the label still reads the act (D30)
    expect(activityOf(member({ lastCall: iso(T0) }, STALE_MS * 3), T0)).toBe("stale");
  });

  test("waiting-at-any-age, merging, ended", () => {
    expect(activityOf(member({ state: "waiting" }, 0), T0)).toBe("waiting");
    expect(activityOf(member({ state: "waiting" }, STALE_MS * 3), T0)).toBe("waiting");
    expect(activityOf(member({ state: "merging" }, STALE_MS * 3), T0)).toBe("merging");
    expect(activityOf(member({ state: "ended", ended: iso(T0) }), T0)).toBe("ended");
    expect(activityOf(member({ state: "done" }), T0)).toBe("ended");
  });

  test("orchestrator-never-waiting: the orchestrator's card reads its activity only (D32)", () => {
    const orch = member({ runner: "idea/orchestrator", slice: "orchestrator", state: "waiting" }, 0);
    expect(activityOf(orch, T0)).toBe("working");
    expect(activityOf({ ...orch, lastAct: iso(T0 - QUIET_MS) }, T0)).toBe("quiet");
  });

  test("age-copy: just now under a minute, then minutes, then hours", () => {
    expect(callAge(member({}, 59_000), T0)).toBe("just now");
    expect(callAge(member({}, 7 * 60_000), T0)).toBe("7 min");
    expect(callAge(member({}, 59 * 60_000), T0)).toBe("59 min");
    expect(callAge(member({}, 125 * 60_000), T0)).toBe("2 h");
  });
});

// ── AgentCard, rendered in the strip (D29, D31, D32) ────────────────────────────────

const cardOf = (runner: string): HTMLElement => {
  const card = [...document.querySelectorAll<HTMLElement>('[data-component="AgentCard"]')].find((c) => c.textContent!.includes(runner.split("/")[1]));
  if (!card) throw new Error(`no card for ${runner}`);
  return card;
};
const strip = (agents: SnapshotRunner[]) => render(<AgentStrip agents={agents} hue={200} follow={null} onFollow={() => {}} />);

describe("AgentCard (US5)", () => {
  test("us5-working-with-ear and ear-on-listening-with-tip: working, listening, last act 1 min → working with the ear, tip hears mentions", () => {
    vi.useFakeTimers({ now: T0 });
    strip([member({ listening: true }, 60_000)]);
    const card = cardOf("idea/a");
    expect(card.querySelector(".state")!.className).toBe("state working");
    expect(card.querySelector(".state")!.textContent).toBe("working · 1 min");
    const ear = card.querySelector(".ear")!;
    expect(ear.getAttribute("data-tip")).toBe("hears mentions");
    expect(ear.getAttribute("aria-label")).toBe("hears mentions");
  });

  test("no-listening-label: the word listening is never the label", () => {
    vi.useFakeTimers({ now: T0 });
    strip([member({ listening: true }, 0)]);
    expect(cardOf("idea/a").querySelector(".state")!.textContent).not.toMatch(/listening/);
  });

  test("card-shows-age-and-doing: every live card shows its last act's age and its doing line", () => {
    vi.useFakeTimers({ now: T0 });
    strip([member({}, 7 * 60_000), member({ runner: "idea/b", slice: "b", nick: "Brave Badger", doing: "Reading the openings", state: "waiting" }, 0)]);
    expect(cardOf("idea/a").querySelector(".state")!.textContent).toBe("quiet · 7 min");
    expect(cardOf("idea/a").querySelector(".doing")!.textContent).toBe("Answering the skeptic");
    expect(cardOf("idea/b").querySelector(".state")!.textContent).toBe("waiting · just now");
    expect(cardOf("idea/b").querySelector(".doing")!.textContent).toBe("Reading the openings");
  });

  test("clock-moves-working-to-quiet: the strip's own clock ages a card with no new snapshot", () => {
    vi.useFakeTimers({ now: T0 });
    strip([member({}, 4 * 60_000)]);
    expect(cardOf("idea/a").querySelector(".state")!.className).toBe("state working");
    act(() => {
      vi.advanceTimersByTime(90_000);
    });
    expect(cardOf("idea/a").querySelector(".state")!.className).toBe("state quiet");
  });

  test("orchestrator-card-no-ear: listening or not, the orchestrator's card shows no ear (D32)", () => {
    vi.useFakeTimers({ now: T0 });
    strip([member({ runner: "idea/orchestrator", slice: "orchestrator", nick: "Calm Owl", listening: true, state: "waiting" }, 0)]);
    const card = cardOf("idea/orchestrator");
    expect(card.querySelector(".ear")).toBeNull();
    expect(card.querySelector(".state")!.className).toBe("state working");
  });
});

// ── Board fixes (D33) ───────────────────────────────────────────────────────────────

describe("a settled flag and its references (D33)", () => {
  const flag = (): SnapshotEvent => post("idea/a", "flag", null, { kind: "event", event: "flag", about: "a.ts", mentions: ["idea/b", "idea/a"] });
  const renderItems = (events: SnapshotEvent[]) =>
    render(<Conversation items={conversation(snap(events, [], { runs: [{ ...RUN, kind: "plan", protocol: null }] }), ALL)} archived={null} fresh={new Set()} />);

  test("settled-item-not-widget-class: a settled item matches no rule of the progress-marks widget", () => {
    const f = flag();
    const agreed = post("idea/b", "@a a the top", null, { kind: "agreement", about: "a.ts" });
    renderItems([f, agreed]);
    const item = document.getElementById(`seq-${f.seq}`)!;
    expect(item.classList.contains("settled")).toBe(true);
    const css = readFileSync(join(__dirname, "components/viewers/board/board.css"), "utf8");
    const widget = [...css.matchAll(/^\.board ([^{]+)\{([^}]*max-width: 220px[^}]*)\}/gm)].map((m) => m[1].trim());
    expect(widget.length).toBeGreaterThan(0);
    const board = document.createElement("div");
    board.className = "board";
    board.appendChild(item.parentElement!.cloneNode(true));
    const clone = board.querySelector(`#seq-${f.seq}`)!;
    for (const selector of widget) expect(clone.matches(`.board ${selector}`), selector).toBe(false);
  });

  test("settled-by-is-link: ⚑ flag settled by #n links to row n", () => {
    const f = flag();
    const agreed = post("idea/b", "@a a the top", null, { kind: "agreement", about: "a.ts" });
    renderItems([f, agreed]);
    const link = document.getElementById(`seq-${f.seq}`)!.querySelector(".what a")!;
    expect(link.textContent).toBe(`#${agreed.seq}`);
    expect(link.getAttribute("href")).toBe(`#seq-${agreed.seq}`);
  });

  test("answered-by-is-link: ⚑ flag answered by #n links to row n", () => {
    const f = flag();
    const answer = post("idea/a", "I take the bottom", null, { about: "a.ts" });
    renderItems([f, answer]);
    const link = document.getElementById(`seq-${f.seq}`)!.querySelector(".what a")!;
    expect(link.textContent).toBe(`#${answer.seq}`);
    expect(link.getAttribute("href")).toBe(`#seq-${answer.seq}`);
  });
});

