// The watched browser: a headed Chromium on this machine, kept running across sessions, that the person and every agent
// see at once. A browser MCP attaches to it over DevTools (--cdp-endpoint) and drives it by snapshots; e2e specs connect
// to its Playwright endpoint. Copied into the project's verify skill, `SIGN_IN` filled; then, once the app runs:
//   node <this file> [--port <devtools port>] [--specs-port <port>] [--app <url>]
// It opens the app signed in as a fresh user and serves:
//   actions  DevTools on localhost:<port> (default 9222): the MCP's --cdp-endpoint
//   specs    ws://localhost:<specs-port>/playwright (default 3100): PW_WS_ENDPOINT for specs
// Run again while the window is open: it signs a fresh user into that window and exits. Ctrl+C, or a stop by its PID,
// ends it. One window per verifier seat: a seat passes its own --port and --specs-port.
import { execSync } from "node:child_process";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { answerCopyTo, answerHelp } from "../help.mjs";

answerHelp(
  "usage: swarmstorm watched-browser [--port <devtools port>] [--specs-port <port>] [--app <url>] | --copy-to <dir>\nA headed Chromium kept running across sessions: DevTools on localhost:<port> (default 9222), Playwright on ws://localhost:<specs-port>/playwright (default 3100).\nCopied into a project's verify skill with SIGN_IN filled; needs the project's playwright.",
  import.meta.url,
);
answerCopyTo("watched-browser.mjs", import.meta.url);

// ── the project's part, filled when copied ──────────────────────────────────────────────────────────
/** The app's address, as a person opens it. */
const APP = "http://localhost:3000";
/** A command printing a fresh user's session cookies as JSON, `[{ "name": "…", "value": "…" }]`: the project's test
 *  sign-in, a seed user's login, a test helper. Empty: the window opens signed out. */
const SIGN_IN = "";

const flag = (name, fallback) => {
  const i = process.argv.indexOf(name);
  return i === -1 ? fallback : process.argv[i + 1];
};
const app = flag("--app", APP);
const devtoolsPort = Number(flag("--port", 9222));
const specsPort = Number(flag("--specs-port", 3100));

const fail = (message) => {
  console.error(`watched browser: ${message}`);
  process.exit(1);
};

/** Playwright from the project this is run in, whichever package it installs: run through npx, this file sits in npm's
 *  cache, where a bare import never sees the project. A copy kept in the project also finds it from its own place. */
const playwrightChromium = async () => {
  for (const base of [join(process.cwd(), "here.mjs"), fileURLToPath(import.meta.url)])
    for (const name of ["playwright", "@playwright/test"]) {
      try {
        const module = await import(pathToFileURL(createRequire(base).resolve(name)).href);
        return module.chromium ?? module.default.chromium;
      } catch {
        // not installed under that name there: the next one
      }
    }
  return fail("Playwright is not installed in this project: install playwright (or @playwright/test) and its Chromium");
};
const chromium = await playwrightChromium();

const answers = async (url) => {
  try {
    await fetch(url, { signal: AbortSignal.timeout(3_000) });
    return true;
  } catch {
    return false;
  }
};

const cookiesOfSignIn = () => {
  if (!SIGN_IN) return [];
  try {
    return JSON.parse(execSync(SIGN_IN, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 30_000 }));
  } catch (error) {
    fail(`the sign-in command failed (${SIGN_IN}):\n${error.stderr || error.message}`);
  }
};

/** The browser answering on the DevTools port: ours from an earlier run, someone else's, or none. */
const devtoolsBrowser = async () => {
  try {
    const response = await fetch(`http://localhost:${devtoolsPort}/json/version`, { signal: AbortSignal.timeout(2_000) });
    return (await response.json()).Browser;
  } catch {
    return undefined;
  }
};

const portFree = (port) =>
  new Promise((resolve) => {
    const probe = createServer()
      .once("error", () => resolve(false))
      .once("listening", () => probe.close(() => resolve(true)))
      .listen(port, "127.0.0.1");
  });

const signIn = async (cookies) => {
  const browser = await chromium.connectOverCDP(`http://localhost:${devtoolsPort}`);
  const [context] = browser.contexts();
  if (cookies.length) {
    await context.clearCookies();
    await context.addCookies(cookies.map(({ name, value }) => ({ name, value, url: app, httpOnly: true })));
  }
  const page = context.pages().find((open) => open.url().startsWith(app)) ?? (await context.newPage());
  await page.goto(app);
  await browser.close(); // this connection only; the window stays
};

if (!(await answers(app))) fail(`the app does not answer at ${app}: start it first`);

const running = await devtoolsBrowser();
if (running) {
  if (!running.startsWith("Chrome/") && !running.startsWith("HeadlessChrome/"))
    fail(`port ${devtoolsPort} answers as ${running}, not a watched browser: pass another --port`);
  await signIn(cookiesOfSignIn());
  console.log(`watched browser: already open on :${devtoolsPort}; ${SIGN_IN ? "a fresh user is signed in to it" : "the app reopened"}`);
  process.exit(0);
}

for (const port of [specsPort, devtoolsPort])
  if (!(await portFree(port))) fail(`port ${port} is taken by another program: pass another (--port, --specs-port)`);

const cookies = cookiesOfSignIn();
const server = await chromium.launchServer({
  headless: false,
  host: "127.0.0.1",
  port: specsPort,
  wsPath: "playwright",
  args: ["--start-maximized", `--remote-debugging-port=${devtoolsPort}`],
});
await signIn(cookies);
console.log(`watched browser: pid ${process.pid}, ${app} open${SIGN_IN ? ", signed in" : ""}; actions on :${devtoolsPort}, specs on ws://localhost:${specsPort}/playwright`);

const stop = async () => {
  await server.close();
  process.exit(0);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
