import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.join(import.meta.dirname, "..", "..");
const require = createRequire(import.meta.url);

class MemoryTree {
  private readonly files = new Map<string, Buffer>();

  constructor(initial: Record<string, string>) {
    for (const [k, v] of Object.entries(initial)) this.files.set(k, Buffer.from(v, "utf8"));
  }

  exists(filePath: string): boolean {
    return this.files.has(filePath);
  }

  read(filePath: string): Buffer | null {
    return this.files.get(filePath) ?? null;
  }

  overwrite(filePath: string, content: string): void {
    this.files.set(filePath, Buffer.from(content, "utf8"));
  }

  create(filePath: string, content: string): void {
    this.files.set(filePath, Buffer.from(content, "utf8"));
  }

  text(filePath: string): string {
    return this.files.get(filePath)?.toString("utf8") ?? "";
  }
}

describe("ng add @primecoderin/fast-ui-angular schematic", () => {
  const { ngAdd } = require(path.join(ROOT, "projects", "fast-ui", "schematics", "ng-add", "index.js")) as {
    ngAdd: (opts?: Record<string, unknown>) => (tree: MemoryTree, ctx?: unknown) => MemoryTree;
  };

  it("configures prebuilt styles.css and provideFastUi idempotently", () => {
    const tree = new MemoryTree({
      "src/styles.css": "body { margin: 0; }\n",
      "src/app/app.config.ts": `import { ApplicationConfig } from "@angular/core";\nexport const appConfig: ApplicationConfig = {\n  providers: [],\n};\n`,
    });

    ngAdd({ styleMode: "prebuilt", themeMode: "dark", direction: "rtl", density: "compact" })(tree);
    expect(tree.text("src/styles.css")).toContain('@import "@primecoderin/fast-ui-angular/styles.css";');
    expect(tree.text("src/app/app.config.ts")).toContain(
      'provideFastUi({ themeMode: "dark", direction: "rtl", density: "compact" })',
    );

    // Running twice produces zero duplicate imports or providers.
    const beforeStyles = tree.text("src/styles.css");
    const beforeConfig = tree.text("src/app/app.config.ts");
    ngAdd({ styleMode: "prebuilt", themeMode: "dark", direction: "rtl", density: "compact" })(tree);
    expect(tree.text("src/styles.css")).toBe(beforeStyles);
    expect(tree.text("src/app/app.config.ts")).toBe(beforeConfig);
  });

  it("configures Tailwind CSS 4 foundation.css + @source and VS Code / Cursor MCP files", () => {
    const tree = new MemoryTree({
      "angular.json": JSON.stringify({
        projects: { app: { architect: { build: { options: { styles: ["src/custom.css"] } } } } },
      }),
      "src/custom.css": "",
    });

    ngAdd({ styleMode: "tailwind", mcp: "vscode" })(tree);
    expect(tree.text("src/custom.css")).toContain('@import "tailwindcss";');
    expect(tree.text("src/custom.css")).toContain('@import "@primecoderin/fast-ui-angular/foundation.css";');
    expect(tree.text("src/custom.css")).toContain('@source "../node_modules/@primecoderin/fast-ui-angular";');
    expect(tree.text(".vscode/mcp.json")).toContain("@primecoderin/fast-ui-angular-mcp");

    ngAdd({ styleMode: "tailwind", mcp: "cursor" })(tree);
    expect(tree.text(".cursor/mcp.json")).toContain("@primecoderin/fast-ui-angular-mcp");
  });

  it("configures tailwind-additive stylesheet and Angular Router integration idempotently", () => {
    const tree = new MemoryTree({
      "src/styles.css": "",
      "src/app/app.config.ts": `import { ApplicationConfig } from "@angular/core";\nimport { provideRouter } from "@angular/router";\nexport const appConfig: ApplicationConfig = {\n  providers: [provideRouter([])],\n};\n`,
    });

    ngAdd({ styleMode: "tailwind-additive", router: true })(tree);
    expect(tree.text("src/styles.css")).toContain('@import "tailwindcss";');
    expect(tree.text("src/styles.css")).toContain('@import "@primecoderin/fast-ui-angular/foundation-additive.css";');
    expect(tree.text("src/styles.css")).toContain('@source "../node_modules/@primecoderin/fast-ui-angular";');
    expect(tree.text("src/app/app.config.ts")).toContain('import { provideRouter, Router } from "@angular/router";');
    expect(tree.text("src/app/app.config.ts")).toContain(
      'provideFastUi({ themeMode: "light", direction: "ltr", router: Router })',
    );

    const snapStyles = tree.text("src/styles.css");
    const snapConfig = tree.text("src/app/app.config.ts");
    ngAdd({ styleMode: "tailwind-additive", router: true })(tree);
    expect(tree.text("src/styles.css")).toBe(snapStyles);
    expect(tree.text("src/app/app.config.ts")).toBe(snapConfig);
  });

  it("ships CommonJS-safe schematics metadata in dist/fast-ui/schematics/", () => {
    const distSchematics = path.join(ROOT, "dist", "fast-ui", "schematics");
    expect(existsSync(path.join(distSchematics, "collection.json"))).toBe(true);
    expect(existsSync(path.join(distSchematics, "package.json"))).toBe(true);
    expect(existsSync(path.join(distSchematics, "ng-add", "schema.json"))).toBe(true);
    expect(existsSync(path.join(distSchematics, "ng-add", "index.js"))).toBe(true);
    expect(JSON.parse(readFileSync(path.join(distSchematics, "package.json"), "utf8"))).toEqual({
      type: "commonjs",
    });
  });
});
