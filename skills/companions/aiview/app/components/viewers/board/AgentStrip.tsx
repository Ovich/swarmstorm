// A picked run's members, a closed run's as they ended, one row of cards under the tabs, orchestrator first (D7, D20):
// each card its member (code, then nick), its activity, the slice, what it does. A card clicked
// follows the member and narrows the conversation; clicked again, released.
import { useEffect, useState, type CSSProperties } from "react";
import { Ear } from "lucide-react";
import type { SnapshotRunner } from "../../../../../swarm/src/board/snapshot.ts";
import { activityOf, callAge, hhmm, ORCHESTRATOR, TIPS, type Activity } from "../../../lib/board/view.ts";
import { RunnerName } from "./chips.tsx";

/** How often the strip's clock moves, so a card ages from working to quiet to stale with no board change. */
const CLOCK_TICK_MS = 30_000;

/** What the card's right side says: `ended hh:mm`, or the activity and the age of the member's last act (D29). */
function activityText(p: SnapshotRunner, activity: Activity, now: number): string {
  if (activity === "ended") return p.ended ? `ended ${hhmm(p.ended)}` : "ended";
  return `${activity} · ${callAge(p, now)}`;
}

function AgentCard({ p, hue, followed, now, onFollow }: { p: SnapshotRunner; hue: number; followed: boolean; now: number; onFollow: () => void }) {
  const orch = p.slice === ORCHESTRATOR;
  const activity = activityOf(p, now);
  // the listener, as a badge apart from the label; never on the orchestrator's card (D31, D32)
  const hears = p.listening && !orch && activity !== "ended";
  return (
    <button
      className={["card", orch && "orch", p.state].filter(Boolean).join(" ")}
      style={{ "--h": hue, "--s": 60 } as CSSProperties}
      aria-pressed={followed}
      onClick={onFollow}
      data-component="AgentCard"
    >
      <span className="top">
        <RunnerName name={p.runner} />
        <span className={`state ${activity}`}>
          <i />
          {activityText(p, activity, now)}
          {hears && (
            <span className="ear" data-tip={TIPS.listening} aria-label={TIPS.listening} role="img">
              <Ear aria-hidden />
            </span>
          )}
        </span>
      </span>
      <span className="slice">{orch ? "orchestrator" : p.title ? `${p.slice} · ${p.title}` : p.slice}</span>
      <span className="doing">{p.doing}</span>
    </button>
  );
}

export function AgentStrip({
  agents,
  hue,
  follow,
  onFollow,
}: {
  agents: SnapshotRunner[];
  /** The run's hue (D19): every member's stripe takes it. */
  hue: number;
  follow: string | null;
  onFollow: (runner: string | null) => void;
}) {
  // the strip's own clock: every card's activity is read against it (the PendingCards precedent)
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), CLOCK_TICK_MS);
    return () => clearInterval(tick);
  }, []);
  if (agents.length === 0) return null;
  return (
    <section className={follow ? "agent-strip following" : "agent-strip"} data-component="AgentStrip" aria-label="Agents">
      {agents.map((p) => (
        <AgentCard key={p.runner} p={p} hue={hue} followed={follow === p.runner} now={now} onFollow={() => onFollow(follow === p.runner ? null : p.runner)} />
      ))}
    </section>
  );
}
