// A run's phases as its timeline draws them: each with its label and its span of time, grouped by the day it opened.
// Pure functions: the clock is the caller's.

/** A phase the run opened, as the board gives it. */
export type OpenedPhase = { name: string; seq: number; at: string };
/** `from`/`to`: its span, in ms; the next phase's opening ends it, the last one runs to the run's close or to now. */
export type TimedPhase = OpenedPhase & { label: string; day: string; from: number; to: number };
export type PhaseDay = { day: string; phases: TimedPhase[] };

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

const dayOf = (ms: number): string => new Date(ms).toLocaleDateString(undefined, { month: "short", day: "numeric" });

export function timedPhases(phases: OpenedPhase[], end: number): TimedPhase[] {
  const labels = phaseLabels(phases);
  return phases.map((p, i) => {
    const from = Date.parse(p.at);
    const to = i + 1 < phases.length ? Date.parse(phases[i + 1].at) : end;
    return { ...p, label: labels[i], day: dayOf(from), from, to: Math.max(from, to) };
  });
}

export function phaseDays(phases: TimedPhase[]): PhaseDay[] {
  const days: PhaseDay[] = [];
  for (const p of phases) {
    const last = days.at(-1);
    if (last?.day === p.day) last.phases.push(p);
    else days.push({ day: p.day, phases: [p] });
  }
  return days;
}
