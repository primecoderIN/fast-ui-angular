import path from "node:path";
import { defineConfig } from "vitest/config";

const fesm = (file) => path.resolve(import.meta.dirname, "dist", "fast-ui", "fesm2022", file);

const FESM_ALIASES = [
  { find: /^@primecoderin\/fast-ui-angular$/, replacement: fesm("primecoderin-fast-ui-angular.mjs") },
  { find: /^@primecoderin\/fast-ui-angular\/core$/, replacement: fesm("primecoderin-fast-ui-angular-core.mjs") },
  { find: /^@primecoderin\/fast-ui-angular\/inputs$/, replacement: fesm("primecoderin-fast-ui-angular-inputs.mjs") },
  { find: /^@primecoderin\/fast-ui-angular\/pickers$/, replacement: fesm("primecoderin-fast-ui-angular-pickers.mjs") },
  {
    find: /^@primecoderin\/fast-ui-angular\/overlays$/,
    replacement: fesm("primecoderin-fast-ui-angular-overlays.mjs"),
  },
  { find: /^@primecoderin\/fast-ui-angular\/data$/, replacement: fesm("primecoderin-fast-ui-angular-data.mjs") },
  {
    find: /^@primecoderin\/fast-ui-angular\/navigation$/,
    replacement: fesm("primecoderin-fast-ui-angular-navigation.mjs"),
  },
  { find: /^@primecoderin\/fast-ui-angular\/ai$/, replacement: fesm("primecoderin-fast-ui-angular-ai.mjs") },
  {
    find: /^@primecoderin\/fast-ui-angular\/directives$/,
    replacement: fesm("primecoderin-fast-ui-angular-directives.mjs"),
  },
  {
    find: /^@primecoderin\/fast-ui-angular\/qr-code$/,
    replacement: fesm("primecoderin-fast-ui-angular-qr-code.mjs"),
  },
  { find: /^@primecoderin\/fast-ui-angular\/forms$/, replacement: fesm("primecoderin-fast-ui-angular-forms.mjs") },
  {
    find: /^@primecoderin\/fast-ui-angular\/pickers-forms$/,
    replacement: fesm("primecoderin-fast-ui-angular-pickers-forms.mjs"),
  },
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
