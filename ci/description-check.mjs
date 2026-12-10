#!/usr/bin/env node
// Every skill description is loaded in every session's skill list, whose budget is about 1% of the
// context window; past it, Claude Code drops descriptions. Fails over 220 characters for one skill,
// 8000 for all, or on < > (shown as &lt; &gt;).   Usage: node ci/description-check.mjs
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
const PER = 220, TOTAL = 8000, fails = [];
let total = 0, count = 0;
(function walk(dir) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p);
    else if (e === "SKILL.md") {
      const m = readFileSync(p, "utf8").match(/^description:\s*(.*)$/m);
      if (!m) { fails.push(`${p}: no description`); continue; }
      const d = m[1].replace(/^"(.*)"$/, "$1").replace(/\\"/g, '"');
      count++; total += d.length;
      if (d.length > PER) fails.push(`${p}: ${d.length} characters, at most ${PER}`);
      if (/[<>]/.test(d)) fails.push(`${p}: < or > in the description`);
    }
  }
})("skills");
if (total > TOTAL) fails.push(`all descriptions: ${total} characters, at most ${TOTAL}`);
if (fails.length) { console.error(fails.join("\n")); process.exit(1); }
console.log(`descriptions ok: ${count} skills, ${total} characters`);
