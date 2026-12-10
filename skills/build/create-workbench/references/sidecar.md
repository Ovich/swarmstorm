# The sidecar: how a bench's data is written and read

**A workbench is one registered page holding code only, and one unregistered folder beside it, the
sidecar, holding every byte of its data, written by the feed.**

```
<date>-<bench>.workbench.html          registered page (code only)
<date>-<bench>.workbench/
  manifest.json                        commit point, renamed in last
  .lock                                held by a writer
  data/<tab>/<run>/run.<h8>.json       the run minus its side files, content-hashed
  data/<tab>/<run>/<side file path>    one value moved out byte for byte
  shared/<name>.<h8>.json              shared files
  data/entries/NNNNNN.json             log benches
  data/notes/NNNNNN.json               log benches
```

- **`manifest.json` is the commit point**: it names every tab, run, side file and shared file by its current file name, so a reader sees the previous manifest or the new one, never half a write.
- **A side file** is one value of a run moved out byte for byte (a long text, a recording, a large JSON), loaded only when a view opens it; the run file keeps the rest.
- **A log bench** keeps one file per entry and one per entry's notes, numbered from 1, never rewritten by the feed except its notes.

## The writer: `scripts/data-folder.mjs`

Written into the bench skill's `scripts/` by `$T workbench-data-folder --copy-to <its scripts/>`; only `feed.mjs` imports it.

```js
writeDerived(page, { keepRuns?, shared?, tabs: { [tab]: [{ name, stopped?, run, files? }] } }) -> { written, kept, pruned }
appendEntry(page, entry) -> n
annotate(page, n, notes)
readManifest(page) -> Manifest | null
```

| Call | Does |
|---|---|
| `writeDerived` | a derived feed: each tab's runs, each its `run` object and `files` (side file path to value). Run files content-hashed; a side file rewritten only when its bytes differ; the manifest renamed in last; files named by neither the new nor the previous manifest pruned. `keepRuns` per tab, the bench's choice (default 5), can grow: only the manifest loads at open. |
| `appendEntry` | a log feed: writes the next entry under the lock, returns its number, 1-based. A log is never pruned. |
| `annotate` | merges `notes` into entry `n`'s notes. |
| `readManifest` | what is there, for a feed or a script; `null` before the first write. |

**The lock** (`.lock`) is held with a 5 s heartbeat and taken over once stale after 60 s.

## The loader: `bench`

**Inlined into the page by `page.mjs`; a view reads data through it and nothing else** (code that fetches around it is a review finding).

```js
bench.manifest() · bench.run(tab, run) · bench.file(tab, run, path) · bench.shared(name)
bench.entry(n) · bench.notes(n) · bench.view(el, name, draw) · bench.redraw() · bench.onFed(cb)
bench.state.get(key) / set(key, value) · bench.text(s)
```

- **Fetching**: relative URLs into the sidecar, through aiview's bridge, which serves the workbench frame; without it (an older aiview, `file://`) the loader says so on the page.
- **Caching**: each file cached in page memory by file name; a hashed name never changes content, so a pick back to a run costs nothing.
- **At open**: the manifest, then the remembered run of the remembered tab (else the newest run of the first tab); another run on pick, `loading <run>` shown meanwhile, never a blank.
- **A side file loads only when its view opens**: `bench.file` inside that view's `draw`, never at open; a view needing every side file of a run asks for them itself.
- **Views are async**: `bench.view(el, name, draw)` runs `draw`, sets `data-ready` on `el` once drawn, and `data-error` with the path and status when a fetch fails, rendered in the view. `bench.redraw()` draws the open views again; `bench.onFed(cb)` runs when the feed wrote a new manifest.
- **Fold thresholds**: a text over 256 KB folds to its size and a show button (`bench.text`); a run over 5 MB opens one view at a time; aiview refuses a file over 64 MB with a named error (413).
- **The person's place** (tab, run, open view, controls) is kept with `bench.state`, the page reopening where they left it.
- **JSON** through `jsonTree`, as `references/json-data.md` says.

## Reworking an existing bench

**A bench with its data in a `data block` inside the page** (written by its skill's own copy of the
old data-block script) opens and feeds as it did; it is reworked when next worked on, never by a
mechanism:

1. `$T workbench-page <path> --label "<label>" --replace` makes the page fresh at the same path: aiview id and link kept, the code between `<!-- bench-code -->` and `<!-- /bench-code -->` kept verbatim. It refuses a page without those markers.
2. The views are rewritten to load through `bench`, and put on the page by its `code.mjs`.
3. `feed.mjs` is rewritten over `data-folder.mjs`, its old `data-block.mjs` deleted, and run: the sidecar fills, the page updates in place.
4. Its `check.mjs` and `shot.mjs` are brought to the standard of the `create-workbench` skill.
