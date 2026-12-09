# swarmstorm

The command line of [swarmstorm](https://github.com/Ovich/swarmstorm), the skills collection for Claude Code, Codex and Cursor:

- `swarmstorm aiview …` the document viewer: boards, plans, prototypes and the swarm board, in the browser.
- `swarmstorm swarm …` the swarm board the agents of a run talk on.
- `swarmstorm <tool> …` the skills' tools; `swarmstorm --help` lists them.

The skills run it pinned to the plugin's version, with nothing to install but Node 22.5 or later:

```sh
npx -y swarmstorm@<version> --help
```

Installed globally (`npm i -g swarmstorm`), `aiview` and `swarm` are on PATH too.

MIT licensed; see LICENSE.
