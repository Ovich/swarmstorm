// The package's version, what --version prints on every bin.
import fs from "node:fs";
import path from "node:path";

export const PACKAGE_VERSION = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "..", "package.json"), "utf8")).version;

/** Prints the version and exits when the command line asks only for it. */
export function answerVersion(argv) {
  if (argv.length === 1 && (argv[0] === "--version" || argv[0] === "-v")) {
    console.log(PACKAGE_VERSION);
    process.exit(0);
  }
}

/** A verb, tool or flag this version does not know: the skills that wrote it are newer than the CLI npm serves. */
export const unknownToNpm = (word) =>
  `swarmstorm ${PACKAGE_VERSION} does not know ${word}: the plugin's skills are newer than the CLI npm serves; the release is not on npm yet: tell the person and retry after it is published`;
