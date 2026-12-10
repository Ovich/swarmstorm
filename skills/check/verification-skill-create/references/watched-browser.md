# The watched browser

**The default tool of a web front end's verifier, proposed in one line with why, declined by the person in one word**: a headed Chromium kept running on the machine, its DevTools port open, which the agent drives and the person watches and can act in; every agent of a run attaches to it, and it outlives each session. Never for a project with no web front end.

**This plugin adds no MCP server and asks no one to add one.** The agent drives the browser with a tool the person already has: a browser MCP they installed themselves, the harness's own browser, or a browser extension, attached to the running browser over its DevTools port; or, with none, a short Playwright script over that port (`chromium.connectOverCDP`). By snapshots (an element's ref) where the tool has them, never pixel coordinates.

**Launched apart and attached to, never launched by the tool**: a browser a tool launches dies with it, and each agent's connection would open its own window.

## Set it up

1. **The launcher**: `$T watched-browser --copy-to <its scripts/>` writes it into the verify skill's `scripts/`; fill its two constants: the app's address, and `SIGN_IN`, the project's command printing a fresh user's cookies as JSON (its e2e test sign-in, a seed user's login, a test helper), empty for an app with no sign-in. It needs Playwright in the project. Run once the app answers; run again, it signs a fresh user into the open window and exits.
2. **The tool**: the one the person already uses, named in the verify skill's *Look*, attached to `http://localhost:9222` (or the port the brief gives); with none, the Playwright script, kept in the verify skill's `scripts/`, each action under a time limit so one stuck action cannot hold a verifier.
3. **The verify skill's *Run the app*** names the launcher's command after the app's start, and its *Look* the tool: snapshot, click, type, resize, emulate the theme, screenshot, console and network.

## Rules a pass keeps

- **A page script carries its own time limit** (a `Promise.race` with a timer): a promise that never settles holds the verifier past any tool timeout, and only the session that started it can stop it.
- **One hand on a window at a time**: two agents driving one window read each other's state. **Parallel verifiers get a window each**, on their own ports (`--port`, `--specs-port`) as their brief gives them, each tool attached to its port.
- **Screenshots go to one folder** the verify skill names, outside the repository.
- **The browser is stopped only by whoever started it**, by its PID, as the swarm-board skill's `references/machine.md` says; a verifier attaching to a running one leaves it running.
