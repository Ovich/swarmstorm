// node --test scripts/skill-checklists.test.mjs   (from the repository root)
// The skills of AGENTS.md rule 17 end on a completion checklist in its grammar (completion-checklist#D9).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

/** The skills rule 17 covers: a skill joins this list in the change that gives it a checklist. */
const skillsWithChecklist = [
  "skills/plan/write-plan/SKILL.md",
  "skills/project/roadmap/SKILL.md",
  "skills/execute/execute-plan/SKILL.md",
  "skills/execute/orchestrate-plan/SKILL.md",
  "skills/swarm/SKILL.md",
  "skills/alignment/brainswarm/SKILL.md",
  "skills/review/pr-review/SKILL.md",
  "skills/ui/design-prototype/SKILL.md",
  "skills/workbench/create-workbench/SKILL.md",
  "skills/verify/verification-skill-create/SKILL.md",
  "skills/project/technical-writing/SKILL.md",
];

const CHECKLIST_HEADING = "## Completion checklist";
const ITEM_START = "- [ ] ";
const STEP_EVIDENCE_SEPARATOR = " · ";
const MAX_ITEMS = 8;

/** The line indexes of the `## ` headings outside fenced code blocks. */
function sectionHeadingLines(lines) {
  const headings = [];
  let fence = null;
  lines.forEach((line, index) => {
    const fenceMark = /^\s*(```|~~~)/.exec(line)?.[1];
    if (fenceMark) fence = fence === fenceMark ? null : fence ?? fenceMark;
    else if (!fence && line.startsWith("## ")) headings.push(index);
  });
  return headings;
}

/**
 * Reads a skill's text against the checklist grammar (completion-checklist#D9): its last `## `
 * heading is `## Completion checklist`; under it at most one lead-in line, then 1–8 items, each
 * starting `- [ ] ` and holding ` · ` on its first line, wrapping onto lines indented two spaces;
 * nothing but blank lines after the last item. Returns the problems found, none when it holds.
 */
export function checklistProblems(skillText) {
  const lines = skillText.split(/\r?\n/);
  const headings = sectionHeadingLines(lines);
  const checklistAt = headings.findLast((index) => lines[index].trimEnd() === CHECKLIST_HEADING);
  if (checklistAt === undefined) return [`no "${CHECKLIST_HEADING}" section`];
  if (checklistAt !== headings.at(-1)) {
    return [`"${CHECKLIST_HEADING}" is not the last section: "${lines[headings.at(-1)]}" follows it`];
  }

  const problems = [];
  let items = 0;
  let leadIns = 0;
  for (const [offset, line] of lines.slice(checklistAt + 1).entries()) {
    const where = `line ${checklistAt + 2 + offset}`;
    if (line.trim() === "") continue;
    if (line.startsWith(ITEM_START)) {
      items += 1;
      if (!line.includes(STEP_EVIDENCE_SEPARATOR)) problems.push(`${where}: an item without " · " between its step and its evidence`);
    } else if (items > 0 && /^ {2}\S/.test(line)) {
      continue;
    } else if (items === 0 && leadIns === 0 && !line.startsWith("-")) {
      leadIns += 1;
    } else {
      problems.push(`${where}: neither an item, a continuation indented two spaces, nor the one lead-in line: "${line}"`);
    }
  }
  if (items === 0) problems.push("the checklist has no item");
  if (items > MAX_ITEMS) problems.push(`the checklist has ${items} items, at most ${MAX_ITEMS}`);
  return problems;
}

for (const skillPath of skillsWithChecklist) {
  test(`${skillPath} ends on its completion checklist`, () => {
    assert.deepEqual(checklistProblems(readFileSync(join(repoRoot, skillPath), "utf8")), []);
  });
}

const skillOpening = "---\nname: example\ndescription: an example skill\n---\n\n# Example\n\n## Steps\n\n1. Write it.\n2. Check it.\n";
const checklistOf = (...items) => `${CHECKLIST_HEADING}\n\nWalk this before *The close*.\n\n${items.join("\n")}\n`;
const goodItem = (n) => `- [ ] Step ${n} · the check ran, exit 0`;

test("a well-formed checklist, its item wrapped and its lead-in present, holds", () => {
  const wrapped = `${goodItem(1)}, and the id\n  it printed`;
  assert.deepEqual(checklistProblems(skillOpening + "\n" + checklistOf(wrapped, goodItem(2)) + "\n\n"), []);
});

test("a skill with no checklist fails", () => {
  assert.deepEqual(checklistProblems(skillOpening), [`no "${CHECKLIST_HEADING}" section`]);
});

test("a checklist that is not the last section fails", () => {
  const problems = checklistProblems(skillOpening + "\n" + checklistOf(goodItem(1)) + "\n## The close\n\nEnd the run.\n");
  assert.equal(problems.length, 1);
  assert.match(problems[0], /is not the last section: "## The close" follows it/);
});

test("a checklist of nine items fails", () => {
  const nine = Array.from({ length: 9 }, (_, index) => goodItem(index + 1));
  assert.deepEqual(checklistProblems(skillOpening + "\n" + checklistOf(...nine)), ["the checklist has 9 items, at most 8"]);
});

test("an item without the step-evidence separator fails", () => {
  const problems = checklistProblems(skillOpening + "\n" + checklistOf(goodItem(1), "- [ ] Step 2, the check ran"));
  assert.equal(problems.length, 1);
  assert.match(problems[0], /an item without " · "/);
});

test("a second lead-in line, a ticked item and text after the items each fail", () => {
  const twoLeadIns = `${CHECKLIST_HEADING}\n\nWalk this first.\nAnd this too.\n\n${goodItem(1)}\n`;
  const ticked = checklistOf(goodItem(1), "- [x] Step 2 · the id");
  const trailing = checklistOf(goodItem(1)) + "\nA closing remark.\n";
  for (const checklist of [twoLeadIns, ticked, trailing]) {
    assert.equal(checklistProblems(skillOpening + "\n" + checklist).length, 1, checklist);
  }
});

test("a checklist shown inside a fenced block is not the skill's checklist", () => {
  const shownAsExample = skillOpening + "\n```md\n" + checklistOf(goodItem(1)) + "```\n";
  assert.deepEqual(checklistProblems(shownAsExample), [`no "${CHECKLIST_HEADING}" section`]);
});
