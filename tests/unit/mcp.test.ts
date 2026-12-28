import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { Catalog } from "../../mcp/src/catalog.js";

const ROOT = path.join(import.meta.dirname, "..", "..");

describe("MCP catalog and generated docs integrity", () => {
  const catalogPath = path.join(ROOT, "mcp", "catalog.json");
  const catalog = JSON.parse(readFileSync(catalogPath, "utf8")) as Catalog;

  it("produces unique exports per entry with valid metadata", () => {
    const seen = new Set<string>();
    for (const item of catalog.exports) {
      const key = `${item.entry}:${item.name}`;
      expect(seen.has(key), `duplicate export ${key}`).toBe(false);
      seen.add(key);
      expect(item.import.length).toBeGreaterThan(0);
      expect(item.source.length).toBeGreaterThan(0);
    }
  });

  it("compiles the MCP server binary and ships up-to-date docs", () => {
    expect(existsSync(path.join(ROOT, "mcp", "dist", "server.js"))).toBe(true);
    expect(existsSync(path.join(ROOT, "docs", "components.md"))).toBe(true);
    expect(existsSync(path.join(ROOT, "llms.txt"))).toBe(true);
    expect(existsSync(path.join(ROOT, "llms-full.txt"))).toBe(true);

    const componentsMd = readFileSync(path.join(ROOT, "docs", "components.md"), "utf8");
    const componentCount = catalog.exports.filter((e) => e.kind === "component").length;
    const signalCount = catalog.exports.filter((e) => e.kind === "signal").length;
    expect(componentsMd).toContain(`**${componentCount} components**`);
    expect(componentsMd).toContain(`**${signalCount} signal primitives**`);
  });

  it("ships complete APF dist artifacts including styles.css and foundation.css", () => {
    const distDir = path.join(ROOT, "dist", "fast-ui");
    expect(existsSync(path.join(distDir, "styles.css"))).toBe(true);
    expect(existsSync(path.join(distDir, "foundation.css"))).toBe(true);
    expect(existsSync(path.join(distDir, "fonts.css"))).toBe(true);
    expect(existsSync(path.join(distDir, "package.json"))).toBe(true);

    const distPkg = JSON.parse(readFileSync(path.join(distDir, "package.json"), "utf8")) as {
      exports: Record<string, unknown>;
    };
    for (const key of [
      ".",
      "./core",
      "./inputs",
      "./pickers",
      "./overlays",
      "./data",
      "./navigation",
      "./ai",
      "./directives",
      "./qr-code",
      "./forms",
      "./pickers-forms",
      "./charts",
      "./editor",
      "./editor-forms",
      "./signals",
      "./testing",
      "./styles.css",
      "./foundation.css",
      "./foundation-additive.css",
      "./styles/core.css",
      "./styles/inputs.css",
      "./styles/pickers.css",
      "./styles/overlays.css",
      "./styles/data.css",
      "./styles/navigation.css",
      "./styles/ai.css",
      "./styles/qr-code.css",
      "./styles/charts.css",
      "./styles/editor.css",
      "./styles/forms.css",
      "./styles/pickers-forms.css",
    ]) {
      expect(distPkg.exports, `missing export ${key}`).toHaveProperty(key);
    }
  });
});
