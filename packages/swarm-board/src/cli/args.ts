// Centralized flag parsing — one place knows which flags take values.
const VALUE_FLAGS = new Set([
  "--plan",
  "--title",
  "--run",
  "--area",
  "--state",
  "--doing",
  "--file",
  "--as",
  "--about",
  "--with",
  "--timeout",
  "--project",
  "--port",
  "--onto",
  "--kind",
  "--group",
  "--seats",
  "--seat",
  "--on",
  "--blockers",
  "--role",
  "--link",
  "--since",
  "--watch",
  "--after", // board-fixes V1-1: post --after w1,w2 takes its seats as a value, never into the body
  "--person",
  "--report",
  "--report-file",
  "--unlocked",
  // thread: its filters and its paging
  "--phase",
  "--by",
  "--to",
  "--from",
  "--before",
  "--limit",
]);
/** Flags taking every value up to the next flag: `--files a b c`, or `--files "a,b,c"`. */
// V-27: --for takes seats like --files takes paths; read as a value, never as part of the phase text
const LIST_FLAGS = new Set(["--files", "--for"]);

export interface ParsedArgs {
  verb: string | undefined;
  rest: string[];
  positional: string[];
  flag(name: string): string | undefined;
  flags(name: string): string[];
  /** A list flag's values, comma-separated values split. */
  list(name: string): string[];
  has(name: string): boolean;
}

/** Council condition 3: every flag the CLI's source names, written into the bundle by build.mjs; a checkout run from
 *  source has none and refuses no flag. */
declare const __SWARM_KNOWN_FLAGS__: readonly string[] | undefined;
const KNOWN_FLAGS: ReadonlySet<string> | null = typeof __SWARM_KNOWN_FLAGS__ === "undefined" ? null : new Set(__SWARM_KNOWN_FLAGS__);

/** The first flag of a command line this version does not know, if any. */
export const unknownFlagIn = (rest: readonly string[]): string | undefined =>
  KNOWN_FLAGS ? rest.find((a) => /^--[a-z]/.test(a) && !KNOWN_FLAGS.has(a.split("=")[0])) : undefined;

export function parseArgs(argv: string[]): ParsedArgs {
  const [verb, ...rest] = argv;
  const listed = new Set<number>();
  let inList = false;
  rest.forEach((a, i) => {
    if (a.startsWith("--")) inList = LIST_FLAGS.has(a);
    else if (inList) listed.add(i);
  });
  return {
    verb,
    rest,
    positional: rest.filter((a, i) => !a.startsWith("--") && !VALUE_FLAGS.has(rest[i - 1] ?? "") && !listed.has(i)),
    flag: (name) => {
      const i = rest.indexOf(name);
      const value = i >= 0 ? rest[i + 1] : undefined;
      // a flag followed by another flag has no value: `pause "x" --person --as g/o` (board-split F2)
      return value === undefined || value.startsWith("--") ? undefined : value;
    },
    flags: (name) => rest.flatMap((a, i) => (a === name && rest[i + 1] ? [rest[i + 1]] : [])),
    list: (name) => {
      const out: string[] = [];
      let on = false;
      for (const a of rest) {
        if (a.startsWith("--")) on = a === name;
        else if (on) out.push(...a.split(",").map((x) => x.trim()).filter(Boolean));
      }
      return out;
    },
    has: (name) => rest.includes(name),
  };
}
