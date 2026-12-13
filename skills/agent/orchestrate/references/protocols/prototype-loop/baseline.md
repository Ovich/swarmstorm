# Prototype loop: the baseline (opt-in)

**What ships today, as a prototype that matches it, and the list of everything it shows.** The
redesign starts from a copy of it, the before and after is drawn from it, and nothing leaves the
page without being noticed. Made while you frame, by an agent of its own, at `medium` effort; about
ten minutes for one page, half an hour for a whole product; the screens in scope alone.

**Its brief**:

```markdown
You make the baseline of <product>'s <screens>: a prototype that matches what ships, the start of a redesign. Design nothing, judge nothing, change no product code. Load the `design-prototype` skill for the file's form.

1. Run the product as it ships: <the version or branch>, in <a worktree or a copy of your own>, on <your port>, with <test data>, never the person's live data or account. Stop what you start, by its PID. <Nothing to run locally: the live page, where nothing is ordered, sent or saved.>
2. Screenshot every screen in scope in each state you can reach: empty, usual, full, open, failed, waiting; at <the visitor's width> and <the others it supports>, in the themes it ships. Reach each state by using the page. Two identical screenshots are a click that missed: compare them all, and look at each one yourself.
3. Build the prototype from the product's own components and styles when they can be built beside it, else from the page's own HTML and CSS; never imitated by eye. Same data as the screenshots, one file, each state reachable.
4. Prove it: the prototype's screenshots beside the product's, same size, same data, same clock, compared by pixel, and one pair per screen by eye. Go on until what differs cannot be avoided.
Work in the browser: <the window's address and rules>, a tab on the product and one on your copy, side by side, as you go.
5. The inventory: per screen, each piece of information and each action, with the file it comes from.

Return the prototype's path, the inventory's, what differs and by how much, the states you could not reach, and at most 8 places where the page is crowded or confusing, as facts, without a remedy.
```

- **Check a few pairs yourself** before anything is designed on top of it.
- **What ships may itself have strayed** from a design the person still wants: look for an older
  prototype of these screens (`$T aiview list --kind prototype`) and show them both.
- **It never changes again.** The redesign is a copy; *what left or moved* is the inventory read
  against it, line by line, at the end of the loop.
- **The product cannot run**: screenshots the person gives, or the live page's own HTML; say what
  could not be matched, and call it a reference, not a baseline.
