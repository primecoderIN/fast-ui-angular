import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const LIB = path.join(import.meta.dirname, "..", "..", "projects", "fast-ui");

const resolveRelative = (from: string, specifier: string): string => {
  const base = path.resolve(path.dirname(from), specifier);
  const file = [`${base}.ts`, path.join(base, "index.ts")].find((candidate) => existsSync(candidate));
  if (!file) throw new Error(`Cannot resolve ${specifier} from ${from}`);
  return file;
};

const packagesReachedFrom = (entryFile: string): Set<string> => {
  const packages = new Set<string>();
  const seen = new Set<string>();
  const visit = (file: string) => {
    if (seen.has(file)) return;
    seen.add(file);
    const source = readFileSync(file, "utf8");
    for (const match of source.matchAll(/^\s*(?:import|export)\s+(?!type\b)(?:[^"';]*?\sfrom\s+)?["']([^"']+)["']/gm)) {
      const specifier = match[1] ?? "";
      if (specifier.startsWith(".")) visit(resolveRelative(file, specifier));
      else {
        packages.add(
          specifier.startsWith("@") ? specifier.split("/").slice(0, 2).join("/") : (specifier.split("/")[0] ?? ""),
        );
      }
    }
  };
  visit(path.join(LIB, entryFile));
  return packages;
};

describe("entry point optional-peer isolation", () => {
  const OPTIONAL_EDITOR = ["@tiptap/core", "@tiptap/pm", "@tiptap/starter-kit"];

  it("keeps @angular/forms and TipTap out of the main entry", () => {
    const pkgs = packagesReachedFrom("src/public-api.ts");
    expect(pkgs).not.toContain("@angular/forms");
    for (const pkg of OPTIONAL_EDITOR) expect(pkgs).not.toContain(pkg);
  });

  it("keeps @angular/forms and TipTap out of the signals entry", () => {
    const pkgs = packagesReachedFrom("signals/public-api.ts");
    expect(pkgs).not.toContain("@angular/forms");
    for (const pkg of OPTIONAL_EDITOR) expect(pkgs).not.toContain(pkg);
  });

  it("keeps @angular/forms and TipTap out of the charts entry", () => {
    const pkgs = packagesReachedFrom("charts/public-api.ts");
    expect(pkgs).not.toContain("@angular/forms");
    for (const pkg of OPTIONAL_EDITOR) expect(pkgs).not.toContain(pkg);
  });

  it("keeps TipTap out of the forms entry", () => {
    const pkgs = packagesReachedFrom("forms/public-api.ts");
    for (const pkg of OPTIONAL_EDITOR) expect(pkgs).not.toContain(pkg);
  });

  it("loads TipTap from the editor entry and not @angular/forms", () => {
    const pkgs = packagesReachedFrom("editor/public-api.ts");
    expect(pkgs).toContain("@tiptap/core");
    expect(pkgs).not.toContain("@angular/forms");
  });

  it("keeps optional peers out of the /testing harnesses entry", () => {
    const pkgs = packagesReachedFrom("testing/public-api.ts");
    expect(pkgs).toContain("@angular/cdk");
    expect(pkgs).not.toContain("@angular/forms");
    for (const pkg of OPTIONAL_EDITOR) expect(pkgs).not.toContain(pkg);
  });
});
