import type { ReactNode } from "react";
import { type PauseChip } from "./runs.ts";

/** A paused run's chip (board-split#D57): the phase chip's shape, amber, a pause icon, `Needs your input` or `Paused`, the reason
 *  on hover; `code`: the run's code before the label, where several runs show side by side (All runs, U-F33). */
export function RunPause({ pause, code = null }: { pause: PauseChip; code?: string | null }) {
  const reason = pause.reason ?? (pause.label === "Needs your input" ? "The run is waiting for your input" : "The orchestrator paused the run");
  return (
    <span className="runpause" data-component="RunPause" data-pause={pause.label === "Needs your input" ? "person" : "orchestrator"} title={code ? `${code}: ${reason}` : reason}>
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
  pause = null,
  children,
}: {
  /** The run's pause (`Needs your input` or `Paused`, its reason), null when it runs (D57). */
  pause?: PauseChip | null;
  /** Its phases, null before the first. */
  children?: ReactNode;
}) {
  if (!children && !pause) return null;
  return (
    <div className={["runhead", children && "timed", pause && "paused"].filter(Boolean).join(" ")} data-component="RunViewSwitch" data-state="conversation">
      {pause && <RunPause pause={pause} />}
      {children}
    </div>
  );
}
