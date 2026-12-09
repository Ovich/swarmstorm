// The skill folder this package builds into (`skills/companions/swarm-board/`): the launcher swarm.mjs and the
// committed dist-cli/ bundle live there, the source under `packages/swarm-board/`.
import path from "node:path";
import { fileURLToPath } from "node:url";

export const SKILL_HOME = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..", "skills", "companions", "swarm-board");
