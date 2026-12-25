import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { Catalog } from "../../mcp/src/catalog.js";

const ROOT = path.join(import.meta.dirname, "..", "..");

describe("documentation consistency across package, docs, and llms.txt", () => {
  const catalog = JSON.parse(readFileSync(path.join(ROOT, "mcp", "catalog.json"), "utf8")) as Catalog;
  const componentCount = catalog.exports.filter((e) => e.kind === "component").length;
  const signalCount = catalog.exports.filter((e) => e.kind === "signal").length;
  const tokenCount = catalog.tokens.length;

  it("keeps README, ROADMAP, CHANGELOG, and library package.json counts in sync with catalog", () => {
    for (const rel of ["README.md", "ROADMAP.md", "CHANGELOG.md", "projects/fast-ui/package.json"]) {
      const content = readFileSync(path.join(ROOT, rel), "utf8");
      expect(content, `${rel} component count`).toContain(String(componentCount));
      expect(content, `${rel} signal count`).toContain(String(signalCount));
    }
  });

  it("lists every component and signal in docs/components.md and llms-full.txt", () => {
    const componentsMd = readFileSync(path.join(ROOT, "docs", "components.md"), "utf8");
    const llmsFull = readFileSync(path.join(ROOT, "llms-full.txt"), "utf8");
    const llmsTxt = readFileSync(path.join(ROOT, "llms.txt"), "utf8");

    expect(llmsTxt).toContain(`${tokenCount} design tokens`);
    expect(llmsTxt).toContain(`${componentCount} standalone components`);
    expect(llmsTxt).toContain(`${signalCount} SSR-safe signal primitives`);

    for (const item of catalog.exports.filter((e) => e.kind === "component" || e.kind === "signal")) {
      expect(componentsMd, `docs/components.md missing ${item.name}`).toContain(`\`${item.name}\``);
      expect(llmsFull, `llms-full.txt missing ${item.name}`).toContain(`\`${item.name}\``);
    }
  });

  it("ships all referenced documentation files in dist/fast-ui/", () => {
    for (const rel of ["README.md", "LICENSE", "CHANGELOG.md", "llms.txt", "llms-full.txt", "docs/components.md"]) {
      expect(existsSync(path.join(ROOT, "dist", "fast-ui", rel)), `dist/fast-ui/${rel}`).toBe(true);
    }
  });
});
