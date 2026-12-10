# Measure

**Two numbers per function: its complexity and its fingerprint hits.** Use what the project already runs before adding anything; the report says which measure, tool and threshold the numbers come from.

- **Cyclomatic** (independent paths, the testing effort): 1, plus one per `if`, loop, `case` (not `default`), `catch`, ternary, `&&`, `||` and `??`; nesting adds nothing. ESLint also counts `?.` and default parameters, inflating readable chains: say which counting the numbers use.
- **Cognitive** (reading effort, Sonar's specification): +1 per break in flow (a whole `switch` once), plus one per nesting level, plus one per run of like boolean operators; `?.` and `??` do not count.
- **Neither stands in for the other** (SKILL.md's bands): a flat 12-way switch is 13 paths and cognitive 1; a loop of nested ternaries 6 paths and cognitive 11. A toolchain giving one: count the other from the syntax tree (a short walk) or a scratch analyzer.

**Where the numbers come from**, in order:

1. **The project's linter**, when it has a complexity rule (`languages.md`), run at a low threshold, from a scratch configuration when the project's must not change.
2. **A language-agnostic analyzer**, when the linter has none or the languages mix: `lizard`, for example (cyclomatic, length, parameters per function). Not installed: ask the person to install it, then:

   ```bash
   pip install lizard
   lizard <path> -C 10 -w          # every function above 10
   lizard <path> --csv > cc.csv    # every function, for sorting
   ```

3. **By hand**, with neither or on small code: search the fingerprints below, count the decision points they point to.

A tool installed in a scratch folder only to measure is not a dependency. Two tools disagreeing on where a function starts: match by the enclosing function's line range, a closure counting toward its parent. **Confirm every lead by reading the function.**

## Fingerprints

| Signal | Suggests |
|---|---|
| Two or more type tests or parse attempts in one function | late typing, dispatch by trial |
| One field compared to string literals twice, or three or more literal `case` labels | stringly-typed variants |
| An untyped input parameter | the shape decided late |
| Casts on nested values | types unknown at the use site |
| Defaults on fields that should be guaranteed (`?? 0`, `or []`, `getOrDefault`) | the model does not encode its guarantees |
| A boolean parameter | two functions in one |
| Nesting four deep | missing guard clauses, or a phase split |

**Type tests and parse attempts**
- TS/JS: `typeof x ===`, `instanceof`, `.safeParse(`, `.is(` guards, `"key" in obj`
- Python: `isinstance(`, `type(x) is`, `hasattr(`, `.model_validate(` in a `try`
- Java/Kotlin/Scala: `instanceof`, ` is `, `getClass()`, `.isInstance(`
- C#: ` is `, ` as `, `GetType()`, `TryParse(`
- Go: `.(type)`, `, ok := x.(T)`
- PHP: `instanceof`, `is_array(`, `is_string(`, `gettype(`
- Ruby: `is_a?`, `kind_of?`, `respond_to?`
- Swift: ` is `, `as?`

**Untyped input**
- TS: `unknown`, `any`, `Record<string, unknown>`
- Python: `Any`, `dict`, `dict[str, Any]`, `Mapping[str, Any]`, `object`, untyped `**kwargs`
- Java: `Object`, `Map<String, Object>`, `JsonNode`
- Kotlin: `Any`, `Map<String, Any?>`
- C#: `object`, `dynamic`, `Dictionary<string, object>`, `JsonElement`
- Go: `interface{}`, `any`, `map[string]any`
- PHP: `array`, `mixed`
- Ruby, plain JS: hash access compared to a literal (`x[:type] ==`, `x["type"] ===`)

**A field compared to a literal**: `x["kind"] ==`, `x.kind ==`, `x.get("kind") ==`, `x.getType().equals("...")`, `x[:kind] ==`, `$x['kind'] ===`.

**Not signals on their own**: many conditions over values (thresholds, permissions, flag combinations: the domain, shape H); one parse or type check at an I/O boundary; guard clauses at a function's top; generated code, parsers, lexers and interpreters, where a large switch is the natural form (noted, then passed).
