# Language idioms

Per language: the closed set of variants (shape A), exhaustiveness, the boundary parser, the complexity lint. **Check the project's language version before recommending anything.**

**TypeScript**
- Sum type: a discriminated union on a literal field (`{ kind: "paid"; amount: number } | ...`).
- Exhaustiveness: `switch` with `default: { const _: never = x; }`, inside `default:` (after a total switch the compiler calls it unreachable), called, not returned, in a `void` function; or a handler map typed `{ [K in T["kind"]]: ... }` with `satisfies`; lint `@typescript-eslint/switch-exhaustiveness-check`.
- Boundary: the project's validator (Zod `discriminatedUnion`, Valibot, io-ts, ArkType, TypeBox).
- Lint: ESLint `complexity` (cyclomatic), `sonarjs/cognitive-complexity`; Biome `noExcessiveCognitiveComplexity` (cognitive only).

**JavaScript (untyped)**: no compile-time exhaustiveness; a lookup table keyed by kind, one assertion for unknown kinds at the boundary, JSDoc typedefs under `// @ts-check` if the team accepts it.

**Python**
- Sum type: a `Union` of dataclasses, attrs or Pydantic models, each with a `Literal` tag field; `enum.Enum` for payload-less cases.
- Exhaustiveness: `match` (3.10+) with `case _: assert_never(x)` (`typing.assert_never` 3.11+, `typing_extensions` before), checked by mypy or pyright; before 3.10, if/elif ending in `assert_never`.
- Boundary: Pydantic discriminated unions (`Field(discriminator="kind")`), msgspec, cattrs.
- Polymorphism: methods on classes, or `functools.singledispatch` for operations outside them.
- Lint: Ruff `C901`, `PLR0911/0912/0915`; radon.

**Java**
- Sum type: `sealed interface` + `record` implementations (17+); before 17, an abstract class with a private constructor, or an enum.
- Exhaustiveness: pattern-matching `switch` over sealed types, no `default` (21+); before, the visitor pattern, or an enum switch plus an error-prone or checkstyle rule.
- Boundary: Jackson `@JsonTypeInfo` + `@JsonSubTypes`.
- Lint: Checkstyle `CyclomaticComplexity`, PMD, Sonar.

**Kotlin**: `sealed interface` or `sealed class` with data classes; `when` as an expression over it (compiler-enforced); kotlinx.serialization polymorphic or sealed, Moshi adapters; detekt `CyclomaticComplexMethod`, `ComplexCondition`.

**C#**
- Sum type: an abstract record base with sealed record subtypes, or a library such as OneOf.
- Exhaustiveness: switch expressions warn (CS8509), but not for open hierarchies: keep them closed (private or internal constructors) and treat the warning as an error, or use an analyzer for closed hierarchies.
- Boundary: System.Text.Json `[JsonPolymorphic]` + `[JsonDerivedType]` (.NET 7+).
- Lint: CA1502, Sonar.

**Go**
- Sum type: an interface with an unexported marker method, one struct per variant; polymorphism (the method on the interface) is often more idiomatic than a type switch.
- Exhaustiveness: a type switch plus the `exhaustive` or `go-sumtype` linter (golangci-lint); `exhaustive` for const enums.
- Boundary: decode to an envelope `{ Kind string; Data json.RawMessage }`, then switch once on Kind.
- Lint: golangci-lint `gocyclo`, `gocognit`, `nestif`.

**Rust**: an `enum` with data, `match` exhaustive by default. Loaded functions usually match on `&str` or `serde_json::Value`: parse into an enum with `#[serde(tag = "kind")]` instead. Clippy `cognitive_complexity`, `too_many_lines`.

**Swift**: an `enum` with associated values, `switch` exhaustive, no `default` in consumers; `Codable` with a custom `init(from:)` switching on the tag once.

**Scala**: `sealed trait` + case classes (Scala 2), `enum` (Scala 3); the compiler warns on non-exhaustive matches.

**PHP**: `enum` (8.1+) for payload-less cases, an interface + final readonly classes for payloads; `match` throws on unhandled values at runtime, PHPStan or Psalm check enum exhaustiveness statically; PHPMD, PHPStan rules.

**Ruby**: no static checking; small value classes per variant with a shared method (shape B), or `case/in` (2.7+/3.0+) with an explicit `else raise`; RuboCop `Metrics/CyclomaticComplexity`, `Metrics/PerceivedComplexity`.

**C / C++**: C, a tagged struct with an enum tag, `-Wswitch-enum` warning on missing cases (no `default`); C++, `std::variant` + `std::visit` with an overloaded lambda set (a missing case fails to compile), or virtual methods for shape B; clang-tidy `readability-function-cognitive-complexity`.
