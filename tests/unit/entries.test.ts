import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const LIB = path.join(import.meta.dirname, "..", "..", "projects", "fast-ui");

const ENTRY_PATHS: Record<string, string> = {
  "@primecoderin/fast-ui-angular": "src/public-api.ts",
  "@primecoderin/fast-ui-angular/core": "core/public-api.ts",
  "@primecoderin/fast-ui-angular/inputs": "inputs/public-api.ts",
  "@primecoderin/fast-ui-angular/pickers": "pickers/public-api.ts",
  "@primecoderin/fast-ui-angular/overlays": "overlays/public-api.ts",
  "@primecoderin/fast-ui-angular/data": "data/public-api.ts",
  "@primecoderin/fast-ui-angular/navigation": "navigation/public-api.ts",
  "@primecoderin/fast-ui-angular/ai": "ai/public-api.ts",
  "@primecoderin/fast-ui-angular/directives": "directives/public-api.ts",
  "@primecoderin/fast-ui-angular/qr-code": "qr-code/public-api.ts",
  "@primecoderin/fast-ui-angular/forms": "forms/public-api.ts",
  "@primecoderin/fast-ui-angular/pickers-forms": "pickers-forms/public-api.ts",
  "@primecoderin/fast-ui-angular/charts": "charts/public-api.ts",
  "@primecoderin/fast-ui-angular/editor": "editor/public-api.ts",
  "@primecoderin/fast-ui-angular/editor-forms": "editor-forms/public-api.ts",
  "@primecoderin/fast-ui-angular/signals": "signals/public-api.ts",
  "@primecoderin/fast-ui-angular/testing": "testing/public-api.ts",
};

const resolveRelative = (from: string, specifier: string): string => {
  const base = path.resolve(path.dirname(from), specifier);
  const file = [`${base}.ts`, path.join(base, "index.ts")].find((candidate) => existsSync(candidate));
  if (!file) throw new Error(`Cannot resolve ${specifier} from ${from}`);
  return file;
};

const specifiersReachedFrom = (entryFile: string, followInternal = false): Set<string> => {
  const specs = new Set<string>();
  const seen = new Set<string>();
  const visit = (file: string) => {
    if (seen.has(file)) return;
    seen.add(file);
    const source = readFileSync(file, "utf8");
    for (const match of source.matchAll(/^\s*(?:import|export)\s+(?!type\b)(?:[^"';]*?\sfrom\s+)?["']([^"']+)["']/gm)) {
      const specifier = match[1] ?? "";
      if (specifier.startsWith(".")) {
        visit(resolveRelative(file, specifier));
      } else if (followInternal && specifier in ENTRY_PATHS) {
        visit(path.join(LIB, ENTRY_PATHS[specifier]!));
      } else {
        specs.add(specifier);
      }
    }
  };
  visit(path.join(LIB, entryFile));
  return specs;
};

const packagesReachedFrom = (entryFile: string, followInternal = false): Set<string> => {
  const packages = new Set<string>();
  for (const specifier of specifiersReachedFrom(entryFile, followInternal)) {
    packages.add(
      specifier.startsWith("@") ? specifier.split("/").slice(0, 2).join("/") : (specifier.split("/")[0] ?? ""),
    );
  }
  return packages;
};

describe("entry point optional-peer & domain isolation across all 17 APF entries", () => {
  const OPTIONAL_EDITOR = ["@tiptap/core", "@tiptap/pm", "@tiptap/starter-kit"];

  it("never imports from the root 'lucide' or 'date-fns' barrels anywhere in the library", () => {
    for (const entryFile of Object.values(ENTRY_PATHS)) {
      const specs = specifiersReachedFrom(entryFile, true);
      expect(specs, `${entryFile} must never import 'lucide' at runtime`).not.toContain("lucide");
      expect(specs, `${entryFile} must never import the root 'date-fns' barrel`).not.toContain("date-fns");
    }
  });

  it("keeps @angular/forms and TipTap out of every non-form/non-editor sub-entry", () => {
    for (const entry of [
      "src/public-api.ts",
      "core/public-api.ts",
      "inputs/public-api.ts",
      "pickers/public-api.ts",
      "overlays/public-api.ts",
      "data/public-api.ts",
      "navigation/public-api.ts",
      "ai/public-api.ts",
      "directives/public-api.ts",
      "qr-code/public-api.ts",
      "charts/public-api.ts",
      "signals/public-api.ts",
      "testing/public-api.ts",
    ]) {
      const pkgs = packagesReachedFrom(entry, true);
      expect(pkgs, `${entry} must not reach @angular/forms`).not.toContain("@angular/forms");
      for (const pkg of OPTIONAL_EDITOR) {
        expect(pkgs, `${entry} must not reach ${pkg}`).not.toContain(pkg);
      }
    }
  });

  it("isolates date-fns strictly to /pickers and /pickers-forms (never pulled by /forms, /core, /inputs, /overlays, /data, /navigation, /ai, /directives, /qr-code, /charts, /signals)", () => {
    for (const entry of [
      "core/public-api.ts",
      "inputs/public-api.ts",
      "overlays/public-api.ts",
      "data/public-api.ts",
      "navigation/public-api.ts",
      "ai/public-api.ts",
      "directives/public-api.ts",
      "qr-code/public-api.ts",
      "forms/public-api.ts",
      "charts/public-api.ts",
      "signals/public-api.ts",
      "testing/public-api.ts",
    ]) {
      const pkgs = packagesReachedFrom(entry, true);
      expect(pkgs, `${entry} must not reach date-fns`).not.toContain("date-fns");
    }
    expect(packagesReachedFrom("pickers/public-api.ts", true)).toContain("date-fns");
    expect(packagesReachedFrom("pickers-forms/public-api.ts", true)).toContain("date-fns");
  });

  it("decouples /forms from /pickers and /data", () => {
    const directSpecs = specifiersReachedFrom("forms/public-api.ts", false);
    expect(directSpecs).not.toContain("@primecoderin/fast-ui-angular/pickers");
    expect(directSpecs).not.toContain("@primecoderin/fast-ui-angular/data");
  });

  it("isolates uqr strictly to /qr-code (never pulled by /core or /data)", () => {
    for (const entry of [
      "core/public-api.ts",
      "inputs/public-api.ts",
      "pickers/public-api.ts",
      "overlays/public-api.ts",
      "data/public-api.ts",
      "navigation/public-api.ts",
      "ai/public-api.ts",
      "directives/public-api.ts",
      "forms/public-api.ts",
      "pickers-forms/public-api.ts",
      "charts/public-api.ts",
      "signals/public-api.ts",
    ]) {
      const pkgs = packagesReachedFrom(entry, true);
      expect(pkgs, `${entry} must not reach uqr`).not.toContain("uqr");
    }
    expect(packagesReachedFrom("qr-code/public-api.ts", true)).toContain("uqr");
  });

  it("keeps /directives 100% zero-dependency (no @angular/cdk, no lucide, no internal entries)", () => {
    const pkgs = packagesReachedFrom("directives/public-api.ts");
    expect(pkgs).not.toContain("@angular/cdk");
    expect(pkgs).not.toContain("lucide");
    expect(pkgs).not.toContain("@primecoderin/fast-ui-angular");
  });

  it("decouples FastIconComponent and FastButtonComponent from static FAST_ICONS / lucide", () => {
    const iconPkgs = packagesReachedFrom("core/icons/icon.component.ts");
    expect(iconPkgs).not.toContain("lucide");
    const buttonPkgs = packagesReachedFrom("core/components/button/button.component.ts");
    expect(buttonPkgs).not.toContain("lucide");
  });

  it("keeps TipTap out of /forms and /pickers-forms, and @angular/forms out of /editor", () => {
    for (const formEntry of ["forms/public-api.ts", "pickers-forms/public-api.ts"]) {
      const formPkgs = packagesReachedFrom(formEntry, true);
      for (const pkg of OPTIONAL_EDITOR) expect(formPkgs).not.toContain(pkg);
    }

    const editorPkgs = packagesReachedFrom("editor/public-api.ts", true);
    expect(editorPkgs).toContain("@tiptap/core");
    expect(editorPkgs).not.toContain("@angular/forms");
  });

  it("keeps optional peers out of the /testing harnesses entry", () => {
    const pkgs = packagesReachedFrom("testing/public-api.ts");
    expect(pkgs).toContain("@angular/cdk");
    expect(pkgs).not.toContain("@angular/forms");
    for (const pkg of OPTIONAL_EDITOR) expect(pkgs).not.toContain(pkg);
  });
});
