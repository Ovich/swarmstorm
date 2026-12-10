# The watched browser

**The default tool of a web front end's verifier, proposed in one line with why, declined by the person in one word**: a headed Chromium kept running on the machine, a browser MCP attached to it over DevTools. The agent drives it by snapshots (an element's ref, never pixel coordinates), faster and far cheaper in context than screenshots; the person watches and can act in the same window; every agent of a run attaches to it, and it outlives each session. **Declined, or a team on another browser tool** (one built into its harness, an extension): that tool, as `web.md` says. Never for a project with no web front end.

**Launched apart and attached to, never launched by the MCP**: a browser the MCP launches dies with its server, and each agent's connection would open its own window.

## Set it up

1. **The launcher**: `$T watched-browser --copy-to <its scripts/>` writes it into the verify skill's `scripts/`; fill its two constants: the app's address, and `SIGN_IN`, the project's command printing a fresh user's cookies as JSON (its e2e test sign-in, a seed user's login, a test helper), empty for an app with no sign-in. It needs Playwright in the project. Run once the app answers; run again, it signs a fresh user into the open window and exits.
2. **The MCP entry**, in the project's own `.mcp.json`, on the person's yes (never in the person's harness settings, never shipped by this plugin):

   ```json
   { "mcpServers": { "watched-browser": { "command": "npx", "args": [
     "-y", "@playwright/mcp@<version>", "--cdp-endpoint", "http://localhost:9222",
     "--timeout-action", "10000", "--timeout-navigation", "60000"
   ] } } }
   ```

   **The version pinned** to the one the proof pass ran on, a bump a deliberate change; **the timeouts set**, so one stuck action cannot hold a verifier. The harness loads the entry at its next start.
3. **The verify skill's *Run the app*** names the launcher's command after the app's start, and its *Look* the MCP: snapshot, click, type, resize, emulate the theme, screenshot, console and network.

## Rules a pass keeps

- **A page script carries its own time limit** (a `Promise.race` with a timer): a promise that never settles holds the verifier past any MCP timeout, and only the session that started it can stop it.
- **One hand on a window at a time**: two agents driving one window read each other's state. **Parallel verifiers get a window each**, on their own ports (`--port`, `--specs-port`) as their brief gives them, each MCP entry pointing at its port.
- **Screenshots go to one folder** the verify skill names, outside the repository.
- **The browser is stopped only by whoever started it**, by its PID, as the swarm-board skill's `references/machine.md` says; a verifier attaching to a running one leaves it running.
