// Architecture guides: a skill folder whose SKILL.md frontmatter carries `paths:`, globs over the
// repository the guide speaks for. Shipped guides sit in the plugin's skills/guides/*, a project's
// in <repo>/.claude/skills/guide-*. The board names them to a member once, at its join, as skills to
// load; it checks nothing against them, at a merge or anywhere.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { compareReleases } from "../../../contract/wire.ts";

/** `name`: the guide's short name; `skill`: the skill to load; `paths`: the repo-relative globs it speaks for. */
export type Guide = { name: string; skill: string; paths: string[] };

/** The frontmatter's `name` and `paths` (inline `[a, b]`, a block list, or one scalar); null without `paths`. */
/** A flow list's items: split on the commas outside quotes and braces, so a brace glob such as `*.{ts,js}` stays one item (G41). */
function flowItems(list: string): string[] {
  const items: string[] = [];
  let item = "";
  let quote: string | null = null;
  let braces = 0;
  for (const c of list) {
    if (quote) quote = c === quote ? null : quote;
    else if (c === '"' || c === "'") quote = c;
    else if (c === "{") braces++;
    else if (c === "}") braces = Math.max(0, braces - 1);
    else if (c === "," && braces === 0) {
      items.push(item);
      item = "";
      continue;
    }
    item += c;
  }
  return [...items, item];
}

export function parseGuide(text: string, folder: string, fallback: string[] | null = null): Guide | null {
  const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text)?.[1];
  if (!fm) return null;
  const lines = fm.split(/\r?\n/);
  const unquote = (s: string): string => s.trim().replace(/^["'](.*)["']$/, "$1");
  let skill = folder;
  let paths: string[] | null = null;
  for (let i = 0; i < lines.length; i++) {
    const m = /^(\w[\w-]*):\s*(.*)$/.exec(lines[i]);
    if (!m) continue;
    if (m[1] === "name" && m[2].trim()) skill = unquote(m[2]);
    if (m[1] !== "paths") continue;
    const v = m[2].trim();
    if (v.startsWith("[")) paths = flowItems(v.replace(/^\[|\]$/g, "")).map(unquote).filter(Boolean);
    else if (v) paths = [unquote(v)];
    else {
      paths = [];
      while (i + 1 < lines.length && /^\s*-\s*/.test(lines[i + 1])) paths.push(unquote(lines[++i].replace(/^\s*-\s*/, "")));
    }
  }
  if (!paths?.length) paths = fallback;
  if (!paths?.length) return null;
  return { name: folder.replace(/^guide-/, ""), skill, paths };
}

/** Every guide in `dir`'s subfolders whose name passes `keep`. */
function guidesIn(dir: string, keep: (folder: string) => boolean, fallback: (folder: string) => string[] | null = () => null): Guide[] {
  let folders: string[];
  try {
    folders = fs.readdirSync(dir).filter(keep).sort();
  } catch {
    return [];
  }
  const out: Guide[] = [];
  for (const f of folders) {
    try {
      const g = parseGuide(fs.readFileSync(path.join(dir, f, "SKILL.md"), "utf8"), f, fallback(f));
      if (g) out.push(g);
    } catch {
      // a folder without SKILL.md is no guide
    }
  }
  return out;
}

/** What the shipped guides cover: every code file. Their frontmatter leaves `paths:` out (the plugin
 *  directory accepts no such key from community plugins); a project guide still names its own. */
export const SHIPPED_GUIDE_PATHS = ["**/*.{ts,tsx,js,jsx,mjs,cjs,py,go,rs,java,kt,cs,rb,php,swift,c,cpp,h}"];
const SHIPPED_GUIDES = new Set(["guide-complexity", "guide-deepen-module", "guide-screaming-architecture"]);

/** Where the plugin's guides are looked for (T20): the CLI runs from npm, apart from the plugin, so the guides are
 *  found where the plugin is, never beside the CLI. `given`: `join --guides <dir>`; `claudeHome`: the harness's
 *  config folder; `toolRoot`: this CLI's folder, inside a checkout when it runs from source. */
export type ShippedGuidesLookup = { given?: string | null; claudeHome?: string; toolRoot: string };

/** `${CLAUDE_CONFIG_DIR:-~/.claude}`, where Claude Code installs plugins. */
export const claudeHomeOf = (): string => process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), ".claude");

/** The installed plugin's guides, newest version first: `<claude home>/plugins/cache/swarmstorm/swarmstorm/<version>/skills/guides`. */
function installedPluginGuides(claudeHome: string): string[] {
  const versions = path.join(claudeHome, "plugins", "cache", "swarmstorm", "swarmstorm");
  let installed: string[];
  try {
    installed = fs.readdirSync(versions);
  } catch {
    return [];
  }
  return installed.sort((a, b) => compareReleases(b, a)).map((v) => path.join(versions, v, "skills", "guides"));
}

/** The repository's own guides when this CLI runs from a checkout: the nearest folder above `toolRoot` that is the plugin's root. */
function checkoutGuides(toolRoot: string): string[] {
  for (let dir = path.resolve(toolRoot); ; dir = path.dirname(dir)) {
    if (fs.existsSync(path.join(dir, ".claude-plugin", "plugin.json")) && fs.existsSync(path.join(dir, "skills", "guides"))) return [path.join(dir, "skills", "guides")];
    if (path.dirname(dir) === dir) return [];
  }
}

/** The folder the shipped guides are read from, the first of the places that holds one, and every place looked in:
 *  `--guides` alone when given; else the installed plugin (newest version), its marketplace checkout, the repository
 *  this CLI runs from. */
export function shippedGuidesHome(lookup: ShippedGuidesLookup): { dir: string | null; searched: string[] } {
  const claudeHome = lookup.claudeHome ?? claudeHomeOf();
  const places = lookup.given
    ? [path.resolve(lookup.given)]
    : [...installedPluginGuides(claudeHome), path.join(claudeHome, "plugins", "marketplaces", "swarmstorm", "skills", "guides"), ...checkoutGuides(lookup.toolRoot)];
  const dir = places.find((p) => guidesIn(p, () => true, shippedFallback).length > 0) ?? null;
  return { dir, searched: places };
}

const shippedFallback = (f: string): string[] | null => (SHIPPED_GUIDES.has(f) ? SHIPPED_GUIDE_PATHS : null);

/** The shipped guides read from `shippedDir` (none when null), then the project's; a project guide of the same name
 *  stands in for the shipped one. */
export function discoverGuides(shippedDir: string | null, repoRoot: string | null): Guide[] {
  const shipped = shippedDir ? guidesIn(shippedDir, () => true, shippedFallback) : [];
  const project = repoRoot ? guidesIn(path.join(repoRoot, ".claude", "skills"), (f) => f.startsWith("guide-")) : [];
  const names = new Set(project.map((g) => g.name));
  return [...shipped.filter((g) => !names.has(g.name)), ...project];
}

/** The line naming guides to load, or null for none. */
export const guidesLine = (guides: Guide[]): string | null =>
  guides.length ? `guides for this work: ${guides.map((g) => `${g.name} (${g.skill})`).join(", ")}; load each before editing` : null;
