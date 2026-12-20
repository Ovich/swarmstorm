# Binding: components shared between prototypes

## Declaring a component

- **A region another prototype may want carries `data-component="Name"`**, styled under `[data-component="Name"]` and its descendants, never through element or `body` rules.
- **Bindable means static**: markup in the file, never the script's output; no `id`, no inline handler.
- **Parts a script reaches are marked `data-part="name"`**, found inside the bound element; clicks wired by delegation on `data-action`.

## Binding

- **`<div data-bind="file#Name"></div>` where the component goes**, `file` the sibling's bare file name; aiview replaces it with the component, no wrapper, the placeholder's `class` and `style` merged on.
- **A bound copy is markup and style**: behaviour stays in the source, or the host writes it against the bound markup. Editing the source reloads every open host.
- **Before writing a placeholder, `$T aiview components <file>`** on the sibling: names, tags, and the ids or inline handlers that would break it once bound. Never grep a sibling for `data-component`.
- **After, `$T aiview check <host>`**, its errors read as text.
- **A component the host shows by script** (a dock of tools opened one at a time): its placeholder sits in a hidden container, the host's script cloning the bound node's inner html when needed. A source showing the same components in place moves them out of its library at load.
- **A bound prototype is seen through aiview** (as a plain file it shows a notice); never handed over as standalone HTML.

## Variants

- **Every state a static button in one `<div data-component="PrototypeBar">`**: default, empty, loading, error, each permission or role state, a flow's steps, a layout's alternatives. Each carries `data-aiview-variant="name"`, the first shown `aria-pressed`; the prototype's script switches on its click.
- **A plain button the person may press** (reset, toggle a warning) carries `data-aiview-action="name"`.
- **aiview hides the bar and mirrors both in its toolbar**, a variant reachable in Composition and kept across reloads; a button a script adds later is invisible to it.

## Decomposition

**Propose a split in one line and wait** when a region is drawn in two files or a prototype grows a second screen's worth of components: "the tools could live in their own prototype and be bound here, want that?". Never split on your own.
