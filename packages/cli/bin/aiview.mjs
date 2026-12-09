#!/usr/bin/env node
// `aiview` on PATH: the plugin's own launcher, run from this package's dist/.
import { runCompanion } from "./companion.mjs";
import { answerVersion } from "./version.mjs";

answerVersion(process.argv.slice(2));
await runCompanion("aiview", process.argv.slice(2));
