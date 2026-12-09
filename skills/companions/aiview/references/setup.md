# Setup: new machine

```sh
$T aiview init     # T="npx -y swarmstorm@2", as the aiview skill opens on
```

`init` creates the data home, adopts an index left behind by an older install, and
prints the three paths: home, docs, sqlite. `status` prints them any time; `status
--json` exposes them as `home`, `docs`, `sqlite`, `tool`. Read `docs` from there rather
than assuming it, since `SWARMSTORM_HOME` may be set.

The CLI, the server and the viewer come from the npm package `swarmstorm`, which `npx`
fetches on first use; nothing is built or installed by hand. The allow rules to show the
person, and what to do when `npx` fails, are the `swarm-board` skill's `references/setup.md`.
