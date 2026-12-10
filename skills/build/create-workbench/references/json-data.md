# JSON on a bench

**JSON the project produced (a model request or reply, a stored document, an event, a tool's input)
is shown as a tree that folds node by node, never as a `<pre>` dump or a list of the page's own
making**: the person reads it as the project wrote it, opens only the branch they care about, and
sees how big each part is.

- **Each object and array is a `<details>`**: its key, its count (`{6}`, `[3]`) and its size in characters on the summary line; the top level open, the rest folded.
- **Each primitive is its raw JSON** (`JSON.stringify`), in full, wrapped, strings and numbers coloured by type apart from keys.
- **Colours are Basecoat's tokens**, the type colours redefined under `.dark`, so the tree reads in light and dark.
- **A content that is a JSON string** (a chat message, a tool's arguments) is parsed first and shown as the tree; text that is not JSON stays text.

## The reader

**`page.mjs` inlines `assets/json-tree/` (the `jsonTree` function and its CSS) into every page**;
a bench never writes or pastes its own. Every JSON shown goes through it:

```js
container.append(jsonTree(value, { open: 1, label: "request" }));
```

- **The toolbar comes with every tree**: Fold all, Unfold all, Unfold n levels (2 by default), Copy (the value as indented JSON); it sticks at the top while the tree scrolls.
- **Another action a bench needs** is added to the source, `packages/tools/workbench/assets/json-tree/json-tree.js` in the swarmstorm repository, so every bench gets it.

## Where it goes

- **A model call** (a trace, a prompt view): the system prompt as text, folded under its file name; the message the node was sent as the tree; under it, on one line, the tools offered and whether it answered in a response format.
- **A reply or a stored document**: the tree, the top level open.
- **Beside a rendering** (the document drawn as the product draws it): the tree under a "raw" fold, the rendering leading.
