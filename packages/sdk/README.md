# @qarar/sdk

A lightweight, **zero-dependency** TypeScript/JavaScript business rules engine. Define rules with a fluent builder or portable JSON AST, evaluate them in-memory, explain why decisions passed or failed, and compile them to SQL or MongoDB queries.

- **Zero runtime dependencies** — tiny footprint, works in Node, Edge, and browsers.
- **Fluent Builder & JSON AST** — write clean code or store/load validated JSON rules from a database.
- **Explainable Decisions** — get human-readable traces and failure reasons out of the box.
- **Database Pushdown** — compile rules into SQL `WHERE` clauses or MongoDB filter objects.
- **TypeScript-first** — full type inference and ESM subpath exports.

---

## Install

```bash
npm install @qarar/sdk
```

---

## Quick Start

Build a rule using the fluent API, run it against your data, and inspect failures if it doesn't pass:

```ts
import { rule, where, or, evaluate, explainFailures } from "@qarar/sdk";

const eligibilityRule = rule("Customer Eligibility")
  .id("eligibility-check")
  .where("customer.age").gte(18)
  .and("customer.plan").in(["premium", "enterprise"])
  .and(
    or(
      where("customer.country").eq("EG"),
      where("customer.country").eq("US")
    )
  )
  .build();

const { result, trace } = evaluate(eligibilityRule, {
  customer: { age: 27, plan: "premium", country: "EG" },
});

console.log(result); // true

if (!result) {
  console.log(explainFailures(trace)); // ["Age must be at least 18 (was 16)"]
}
```

---

## Explainability

Turn any evaluation `trace` into a human-readable summary or a list of failing conditions:

```ts
import { evaluate, explain, explainFailures } from "@qarar/sdk";

const { trace } = evaluate(eligibilityRule, input);

// Full formatted trace
console.log(explain(trace, { includePassing: true }));

// Only failing conditions as string[]
console.log(explainFailures(trace));
```

---

## SQL & MongoDB Pushdown

Compile any rule's AST directly into a database query:

```ts
import { compileToSQL, compileToMongo } from "@qarar/sdk";

// SQL WHERE clause
const { sql } = compileToSQL(eligibilityRule.root, { columnStyle: "snake" });
// e.g. customer_age >= 18 AND customer_plan IN ('premium', 'enterprise') ...

// MongoDB filter
const { filter } = compileToMongo(eligibilityRule.root);
// e.g. { $and: [{ "customer.age": { $gte: 18 } }, ...] }
```

---

## Validating JSON Rules (DB / API)

When loading rules from a database, API request, or admin UI, validate them first with `safeValidateRule`:

```ts
import { safeValidateRule, evaluate } from "@qarar/sdk";

const parsed = safeValidateRule(untrustedJson);
if (!parsed.success) {
  console.error(parsed.error.issues);
} else {
  const { result } = evaluate(parsed.data, input);
}
```

> Use `validateRule(json)` if you prefer throwing on invalid input.

<details>
<summary>Example raw JSON AST format</summary>

```json
{
  "id": "eligibility-check",
  "name": "Customer Eligibility",
  "version": "1",
  "root": {
    "type": "and",
    "conditions": [
      {
        "type": "gte",
        "left": { "type": "field", "path": "customer.age" },
        "right": { "type": "number", "value": 18 }
      },
      {
        "type": "in",
        "left": { "type": "field", "path": "customer.plan" },
        "right": {
          "type": "array",
          "values": [
            { "type": "string", "value": "premium" },
            { "type": "string", "value": "enterprise" }
          ]
        }
      }
    ]
  }
}
```

</details>

---

## Supported Operators

| Category | Operators |
| :--- | :--- |
| **Equality** | `eq`, `neq` |
| **Null checks** | `isNull`, `isNotNull` *(treats `null` & `undefined` as null)* |
| **Numeric / Range** | `gt`, `gte`, `lt`, `lte`, `between` |
| **Set membership** | `in`, `notIn` |
| **String** *(case-insensitive)* | `contains`, `notContains`, `startsWith`, `endsWith` |
| **Regex** *(case-insensitive)* | `matches`, `notMatches` |
| **Logical** | `and`, `or`, `not` |

---

## API & Subpath Exports

Everything is exported from `@qarar/sdk`, or you can import individual modules for smaller bundles:

| Import | Purpose |
| :--- | :--- |
| `@qarar/sdk` | Full SDK (`rule`, `evaluate`, `explain`, `compileToSQL`, `compileToMongo`, `decisionTable`, …) |
| `@qarar/sdk/builder` | Fluent rule & decision table builders (`rule`, `where`, `and`, `or`, `not`, `decisionTable`) |
| `@qarar/sdk/engine` | Evaluation & compilation (`evaluate`, `compileRule`, `evaluateDecisionTable`) |
| `@qarar/sdk/spec` | JSON AST schemas & validation (`safeValidateRule`, `validateRule`) |
| `@qarar/sdk/explainability` | Human-readable trace formatters (`explain`, `explainFailures`) |
| `@qarar/sdk/sql` | SQL `WHERE` compiler (`compileToSQL`) |
| `@qarar/sdk/mongo` | MongoDB filter compiler (`compileToMongo`) |

---

## Links

- [Documentation](https://qarar-docs.pages.dev/)
- [Live Playground](https://qarar-docs.pages.dev/playground/)
- [GitHub Repository](https://github.com/mshehata-dev/qarar)
- [Report an Issue](https://github.com/mshehata-dev/qarar/issues)

## License

MIT
