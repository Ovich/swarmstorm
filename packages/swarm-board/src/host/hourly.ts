// What is said at most once an hour to each reader, kept across processes in one small file: who was told, and when.
import fs from "node:fs";

const HOUR_MS = 60 * 60_000;

/** True when `who` was not told within the hour, and marks it told now; entries past their hour are dropped. A file that
 *  cannot be read or written says true: at worst it is said twice. */
export function dueHourly(file: string, who: string, now: number = Date.now()): boolean {
  let told: [string, number][] = [];
  try {
    told = Object.entries(JSON.parse(fs.readFileSync(file, "utf8")) as Record<string, number>).filter(([, at]) => now - at < HOUR_MS);
  } catch {}
  if (told.some(([name]) => name === who)) return false;
  try {
    fs.writeFileSync(file, JSON.stringify(Object.fromEntries([...told, [who, now]])));
  } catch {}
  return true;
}
