# Protocol: prototype-loop

A prototype is made, looked at by someone new to it and by a design critic, judged, and made
again, until a visitor finds what they came for and believes nothing untrue. Out: the accepted
prototype, its before and after, what left or moved, and the record.

**The visitor** is whoever opens the page; **the person** is whoever you work for. They are rarely
the same: a shop's owner sits at a desktop, its buyers hold phones.

**Runs** from the session the person talks to, with no board and no orchestrator, so their remarks
reach the prototyper at once; before a build, it runs before the build's run opens. Inside a run
(the person away, or a screen that comes up mid-run): `references/prototype-phase.md`.

**Offered in one line, with a size, its agents and its rough cost in time and tokens**:

| Size | Runs | Fits |
|---|---|---|
| `look` | one fresh visitor on the page, or on the person's own layout, as it is: a list, nothing redrawn | "is this any good?", a tight budget |
| `small` | one prototype, one fresh visitor, the fixes checked | one screen |
| `full` | the whole loop, both critics | a redesign, several screens |

## Frame

**Ask only what the person has not said**, five questions at most, the rest proposed for them to
correct (the `interview` skill):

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
- **What exists today**: a baseline prototype matched to it, and an inventory of what it shows. A
  project with no design language yet: the frame's questions join those of the `design-prototype`
  skill's `references/greenfield.md`, one list.
- **How critics will look**: a watched window when the person wants to follow (`$T watched-browser
  --app <link>`, in a project with Playwright); else the browser tool at hand, or Playwright
  headless; with none, say what a critique without clicking will miss.

## The loop

1. **Layouts, for each hard screen**: two or three rough ones that differ in what the visitor meets
   first, tried at the largest size. The best is built; the person sees the others with why not,
   and may overrule. Nothing waits. A question still open: offer a light council
   (`references/protocols/council/light.md`).
2. **Prototype `<k>`**, the hardest screens first, through the `design-prototype` skill, its sample
   data following the product's own rules, the usual and the largest size there from the start. The
   prototyper says what is rough and what it doubts.
3. **Critique `<k>`** on a **frozen copy** (the file copied beside it as `<name>.round-<k>.html`,
   opened as a file, unregistered): the live one changes at every save. Both critics at once, blind
   to each other. The person gets the link at the same moment; nothing waits on them.
4. **Judge**: one table, as `references/findings.md` says, the ids and weights yours. The rows that
   stand go to the prototyper as one list, which starts `<k+1>`.

**Goal**: a fresh visitor answers every question right, at a glance where the frame says so, and
the design critic finds no screen worse than the one it replaces. Other findings never hold the
loop. **Cap**: 3 critiques per screen; then the person decides: go on, accept as listed, or drop it.

- **The goal counts only once** a critique has seen a scene that moves (something arriving while the
  visitor reads) and one at its largest.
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

The prototype; before and after, screen by screen; what left or moved, with why; each value the
screens need that the product does not give today, drawn, and checked in its code. Say the visitors
were simulated.

- **A small change asked here, you check yourself**; one that changes a layout gets a fresh visitor.
- **The person away, the go is parked** with whatever is built on it, unless their afk mandate names
  it: you would be approving your own prototype. Have them pick a direction before they leave.
- **Their go meets the `design-prototype` skill's gate.** Then offer the next step once: a plan, or a run.

## The agents

**Briefed in full**, so any harness can run them, at `medium` effort. One that cannot be resumed is
replaced by a new one, given its own last report.

| Agent | Kept | Never told |
|---|---|---|
| prototyper: a fork of this session, which holds the person's words; else the `prototyper` agent, given the record | through the loop | a layout, unless it is the person's |
| fresh visitor: `general-purpose` | **new each round** | the record, the reasons, earlier findings, what you think |
| design critic: `general-purpose`, in `full` only | through the loop | the other critic's report |

**The fresh visitor's brief**:

```markdown
You are <who arrives>: <what just happened to you, what you already know>. You have never seen this version.

Open <the frozen copy> and nothing else: no other document, tab, folder or source. In scope: <pages>; the rest is unfinished. Reach everything through the page itself: what you cannot find is a finding.

Say what each mark means before reading any key. For each question, take one screenshot, answer from it alone, then click to check, and say which it was: right at a glance, right after searching, not found, or wrong. Wrong and sure of it is the most serious thing you can report.

<The questions, then the journeys.>

Return at most 12 findings, the worst first: where, what you tried, what happened, the screenshot. Then: what must not be lost; what you would do next, and what would stop you; the one thing you would still change; what you did not check. Say what went wrong, not how to redraw it.

Screenshots go in <a folder of your own>; change no other file. <The window's rules.>
```

**The design critic's brief**:

```markdown
You are a senior designer of <this kind of product>. Open <the frozen copy><, beside the baseline <link>>. In scope: <pages>. <What the prototyper doubts.>

First, your own last findings: fixed, partly or not, measured as you measured them before, and anything that got worse.

Then: what would you remove, join or move? What does the eye meet first, and is it what the visitor came for? Does each mark say something true? Type, spacing, colour and contrast, in the themes and widths the product ships. Against the baseline, screen by screen: better, equal or worse.

Return at most 12 new findings, the worst first, each with its evidence. Then what must survive, and what you did not check.

Screenshots go in <a folder of your own>; change no other file. <The window's rules.>
```

**The window's rules**: those of the `swarm-board` skill's `references/machine.md`, *A watched
browser*, written into the brief. Two states whose screenshots are identical were never reached:
compare them before reporting.

## The record

Kind `report`, `YYYY-MM-DD-<topic>-prototype-loop.report.md`, the prototype's group: the frame; the
person's words, dated; each idea set aside, with why; per round, the judged table; what left or
moved. The prototyper's memory when it is no fork; never shown to a fresh visitor.
