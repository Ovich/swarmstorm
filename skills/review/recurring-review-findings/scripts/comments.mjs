#!/usr/bin/env node

// comments/comments.mjs
import { execFileSync } from "node:child_process";

// help.mjs
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
function isProgram(moduleUrl) {
  const program = process.argv[1] && resolve(process.argv[1]).toLowerCase();
  return program === fileURLToPath(moduleUrl).toLowerCase();
}
function answerHelp(usage, moduleUrl) {
  const asked = process.argv.slice(2).some((arg) => arg === "--help" || arg === "-h");
  if (!asked || !isProgram(moduleUrl)) return;
  process.stdout.write(`${usage.trim()}
`);
  process.exit(0);
}

// comments/comments.mjs
answerHelp(
  "usage: swarmstorm comments <owner/repo> [--since ISO] [--json]\nThe thread openers of a repository's pull request reviews, by people; replies and bots dropped.",
  import.meta.url
);
function openers(comments, since = "") {
  return comments.filter((c) => !c.in_reply_to_id).filter((c) => c.user?.type !== "Bot" && !/\[bot\]$/.test(c.user?.login ?? "")).filter((c) => !since || c.created_at >= since).map((c) => ({
    pr: Number(String(c.pull_request_url ?? "").split("/").pop()),
    date: c.created_at.slice(0, 10),
    author: c.user.login,
    path: c.path,
    body: c.body.trim(),
    url: c.html_url
  })).sort((a, b) => a.pr - b.pr || a.date.localeCompare(b.date));
}
function fetchAll(repo) {
  const out = execFileSync(
    "gh",
    ["api", `repos/${repo}/pulls/comments?per_page=100&sort=created&direction=asc`, "--paginate"],
    { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
  );
  return out.split(/\]\s*\[/).map((chunk, i, all) => all.length === 1 ? chunk : (i > 0 ? "[" : "") + chunk + (i < all.length - 1 ? "]" : "")).flatMap((chunk) => JSON.parse(chunk));
}
var isMain = process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, "/").replace(/^.*\//, ""));
if (isMain) {
  const args = process.argv.slice(2);
  const repo = args.find((a) => !a.startsWith("--"));
  const json = args.includes("--json");
  const sinceAt = args.indexOf("--since");
  const since = sinceAt >= 0 ? args[sinceAt + 1] : "";
  if (!repo || !/^[\w.-]+\/[\w.-]+$/.test(repo)) {
    console.error("usage: comments.mjs <owner/repo> [--since ISO] [--json]");
    process.exit(2);
  }
  const rows = openers(fetchAll(repo), since);
  if (json) console.log(JSON.stringify(rows, null, 2));
  else for (const r of rows) console.log(`#${r.pr} ${r.date} ${r.author} ${r.path}: ${r.body.replace(/\s+/g, " ")}`);
}
export {
  openers
};
