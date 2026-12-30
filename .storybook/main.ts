// Storybook: the interactive developer documentation of @primecoderin/fast-ui-angular.
// `npm run storybook` serves it on :6006; `npm run build-storybook` writes a static site to storybook-static/.
import path from "node:path";
import process from "node:process";
import type { StorybookConfig } from "@analogjs/storybook-angular";
import tailwindcss from "@tailwindcss/vite";

// Storybook's Vite builder keys each stories file by its path relative to the working directory. On Windows a
// lowercase drive letter there ("c:\...", which VS Code terminals use) turns that key into an absolute path, and
// no story loads ("importers[path] is not a function"). Upper-casing the drive letter avoids it.
if (process.platform === "win32") {
  process.chdir(process.cwd().replace(/^[a-z]:/, (drive) => drive.toUpperCase()));
}

const rootDir = path.resolve(import.meta.dirname, "..");
const entry = (rel: string) => path.resolve(rootDir, "projects", "fast-ui", rel);

const config: StorybookConfig = {
  stories: ["../stories/**/*.mdx", "../stories/**/*.stories.ts"],
  staticDirs: ["./public"],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y"],
  framework: {
    name: "@analogjs/storybook-angular",
    options: {
      tsconfig: "./.storybook/tsconfig.json",
      experimentalZoneless: true,
    },
  },
  async viteFinal(viteConfig, { configType }) {
    const { mergeConfig } = await import("vite");
    const merged = mergeConfig(viteConfig, {
      plugins: [tailwindcss()],
      resolve: {
        alias: [
          { find: /^@primecoderin\/fast-ui-angular$/, replacement: entry("src/public-api.ts") },
          { find: /^@primecoderin\/fast-ui-angular\/core$/, replacement: entry("core/public-api.ts") },
          { find: /^@primecoderin\/fast-ui-angular\/inputs$/, replacement: entry("inputs/public-api.ts") },
          { find: /^@primecoderin\/fast-ui-angular\/pickers$/, replacement: entry("pickers/public-api.ts") },
          { find: /^@primecoderin\/fast-ui-angular\/overlays$/, replacement: entry("overlays/public-api.ts") },
          { find: /^@primecoderin\/fast-ui-angular\/data$/, replacement: entry("data/public-api.ts") },
          { find: /^@primecoderin\/fast-ui-angular\/navigation$/, replacement: entry("navigation/public-api.ts") },
          { find: /^@primecoderin\/fast-ui-angular\/ai$/, replacement: entry("ai/public-api.ts") },
          { find: /^@primecoderin\/fast-ui-angular\/directives$/, replacement: entry("directives/public-api.ts") },
          { find: /^@primecoderin\/fast-ui-angular\/qr-code$/, replacement: entry("qr-code/public-api.ts") },
          { find: /^@primecoderin\/fast-ui-angular\/forms$/, replacement: entry("forms/public-api.ts") },
          {
            find: /^@primecoderin\/fast-ui-angular\/pickers-forms$/,
            replacement: entry("pickers-forms/public-api.ts"),
          },
          { find: /^@primecoderin\/fast-ui-angular\/charts$/, replacement: entry("charts/public-api.ts") },
          { find: /^@primecoderin\/fast-ui-angular\/editor$/, replacement: entry("editor/public-api.ts") },
          { find: /^@primecoderin\/fast-ui-angular\/editor-forms$/, replacement: entry("editor-forms/public-api.ts") },
          { find: /^@primecoderin\/fast-ui-angular\/signals$/, replacement: entry("signals/public-api.ts") },
          { find: /^@primecoderin\/fast-ui-angular\/testing$/, replacement: entry("testing/public-api.ts") },
        ],
      },
      optimizeDeps: {
        include: ["uqr", "date-fns", "@tiptap/core", "@tiptap/starter-kit"],
      },
    });
    if (configType === "PRODUCTION") {
      // Relative asset paths so the static Storybook works under GitHub Pages (/fast-ui-angular/storybook/) or root.
      merged.base = process.env["STORYBOOK_BASE"] ?? "./";
    }
    return merged;
  },
};

export default config;
