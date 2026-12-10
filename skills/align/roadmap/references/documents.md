# The roadmap and the foundation: contents

## The roadmap

**`YYYY-MM-DD-<project>.roadmap.md`, kind `roadmap`**, dated at declaration, kept for the life of the project. Sections, in order:

1. **Links**: the foundation, every board the project holds.
2. **The tracker diagram.**
3. **One section per iteration**: its outcome in one or two sentences in the customer's words, the one end-to-end check a person performs when it lands, its slots. The foundation, with no customer-facing outcome, states the operator's check: what runs where, what a commit does.
4. **The unscheduled pool**: one line per idea not yet placed.
5. **The redraw log.**
6. **The interview log.**

**A slot row**: its slug, what it delivers, what exists for it (documents by name, and their groups once split into pieces of work), its derived state, what it depends on. **No stories**: they live in the plan of the slot that makes them true.

## The foundation

**`foundation.reference.md`, kind `reference`**, undated, never retired: one row per technology decision, decided / open / deferred with an owner, each open one naming the slot that will force it. Rows:

- **Name and branding**: the name the code, repository and domain carry, the wordmark, the placeholder until chosen.
- **Domain**: registrar, DNS host, the environments' addresses.
- **Repository**: provider, name, visibility, the conventions file it opens with.
- **Runtime and language.**
- **Frontend framework and UI library**, pointing at the design language, never repeating it.
- **Backend framework**, **API style**, **database and ORM**, **typing strategy**, **auth**, **hosting and operations**, **testing and CI.**
- **The AI engine's place in the architecture**, when there is one: provider, tiering, where prompts and rules live; its internal design is a slot's board, not a row.
- **Any technology decision a board holds that a slot builds on** (a rendering engine, a payments provider).

**Once code exists, re-derive the file from the code**, and distil the durable rules into the conventions file through the `write-conventions` skill.
