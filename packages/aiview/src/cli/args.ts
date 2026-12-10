// Centralized flag parsing — one place knows which flags take values.
const VALUE_FLAGS = new Set([
  "--port",
  "--tag",
  "--untag",
  "--kind",
  "--started",
  "--group",
  "--group-title",
  "--project",
  "--title",
  "--path",
  "--component",
  "--variant",
]);

export interface ParsedArgs {
  verb: string | undefined;
  rest: string[];
  positional: string[];
  flag(name: string): string | undefined;
  flags(name: string): string[];
  has(name: string): boolean;
}

/** Council condition 3: every flag the CLI's source names, written into the bundle by build.mjs; run from source, none
 *  is refused. */
declare const __AIVIEW_KNOWN_FLAGS__: readonly string[] | undefined;
const KNOWN_FLAGS: ReadonlySet<string> | null = typeof __AIVIEW_KNOWN_FLAGS__ === "undefined" ? null : new Set(__AIVIEW_KNOWN_FLAGS__);

/** The first flag of a command line this version does not know, if any. */
export const unknownFlagIn = (rest: readonly string[]): string | undefined =>
  KNOWN_FLAGS ? rest.find((a) => /^--[a-z]/.test(a) && !KNOWN_FLAGS.has(a.split("=")[0])) : undefined;

export function parseArgs(argv: string[]): ParsedArgs {
  const [verb, ...rest] = argv;
  return {
    verb,
    rest,
    positional: rest.filter((a, i) => !a.startsWith("--") && !VALUE_FLAGS.has(rest[i - 1] ?? "")),
    flag: (name) => {
      const i = rest.indexOf(name);
      return i >= 0 ? rest[i + 1] : undefined;
    },
    flags: (name) => rest.flatMap((a, i) => (a === name && rest[i + 1] ? [rest[i + 1]] : [])),
    has: (name) => rest.includes(name),
  };
}
