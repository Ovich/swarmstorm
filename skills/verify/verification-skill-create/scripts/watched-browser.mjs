// watched-browser/watched-browser.mjs
import { execSync } from "node:child_process";
import { createServer } from "node:net";

// help.mjs
import { copyFileSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
function isProgram(moduleUrl) {
  const program = process.argv[1] && resolve(process.argv[1]).toLowerCase();
  return program === fileURLToPath(moduleUrl).toLowerCase();
}
function answerCopyTo(fileName, moduleUrl) {
  const at = process.argv.indexOf("--copy-to");
  if (at < 0 || !isProgram(moduleUrl)) return;
  const dir = process.argv[at + 1];
  if (!dir) {
    console.error("usage: --copy-to <dir>");
    process.exit(2);
  }
  mkdirSync(dir, { recursive: true });
  const copy = resolve(join(dir, fileName));
  copyFileSync(fileURLToPath(moduleUrl), copy);
  console.log(copy);
  process.exit(0);
}
function answerHelp(usage, moduleUrl) {
  const asked = process.argv.slice(2).some((arg) => arg === "--help" || arg === "-h");
  if (!asked || !isProgram(moduleUrl)) return;
  process.stdout.write(`${usage.trim()}
`);
  process.exit(0);
}

// watched-browser/watched-browser.mjs
answerHelp(
  "usage: swarmstorm watched-browser [--port <devtools port>] [--specs-port <port>] [--app <url>] | --copy-to <dir>\nA headed Chromium kept running across sessions: DevTools on localhost:<port> (default 9222), Playwright on ws://localhost:<specs-port>/playwright (default 3100).\nCopied into a project's verify skill with SIGN_IN filled; needs the project's playwright.",
  import.meta.url
);
answerCopyTo("watched-browser.mjs", import.meta.url);
var APP = "http://localhost:3000";
var SIGN_IN = "";
var flag = (name, fallback) => {
  const i = process.argv.indexOf(name);
  return i === -1 ? fallback : process.argv[i + 1];
};
var app = flag("--app", APP);
var devtoolsPort = Number(flag("--port", 9222));
var specsPort = Number(flag("--specs-port", 3100));
var fail = (message) => {
  console.error(`watched browser: ${message}`);
  process.exit(1);
};
var chromium = await import("playwright").catch(() => import("@playwright/test")).then((m) => m.chromium).catch(() => fail("Playwright is not installed in this project: install playwright (or @playwright/test) and its Chromium"));
var answers = async (url) => {
  try {
    await fetch(url, { signal: AbortSignal.timeout(3e3) });
    return true;
  } catch {
    return false;
  }
};
var cookiesOfSignIn = () => {
  if (!SIGN_IN) return [];
  try {
    return JSON.parse(execSync(SIGN_IN, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 3e4 }));
  } catch (error) {
    fail(`the sign-in command failed (${SIGN_IN}):
${error.stderr || error.message}`);
  }
};
var devtoolsBrowser = async () => {
  try {
    const response = await fetch(`http://localhost:${devtoolsPort}/json/version`, { signal: AbortSignal.timeout(2e3) });
    return (await response.json()).Browser;
  } catch {
    return void 0;
  }
};
var portFree = (port) => new Promise((resolve2) => {
  const probe = createServer().once("error", () => resolve2(false)).once("listening", () => probe.close(() => resolve2(true))).listen(port, "127.0.0.1");
});
var signIn = async (cookies2) => {
  const browser = await chromium.connectOverCDP(`http://localhost:${devtoolsPort}`);
  const [context] = browser.contexts();
  if (cookies2.length) {
    await context.clearCookies();
    await context.addCookies(cookies2.map(({ name, value }) => ({ name, value, url: app, httpOnly: true })));
  }
  const page = context.pages().find((open) => open.url().startsWith(app)) ?? await context.newPage();
  await page.goto(app);
  await browser.close();
};
if (!await answers(app)) fail(`the app does not answer at ${app}: start it first`);
var running = await devtoolsBrowser();
if (running) {
  if (!running.startsWith("Chrome/") && !running.startsWith("HeadlessChrome/"))
    fail(`port ${devtoolsPort} answers as ${running}, not a watched browser: pass another --port`);
  await signIn(cookiesOfSignIn());
  console.log(`watched browser: already open on :${devtoolsPort}; ${SIGN_IN ? "a fresh user is signed in to it" : "the app reopened"}`);
  process.exit(0);
}
for (const port of [specsPort, devtoolsPort])
  if (!await portFree(port)) fail(`port ${port} is taken by another program: pass another (--port, --specs-port)`);
var cookies = cookiesOfSignIn();
var server = await chromium.launchServer({
  headless: false,
  host: "127.0.0.1",
  port: specsPort,
  wsPath: "playwright",
  args: ["--start-maximized", `--remote-debugging-port=${devtoolsPort}`]
});
await signIn(cookies);
console.log(`watched browser: pid ${process.pid}, ${app} open${SIGN_IN ? ", signed in" : ""}; actions on :${devtoolsPort}, specs on ws://localhost:${specsPort}/playwright`);
var stop = async () => {
  await server.close();
  process.exit(0);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
