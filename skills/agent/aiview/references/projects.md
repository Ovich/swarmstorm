# Projects

**A project is a declared record, never guessed from a path:**

| Field | Meaning |
|---|---|
| `slug` | The name: the folder under `docs/` and the sidebar label. |
| `title` | Optional longer name; falls back to the slug. |
| `paths` | The working directories it covers, absolute, so machine-specific. |

```sh
$T aiview project add acme --path <the acme working dir on THIS machine>   # also creates docs/acme/
$T aiview project list                                                      # slugs, counts, directories, coverage
$T aiview use acme                                                          # the default project: new tabs, the CLI's fallback
```

- **Documents always live in `docs/<slug>/`**; `paths` only answers which project a working directory belongs to, the longest declared prefix winning.
- **On a data home synced between machines, give a project one path per device** (`C:\acme`, `/Users/you/acme`); adding a path never removes the others.

## Each tab keeps its project

**A tab shows one project**: the open document's, or on the board the one its address names (`#board&project=<name>[&run=<id>]`). A tab opened without one takes the project shown last (else the first). There is no global project and no All projects.

- **The person's pick in a tab's project switcher** changes that tab only, and sets where a new tab opens.
- **Every CLI verb takes its project from `--project <slug>`, else the working directory's**; neither, it is refused, naming the known projects. `list` is one project's.
- **The agent's `open` and `show` move every tab on the agent's project**, none on another; with none open there, a new tab opens.

The answer's last line says what the person now sees:

| line | meaning |
|---|---|
| `opened in <n> open tab(s) on <p>` / `shown in <n> open tab(s) on <p>` | the tabs on the project show it |
| `no tab showed <p>: opened a new one` | a new tab shows it |
| `no aiview server answered: give the person the link` | `show` reached no server: the link goes in chat |
