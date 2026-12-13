# Protocol: prototype-loop

A prototype is made, looked at by someone new to it and by a design critic, judged, and made
again, until a visitor finds what they came for and believes nothing untrue. Out: the accepted
prototype, the record, and when it replaces a page, its before and after and what left or moved.

**The visitor** is whoever opens the page; **the person** is whoever you work for. They are rarely
the same: a shop's owner sits at a desktop, its buyers hold phones.

**You run it**, the session the person talks to, with no board and no orchestrator, so their remarks
reach the prototyper at once; before a build, it runs before the build's run opens. A screen that
comes up inside a run already going, or a run whose person is away: `references/prototype-phase.md`.

**The offer and the frame are one message**: a line with the size, its agents and its rough cost, then
the frame's questions. Their answer is the yes.

| | `look` | `small` | `full` |
|---|---|---|---|
| **Fits** | "is this any good?", the person's own layout, a tight budget | one screen | a redesign, several screens |
| **Baseline** (opt-in) | no: the page itself is looked at | only on the person's yes | only on the person's yes |
| **Layouts, prototype** | no | yes | yes |
| **Critics** | one fresh visitor; the design critic too when a layout is challenged | one fresh visitor, then another on the fixes | a fresh visitor and the design critic, each round |
| **Ends on** | the judged list, then the offer of a `small` | the person's go | the person's go |
| **Rough cost** | one agent, about 10 minutes | about an hour | two to three hours; a baseline, half an hour more |

**The prototyper is about three quarters of the tokens**, the critics the rest: one data-heavy
redesign of nine screens took 0.6 million tokens of output and 70 million read from the cache for the
prototyper, 30 thousand and 5 million for each fresh visitor. Say that your figure is a guess.

## Frame

**Ask only what the person has not said, in one message of five questions at most**, the rest
proposed for them to correct:

- **Who arrives**, what just happened to them, what they already know, at which width.
- **What the page must achieve**, for them and for its owner.
- **The questions it must answer**, 3 to 8 per screen, which of them at a glance; one or two
  **journeys** across screens.
- **What the person already likes**, here or elsewhere, and what it must never feel like.
- **Is the layout open, or theirs?** Theirs is critiqued as it stands, and findings reach them as
  questions.

Then, yourself:

- **The real sizes**: empty, usual, largest; counted in the product's own data on the person's yes,
  else asked. Before any layout is argued.
- **A baseline, only if the person opts in**: a prototype proven to match what ships, and the inventory
  of all it shows, made while you frame; the redesign starts from a copy of it. When the screens exist
  and can be run, the offer names it in one line with its cost; never made unasked, however easy, and
  no answer is a no. On a yes, read `baseline.md`, beside this file. **Without one the loop runs the
  same**: the first prototype starts from the frame, and whatever exists is shown as screenshots.
- **Research**, in `full`, or when the kind of screen is new to the project: one read-only agent, at the
  same time, on how good products of this kind answer the frame's questions, and what the page's code
  and data could already show; sourced, with what it would not borrow and why.
- **A project with no design language yet**: the questions of the `design-prototype` skill's
  `references/greenfield.md` share that one message and its five; what does not fit is proposed.
- **How critics will look**: a watched window when the person wants to follow (`$T watched-browser
  --app <link>`, in a project with Playwright); else the browser tool at hand, or Playwright
  headless. With none, you take the screenshots by any means the machine has and the critics judge
  those images, the list saying what could not be clicked; no image at all, no critique: say so and stop.

## The loop

1. **Layouts, for each hard screen**: two or three rough ones that differ in what the visitor meets
   first, tried at the largest size. The best is built; the person sees the others with why not,
   and may overrule. Nothing waits. A question still open: offer a light council
   (`references/protocols/council/light.md`).
2. **Prototype `<k>`**, the hardest screens first, through the `design-prototype` skill, its sample
   data following the product's own rules, the usual and the largest size there from the start. **The
   loop's screens are one file**, linked to each other, nothing bound from a sibling: a visitor walks
   from one to the next, and a plain copy freezes it. The prototyper says what is rough and what it
   doubts.
3. **Critique `<k>`** on a **frozen copy** (the file copied beside it as `<name>.round-<k>.html`,
   opened as a file, unregistered, or from a
   small static server of your own when the browser tool refuses files): the live one changes at every save. The size's critics at once,
   blind to each other. The person gets the link at the same moment; nothing waits on them.
4. **Judge**: one table, as `references/findings.md` says, the ids and weights yours. The rows that
   stand go to the prototyper as one list, which starts `<k+1>`.

**Goal**: a fresh visitor answers every question right, at a glance where the frame says so, and, in
`full`, the design critic finds no screen worse than the one it replaces, when there was one. Other findings never hold the
loop. **Cap**: 3 critiques per screen; then the person decides: one more round on
a new layout, accept as listed, or drop it.

- **The goal counts only once** a critique has seen the largest size and, on a page that changes
  while it is read, a scene that moves.
- **A misread is closed by the next fresh visitor answering that question right**, never by whoever
  fixed it. In `small`, that is one fresh visitor on those points alone.
- **A problem that survives its fix questions the layout**: back to step 1 for that screen, never a
  second patch.

## Judging

- **The page, the sample data, or the product?** Asked of each finding first: sample data that
  breaks the product's rules makes faults that are not there.
- **Check a claim about the product in its code** before it reaches the prototyper, yours included.
- **Believing something untrue weighs most**: a page that misleads is a `blocker`.
- **Pass on the problem and its screenshot, never a layout**: what someone believed, or could not do.

## The person's remarks

- **Passed on at once, in their words**, your reading marked as yours, ahead of every finding; during
  a critique, they start `<k+1>`. Check first what they were looking at: the version, the width.
- **One that holds beyond its screen** becomes a neutral question in the next briefs.
- **One that questions the page itself** ("why is this page here at all?") outranks any list of details.

## The person's go

The prototype; when a page is replaced, before and after, screen by screen, and what left or moved,
with why (from the inventory, else from the old page as you read it, said so); each value the screens need that the product does not give today, drawn, and checked in its code. Say the visitors
were simulated.

- **A small change asked here, you check yourself**; one that changes a layout gets a fresh visitor.
- **The person away, the go waits for them**, nothing built on it, unless their afk mandate names it:
  you would be approving your own prototype. **Before they leave**, one message: the frame to correct,
  the direction to pick, and that the loop will stop at its goal or its cap with the go waiting. Then
  run it to there without them, on the frame as you proposed it when they left without answering: a
  prototype costs little to drop. On their return, the go, with what still stands.
- **Their go meets the `design-prototype` skill's gate.** Then offer the next step once: a plan, or a run.

## The agents

**Briefed in full**, so any harness can run them, its own agents installed or not, at `medium`
effort. One that cannot be resumed is replaced by a new one, given its own last report. With no
subagents at all, you prototype yourself and say that no fresh eye looked.

| Agent | Kept | Never told |
|---|---|---|
| prototyper: a fork of this session, which holds the person's words; else the `prototyper` agent, or any agent, on its brief | through the loop | a layout, unless it is the person's |
| fresh visitor: `general-purpose` | **new each round** | the record, the reasons, earlier findings, what you think |
| design critic: `general-purpose` | through the loop | the other critic's report |

**The prototyper's brief**, a fork needing only its last paragraph:

```markdown
You prototype <screens> of <product>, and never touch its code. Load the `design-prototype` skill and follow it, its *Thinking about a screen* first; one file holds every screen, linked, nothing bound from a sibling.

Read first: the record <path>, the person's words above all; <the baseline and its inventory; or screenshots of the page as it is; or "no screen exists yet">; the code the screens land in.

The layout is <yours to find: for <the hard screens>, two or three rough ones before you build the best | the person's: keep it>. Sample data follows the product's own rules, at <the usual and the largest sizes>.

Round <k>: <the frame, or the judged list, the worst first>. A list says what went wrong; how to answer it is yours. Look at your own screenshots before you return. Return the link, what changed, the layouts set aside with why not, what is rough, what you doubt.
```

**The fresh visitor's brief**:

```markdown
You are <who arrives>: <what just happened to you, what you already know>. You have never seen this version. You are on <a phone, 390 px wide | …>: work at that width.

Open <the frozen copy> and nothing else: no other document, tab, folder or source. In scope: <pages>; the rest is unfinished. Reach everything through the page itself: what you cannot find is a finding. <A bar that switches the prototype's states is not part of the page.>

Say what each mark means before reading any key. For each question, take one screenshot, answer from it alone, then click to check, and say which it was: right at a glance, right after searching, not found, or wrong. Wrong and sure of it is the most serious thing you can report.

<The questions, then the journeys.>

Return at most 12 findings, the worst first: where, what you tried, what happened, the screenshot. Then: what must not be lost; what you would do next, and what would stop you; the one thing you would still change; what you did not check. Say what went wrong, not how to redraw it.

Screenshots go in <a folder of your own>; change no other file. <The window's rules.>
```

**The design critic's brief**:

```markdown
You are a senior designer of <this kind of product>. Open <the frozen copy><, beside the baseline <link>>. In scope: <pages>. <What the prototyper doubts.>

<From your second round on: first your own last findings: fixed, partly or not, measured as you measured them before, and anything that got worse.>

Then: what would you remove, join or move? What does the eye meet first, and is it what the visitor came for? Does each mark say something true? Type, spacing, colour and contrast, in the themes and widths the product ships. <With a baseline: against it, screen by screen: better, equal or worse.>

Return at most 12 new findings, the worst first, each with its evidence. Then what must survive, and what you did not check.

Screenshots go in <a folder of your own>; change no other file. <The window's rules.>
```

**On the live page instead of a copy** (a `look`): its address, and in the brief what must never be
done there: no order, no payment, no account, no message sent, nothing saved. **On an image**: its
file, and "answer from the image alone, nothing can be clicked"; say in the judged list what that
could not show.

**The window's rules**: those of the `swarm-board` skill's `references/machine.md`, *A watched
browser*, written into the brief. Two states whose screenshots are identical were never reached:
compare them before reporting. Screenshots go outside the repository.

## The record

Yours to keep, a run's orchestrator included. Kind `report`, `YYYY-MM-DD-<topic>-prototype-loop.report.md`, the prototype's group: the frame; the
person's words, dated; each idea set aside, with why; per round, the judged table; what left or
moved. The prototyper's memory when it is no fork; never shown to a fresh visitor.
