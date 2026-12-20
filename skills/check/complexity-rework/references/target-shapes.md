# Target shapes

Language-neutral; the idiomatic form is `languages.md`'s. A function over its cyclomatic band usually takes A to F; one over only on cognitive takes G first, then what its branches need.

## A. Closed set of variants: sum type, exhaustive matching

**When** the cases are known and owned by the project, and operations are added more often than cases; serialized or stored data usually fits (behaviour should not travel with data). **Shape**: one type listing every variant, inferred from the existing schema where there is one, raw data parsed into it once at the entry point, consumers matching with no default so a missing case is a build error:

```
parse(raw) -> Event | ParseError        # once, at the boundary

describe(e: Event) -> Text =
  match e
    Created c   -> "created " + c.id
    Paid p      -> "paid " + p.amount
    Cancelled x -> "cancelled: " + x.reason
    # no default: a new variant fails here
```

## B. Variants that own behaviour: polymorphism

**When** variants are added more often than operations, or each variant's behaviour is substantial and cohesive. **Shape**: an interface, one method per operation, each variant implementing it. A or B by what changes more often; the report says which and why.

## C. Ordered or open rules: rule list

**When** order matters, a matching case may decline to the next, or plugins or configuration extend the set. **Shape**: a list of rules, each answering a result or "not mine", tried in order, the ordering assumption stated above the list. Also the step toward A while the entry point cannot change yet.

## D. Key to result: lookup table

**When** a branch maps a key to a value or a small function. **Shape**: a table with a default; over a closed set of keys, typed total, so a missing key is a build error.

## E. Legacy or foreign shapes: normalize at the boundary

**When**: old stored formats, third-party payloads, several API versions. **Shape**: one function at the entry point converting every accepted form into the current type, marked with when and why it can go. An old form that must behave differently gets its own explicit variant, never a hidden difference.

## F. Mixed responsibilities: phase split

**When** one function parses, decides, builds output and performs side effects, interleaved. **Shape**: `parse -> decide -> act or format`, decide a pure function from typed input to a typed decision, side effects at the edges.

## G. Flag parameters and deep nesting

- A flag argument (`render(x, true)`): two named functions, or a small enum when the caller chooses at run time.
- Deep nesting: guard clauses with early returns, inner blocks extracted and named.

## H. Business rules: leave it

Conditions on values, thresholds, permissions and flag combinations are the domain, and ifs express them: at most extract well-named predicates. A long flat list of value checks is often a table: try D first. Exempt from the path limit only with an inline exception naming the rule it encodes; the report records it reviewed and left alone, so nobody audits it again.
