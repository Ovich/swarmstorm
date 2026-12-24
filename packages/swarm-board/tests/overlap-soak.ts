// `npm run overlap-soak [-- <scenarios> [<first seed>]]`: the overlap loop on that many new random scenarios (20), four
// at a time; exits 1 on a fault, naming the seed that gives it again.
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { simulate } from "./fixtures/overlap-sim.ts";

const [count = 20, first = Date.now() % 1_000_000, lane] = process.argv.slice(2).map(Number);
const LANES = 4;
if (lane === undefined) {
  const self = fileURLToPath(import.meta.url);
  const preload = new URL("./fixtures/outside-harness.ts", import.meta.url).href;
  const env = { ...process.env, SWARM_OVERLAP_SETTLE_MS: "10000" };
  const codes = await Promise.all(
    Array.from({ length: LANES }, (_, i) => new Promise<number>((done) => spawn(process.execPath, ["--import", preload, self, String(count), String(first), String(i)], { stdio: "inherit", env }).on("close", (c) => done(c ?? 1)))),
  );
  const failed = codes.some((c) => c !== 0);
  console.log(failed ? "overlap-soak: faults found" : `overlap-soak: ${count} scenarios from seed ${first}, no fault`);
  process.exit(failed ? 1 : 0);
}
let failed = false;
for (let seed = first + lane; seed < first + count; seed += LANES) {
  const r = await simulate(seed, 25);
  console.log(`seed ${seed}: ${r.flags.length} told, ${r.faults.length} faults`);
  if (r.faults.length) console.log(`${r.faults.join("\n")}\nthe story:\n${r.story.join("\n")}`);
  failed ||= r.faults.length > 0;
}
process.exit(failed ? 1 : 0);
