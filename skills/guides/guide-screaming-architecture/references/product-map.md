# The product map

**The map lists the product's features as its user names them**, each with the surfaces that reach it and the folders that are its home.

## Where it lives

At `<repo>/.claude/skills/guide-product-map/SKILL.md`, the path the checker reads by default, written through the `guide-create` skill: its `paths` the product's code files, its first step "find the row, put the code under its home", then the sections below. A project that keeps its conventions elsewhere puts the same sections in that file and passes `--map <file>` at every check. With no map the checker says so and exits 0.

## Finding the map, per kind of product

| Product | Its surfaces | Read from |
|---|---|---|
| An app with screens | each screen and panel the user opens ("Orders", "Checkout") | the navigation, the routes, the prototypes' screen and component names |
| A CLI | each verb and its flags' concepts ("checkout", "refund") | `--help` and each verb's own help |
| A tool agents use | each verb, and each concept its answers name without a verb of its own | the verbs' help and their answers |
| A product still planned | each deliverable slot | the roadmap's slots |

**Each surface is an entry; entries sharing one concept are one feature**, named in the user's word. A concept the answers name without a verb is a word of the feature that owns it; an alias (a second verb name, a plural) sits with its verb.

## Its format

```
## Map

| word | entries | home | retired |
|---|---|---|---|
| orders, order | Orders, list, cancel | src/server/orders, src/ui/orders | basket |
| checkout | checkout, pay | src/server/checkout, src/ui/checkout | — |

A kept name: `cartId`, the stored key, stays until the store migrates.

## Horizontal

- src/store
- src/transport

## Stoplist

- list
```

| Part | Holds |
|---|---|
| columns | found by header, any order; each cell a comma-separated list, backticks ignored, `—` empty |
| `word` | the feature's word, then its aliases; the first names the feature folder, every one is matched |
| `entries` | the surfaces reaching the feature, each matched like a word |
| `home` | repo-relative folders, one per layer the feature spans. The folder holding a home is a feature layer; each other child folder of it is owed a row or a place under `## Horizontal` |
| `retired` | words no path or identifier may use (comments and strings are not read) |
| a line under the table | **a name kept** for the wire, the store or a test, with why; its word stays out of `retired` until the rename lands |
| `## Horizontal` | the folders of storage, transport, process and shared UI; a home may sit under one |
| `## Stoplist` | words too generic to place anything (`list`, `open`), matched in any spelling |

**A word matches a whole path part, or a run inside a kebab, snake or camel compound**: `checkout` matches `checkout-panel.ts` and `checkoutTotal.ts`. Tests count toward neither spread nor hidden concepts.

## Keeping it

- **A new surface is a new row or alias in the same change.**
- **A word giving false spread goes to the stoplist**, never a wider norm.
- **A feature renamed for the user moves its old word to `retired`.**
