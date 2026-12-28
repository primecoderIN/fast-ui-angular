import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.join(import.meta.dirname, "..", "..");
const catalog = JSON.parse(readFileSync(path.join(ROOT, "mcp", "catalog.json"), "utf8")) as {
  entries: { entry: string; importPath: string }[];
  exports: { name: string; selector?: string; entry: string; kind: string }[];
  tokens: { name: string; cssVariable: string }[];
};

const DOMAIN_ENTRIES = new Set([
  "core",
  "inputs",
  "pickers",
  "overlays",
  "data",
  "navigation",
  "ai",
  "directives",
  "qr-code",
]);

describe("fast-ui-react 1:1 parity & granular APF catalog", () => {
  it("exposes all 16 granular APF entries in mcp/catalog.json", () => {
    expect(catalog.entries.map((e) => e.entry)).toEqual([
      "core",
      "inputs",
      "pickers",
      "overlays",
      "data",
      "navigation",
      "ai",
      "directives",
      "qr-code",
      "forms",
      "pickers-forms",
      "charts",
      "editor",
      "editor-forms",
      "signals",
      "testing",
    ]);
  });

  it("ships all 184+ components matching fast-ui-react across every entry", () => {
    const components = catalog.exports.filter((e) => e.kind === "component");
    const byEntry = (entry: string) => components.filter((c) => c.entry === entry);
    const domainComponents = components.filter((c) => DOMAIN_ENTRIES.has(c.entry));

    expect(domainComponents.length).toBeGreaterThanOrEqual(146);
    expect(byEntry("forms").length + byEntry("pickers-forms").length).toBe(30);
    expect(byEntry("pickers-forms").length).toBe(4);
    expect(byEntry("qr-code").length).toBe(1);
    expect(byEntry("charts").length).toBe(6);
    expect(byEntry("editor").length).toBe(1);
    expect(byEntry("editor-forms").length).toBe(1);
    expect(components.length).toBeGreaterThanOrEqual(184);

    // Every component declares a `fast-*` selector.
    for (const c of components) {
      expect(c.selector, c.name).toMatch(/^fast-/);
    }
  });

  it("ships all 29 signal utilities matching fast-ui-react/hooks", () => {
    const signals = catalog.exports.filter((e) => e.entry === "signals" && e.kind === "signal");
    expect(signals.length).toBeGreaterThanOrEqual(29);
  });

  it("ships all 161 --fast-* design tokens", () => {
    expect(catalog.tokens.length).toBe(161);
  });
});
