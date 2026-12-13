# Protocol: prototype-loop

A prototype is made, looked at by someone new to it and by a design critic, judged, and made
again, until a visitor finds what they came for and believes nothing untrue. Out: the accepted
prototype, the record, and when it replaces a page, its before and after and what left or moved.

**The visitor** is whoever opens the page; **the person** is whoever you work for. They are rarely
the same: a shop's owner sits at a desktop, its buyers hold phones.

**You run it**, the session the person talks to, with no board and no orchestrator, so their remarks
reach the prototyper at once; before a build, it runs before the build's run opens. A screen that
comes up inside a run already going, or a run whose person is away: `references/prototype-phase.md`.

**The offer and the frame are one short message**: what is drawn and what is not, the size with its
agents and rough cost, then the frame. Their answer is the yes.

| | `look` | `small` | `full` |
|---|---|---|---|
| **Fits** | "is this any good?", the person's own layout, a tight budget | one screen | a redesign, several screens |
| **Baseline** (opt-in) | no: the page itself is looked at | on the person's yes, about 10 minutes more | on the person's yes, half an hour more for a whole product |
| **Directions** | no | two, by the prototyper | three, by three agents, the person picks |
| **Prototype** | no | yes | yes |
| **Critics** | one fresh visitor; the design critic too when a layout is challenged | one fresh visitor, then another on the fixes | a fresh visitor and the design critic, each round |
| **Ends on** | the judged list, then the offer of a `small` | the person's go | the person's go |
| **Rough cost** | one agent, about 10 minutes | about an hour | two to three hours |

**The prototyper is about three quarters of the tokens**, the critics the rest: one data-heavy
redesign of nine screens took 0.6 million tokens of output and 70 million read from the cache for the
prototyper, 30 thousand and 5 million for each fresh visitor. Say that your figure is a guess.

## Frame

**Propose it, in a few lines, for the person to correct; ask at most two questions**, those whose
answer changes what is drawn. A list of questions goes unanswered; a prototype gets an answer, so what
can wait is asked on it. Nothing waits: no answer, the work starts on what you proposed.

- **The scope, first and in plain words: "only <the screen>; nothing behind it"**. A press that leaves
  it shows one line, where it would go, and Back. Then how far it may go beyond what the product does
  today: ideas are welcome, few and named as such, unless the person asked for something precise.
- **Who arrives**, what just happened to them, what they already know, at which width.
- **What the page must achieve**, for them and for its owner.
- **The questions it must answer**, 3 to 8 per screen, which of them at a glance. Several screens in
  scope: one or two **journeys** across them. One screen: what the visitor understands there and where
  they choose to go, nothing after.
- **What the person already likes**, here or elsewhere, and what it must never feel like.
- **Is the layout open, or theirs?** Theirs is critiqued as it stands, and findings reach them as
  questions.
- **The limits, written apart** (the look, the data, what must stay): they judge a direction, they
  never open it.

Then, yourself:

- **The real sizes**: empty, usual, largest; counted in the product's own data on the person's yes,
  else asked. Before any layout is argued.
- **A baseline, only if the person opts in**: a prototype proven to match what ships, and the inventory
  of all it shows, made while you frame; the redesign starts from a copy of it. When the screens exist
  and can be run, the offer names it in one line with its cost; never made unasked, however easy, and
  no answer is a no. On a yes, read `baseline.md`, beside this file. **Without one the loop runs the
  same**: the first prototype starts from the frame, and whatever exists is shown as screenshots.
- **An attack on the premise, opt-in** (`references/premise.md`): offered when the request rests on
  something unchecked, run before any layout.
- **A project with no design language yet**: the questions of the `design-prototype` skill's
  `references/greenfield.md` join the same message; what does not change what is drawn is proposed.

## The window

**Everyone who draws or judges works in a browser, looking at what they make**, never from code and a
screenshot taken at the end: a layout nobody looks at stays the one first imagined. The person follows
in the same window, and remarks while it is being made.

- **Opened first, before any agent is sent**: a watched browser (`$T watched-browser --app <link>`, in a
  project with Playwright), on today's page, or the record when there is none. Still answering and
  showing something before each step; closed by the person, it is theirs to have back: ask.
- **A tab each, named for what it shows** (a direction's idea, the prototype, a critic). Whoever draws
  opens theirs on the first rough shape, within minutes, reloads it after each change, and **looks
  there, as a visitor would, before the next one**.
- **The directions side by side** in one more tab, yours, as they grow.
- **Other widths, the other theme, are headless**: the window's size is never changed under the person.
- **No Playwright**: the browser tool at hand, or Playwright headless, each agent still looking at its
  own work as it goes, the person at the aiview link. No browser at all: you take the screenshots by
  any means the machine has, the list saying what could not be clicked; no image, no critique: say so
  and stop.

## The design mandate

**How far the design may go, where it stops and in how many runs, the person's to say** ("rework, the
home page only, one run"), once they have today's page in front of them (the baseline, else its
screenshots) and before any research or drawing: one question, the three levels, your recommendation
first. Written in the record, and in every brief. A screen that does not exist yet is a `rethink`.

| Level | Stays | Open | The test |
|---|---|---|---|
| `refresh` | the page and its layout | order, words, look, missing states | someone who knows the page finds everything where it was, and better |
| `rework` | what the page holds and is for; the product's components, patterns and ways of doing | the layout, from scratch: what leads, what is grouped, joined, shown or put away | someone who knows the product is at home at once, on a page they have never seen |
| `rethink` | the visitor, and what it must achieve for them | what the page is, and whether it should be | someone who knows the product asks what this is, and then does not want the old one back |

**What sets the levels apart is what its agents are given, and when**; briefed alike, a `rework` and a
`rethink` come out alike:

| | `refresh` | `rework` | `rethink` |
|---|---|---|---|
| **Today's page** | the start, copied | seen, with the list of all it holds: each thing finds a place or a reason to go | never shown |
| **The limits** (the look, the components, the data) | from the start | from the start | after the drawing |
| **Research** | none | how the best current products lay out this same content | answers to the visitor's moment from any field |
| **The premise attacked** | no | no | offered |
| **Directions** | none: the prototyper starts | three layouts that share no structure | three ideas of what the page is |

- **One run by default.** More than one only on the person's word, each a run of its own: its level,
  record, group and agents, none reading another's, its cost said; the research can be shared, each
  run given its own part. The same page at two levels shows them what a level is worth.
- **Unanswered, `rework`**, said so: what is too bold is dropped in a word, what is too timid is
  drawn again.
- **The person moves the level at any time**; "not ambitious enough" is one level up, and back to step 1.
- **Ambition goes deeper into the screen, never wider into the product.** An idea about another part
  of it (found by the premise's attack, the research or a critic) is not drawn: it goes on a list
  apart, *Beyond this screen*, in the record, given to the person with the go.

**Research, in a `rework` or a `rethink`**, one read-only agent, its report its return: it looks for
what would make the page better than its neighbours, not like them.

- **`rework`: the strongest current layouts for this content**, in products people live in every day:
  what leads, what is hidden, how a long list, a wait or a next step is shown. **`rethink`: modern and
  striking answers to the visitor's moment, from any field** (games, health, maps, messaging, music,
  banking, public services, art).
- **Recent first, each seen in its source**: what it does, why it works, and **the layout it would give
  here**, in two lines and a rough sketch in text. At least five, no two leading to the same structure,
  one that seems too bold; then what the product's own code and data already hold that nobody shows.
- The three convictions of step 1 are chosen from it, and each goes into its direction's brief.

## The loop

1. **Directions, before any layout is settled.** Three answers to *what should this be?*, not three
   arrangements of the same blocks: if each could be had by reordering another, there is one
   direction, not three.
   - **In `full`, three agents draw them, blind to each other** (*The agents*), each holding one
     conviction about the page, from the research and the premise's attack, the boldest among them. They get the
     visitor, their moment, what the page must achieve, and what their level gives (*The design
     mandate*). One rough screen each, its phone beside it, about ten minutes. In `small`, the prototyper draws two.
   - **The person picks, mixes or refuses, on the pictures side by side**, each called by what it
     shows, never by a name an agent coined. It is the one moment worth waiting for them; away, the
     boldest that can live with the limits goes on.
   - **In a `rethink`, the limits come back then**, one at a time, the prototyper keeping what made the
     direction bold.
   A question still open: offer a light council (`references/protocols/council/light.md`).
2. **Prototype `<k>`**, the hardest screens first, through the `design-prototype` skill, its sample
   data following the product's own rules, the usual and the largest size there from the start. **The
   loop's screens are one file**, linked to each other, nothing bound from a sibling: a visitor walks
   from one to the next, and a plain copy freezes it. Its state bar names the screen's situations in
   plain words, the layouts set aside apart, at the end. The prototyper says what is rough and what it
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
- **A problem that survives its fix questions the direction**: back to step 1 for that screen, never a
  second patch.

## Judging

- **The page, the sample data, or the product?** Asked of each finding first: sample data that
  breaks the product's rules makes faults that are not there.
- **Check a claim about the product in its code** before it reaches the prototyper, yours included.
- **Believing something untrue weighs most**: a page that misleads is a `blocker`.
- **Pass on the problem and its screenshot, never a layout**: what someone believed, or could not do.
- **Critics only ever make a page safer.** Each list opens on what makes the direction worth having;
  a fix that would cost it is solved another way, or not at all.

## The person's remarks

- **Passed on at once, in their words**, your reading marked as yours, ahead of every finding; during
  a critique, they start `<k+1>`. Check first what they were looking at: the version, the width.
- **One that holds beyond its screen** becomes a neutral question in the next briefs.
- **One that questions the page itself** ("why is this page here at all?") outranks any list of details.

## The person's go

The prototype; *Beyond this screen*, the ideas about the rest of the product; when a page is replaced, before and after, screen by screen, and what left or moved,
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
| direction, three in `full`: `general-purpose` | no | the other convictions; in a `rethink`, today's page and the limits |
| fresh visitor: `general-purpose` | **new each round** | the record, the reasons, earlier findings, what you think |
| design critic: `general-purpose` | through the loop | the other critic's report |

**A direction's brief**:

```markdown
Draw one idea of <the screen>, for <who arrives>, <their moment>. When they leave it, <what the page must achieve>. Your conviction: <one sentence, such as "this page should need no reading" or "the page is the assistant, speaking first">. Others draw other ideas; make yours the strongest, not the safest.

<In a rethink: Forget how such pages usually look and what may be hard to build: what would the best page of its kind do here, the one its user would tell a friend about? Use the product's name, words and look (<tokens file>), and nothing of its present page, which you have not seen.>
<In a rework: Here is today's page, <link>, and all it holds, <inventory>. Keep what it is for and the way this product does things (<design language>, its components); take its layout apart. Each thing it holds finds a better place, or a reason to go. Someone who uses the rest of the product must be at home at once, on a page they have never seen.>

Work in the browser: <the window's address and rules>, your own tab, open on the first rough shape, reloaded after each change; look at it as the visitor would before the next one.

One HTML file, self-contained, the screen at <width> with its phone beside it, real words, believable content, the one interaction that carries the idea working. Rough is fine, vague is not. Path: <path>.

Return, in five lines: the idea, what the visitor meets first, what it dares that others would not, what it gives up, what would have to be true for it to work.
```

**The prototyper's brief**, a fork needing only its last paragraph:

```markdown
You prototype <screens> of <product>, only those: a press that leaves them shows one line, where it would go, and Back. You never touch the product's code. Load the `design-prototype` skill and follow it, its *Thinking about a screen* first; one file holds every screen, linked, nothing bound from a sibling.

Read first: the record <path>, the person's words above all; <the baseline and its inventory; or screenshots of the page as it is; or "no screen exists yet">; the code the screens land in.

The direction is <the one picked, its file <path> and why they picked it: keep what makes it bold | yours to find: two that are not rearrangements of each other, before you build the bolder that holds | the person's own layout: keep it>. The limits: <…>. Sample data follows the product's own rules, at <the usual and the largest sizes>.

Round <k>: <the frame, or the judged list, the worst first>. A list says what went wrong; how to answer it is yours. Work in the browser: <the window's address and rules>, your own tab, reloaded after each change, looked at as the visitor would before the next; other widths and the other theme headless, their screenshots looked at too. Return the link, what changed, what the limits cost the idea, what is rough, what you doubt.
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

Then: where does it play safe, and what would it be if it did not? What would you remove, join or move? What does the eye meet first, and is it what the visitor came for? Does each mark say something true? Type, spacing, colour and contrast, in the themes and widths the product ships. <With a baseline: against it, screen by screen: better, equal or worse.>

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
