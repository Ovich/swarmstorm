---
name: guide-screaming-architecture
description: "Use when adding, moving or naming code a product's user reaches: a screen, command, concept, file or folder. Places it under its feature's folder, in the product's words. Not for libraries, tiny tools or generated code."
---

**The tool**: `T="npx -y swarmstorm@2"`, then `$T <tool> …`; `$T <tool> --help` lists its verbs.

## While writing

1. **Identify the product feature the change serves, in the product's vocabulary**: screens, commands, agent verbs and concepts all count.
2. **Find it in the product map**; no map, or the surface is missing: `references/product-map.md`.
3. **Put the code under that feature's folder in each layer it touches** (`ui/orders/`, `server/orders/`); storage, transport and process stay horizontal.
4. **Name files and identifiers in the map's words**, never a retired one; a new surface is a new map row in the same change.
5. **A change that would move more than its own feature is a task of its own**, not part of this one.

## Where a piece goes

| Piece | Placement |
|---|---|
| A primitive genuinely shared by several features | Horizontal, in the shared layer |
| A shared renderer, or a bar composing features | The screen's root or shared UI |
| Another feature's widget inside a component | Taken as a slot; the root composes them |
| A constant or helper two features share | Their parent's root, named for what it is |
| An import across one feature's own layers | Free; only feature-to-feature is a crossing |
| A name kept for the wire, the store or a test | Stays, noted in the map |
| A file the checker flags | Fix the dependency or placement, never rename to dodge it |

## Ok at merge

- A file carrying a feature's word sits under that feature's folder or a horizontal one.
- Every feature folder is named in the map, or listed horizontal.
- No retired word in a new path or identifier.
- No import added from one feature's folder into another's.
- `$T screaming-architecture-check` exits 0 (`--base <ref>` for the change; `--all --scope <path>` for an area); its lines name each fix, and `references/symptoms.md` reads a symptom for the person.
