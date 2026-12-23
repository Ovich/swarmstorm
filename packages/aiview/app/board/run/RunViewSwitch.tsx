import type { Phase } from "swarm-board/src/client/reader.ts";
import { type PauseChip } from "./runs.ts";

/** A run tab's head (plan D31): its pause, its phases (`swarm phase`) and the open phase's done count; none before
 *  the first phase and while it runs unpaused. */
/** The phases drawn one by one at the strip's end; the earlier fold into one segment. */
const PHASES_SHOWN = 6;

/** Each phase's label: its name, and the nth time it opened when the run opened it more than once
 *  (a build-verify loop reads "build 1", "verify 1", "build 2"…); a name opened once stays bare. */
export function phaseLabels(phases: { name: string }[]): string[] {
  const total = new Map<string, number>();
  for (const p of phases) total.set(p.name, (total.get(p.name) ?? 0) + 1);
  const seen = new Map<string, number>();
  return phases.map((p) => {
    const nth = (seen.get(p.name) ?? 0) + 1;
    seen.set(p.name, nth);
    return (total.get(p.name) ?? 0) > 1 ? `${p.name} ${nth}` : p.name;
  });
}

const Done = () => (
  <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2.5 6.3 5 8.8l4.5-5.3" />
  </svg>
);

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

export function RunViewSwitch({
  phase = null,
  phases = [],
  pause = null,
  onPhase,
}: {
  phase?: Phase | null;
  /** Every phase the run opened, in order: drawn as a strip of names, the last one current; what a phase asks is read in
   *  the conversation, never here. Empty: the current phase alone. */
  phases?: { name: string; seq?: number }[];
  /** A phase segment clicked: its separator's seq, for the conversation to scroll back to its first messages. */
  onPhase?: (seq: number) => void;
  /** The run's pause (`On you` or `Paused`, its reason), null when it runs: shown in the head (D57). */
  pause?: PauseChip | null;
}) {
  const labels = phaseLabels(phases);
  // the conversation's head holds the pause and the phases alone: neither, no head
  if (phases.length <= 1 && !phase && !pause) return null;
  return (
    <div className="runhead" data-component="RunViewSwitch" data-state="conversation">
      {pause && (
        <RunPause pause={pause} />
      )}
      {phases.length > 1 ? (
        <span className="phases" data-component="PhaseStrip">
          {phases.length > PHASES_SHOWN && (
            <span
              className="pseg done earlier"
              title={phases
                .slice(0, phases.length - PHASES_SHOWN)
                .map((_, i) => `${i + 1}. ${labels[i]}`)
                .join("\n")}
            >
              <span className="name">{phases.length - PHASES_SHOWN} earlier</span>
            </span>
          )}
          {phases.slice(-PHASES_SHOWN).map((p, k, shownPhases) => {
            const now = k === shownPhases.length - 1;
            const label = labels[phases.length - shownPhases.length + k];
            const tip = `${label}${now ? "" : " (done)"}`;
            if (p.seq === undefined || !onPhase)
              return (
                <span key={`${k}-${p.name}`} className={now ? "pseg now" : "pseg done"} data-phase={p.name} title={tip}>
                  {!now && <Done />}
                  <span className="name">{label}</span>
                </span>
              );
            const seq = p.seq;
            return (
              <button
                type="button"
                key={`${k}-${p.name}`}
                className={now ? "pseg now" : "pseg done"}
                data-phase={p.name}
                title={`${tip}. Click to go to its start`}
                onClick={() => onPhase(seq)}
              >
                {!now && <Done />}
                <span className="name">{label}</span>
              </button>
            );
          })}
        </span>
      ) : phase && (
        <span className="runphase" data-component="RunPhase" data-phase={phase.name} title={`The run's current phase: ${phase.name}`}>
          <span className="name">{phase.name}</span>
        </span>
      )}
    </div>
  );
}
