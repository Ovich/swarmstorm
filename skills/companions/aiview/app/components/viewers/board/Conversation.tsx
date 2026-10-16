import { useLayoutEffect, useMemo, useRef } from "react";
import { hhmm, TIPS, type Item } from "../../../lib/board/view.ts";
import { RichText, RunnerName } from "./chips.tsx";
import { PostBody } from "./PostBody.tsx";

type Said = Exclude<Item, { kind: "event" | "phase" }>;
type BoardEventItem = Extract<Item, { kind: "event" }>;
type PhaseHeaderItem = Extract<Item, { kind: "phase" }>;

/** A word that explains itself (D9): dotted-underlined, focusable, its tip read by `TipLayer`.
 *  A `#<n>` in it ("flag settled by #n") links to row n when shown, as in a post body (D33). */
function TipWord({ word, tip, className, shown }: { word: string; tip: string | null; className?: string; shown?: ReadonlySet<number> }) {
  const text = <RichText text={word} mentions={false} shown={shown} />;
  if (!tip) return <span className={className}>{text}</span>;
  return (
    <span className={["tip", className].filter(Boolean).join(" ")} tabIndex={0} data-tip={tip}>
      {text}
    </span>
  );
}

const TIER_CLASS: Record<Said["tier"], string> = { act: "act", wait: "wait", decided: "decided", talk: "" };

/** An item's classes: its tier (D8), its kind, an open flag, a joined message, a fresh one. */
function saidClass(item: Said, fresh: boolean): string {
  return ["item", TIER_CLASS[item.tier], item.kind, item.kind === "flag" && item.state === "open" && "open", item.joined && "cont", fresh && "new"]
    .filter(Boolean)
    .join(" ");
}

function SaidItem({ item, fresh, seqs }: { item: Said; fresh: boolean; seqs: ReadonlySet<number> }) {
  return (
    <li id={`seq-${item.seq}`} className={saidClass(item, fresh)} data-component="ConversationItem" data-kind={item.kind} data-tier={item.tier}>
      <span className="time" title={item.at}>
        {hhmm(item.at)}
      </span>
      {!item.joined && (
        <div className="head">
          <RunnerName name={item.from} />
          {item.word && <TipWord word={item.word} tip={item.tip} className="what" shown={seqs} />}
        </div>
      )}
      <div className="text">
        <PostBody body={item.text} shown={seqs} />
      </div>
    </li>
  );
}

function BoardEventLine({ item, fresh }: { item: BoardEventItem; fresh: boolean }) {
  return (
    <li id={`seq-${item.seq}`} className={fresh ? "event new" : "event"} data-component="BoardEvent">
      <span className="time" title={item.at}>
        {hhmm(item.at)}
      </span>
      <div className="head">
        <RunnerName name={item.from} />
      </div>
      {/* the text below its author, as a message's (D8) */}
      <div className="text">
        {item.tip ? (
          <span className="tip" tabIndex={0} data-tip={item.tip}>
            <RichText text={item.text} mentions={false} />
          </span>
        ) : (
          <RichText text={item.text} mentions={false} />
        )}
      </div>
    </li>
  );
}

/** A phase's section opens (swarm-protocols): its ord and name, a blind phase marked, open or closed. */
function PhaseHeader({ item }: { item: PhaseHeaderItem }) {
  return (
    <li className={item.open ? "phase-header open" : "phase-header"} data-component="PhaseHeader" data-blind={item.blind} data-open={item.open}>
      <span className="ord">phase {item.ord}</span>
      <span className="name">{item.name}</span>
      {item.blind && <TipWord word="blind" tip={TIPS.blind} className="blind" />}
      <span className="state">{item.open ? "open" : "closed"}</span>
    </li>
  );
}

/** The one conversation (D8): every item on one grammar, the few kinds that ask something told
 *  apart by edge, weight and word; a closed run's archived line first. Reads from the bottom. */
export function Conversation({
  items,
  archived,
  fresh,
}: {
  items: Item[];
  archived: { closed: string; summary: string } | null;
  fresh: ReadonlySet<number>;
}) {
  const seqs = useMemo(() => new Set(items.map((i) => i.seq)), [items]);
  const streamRef = useRef<HTMLOListElement>(null);
  const atBottom = useRef(true);
  const onScroll = (): void => {
    const el = streamRef.current;
    if (el) atBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
  };
  useLayoutEffect(() => {
    const el = streamRef.current;
    if (el && atBottom.current) el.scrollTop = el.scrollHeight;
  }, [items]);
  return (
    <section className="convo" data-component="Conversation" aria-label="The conversation">
      <ol className="stream" aria-live="polite" ref={streamRef} onScroll={onScroll}>
        {archived && (
          <li className="archived-line" data-component="ArchivedLine">
            Archived {archived.closed} · read only · {archived.summary}
          </li>
        )}
        {items.length ? (
          items.map((i) =>
            i.kind === "phase" ? (
              <PhaseHeader key={`phase-${i.run}-${i.ord}`} item={i} />
            ) : i.kind === "event" ? (
              <BoardEventLine key={i.seq} item={i} fresh={fresh.has(i.seq)} />
            ) : (
              <SaidItem key={i.seq} item={i} fresh={fresh.has(i.seq)} seqs={seqs} />
            ),
          )
        ) : (
          <li className="none">No item yet.</li>
        )}
      </ol>
    </section>
  );
}
