// Imported first by every bin, before anything newer Node alone runs: below Node 22.5 (node:sqlite, the board's
// store), one line naming the version found and the fix, exit 1. Plain syntax only, so an old Node reads it.
var found = process.versions.node;
var parts = found.split(".").map(Number);
if (parts[0] < 22 || (parts[0] === 22 && parts[1] < 5)) {
  console.error("swarmstorm needs Node 22.5 or later; this is Node " + found + ": install Node 22.5 or later, then run the same command again");
  process.exit(1);
}
