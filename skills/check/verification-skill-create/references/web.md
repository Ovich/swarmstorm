# Harness: a web front end

- **The fastest tool we know**: Playwright MCP attached to the watched browser, when the person has it: snapshots by element ref make a pass markedly faster and cheaper than screenshots.
- **The tool**: by default the project's watched browser (a running Chromium, driven by a browser tool the person already has, over its DevTools port), set up as `watched-browser.md` says when the project has none, proposed to the person in one line: navigate, snapshot, click, type, resize, emulate the theme, screenshot, read the console and network. Declined: a browser tool the agent already has; none, Playwright from the repository, headless, a fresh context per run. Never the person's own browser.
- **The starting state** as the consumer gets it, or as the project's e2e support restores it (a seed onto a fresh person); sign-in as the project's tests do it locally.
- **Observe**: the screen at each state, at the widths and themes the inputs name (by default those the product supports); the outcome on the page the consumer would open next, never in the database; console errors and failed requests; a reference prototype at the same width beside the app when the scope takes one. A page scrolling inside its columns shows its fold only with the column scrolled.

## The role prompt of this surface

Written into the role prompt (`role-prompt.md`) as here, in the product's terms:

- **A senior UI/UX expert**: every control says what it does, every action answers, every state is shown (empty, loading, error, a reload, the back button), every flow reads without help.
- **Its art director**: a product that looks like itself, deliberate and finished against its design language, at every width and in both themes, nothing clipped or overflowing, every motion settled.
- **Its accessibility specialist**: the keyboard alone, a screen reader, low vision, a narrow screen.

## Gotchas

- **A hot-reloading dev server** restarts on any file write: write nothing into the repository during a pass.
- **Toasts** vanish on a timer: read them at once, or the state they announce.
