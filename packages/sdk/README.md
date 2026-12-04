# @qarar/sdk

A lightweight, **zero-dependency** JSON-first business rules engine for JavaScript and TypeScript. Store rules as portable JSON in your database, evaluate them in-memory, explain why decisions passed or failed, and compile them to SQL or MongoDB queries.

**[Documentation](https://qarar-docs.pages.dev/) · [Live Playground](https://qarar-docs.pages.dev/playground/) · [GitHub](https://github.com/mshehata-dev/qarar)**

- **JSON-First Architecture** — rules are portable JSON trees you can store in PostgreSQL, MongoDB, or Redis and update without redeploying.
- **Zero runtime dependencies** — tiny footprint, works in Node, Edge, and browsers.
- **Fluent Builder (Optional)** — author rules in TypeScript (`rule()`) or load raw JSON directly from your database.
- **Explainable Decisions** — get human-readable traces and failure reasons out of the box.
- **Database Pushdown** — compile rules into SQL `WHERE` clauses or MongoDB filter objects.

---

## Install

```bash
npm install @qarar/sdk
```

---

## Quick Start (JSON-First)

Every rule in Qarar is a **portable JSON AST** — store it in your database, edit it from an admin UI, or build it in TypeScript with `rule()`:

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

Pass that JSON rule (or build it with `rule()`) directly to `evaluate`:

```ts
import { evaluate, explainFailures } from "@qarar/sdk";

// Load rule JSON from DB / API / Redis, then evaluate
const { result, trace } = evaluate(eligibilityRuleJson, {
  customer: { age: 27, plan: "premium" },
});

console.log(result); // true

if (!result) {
  console.log(explainFailures(trace)); // ["customer.age: 16 < 18"]
}
```

<details>
<summary>Or author the same rule with the TypeScript fluent builder</summary>

```ts
import { rule, where, or } from "@qarar/sdk";

const eligibilityRuleJson = rule("Customer Eligibility")
  .id("eligibility-check")
  .where("customer.age").gte(18)
  .and("customer.plan").in(["premium", "enterprise"])
  .build();
```

</details>

---

## Explainability

Turn any evaluation `trace` into a human-readable summary or a list of failing conditions:

```ts
import { evaluate, explain, explainFailures } from "@qarar/sdk";

const { trace } = evaluate(eligibilityRuleJson, input);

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
const { sql } = compileToSQL(eligibilityRuleJson.root, { columnStyle: "snake" });
// e.g. customer_age >= 18 AND customer_plan IN ('premium', 'enterprise') ...

// MongoDB filter
const { filter } = compileToMongo(eligibilityRuleJson.root);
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
