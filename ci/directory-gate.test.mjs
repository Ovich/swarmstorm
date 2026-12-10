// Run: node --test ci/directory-gate.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { directoryRefusals } from './directory-gate.mjs';

function treeWith(files) {
  const root = mkdtempSync(join(tmpdir(), 'directory-gate-'));
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(join(root, path, '..'), { recursive: true });
    writeFileSync(join(root, path), content);
  }
  return root;
}

test('prompts, manifests, images, LICENSE and README pass', () => {
  const root = treeWith({ 'skills/a/SKILL.md': '# a', '.claude-plugin/plugin.json': '{}', '.claude-plugin/icon.png': 'x', LICENSE: 'MIT', 'README.md': '#', 'a/b.yaml': 'k: v' });
  assert.deepEqual(directoryRefusals(root), []);
});

test('code, extensionless files, package.json and build outputs are refused', () => {
  const root = treeWith({ 'a.mjs': '', 'b.sh': '', 'c.html': '', VERSION: '1', 'x/package.json': '{}', 'x/dist/readme.md': '' });
  const refusals = directoryRefusals(root).join('\n');
  for (const name of ['a.mjs', 'b.sh', 'c.html', 'VERSION', 'x/package.json', 'x/dist/readme.md']) assert.match(refusals, new RegExp(name.replace('.', '\\.')));
});

test('any image but the plugin icon is refused, with its path', () => {
  const refusals = directoryRefusals(treeWith({ '.claude-plugin/icon.png': 'x', 'skills/a/shot.png': 'x', 'agents/b.jpg': 'x' })).join('\n');
  assert.match(refusals, /image not allowed.*skills\/a\/shot\.png/);
  assert.match(refusals, /image not allowed.*agents\/b\.jpg/);
  assert.doesNotMatch(refusals, /: \.claude-plugin\/icon\.png/);
});

test('size and count limits are refused', () => {
  assert.match(directoryRefusals(treeWith({ 'big.md': 'x'.repeat(300_000) })).join('\n'), /text file over/);
  const many = Object.fromEntries(Array.from({ length: 300 }, (_, i) => [`m${i}.md`, 'x'.repeat(4000)]));
  assert.match(directoryRefusals(treeWith(many)).join('\n'), /non-image files total/);
  const count = Object.fromEntries(Array.from({ length: 513 }, (_, i) => [`i${i}.png`, '']));
  assert.match(directoryRefusals(treeWith(count)).join('\n'), /513 files/);
});

test('a local MCP server setup is refused', () => {
  const root = treeWith({ 'skills/a/SKILL.md': '# a', 'skills/a/references/w.md': '{ "mcpServers": { "x": { "args": ["@playwright/mcp@1"] } } }' });
  assert.equal(directoryRefusals(root).length, 1);
});
