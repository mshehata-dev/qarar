# Qarar

[![npm version](https://img.shields.io/npm/v/@qarar/sdk)](https://www.npmjs.com/package/@qarar/sdk)
[![CI](https://github.com/mshehata-dev/qarar/actions/workflows/ci.yml/badge.svg)](https://github.com/mshehata-dev/qarar/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**Qarar** is a zero-dependency, **JSON-first** business rules engine for JavaScript and TypeScript. Store rules as portable JSON ASTs in your database, evaluate them in-memory at high throughput, explain why decisions passed or failed, and compile them directly into SQL or MongoDB queries.

**[Documentation](https://qarar-docs.pages.dev/) · [Live Playground](https://qarar-docs.pages.dev/playground/) · [API Reference](https://qarar-docs.pages.dev/api/sdk/)**

---

## Highlights

- **Zero Runtime Dependencies** — lightweight and works in Node, Edge, and browsers.
- **Fluent Rule Builder & JSON AST** — write clean TypeScript (`rule().where().and().build()`) or store/load validated JSON rules from a database.
- **Explainable Decisions** — human-readable execution traces and failure reasons (`checkRule`, `explain`, `explainFailures`).
- **Database Query Pushdown** — compile rule ASTs directly into SQL `WHERE` clauses and MongoDB filter objects.
- **Decision Tables** — dynamic multi-branch evaluation with `first` or `all` match modes.

---

## Install

```bash
npm install @qarar/sdk
```

---

## Quick Start

```ts
import { rule, checkRule, compileToSQL, compileToMongo } from "@qarar/sdk";

// 1. Build a portable rule using the fluent builder
const loyaltyRule = rule("Gold Tier Loyalty Promotion")
  .id("promo-gold-v1")
  .where("customer.points").gte(1000)
  .and("customer.status").eq("active")
  .build();

// 2. Evaluate against incoming data
const input = { customer: { points: 1250, status: "active" } };
const check = checkRule(loyaltyRule, input);

console.log("Passed:", check.result);   // true
console.log("Failures:", check.reasons); // []

// 3. Push down to SQL or MongoDB
const { sql } = compileToSQL(loyaltyRule, { columnStyle: "snake" });
// customer_points >= 1000 AND customer_status = 'active'

const { filter } = compileToMongo(loyaltyRule);
// { "$and": [{ "customer.points": { "$gte": 1000 } }, { "customer.status": { "$eq": "active" } }] }
```

For full SDK documentation, operators, and subpath exports, see [`@qarar/sdk` README](packages/sdk/README.md).

---

## Local Development

```bash
# Install dependencies
pnpm install

# Run typechecks, tests, and build
pnpm run typecheck
pnpm run test
pnpm run build

# Run performance microbenchmarks
pnpm bench:micro

# Launch local playground & docs
pnpm --filter @qarar/playground dev
pnpm --filter @qarar/docs dev
```

---

## Project & Contributing

- [Contributing Guide](CONTRIBUTING.md) — developer setup and workflow guidelines
- [Rules of Changes](RULES_OF_CHANGES.md) — architectural invariants, branching strategy, and quality gates
- [Roadmap](ROADMAP.md) — product direction and upcoming milestones
- [Progress Tracker](PROGRESS.md) — package readiness, test coverage, and benchmark stats
- [Project Vision](PROJECT_VISION.md) — core philosophy and design principles

---

## License

[MIT](LICENSE)
