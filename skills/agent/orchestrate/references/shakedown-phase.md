# The shakedown phase

**Any run with a verify can add it, when the person asks** (charter `shakedown:`): a walk that stops at each blocker or major, waits while it is fixed, checks that step again and goes on; a blocker costs one fix, not a new walk. **It never replaces the verify**: a fresh verify walks the whole scope after it, on the final code, since a fix made mid-walk can break a step already passed.

- **Propose it by default when the verify walks the running product** (build-shakedown-verify), in one line with why: a walk is a chain, and an early blocker hides every step after it. `first` when the run verifies after each phase; `none` when the verify is tests or a short check, or the change is small (one or two screens). The person decides; mid-run, on their ask, a charter amendment (`references/charter.md`), run before the next verify.
- **One instance for the whole run**: the shakedown's verifier brings it up once (the processes serving the code, its data copy, its browser session), started to outlive its turn, never as a background task of the turn (a dormant seat's may end with it), and posts their PIDs to you. It stays up through each wait, past `done shakedown` and on call for later fixes, until the run closes; the verifier never stops it or closes its browser to post a finding or its table. A finding gets one fix and one check in place, never a new setup.
- **Every finding passes by you**: the verifier judges and never fixes, never sends a finding to a worker (a question on the thread is allowed); the worker fixes and never decides whether a finding is real or its fix holds.

## When

| `shakedown:` | Runs |
|---|---|
| `before-verify` | after each build, before its verify |
| `first` | once, after the first build, before its verify; the later iterations verify as usual |
| `none` | no shakedown phase (the default) |

## The phase

1. **Open it** with the verify's steps, on the build's branch and sha, `--for` the one verifier seat walking: only it owes the phase. The builders are not woken; a fix task reaches one as any task does.
2. **The verifier walks.** At a **blocker or major** it stops, posts that one row to `@orchestrator` (`references/findings.md`, its id kept for the run) with the step it stopped on, and waits, the phase still owed. A minor is kept for its table; the walk goes on.
3. **You judge the row** (`references/findings.md`): a stale bundle, the environment or not a fault is answered to the verifier, who goes on. A row that stands is a fix task to that area's builder (`references/tasks.md`), the row in it, never forwarded raw.
4. **The builder fixes, merges, reports**, as its task says; it owes nothing of the phase.
5. **You tell the verifier it is delivered**, with the new sha. It runs `checkout <sha>` again and, if code changed, restarts only the processes serving the code; data and browser session stay, so it resumes **on the step it stopped on**, in that state, checks it again and goes on. Never back: what the fix broke behind is the verify's. **After each row you judge, post the tally**, so the person sees it converge or circle: `shakedown <k>: <n> fixed · <n> not a fault · <n> minors kept · <n> open`, a reopened row named (`SH-3 reopened once`).
6. **At the walk's end** the verifier posts its table (every row with what became of it: fixed at `<sha>`, not a fault, standing), then `done shakedown`, its instance still up. It stays the run's watcher: a fix in a later build or after the verify is checked by it in place, on your word, before the next verify. **At the run's close you tell it to stop**: it stops its processes by their PIDs before `end`. **With `one instance only`**, the verifier stops its instance at `done shakedown`, and a later fix is checked by the verify.
7. **Then the verify, by a fresh verifier**: one that watched its findings get fixed judges them with that bias. A run with `shakedown:` on declares one verifier seat more than its verify needs, the shakedown's, with no part in the verify. **The verify's brief lists the steps fixed during the shakedown, walked first** (a fix checked on its own step may have broken one behind): the steps alone, never the rows' verdicts.

**A row you cannot judge** is a question to the person, the walk paused until answered. **A fix that fails its check again** is the same row reopened, back to step 3; its second failure is a pause to the person, as a circling loop is (`references/reflect-phase.md`).

## Phase message

| phase | text |
|---|---|
| shakedown | `shakedown <k> on <branch> @ <sha>, @<verifier> walking; the steps are posted to you. Verifier: bring your instance up once and keep it up, browser open, until the run closes; at a blocker or major, post that row to @orchestrator and wait where you stand; on "delivered", restart only the processes serving the code, if it changed, check that step again, go on; minors in the final table, then done shakedown, and end your turn, on call, your instance still up: a message resumes you.` |
