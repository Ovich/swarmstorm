# Audit

## The map, drafted with the person

**Drafted as the `guide-screaming-architecture` skill's `references/product-map.md` says**: entries from the product's own surfaces (screens, commands' help, an agent's verbs and answers, prototypes' names) grouped into features, each with its word, aliases, homes and retired words; the horizontal folders; the stoplist. **Shown to the person before measuring**: a word they would not use is fixed now, not after the audit is built on it.

## Measure

Once each, on the commit the audit names:

- **The guide's checker**, `$T screaming-architecture-check --all` (`--scope` the product's source folders): every spread file, hidden concept and word drift, with the alignment figure.
- **The `dependency-graph` skill at folder level** (`--level` folding each area into one node), the whole package first, then `--focus` on each feature's folders: which features import which, the imports a regrouping makes cross-feature, the cycles it would create.

A checker finding the person's map says is fine is fixed in the map (a stoplist word, an exception), never by narrowing the measure.

## The report

**Through the `aiview` skill, kind `report`, `YYYY-MM-DD-<subject>.audit.report.md`**, never in the repository:

1. **The tree after, drawn** (a sketch beside the report), then **the choice in one table**: each question the person answers (the tree's shape, each contested move, the product findings), the recommended answer and the alternative.
2. **Every entry and its files today**: per feature, each entry (a screen "Orders", a verb "checkout") and every file it runs through, across all folders.
3. **Spread, hidden concepts, word drifts**, each with its move: a spread feature's files and their one home; a folder no entry reaches, with its feature or why it is horizontal; a code word differing from the product word, with the rename.
4. **Product findings, apart**: what the audit saw in the product itself (a verb duplicating another, a concept the code has and no surface names), each a question for the person, none applied by this skill.
5. **The tree after**: the folder tree once moved, one option per shape worth weighing (layer then feature, or feature then layer), each with its cost: the tests or rules that re-key, the imports that become cross-feature.
6. **Alignment, before and after**: the checker's figure today and the chosen tree's.

**The moves ranked** by how much of a feature they gather over the imports they touch, with the order of passes proposed.
