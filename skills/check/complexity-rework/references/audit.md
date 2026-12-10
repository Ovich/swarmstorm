# Audit

**Input**: a path, a package, the repository, or one pasted function. **Output**: the report; then stop and ask which families to rework, in what order.

1. **Measure** as `measure.md` says, unless the input is one pasted function.
2. **Find the types that already exist**, before any proposal: a schema-derived type (Zod, Pydantic, Valibot, OpenAPI, JSON Schema, protobuf or GraphQL codegen), a declared union, enum, sealed hierarchy or ADT, a generated client or ORM model, a database enum or check constraint. The fix is often narrowing to it earlier, or closing an **escape hatch** that defeats exhaustiveness: a catch-all member (`| { kind: string }`), `any`, `Object` or `dynamic`, a `default:` swallowing new cases, a cast. A deliberate hatch (keeping data from a newer version) sits only at the one place that parses. Name what exists before the proposal.
3. **Group by data, not by file**: a **family** is the functions branching over the same data (one discriminator compared to literals, one set of types or schemas tried, one input source), across files and layers; one family, one fix. Rank by fan-out, then churn per file (`git log --follow --since=6.months --format= -- <file> | wc -l`); history reorganised past use: skip churn and say so.
4. **Classify**: a shape per family from `target-shapes.md`, per branch where a function mixes several; its form from `languages.md`.
5. **Behaviour to preserve**, named concretely. Branching refactors most often break:
   - an **accidental fall-through**: a case that matches but declines, letting the next branch run;
   - **the order** alternatives are tried in, when two could match;
   - a **null, None or default result** callers rely on, corrupt and unknown input included;
   - **implicit defaults** (`?? 0`, `or []`) a schema default may not reproduce (an explicit null, an empty string);
   - **error behaviour** implicit in branch order: which message, status or exception type;
   - **output consumed elsewhere** (shown to people, sent to another system or a model, logged and parsed): a byte there is behaviour.
6. **The report**, through the `aiview` skill, kind `report`, tags `complexity`, highest-ranked family first; every number copied from the tool's output with its measure (`cyclomatic 11`, `cognitive 23`); a function only skimmed is marked.

```markdown
# Complexity audit: <repo or package>

**Measured with**: <measure, tool, threshold, scope, commit>

## Summary
<a ranked table: family, fan-out, shape, risk; what to do first and why; what was left alone>

## Family: <the data or concern: "order events", "webhook payloads">
- Evidence: <discriminator, or types or schemas tried, or the shared input>
- Cases today: <list, legacy ones included>
- Data enters at: <file:function>
- Types that already exist: <schema, union, model or generated type, and any escape hatch; or "none">
- Consumers: <file:function list>
- Tests at the seam today: <the suites that reach it, or "none" after looking>
- Shape: <letter(s), per branch if mixed>
- Behaviour to preserve: <step 5>
- Proposal: <target representation and where it lives, how consumers change, what disappears>
- Migration steps: <ordered, each shippable>
- Risk: <low, medium or high, and why>

## Left alone
<each function reviewed and kept, with its reason>

## Guardrails proposed
<phase 4, as proposals>
```
