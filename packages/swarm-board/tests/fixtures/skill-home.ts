// The folder swarm.mjs and its built dist-cli/ live in: this package's own root, `packages/swarm-board/`.
import path from "node:path";
import { fileURLToPath } from "node:url";

export const SKILL_HOME = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
