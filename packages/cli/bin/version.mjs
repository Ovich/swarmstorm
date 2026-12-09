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
