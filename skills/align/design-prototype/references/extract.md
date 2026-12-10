# Extracting the design language

**Extract, never guess: read in this order, citing the file for every claim.**

| Read | To learn |
|---|---|
| `package.json` or the stack's equivalent: the UI libraries and versions (shadcn, Radix, spartan, MUI, Angular Material, Bootstrap, Tailwind, a design-system package) | the primitives the app already speaks, their sizes, radii, variants and names; the prototype uses those, never a look-alike |
| Global CSS or theme file (`app.css`, `globals.css`, `theme.css`), Tailwind config | colour tokens in both themes, radii, shadows, font stacks, type scale, spacing |
| The generated UI kit (`components/ui/`) | which primitives exist and their variants |
| Custom or wrapped components (`components/custom/`, `layout/`, `typography/`, `shell/`) | the project's own names for visual things: layout primitives, chips, pills, hints, dialogs |
| 2 or 3 representative screens | page skeleton, density, lists, cards and tables, empty and loading states, where actions sit |
| Copy in those screens, `nomenclature.md`, `AGENTS.md` | tone, capitalisation, button verbs, error phrasing |
| The project's prototypes (`$T aiview list --kind prototype --tag <project>`) | what was proposed, accepted or rejected |

- **Write it in the shape of `design-language-template.md`, beside this file**, only what a designer needs to draw a native screen.
- **Register it through the `aiview` skill**: kind `reference`, tag `design`.
