import { defineConfig } from "tsup";

const internalPackages = [
  "@qarar/spec",
  "@qarar/engine-js",
  "@qarar/explainability",
  "@qarar/compiler-sql",
  "@qarar/compiler-mongo",
];

export default defineConfig({
  entry: [
    "src/index.ts",
    "src/spec.ts",
    "src/engine.ts",
    "src/explainability.ts",
    "src/builder.ts",
    "src/sql.ts",
    "src/mongo.ts",
    "src/schema.ts",
  ],
  format: ["esm"],
  dts: {
    resolve: true,
  },
  clean: true,
  sourcemap: false,
  splitting: false,
  noExternal: internalPackages,
});
