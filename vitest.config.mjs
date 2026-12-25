import path from "node:path";
import { defineConfig } from "vitest/config";

const fesm = (file) => path.resolve(import.meta.dirname, "dist", "fast-ui", "fesm2022", file);

const FESM_ALIASES = [
  { find: /^@primecoderin\/fast-ui-angular$/, replacement: fesm("primecoderin-fast-ui-angular.mjs") },
  { find: /^@primecoderin\/fast-ui-angular\/forms$/, replacement: fesm("primecoderin-fast-ui-angular-forms.mjs") },
  { find: /^@primecoderin\/fast-ui-angular\/charts$/, replacement: fesm("primecoderin-fast-ui-angular-charts.mjs") },
  { find: /^@primecoderin\/fast-ui-angular\/editor$/, replacement: fesm("primecoderin-fast-ui-angular-editor.mjs") },
  {
    find: /^@primecoderin\/fast-ui-angular\/editor-forms$/,
    replacement: fesm("primecoderin-fast-ui-angular-editor-forms.mjs"),
  },
  { find: /^@primecoderin\/fast-ui-angular\/signals$/, replacement: fesm("primecoderin-fast-ui-angular-signals.mjs") },
  { find: /^@primecoderin\/fast-ui-angular\/testing$/, replacement: fesm("primecoderin-fast-ui-angular-testing.mjs") },
];

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: "unit",
          include: ["tests/unit/**/*.test.ts"],
          environment: "node",
        },
      },
      {
        resolve: { alias: FESM_ALIASES },
        test: {
          name: "components",
          include: ["tests/components/**/*.spec.ts"],
          environment: "happy-dom",
        },
      },
      {
        resolve: { alias: FESM_ALIASES },
        test: {
          name: "ssr",
          include: ["tests/ssr/**/*.spec.ts"],
          environment: "node",
        },
      },
    ],
  },
});
