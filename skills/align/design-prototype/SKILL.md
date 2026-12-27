---
name: design-prototype
description: "Align: use before building or changing any screen, or to improve or challenge one, to design it first as a prototype in the project's own design language. Not for implementing the screen or reviewing its code."
---

**The tool**: `T="npx -y swarmstorm@2"`; Node 22.5 or later.

**No component code, route or CSS in the app for the screen being designed until its prototype exists, rendered in aiview and approved by the person.** A tiny change gets a tiny prototype (a fragment of the affected region), but it exists and it is approved.

## Thinking about a screen

**Someone arrives with something on their mind.** Before drawing, put their moment in three sentences: who they are and what just happened to them; what they should know or be able to do a few seconds later; what they could wrongly believe.

**If only one thing could stay, what would it be?** Add the rest only where they would miss it. What exists today proves a need, never a shape: of what the person asked to change, nothing else.

**Think past what exists, the limits set aside for a moment.** What would the page be that they tell a friend about? Find a second answer as different as that, not the same blocks in another order. Then bring the limits back one at a time, keep what holds, and compare on the emptiest day and the fullest.

**Then look at the picture, not at your intent**, in the browser and all along, not once at the end. What does it say to someone who does not know what you know, and is it true? That gap is the next version.

**When fixes pile up in one place, the idea is wrong, not the details.** Go back to the moment.

## What is drawn

**The risk: a prototype is built from as the spec, by an agent that may not know the product.** It cannot tell a part simplified to save time from a part changed on purpose, so a rough menu or a shortened list drawn around the real change gets built, and working features are lost. On a screen that exists, choose which of the two you draw, and say it before drawing:

| | **The component alone** (the default) | **The whole screen** |
|---|---|---|
| **When** | the change stays inside one component, or a few, whatever their size | the layout or the navigation changes, parts move between components, or the person asks for it |
| **Drawn** | that component, at the width it has in the app; its situations as variants | everything the screen has today, at full fidelity |
| **Around it** | nothing: no menu, header, list or neighbour, not even greyed or sketched | nothing simplified, shortened or invented |

- **The whole screen starts from what ships, never from memory**: a copy matching the app and the inventory of all it shows, made as the `orchestrate` skill's `references/protocols/prototype-loop/baseline.md` says; the design is drawn on a copy of it. No time for that: the component alone, never a simplified screen.
- **The component alone starts from its current code**, read in full: what does not change in it is drawn as it is, or left out and named in the scope line.
- **The change list accounts for every feature of what is drawn**: new, changed, moved, removed (only on the person's word, quoted), or stays. One on no line is a regression: put it back before the person sees the prototype.
- **The scope line, visible at the top of the file and plainly not part of the design**: "Changes: <the components>, on <the screen>. Everything else stays as the app has it; what is not drawn here is not removed."
- **Inside a prototype loop**, a direction is drawn from what its level gives, so a rethink stays blind to the product; the change list is made for the one picked, from the baseline's inventory or, without one, the current code, and is complete before the person's go. A removal nobody asked for is a proposal in it, never silent.

A brief that asks for the surroundings of a component is answered with this choice, before drawing.

## How it looks

**Every choice is specific to this product and its people**, never the default any app would get.

- **Native**: the product's own tokens, components and words; a sibling screen gives the look, and the shape too when its visitor's moment is the same, deviated from only with a stated reason. Re-read the token file and one screen every time; styles drift.
- **Density and hierarchy over decoration**: summary before detail, state in form (a chip, an opacity, a stripe) as well as text, semantic colour apart from the accent. One memorable element, the rest quiet; remove one thing before calling it done.
- **The quality floor, unannounced**: responsive to the mobile preset, visible focus, `prefers-reduced-motion`, legible contrast in both themes, touch targets as big as the codebase's buttons.
- **Copy is design**: things named by what people control, a control saying exactly what happens, one name through the flow, empty states inviting the next action, errors saying how to fix them; sentence case, plain verbs.
- **The look, never the framework**: no classes or component structure prescribed.

## Flow

**A screen to design, improve or challenge: offer the prototype loop first**, unless the change is tiny, where a fresh visitor and a design critic look at each version (the `orchestrate` skill's `references/protocols/prototype-loop/protocol.md`, which says its sizes and their cost, and what to settle when the person is leaving). **Dispatched by that loop, you ask the person nothing**: the frame is given, a doubt goes in your return, and the behaviour works from the first round, since a visitor will click.

1. **The design language**: read `design-language.reference.md` (data home, kind `reference`, tag `design`) when younger than the last change to the token and UI files; else extract it as `references/extract.md` says into `references/design-language-template.md`'s shape, and ask once "does this match how you see the product?". No language yet: `references/greenfield.md`.
2. **Frame the screen**, one question at a time, only what changes the layout: who uses it, the primary action, the data, the states, its place in navigation. Use the project's names; a new screen name is added to its vocabulary.
3. **Plan before the HTML**: the sibling it follows, the layout in one sentence with an ASCII wireframe, its components, the one thing it must make obvious; a layout question asked on the wireframe. One direction when a sibling serves the same moment; otherwise two or three side by side, unasked.
4. **Render and iterate**: `YYYY-MM-DD-<screen>.prototype.html` through the `aiview` skill (kind `prototype`, tag the feature, the work's group), the URL to the person, the same file edited as they react. **It works, it is not a picture**: the behaviour mocked so the flow can be walked, once the visual pass is approved. A question about a rendered region goes through the `point-at` skill. Every variant and the three viewport presets checked before done.
5. **Handoff**: an HTML comment at the bottom: the existing component each region maps to, the new named components and where they live, the copy strings, the acceptance list (variants × viewports); on a screen that exists, the change list (*What is drawn*). Then stop; implementation is the person's next step.

## The file

- **One screen per file**, or one component when only it changes, its variants inside it; a prototype loop keeps its screens in one file.
- **Self-contained**: inline `<style>` and `<script>`, no CDN, nothing to build to open it (made from the product's own components when they can be built beside it in the data home, the output still this one file); the `<style>` opens with the design tokens as `:root` properties plus dark overrides under `prefers-color-scheme`, and uses only those; a new token is flagged in the handoff.
- **Each region annotated `data-component="<Name>"`**, real copy and real-looking data, never lorem.
- **A component drawn once is bound by the other prototypes that need it**, variants declared as buttons the viewer mirrors: `references/binding.md`, from the second prototype on.

## Completion checklist

An item that does not apply is N/A with its reason; inside a prototype loop, so are the person's answer and approval: the loop takes those.

- [ ] *Flow*, step 1 · `design-language.reference.md` read, or written with the person's answer to
  "does this match how you see the product?"
- [ ] *Flow*, step 3 · the sibling screen named, or the two or three directions; the ASCII wireframe, before the HTML
- [ ] *What is drawn* · the scope line, quoted, and nothing drawn outside it; the change list, each feature of the
  current code on one of its lines
- [ ] *Flow*, step 4 · every variant seen at the three viewport presets
- [ ] *No component code* · the person's approval of the prototype, quoted, before any of it
- [ ] *Flow*, step 5 · the handoff comment at the bottom of the file, its acceptance list
  (variants × viewports) and each new token in it
