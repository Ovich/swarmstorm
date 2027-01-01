import { type PauseChip } from "./runs.ts";
import { PhaseStrip } from "./PhaseStrip.tsx";
import type { OpenedPhase } from "./phases.ts";

/** A paused run's chip (board-split#D57): the phase chip's shape, amber, a pause icon, `On you` or `Paused`, the reason
 *  on hover; `code`: the run's code before the label, where several runs show side by side (All runs, U-F33). */
export function RunPause({ pause, code = null }: { pause: PauseChip; code?: string | null }) {
  const reason = pause.reason ?? (pause.label === "On you" ? "The run waits on you" : "The orchestrator paused the run");
  return (
    <span className="runpause" data-component="RunPause" data-pause={pause.label === "On you" ? "person" : "orchestrator"} title={code ? `${code}: ${reason}` : reason}>
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <rect x="4" y="3" width="3" height="10" rx="1" />
        <rect x="9" y="3" width="3" height="10" rx="1" />
      </svg>
      {code && <span className="code">{code}</span>}
      <span className="name">{pause.label}</span>
    </span>
  );
}

/** A run tab's head (plan D31), always one row: its pause and its phases; none before the first phase and while it runs
 *  unpaused. What a phase asks is read in the conversation, never here. */
export function RunViewSwitch({
  phases = [],
  closedAt = null,
  shownFrom,
  pause = null,
  onPhase,
}: {
  /** Every phase the run opened, in order. */
  phases?: OpenedPhase[];
  closedAt?: string | null;
  shownFrom?: number;
  onPhase?: (seq: number) => void;
  /** The run's pause (`On you` or `Paused`, its reason), null when it runs (D57). */
  pause?: PauseChip | null;
}) {
  if (phases.length === 0 && !pause) return null;
  return (
    <div className={["runhead", phases.length > 0 && "timed", pause && "paused"].filter(Boolean).join(" ")} data-component="RunViewSwitch" data-state="conversation">
      {pause && <RunPause pause={pause} />}
      {phases.length > 0 && <PhaseStrip phases={phases} closedAt={closedAt} shownFrom={shownFrom} onPhase={onPhase} />}
    </div>
  );
}
