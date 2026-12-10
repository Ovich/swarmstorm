# The shape of a bench's skill

**Text in `[brackets]` is filled from the definition; every other sentence is carried as written.**

```markdown
---
name: workbench-[bench]
description: "Use when [the bench's scope, a kind of work on a part of the product] is to be worked on with the person on the [label] workbench, or the bench's feed or scripts fail. Feeds the page from the project's own data[ and operates the walk]. Not for [the neighbouring question it does not answer]."
---

# [Label] workbench

**You own the [label] workbench**: its page, feed and scripts. Operate it with the person and keep it true, fast and easy to drive: when the project moves on, or a step is slow or awkward, adapt it in place, in the same session. No other skill maintains it.

[The bench's scope, one sentence.] [Its views, one line each: the question each answers.] [What the person does on it.]

- **A new question in this scope is a new view or mode here**, never a second bench; an idea dropped takes its view, code and feed fields with it, in the same change.
- **Every JSON on the page goes through `jsonTree`**, with its toolbar.
- **Never write a test for this bench**, its page, feed or scripts: it changes with every idea and is checked by running it.

**The page** is `[YYYY-MM-DD-bench.workbench.html]` in aiview, kind `workbench` ([the aiview link]), a working document of the data home, never in this repository; its data is in the sidecar beside it, `[YYYY-MM-DD-bench.workbench/]`.[ One page per run: the page code kept in this skill is every page's code; the feed's `init` makes a run's page with its own sidecar, and its `refresh` replaces each page's code block as `page.mjs --replace` does, the sidecar untouched.]

## Sources

| Source | Path | Written by |
|---|---|---|
| [what it is] | [path, or how it is reached] | [the code that produces it] |

The page works on these as the project produces them, never on a translation.

## Feed

**[Derived | Log].** [Derived: `node .claude/skills/workbench-[bench]/scripts/feed.mjs [--watch]`
rebuilds the runs from the sources. | Log: `node .claude/skills/workbench-[bench]/scripts/feed.mjs <verb>`
appends one entry and never rewrites one; the page is the only record of the walk.]
Only the feed writes the sidecar, through `scripts/data-folder.mjs` (from `$T workbench-data-folder --copy-to scripts`); views read it only through the page's loader, `bench`.

## Iterating

[The one command that runs the loop: feed, reload, screenshot.] [The scripts that drive the page, one line each: open a view, set its controls, screenshot, read back what it shows.] Drive the bench through them; a view or control added gets its driving script in the same change.

- **Keep your context clean**: every verb prints a short summary; `--full` or `--json` only when the summary cannot answer. Read summaries and diffs, never the raw files the bench shows.
- **The person asks from a phone**: "send me X" is `shot <view> --mobile` for a picture or `--md` on a reading verb for data, the file sent as it is, unread.
- **Read the page's code from its marker `// ---- the bench`**, never the whole file.

[The CLI's verbs, one line each, with what they print.] [The view the page opens on: the current question.]

## Operating

[Only when using the bench takes steps. Each step a script in `scripts/`, in the order
they run, with what it needs and what it leaves: start, act, hold, reset, record.]

## Drift

- **Every script checks what it depends on and fails loudly**: a source missing, a field the page reads absent, a table, column, route or container gone, named in the error with a non-zero exit.
- **A script failing, or a blank where data should be, means the project moved on: adapt the bench in place.** Read the source as it is now, change the feed, scripts and page to match it (never the data to match the page), run the feed again, show the person what changed. A source lost entirely is named to the person before anything depending on it is removed.
- **A step slow or awkward to drive is drift too**, fixed the same way.
```
