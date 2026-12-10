# Diagram catalog

**Pick by the question on the table**; no open question, no diagram.

| The question | Diagram | § |
|---|---|---|
| What are we building, who uses it, where does it stop? | System context (C4 L1) | 1 |
| What runs, and what talks to what? | Container (C4 L2) | 2 |
| Where does this new code go? | Component (C4 L3) | 3 |
| How do these few types relate? | Code (C4 L4) | 4 |
| What's the whole solution, infra included? | System architecture | 5 |
| In what order, and who calls whom? | Sequence | 6 |
| What states are legal, and which are not? | State machine | 7 |
| What do we store, and what owns it? | Entity-relationship | 8 |
| Where does untrusted input enter and get checked? | Data flow + trust boundaries | 9 |
| What fails together? Where's the latency? | Deployment | 10 |
| What may import what? | Dependency graph | 11 |
| How many steps does the user actually take? | User flow | 12 |
| Which approach do we pick? | Option comparison | 13 |
| What ships first, what blocks what? | Phasing | 14 |

## 1. System context

**Draw when** starting anything new, or scope is argued; **skip** for a feature inside a settled boundary. Boxes inside the system: that is §2.

```mermaid
flowchart LR
    customer([Customer]):::person
    shop[["Shop: orders & checkout"]]:::system
    pay[("Payments provider")]:::external
    customer -->|"places orders"| shop
    shop -->|"charges cards (REST)"| pay
    classDef person fill:#08427b33
    classDef system fill:#1168bd33
    classDef external fill:#7777771a
```

## 2. Container

**Draw** almost always: the highest value per minute; **skip** for one process, one binary, no datastore. Two boxes always deployed together in one process are components: §3.

```mermaid
flowchart TB
    subgraph shop["Shop"]
        web["web: single-page app"]
        api["api: HTTP service"]
        db[("db: SQL")]
    end
    web -->|"JSON over HTTPS"| api
    api -->|"queries"| db
    api -->|"REST, from one module only"| pay[("Payments provider")]
```

## 3. Component

**Draw when** a container grows or a placement convention is decided; **skip** when it has one obvious module. Naming functions: that is §4.

## 4. Code

**Draw** only for a genuinely intricate relationship (a variance problem, a state-carrying hierarchy); almost always **skip**: the IDE generates it and it goes stale fastest. `classDiagram`.

## 5. System architecture

**Draw when** infrastructure choices are under discussion (queues, CDNs, buckets, auth providers, schedulers): §2's form plus the managed services, grouped by provider or environment. **Skip** when it would be §2 with logos. Every edge labelled, or delete it.

## 6. Sequence

**Draw when** ordering is the design: auth flows, webhooks, retries, multi-step writes, any partial-failure window; **skip** for one call, one response. **Put the failure note in**: the happy path was never the reason to draw it.

```mermaid
sequenceDiagram
    actor C as Customer
    participant A as api
    participant P as Payments
    C->>A: POST /orders
    A->>P: charge
    P-->>A: 201
    Note over A,P: charge fails → no order row is written
```

## 7. State machine

**Draw for** anything with a lifecycle (invitations, jobs, subscriptions): high value, under-drawn; **skip** for two states, one transition. One state per boolean combination means one field, not N booleans.

```mermaid
stateDiagram-v2
    [*] --> invited
    invited --> accepted: user accepts
    invited --> expired: 7 days elapse
    accepted --> [*]
    expired --> [*]
```

## 8. Entity-relationship

**Draw for** new tables, or a relationship anyone asked about twice; **skip** for a column. **Say the cardinality aloud** ("an order has many lines"): that sentence is where the wrong assumption surfaces. `erDiagram`.

## 9. Data flow with trust boundaries

**Draw for** user input, third-party payloads, webhooks, uploads, anything security-relevant: it doubles as the threat model. **Skip** when all data originates inside. **The boundary is the point**: without it, it is §2.

```mermaid
flowchart LR
    subgraph untrusted
        u([User input])
        wh([Webhook])
    end
    subgraph trusted["trusted: our service"]
        v["schema validation"] -->|"typed, validated"| h["handler"] --> db[("db")]
    end
    u -->|"raw JSON body"| v
    wh -->|"payload + signature"| v
```

## 10. Deployment

**Draw for** several environments, regions or availability requirements; **skip** for one region, one platform. Regions and edges as `subgraph`s, edges labelled with protocol and rough latency where it matters.

## 11. Dependency graph

**Draw when** setting or defending layering rules (its output is a `write-conventions` rule); **skip** for two modules. **Draw the forbidden edges too**, marked.

```mermaid
flowchart TD
    routes --> handlers --> lib --> db
    web -.->|"FORBIDDEN"| db
    linkStyle 3 stroke:#c00,stroke-dasharray:4
```

## 12. User flow

**Draw for** a multi-screen flow, or when the product's shape is disputed; **skip** for one screen. The one diagram non-engineers can check: it often settles an argument fastest.

## 13. Option comparison

**Draw when** options differ structurally: two small diagrams side by side, as `subgraph`s; **skip** when they differ by a library, a sentence. The deciding trade-off in one line under it, never a feature matrix.

## 14. Phasing

**Draw when** a plan has 4+ phases or a real dependency order; **skip** for three sequential steps, a numbered list. **The riskiest unknown in phase 1**: late in the graph, the graph is wrong.
