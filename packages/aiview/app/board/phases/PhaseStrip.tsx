import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { formatDuration } from "../duration.ts";
import { hhmm } from "../names.ts";
import { phaseDays, timedPhases, type OpenedPhase, type PhaseDay, type TimedPhase } from "./phases.ts";

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
const TICK = "M2.5 6.3 5 8.8l4.5-5.3";
const LEFT = "M7.5 2.5 4 6l3.5 3.5";
const RIGHT = "M4.5 2.5 8 6l-3.5 3.5";

/** The time now, moving while the run is open: the running phase's duration and its stretch of the line follow it. */
function useNow(moving: boolean): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!moving) return;
    const t = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(t);
  }, [moving]);
  return now;
}

/** A run's phases on one row, and under them its whole time as a line, to scale and edge to edge whatever its length.
 *  One day's phases are named, the running phase's to start with; each other day folds to its date and its count. The
 *  last phase stands outside the part that scrolls: it is always on screen. */
export function PhaseStrip({
  phases,
  closedAt = null,
  shownFrom = 0,
  onPhase,
}: {
  /** Every phase the run opened, in order, one at least. */
  phases: OpenedPhase[];
  /** When the run closed: its last phase is done and ended then; null while it is open. */
  closedAt?: string | null;
  /** The oldest message the conversation holds: a phase opened before it has nowhere to scroll to. */
  shownFrom?: number;
  /** A phase clicked: its separator's seq, for the conversation to scroll to its start. */
  onPhase?: (seq: number) => void;
}) {
  const now = useNow(closedAt === null);
  const timed = timedPhases(phases, closedAt === null ? now : Date.parse(closedAt));
  const last = timed[timed.length - 1];
  const running = closedAt === null;
  // the day named; null: the last phase's
  const [openDay, setOpenDay] = useState<string | null>(null);
  const named = openDay ?? last.day;
  // what the pointer is on, a phase or a folded day: lit in the names and on the line
  const [lit, setLit] = useState<(p: TimedPhase) => boolean>(() => () => false);
  const light = (on: (p: TimedPhase) => boolean) => ({ onMouseEnter: () => setLit(() => on), onMouseLeave: () => setLit(() => () => false) });

  const track = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState({ left: false, right: false });
  // at its end, the track stays there when its room changes: an arrow coming in, the window narrowed
  const atEnd = useRef(true);
  const measure = (): void => {
    const t = track.current;
    if (!t) return;
    const left = t.scrollLeft > 4;
    const right = t.scrollLeft + t.clientWidth < t.scrollWidth - 4;
    setMore((m) => (m.left === left && m.right === right ? m : { left, right }));
  };
  // a phase opened, or the last day back: the newest in view. Another day named: its first phase in view
  useLayoutEffect(() => {
    const t = track.current;
    if (!t) return;
    const first = openDay === null ? null : t.querySelector<HTMLElement>(".ph:not(.fold)");
    t.scrollLeft = first ? first.offsetLeft - t.offsetLeft - 34 : t.scrollWidth;
    atEnd.current = first === null;
    measure();
  }, [phases.length, openDay]);
  const settle = (): void => {
    if (track.current && atEnd.current) track.current.scrollLeft = track.current.scrollWidth;
    measure();
  };
  useLayoutEffect(settle, [more.left, more.right]);
  useEffect(() => {
    window.addEventListener("resize", settle);
    return () => window.removeEventListener("resize", settle);
  }, []);
  const scrolled = (): void => {
    const t = track.current;
    if (t) atEnd.current = t.scrollLeft + t.clientWidth >= t.scrollWidth - 4;
    measure();
  };
  const scroll = (left: number): void => track.current?.scrollBy({ left, behavior: "smooth" });

  const lasted = (p: TimedPhase): string => formatDuration(p.to - p.from);
  const tip = (p: TimedPhase): string =>
    [
      `${p.label}${p === last && running ? "" : " (done)"}`,
      `${p.day}, ${hhmm(p.at)} · ${lasted(p)}`,
      p.seq < shownFrom ? "Its start is older than the messages shown here" : "Click to go to its start",
    ].join("\n");
  const go = (p: TimedPhase): void => {
    setOpenDay(p.day === last.day ? null : p.day);
    if (p.seq >= shownFrom) onPhase?.(p.seq);
  };

  const phase = (p: TimedPhase) => {
    const live = p === last && running;
    return (
      <button
        type="button"
        key={p.seq}
        className={`ph${p === last ? " last" : ""}${lit(p) ? " lit" : ""}`}
        data-phase={p.name}
        aria-current={live ? "step" : undefined}
        title={tip(p)}
        onClick={() => go(p)}
        {...light((x) => x.seq === p.seq)}
      >
        <span className="what">
          {live ? <span className="sonar" /> : <Icon d={TICK} />}
          <span className="name">{p.label}</span>
        </span>
        <span className="when">{`${live ? "since " : ""}${hhmm(p.at)} · ${lasted(p)}`}</span>
      </button>
    );
  };
  const fold = (d: PhaseDay) => (
    <button
      type="button"
      key={d.day}
      className="ph fold"
      data-day={d.day}
      title={[...d.phases.map((p) => `${hhmm(p.at)}  ${p.label}`), "Click to show them"].join("\n")}
      onClick={() => setOpenDay(d.day)}
      {...light((x) => x.day === d.day)}
    >
      <span className="what">{d.day}</span>
      <span className="when">{`${d.phases.length} phase${d.phases.length > 1 ? "s" : ""}`}</span>
    </button>
  );

  return (
    <>
      <div className="phases" data-component="PhaseStrip">
        {more.left && (
          <button type="button" className="step" aria-label="Earlier phases" title="Earlier phases" onClick={() => scroll(-0.8 * (track.current?.clientWidth ?? 0))}>
            <Icon d={LEFT} />
          </button>
        )}
        {timed.length > 1 && (
          <div ref={track} className={`track${more.left ? " more-left" : ""}${more.right ? " more-right" : ""}`} onScroll={scrolled}>
            {phaseDays(timed.slice(0, -1)).map((d) => (d.day === named ? d.phases.map(phase) : fold(d)))}
          </div>
        )}
        {more.right && (
          <button type="button" className="step" aria-label="Later phases" title="Later phases" onClick={() => scroll(track.current?.scrollWidth ?? 0)}>
            <Icon d={RIGHT} />
          </button>
        )}
        {phase(last)}
      </div>
      {/* a dot where each phase starts; the same clicks as the names, which the keyboard and a screen reader use */}
      <div className="timeline" data-component="PhaseTimeline" aria-hidden="true">
        {timed.map((p, i) => (
          <button
            type="button"
            key={p.seq}
            tabIndex={-1}
            className={["span", p === last && running && "live", i > 0 && timed[i - 1].day !== p.day && "newday", lit(p) && "lit"].filter(Boolean).join(" ")}
            style={{ flexGrow: Math.max(1, (p.to - p.from) / 1000) }}
            data-phase={p.name}
            title={tip(p)}
            onClick={() => go(p)}
            {...light((x) => x.seq === p.seq)}
          />
        ))}
      </div>
    </>
  );
}
