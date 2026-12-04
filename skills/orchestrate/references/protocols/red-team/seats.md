# Red team: the seats

Each seat's role prompt, in full (the `orchestrate` skill's `references/roles.md`), goes into the
strategy's seats; its parts are what each phase message asks of it.

| seat | effort | owns | never |
|---|---|---|---|
| red, `r1` … `r<n>` | medium | one attack angle, named as the attacker it is; its rows, their evidence and their re-attacks | defends, or attacks outside the scope |
| blue, `b1` (`b2`) | medium | the target's intent; an answer to every row of its parts, each change proposed as text or a diff, each mitigation and accept with its owner | edits the target, or leaves a row unanswered |
| white | medium | the ruling on every row and the judged table; the residual risks | attacks, defends, or rules without a source |

- **A red seat attacks as its angle would, never as a checklist of every angle**: the angles
  divide the target, and a seat attacking all of it repeats the others.
- **Blue is briefed on the target's intent** (the plan, the requirement, the decision behind
  it), so it can tell a real hole from a choice made on purpose.

## Angles by kind of target

The `angles` field's recommendation, and the `objective` it implies; the person adds, drops or
renames any.

| Target | Angles (one red seat each) | A landed attack |
|---|---|---|
| architecture | load and growth; a dependency failing; data consistency | it fails or corrupts under a case it must hold |
| migration or rollout plan | the step that cannot be undone; data in flight; the old and new running together | data lost, downtime past its bound, no way back |
| API or data model | misuse by a caller; edge values; next year's change | a caller breaks it, or a change breaks every caller |
| spec or plan | the builder who reads it otherwise; the missing case; the hidden assumption | two builders build two things from one sentence |
| LLM feature | injected instructions; a confident wrong answer; cost and abuse | it obeys an attacker, misleads a user, or costs out of bounds |
| security | the outsider; the user with too much access; the secret | an identity, a privilege or a secret reached |
| decision or pitch | the skeptical reviewer; the competitor; the customer who says no | the objection it cannot answer |
