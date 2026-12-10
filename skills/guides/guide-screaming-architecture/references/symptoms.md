# The symptoms

**Read each symptom first as a weakness of the product, not the code**: the code often shows what the user already trips on. The checker's line fixes the code; the question goes to the person when the product may be wrong.

| Symptom | Checker | What it says about the product | The question for the person |
|---|---|---|---|
| A feature spread: a file carrying a feature's word outside its home | M1 | One thing the user knows as one ("checkout") is several inside; a change to it lands in many places and some get missed | Is this one feature to the user, or two the product should name apart? |
| A hidden concept: a feature folder no surface names | M2 | The code holds a concept the user never meets: infrastructure, or a feature the product hides | Should the user see this (a screen, a verb), or is it plumbing to move horizontal? |
| Word drift: a retired word in a path or an identifier | M3 | The code speaks another language than the user; a reader looks for a thing under a name the product does not use | Which word does the user say, and is the old one still heard (a doc, an answer)? |
| A cross-feature import: one feature's folder importing another's | M4 | Two features the user sees apart are welded; one cannot change alone | Do they share a concept the product should name, or does the shared part belong in the shared layer? |

**Alignment**, the share of files under the feature layers that sit under a home: low, the tree does not read like the product, and regrouping it is a task of its own.

**Ask, never apply**: a product change a symptom suggests (two verbs merged, a concept renamed, a screen split) is a finding for the person; the code never changes the product to quiet the checker.
