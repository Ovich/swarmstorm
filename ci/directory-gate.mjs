#!/usr/bin/env node
// Fails when the tree ci/directory-tree.sh built holds anything the Claude plugin directory
// would refuse: a file that is not Markdown, text, JSON or YAML (LICENSE and README aside), any
// image but the plugin's icon, the non-image files over their budget together, one text file too large, too many files.
// Usage: node ci/directory-gate.mjs <tree>
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, extname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico']);
const TEXT_EXTENSIONS = new Set(['.md', '.txt', '.json', '.yaml', '.yml']);
// The plugin's icon is the one image the directory tree ships: the skills and agents hold none.
const ALLOWED_IMAGE_PATH = '.claude-plugin/icon.png';
const EXTENSIONLESS_ALLOWED = new Set(['LICENSE', 'README']);
// The plugin directory caps an organization that is not Verified at 500 KiB of non-image files
// (#11); ci/directory-tree.sh leaves skills out (FULL_ONLY) to stay under it.
const NON_IMAGE_BUDGET_BYTES = 500 * 1024;
const TEXT_FILE_LIMIT_BYTES = 256 * 1000;
const FILE_COUNT_LIMIT = 512;

function listFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? listFiles(path) : [path];
  });
}

/** Every reason the tree at `treeRoot` would be refused; empty when it passes. */
export function directoryRefusals(treeRoot) {
  const refusals = [];
  const files = listFiles(treeRoot);
  let nonImageBytes = 0;
  const nonImageSizes = [];
  for (const file of files) {
    const shown = relative(treeRoot, file).replaceAll('\\', '/');
    const extension = extname(file).toLowerCase();
    const size = statSync(file).size;
    if (IMAGE_EXTENSIONS.has(extension)) {
      if (shown !== ALLOWED_IMAGE_PATH) refusals.push(`image not allowed (only ${ALLOWED_IMAGE_PATH}): ${shown}`);
      continue;
    }
    nonImageBytes += size;
    nonImageSizes.push([size, shown]);
    const allowed = TEXT_EXTENSIONS.has(extension) || EXTENSIONLESS_ALLOWED.has(basename(file));
    if (!allowed) refusals.push(`file type not allowed: ${shown}`);
    if (basename(file) === 'package.json') refusals.push(`package.json not allowed: ${shown}`);
    if (shown.split('/').some((part) => part === 'dist' || part === 'dist-cli')) refusals.push(`build output not allowed: ${shown}`);
    if (size > TEXT_FILE_LIMIT_BYTES) refusals.push(`text file over ${TEXT_FILE_LIMIT_BYTES} bytes: ${shown} (${size})`);
    // the directory refuses a step adding a local MCP server from an organization that is not Verified
    if (allowed && /mcpServers|@playwright\/mcp|claude mcp add/.test(readFileSync(file, 'utf8'))) refusals.push(`local MCP server setup: ${shown}`);
  }
  if (nonImageBytes > NON_IMAGE_BUDGET_BYTES) {
    const largest = nonImageSizes.sort((a, b) => b[0] - a[0]).slice(0, 10).map(([size, shown]) => `  ${size} ${shown}`);
    refusals.push([`non-image files total ${nonImageBytes} bytes, over ${NON_IMAGE_BUDGET_BYTES}; the 10 largest:`, ...largest].join('\n'));
  }
  if (files.length > FILE_COUNT_LIMIT) refusals.push(`${files.length} files, over ${FILE_COUNT_LIMIT}`);
  return refusals;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const treeRoot = process.argv[2];
  if (!treeRoot) { console.error('usage: directory-gate.mjs <tree>'); process.exit(2); }
  const refusals = directoryRefusals(treeRoot);
  for (const refusal of refusals) console.error(refusal);
  if (refusals.length) process.exit(1);
  console.log(`directory tree ok: ${treeRoot}`);
}
