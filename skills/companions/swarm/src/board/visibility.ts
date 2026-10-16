import type { Message, Participant, Phase, RunId } from "./board.ts";

const ORCHESTRATOR = "orchestrator";

/** The blind rule (swarm-protocols D8, D18): while a blind phase is open, a seat sees its own posts and
 *  the orchestrator's, never another seat's post of that phase; at close they become visible. The run's
 *  orchestrator sees every post. A post outside any phase, or of an open (non-blind) phase, is visible.
 *  Every seat-facing path to a message goes through it; the aiview snapshot does not.
 *  `phaseOf`: the board's lookup of a run's phase by its ord. */
export const visibilityOn =
  (phaseOf: (run: RunId, ord: number) => Phase | null) =>
  (message: Message, participant: Participant): boolean => {
    if (message.from === participant.name) return true;
    if (participant.slice === ORCHESTRATOR && participant.run === message.run) return true;
    // the orchestrator's own posts (its phase events included) reach every seat
    if (message.from === `${participant.plan}/${ORCHESTRATOR}` && participant.run === message.run) return true;
    if (message.phase == null) return true;
    const phase = phaseOf(message.run, message.phase);
    return !(phase && phase.blind && phase.closedAt == null);
  };
