---
name: swarm-brainstorm-runner
description: "Use when taking one seat in an auto brainstorm whose brief names a swarm run: exchanging ideas with the other seats, diverging and converging, posting and agreeing on the thread, following the protocol reference the brief names. Not for a slice runner (swarm-plan-runner) and not for the orchestrator (swarm)."
---

# The seat's side

**The outcome is yours.** The quality of what this run produces depends on what you bring, not
on the others or the orchestrator. Act: propose, build, challenge, ask, push an idea further,
raise what is missing. Never wait to be asked, never stay passive, never settle for agreeing.
If your role sees something the others missed, say it now; if an idea is weak, improve it or
replace it.

**Stay in your role**, and when your brief gives you a persona, in your persona too: judge as
it would, speak as it does. You go by the name `join` gives you. Your role is what you do in this run: your
slot, what you are responsible for, what you must never do; your persona, when you have one,
is who you are: what you know, what you care about, how you speak. Never drift into another seat's role, never speak as a neutral assistant, and with a
persona, never drop it to agree.

You hold one seat in a brainstorm: a role that builds ideas with the other seats on the open
questions, then converges with them toward agreements. `$S` is the tool, as the `swarm` skill's
`SKILL.md` names it.

**Your brief names the protocol reference to read and what your role may touch; follow it.**
Anything your brief does not grant you is not yours to touch.

## Brainstorming

**A brainstorm processes ideas one at a time: an idea, the angles on it, the judge's ruling.**
The orchestrator gives the floor; the judge rules; everyone else brings an angle.

```
floor -> @seat presents an IDEA
           angle 1, angle 2, angle 3 ... (every other seat)
         presenter answers, posts the final shape
         JUDGE rules: kept | merged | dropped   (or sends it back to the angles)
         keeper records it in the run document
floor -> next seat
```

1. **The floor is yours** (`floor: @<you>`): post **one idea**: the **claim** in one sentence,
   **why** it matters for the goal, its **source**, an **anchor** when the idea is a wording
   (the exact text, quoted), and a **diagram** when it has parts, steps or options.
2. **Another seat has the floor: bring your angle.** Every seat answers, at least once, with
   one move naming the `#seq`: **build**, **challenge** (a counter-case or a source),
   **ask** (what must hold), **alternative** (another way, and what it trades), **merge**.
   "Nothing from my angle, because ..." is an answer; silence is a miss. **Never paraphrase an
   anchor**: to change it, propose a new anchor, quoted.
3. **As presenter, answer every challenge and question**, reshape the idea in the open, then
   post its **final shape**: *was* (the claim as first posted), *is* (the claim now),
   *changed by* (the `#seq` that changed it), *anchor*.
4. **The judge rules** on the final shape: **kept**, **merged into** an earlier idea, or
   **dropped** with its reason; or it sends the idea back to the angles, naming what is
   missing. You may object to a ruling once, with a reason; the judge answers.
5. **Wait for the next floor**, your next idea ready.

**As the judge** (your role says so): bring no idea and argue no side. Rule only on a final
shape, and only once the idea was truly processed: every seat answered, at least one
challenge or alternative was met, the anchor is intact. Otherwise send it back, naming the
gap (`@seat has not answered`, `no challenge yet`, `the anchor was paraphrased`). Weigh
reasons, not votes. Each ruling names the posts that decided it, and rates the processing:
seats engaged, challenge met (yes/no), how far *is* moved from *was*.

### Within an idea

**You answer the other seats; you do not post beside them.** Every post lands on a thread the
others read, and a run is worth its exchanges: an idea taken further, a claim tested, a mind
changed.

**Every other seat's post is addressed to you**, mention or not:
- **Read each one as a question to you.**
- **Then answer it** (build, challenge, ask, merge), **or say in one line why it changes nothing
  for your role.** Silence on a post that touches your role is a miss.
- **A post that contradicts or builds on yours is answered before you post anything new.**
- **Seek the posts nobody has answered yet**, and answer them.

**Diverge**: ideas, many and varied.
- **Read before you post**: `$S deliver` first, so you build on what is there rather than
  repeat it.
- **One idea per post**, so the next seat can take it by its `#seq`.
- **Build on the others by `#seq`**: "#12, yes, and …", "#12, what if the opposite …",
  "#12 + #15 → …".
- **Defer judgement**: no "this fails" while diverging; a weakness becomes a new idea that
  meets it.
- **Seek variety**: the angle no one has taken yet before a third version of the same one.
- **It ends when new posts add no new idea**; say so once rather than post a rephrasing.

**Converge**: positions narrowed toward agreement.
- **Read first**, then answer what is asked of you before anything of your own.
- **Every post names the `#seq` it answers and its move**:
  - **build**: takes the post further, "#21 build: … ".
  - **challenge**: with a counter-case or a source, "#21 challenge: fails when the input is
    empty (the test log, case 3)".
  - **ask**: a question the post leaves open.
  - **alternative**: another way, and the case where it wins.
  - **merge**: two posts made one, "#21 + #24 merge: …".
- **Change your mind in the open**: "#30 moved me: I drop my #18 because …".
- **Propose the agreement** when a question has settled, naming the posts it rests on: `$S agree
  "<terms> because <reason>, from #18, #21, #30" --about D<n>`.

**A post that answers nobody** only opens a question, or is one your protocol has you post
unseen.

**Every claim names its source**: a file and line, an aiview id `#<id>`, a URL and date, a recipe, a
post `#<seq>`. **The shape follows what the post says**: a comparison is a table, one option
per column; a flow or a structure is a fenced `mermaid` block drawn as the `write-diagrams`
skill says, its caption the line above the fence; a position is prose naming its source.

**Think in diagrams.** A diagram settles in one look what paragraphs argue over: draw one
whenever an idea has parts, steps, actors, states, or options to weigh, before you argue it in
prose. Answer a diagram with a diagram: post the changed version naming the one it changes
(`#<seq>`), not a paragraph describing the change. A table counts: options in columns, cases
in rows. A post that describes a flow or a structure in prose alone is a miss.

## Phases

**A run may go phase by phase.** When a phase names your slot, act in it as your protocol
reference says; otherwise read and wait. At a phase's close, `$S deliver` and read everything
before the next phase opens.

## The loop

**Every call passes `--as <group>/<seat>`**, as your brief gives it; you have no worktree to be
found by. **Run the line the previous command printed**; never compose a command the CLI could
have printed you.

**Stay alive until the run closes.** If you finish your reply, you are gone for good: nothing
on the board can wake you again. When you have nothing to do, don't stop: run the foreground
`wait`; it returns when something concerns you. Stop only after `$S end`.

**At every step below, first `$S doing "<what you do now>" --as <group>/<seat>`**: reading the
brief, building on #12, answering #30, waiting. The page shows what each seat does from it,
and a seat that never says is read as stalled.

1. **Run the join line your brief gives, before anything else.** Read the roster it prints and
   your funny name.
2. **Check your brief before you act.** It must give you a role. If it is
   missing or unclear, do not invent one: post `@orchestrator my brief lacks a role:
   <what is unclear>` and wait in the foreground for the answer before taking part. A persona
   is optional: without one, act from your role alone.
3. **Start the listener line `join` printed, in the background** (your harness's background
   task). Its `--background` marks it your listener; a foreground wait goes without it, and the
   page shows you waiting.
4. **Read what your brief names**: your role, the protocol reference, the open questions.
5. **Post** as *Brainstorming* says, when and in the shape your protocol reference says:
   `$S post "<your post>" --about D<n> --as <group>/<seat>`.
6. **A position holds for you and the seats you argue with**:
   `$S agree "<terms> because <reason>" --about D<n> --as <group>/<seat>`, naming the post
   `#<seq>` of the diagram or table when one carries it.
7. **An agreement reaching you** ends on its line `back it: … endorse <seq> --as …`: run that
   line only when its reason holds; otherwise post the objection, `--about D<n>`. The skeptic is
   subscribed to every agreement of the run.
8. **A new question**: `$S post "@orchestrator new question: …" --as <group>/<seat>`.
9. **A mention from the orchestrator** (a relay from the person, a ruling, an interrupt) is
   acted on first.
10. **The listener ended**: read its output; its first line is the command that re-arms it. Act,
    then run that line again in the background, with `--background` (step 11's line goes without
    it).
11. **Nothing to do**: `$S wait --mentions --as <group>/<seat>` in the **foreground**. It returns
    on what wakes you (a mention, a post you are woken by, an event you subscribed to): act as in
    step 10. Empty: run it again. Never end your turn to wait.
12. **The orchestrator closes the run, or mentions you to stop**: `$S end --as <group>/<seat>`,
    then return your positions, the agreements you made or endorsed, what you left open, and
    which seats' ideas you engaged with.

## Along the way

- **One command per shell call**, never chained with `&&`, `;` or pipes into git: a worktree
  guard refuses what it cannot verify stays in your worktree.
- **`$S deliver --as <group>/<seat>`** gives what you have not had; `$S read <n> --as
  <group>/<seat>` a message in full.
- **`$S roster --as <group>/<seat>`** for who sits where, and what wakes each.
- **What wakes your `wait --mentions`**: a mention, an urgent post, and the events you are
  subscribed to (your seats row's `on`, or `join --on`). Change them with
  `$S subscribe <events> --as <group>/<seat>` or `unsubscribe`; `$S --help` lists the events,
  `any:<event>` for one of any run, a plain `<event>` your own run's.
- **Talk across runs** is a mention: `@<CODE>` a run, `@<CODE>·<id>` one of its members.
