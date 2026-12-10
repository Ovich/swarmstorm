#!/usr/bin/env node
// `swarm` on PATH: the plugin's own launcher, run from this package's dist/.
import "./node-check.mjs";
import { runCompanion } from "./companion.mjs";
import { answerVersion } from "./version.mjs";

answerVersion(process.argv.slice(2));
await runCompanion("swarm", process.argv.slice(2));
