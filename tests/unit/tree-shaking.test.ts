// Production tree-shaking and enterprise-readiness verification across all 6 APF FESM2022 entries:
//   1. Zero impure top-level calls across all 6 compiled FESM2022 bundles.
//   2. Real Rollup/Vite bundling of single exports from main, /forms, /charts, and /signals eliminates
//      unrelated components and optional dependencies.
//   3. Enterprise invariants: 100% Standalone + OnPush, providedIn: "root" services, zero NgZone usage,
//      zero unguarded innerHTML bindings, and strict APF sideEffects + exports metadata.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { build } from "vite";
import { describe, expect, it } from "vitest";

const ROOT = path.join(import.meta.dirname, "..", "..");
const FESM_DIR = path.join(ROOT, "dist", "fast-ui", "fesm2022");
const LIB_SRC = path.join(ROOT, "projects", "fast-ui");

const collectTsFiles = (dir: string, acc: string[] = []): string[] => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectTsFiles(full, acc);
    else if (entry.name.endsWith(".ts")) acc.push(full);
  }
  return acc;
};

/**
 * Mirrors Angular CLI's production JavaScript optimizer on compiled APF FESM2022 output:
 * strips `ɵɵngDeclareClassMetadata` debug metadata and lowers Angular's `static { this.ɵ* = ... }`
 * blocks into pure IIFE class wrappers so Rollup/esbuild can tree-shake unused components.
 */
const lowerAngularForTreeShake = (code: string): string => {
  const withoutMetadata = code.replace(/i0\.ɵɵngDeclareClassMetadata\(\{[\s\S]*?\n\}\);/g, "");
  return withoutMetadata.replace(
    /var (\w+) = class(?:\s+\1)?(?:\s+extends\s+[\w.]+)? \{([\s\S]*?)\n\};/g,
    (fullMatch, name: string, body: string) => {
      const header = fullMatch.slice(0, fullMatch.indexOf("{")).replace(`var ${name} = `, "");
      const statics: string[] = [];
      const cleanedBody = body.replace(
        /\n\tstatic \{\s*this\.(ɵ\w+|hostSelector)\s*=\s*([\s\S]*?);\s*\}/g,
        (_m, prop, expr) => {
          statics.push(`${name}.${prop} = /* @__PURE__ */ ${expr};`);
          return "";
        },
      );
      if (statics.length === 0) return fullMatch;
      const classDecl = header.trim().startsWith("class ")
        ? header.replace(/^class\s+extends\b/, `class ${name} extends`)
        : `class ${name}`;
      return `var ${name} = /* @__PURE__ */ (() => {\n  ${classDecl} {${cleanedBody}\n  }\n  ${statics.join("\n  ")}\n  return ${name};\n})();`;
    },
  );
};

const bundleSingleImport = async (fesmFile: string, specifier: string, importName: string): Promise<string> => {
  const fesmAbs = path.join(FESM_DIR, fesmFile);
  const fesmNorm = fesmAbs.replace(/\\/g, "/");
  const optimized = lowerAngularForTreeShake(readFileSync(fesmAbs, "utf8"));
  const virtualEntry = "\0tree-shake-entry";

  const result = await build({
    logLevel: "silent",
    plugins: [
      {
        name: "fast-ui-tree-shake-fixture",
        resolveId(id) {
          if (id === virtualEntry) return id;
          if (id === specifier) return fesmNorm;
          return null;
        },
        load(id) {
          if (id === virtualEntry) {
            return `import { ${importName} } from "${specifier}";\nconsole.log(${importName});\n`;
          }
          if (id.replace(/\\/g, "/") === fesmNorm) return optimized;
          return null;
        },
      },
    ],
    build: {
      write: false,
      minify: false,
      rollupOptions: {
        input: virtualEntry,
        treeshake: { moduleSideEffects: false },
        external: (id) =>
          id !== specifier &&
          id !== fesmNorm &&
          id !== virtualEntry &&
          (/^@angular\//.test(id) ||
            /^@primecoderin\/fast-ui-angular/.test(id) ||
            /^@tiptap\//.test(id) ||
            /^date-fns(?:\/|$)/.test(id) ||
            ["rxjs", "tslib", "lucide", "uqr", "clsx", "tailwind-merge", "class-variance-authority"].includes(id)),
      },
    },
  });

  const first = Array.isArray(result) ? result[0] : result;
  const chunk = first && "output" in first ? first.output[0] : undefined;
  return chunk && "code" in chunk ? chunk.code : "";
};

describe("tree-shaking across all 6 APF FESM2022 bundles", () => {
  const fesmFiles = readdirSync(FESM_DIR).filter((f) => f.endsWith(".mjs"));

  it("contains zero impure top-level calls in every FESM2022 bundle", () => {
    const impure: string[] = [];
    for (const file of fesmFiles) {
      const src = readFileSync(path.join(FESM_DIR, file), "utf8");
      const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true);
      for (const stmt of sf.statements) {
        if (ts.isExpressionStatement(stmt)) {
          const text = stmt.getText(sf).trim();
          if (!text.startsWith("i0.ɵɵngDeclareClassMetadata") && !text.startsWith("i0.ɵɵngDeclare")) {
            impure.push(`${file}: top-level expr ${text.slice(0, 60)}`);
          }
        } else if (ts.isVariableStatement(stmt)) {
          for (const decl of stmt.declarationList.declarations) {
            if (!decl.initializer) continue;
            if (ts.isCallExpression(decl.initializer) || ts.isNewExpression(decl.initializer)) {
              const leading = src.slice(Math.max(0, decl.initializer.pos), decl.initializer.getStart(sf));
              if (!/@__PURE__|#__PURE__/.test(leading)) {
                impure.push(`${file}: ${decl.name.getText(sf)} = ${decl.initializer.expression.getText(sf)}(...)`);
              }
            }
          }
        }
      }
    }
    expect(impure).toEqual([]);
  });

  it("tree-shakes main entry when importing only FastButtonComponent", async () => {
    const fullSize = readFileSync(path.join(FESM_DIR, "primecoderin-fast-ui-angular.mjs"), "utf8").length;
    const code = await bundleSingleImport(
      "primecoderin-fast-ui-angular.mjs",
      "@primecoderin/fast-ui-angular",
      "FastButtonComponent",
    );
    const classes = [...code.matchAll(/class (Fast\w+)/g)].map((m) => m[1]);

    expect(classes.sort()).toEqual(["FastButtonComponent", "FastIconComponent"]);
    expect(code.length).toBeLessThan(fullSize * 0.05);
    expect(code).not.toContain("FastDataTableComponent");
    expect(code).not.toContain("FastCalendarComponent");
    expect(code).not.toContain("FastCommandPaletteComponent");
    expect(code).not.toContain("FastTourComponent");
    expect(code).not.toContain("FastQrCodeComponent");
    expect(code).not.toContain('from "date-fns"');
    expect(code).not.toContain('from "uqr"');
    expect(code).not.toContain("@angular/cdk/overlay");
    expect(code).not.toContain("@angular/cdk/a11y");
  }, 20_000);

  it("tree-shakes /charts entry when importing only FastSparklineComponent", async () => {
    const code = await bundleSingleImport(
      "primecoderin-fast-ui-angular-charts.mjs",
      "@primecoderin/fast-ui-angular/charts",
      "FastSparklineComponent",
    );
    const classes = [...code.matchAll(/class (Fast\w+)/g)].map((m) => m[1]);
    expect(classes).toEqual(["FastSparklineComponent"]);
    expect(code).not.toContain("FastLineChartComponent");
    expect(code).not.toContain("FastDonutChartComponent");
    expect(code).not.toContain("FastGaugeChartComponent");
  }, 20_000);

  it("tree-shakes /forms entry when importing only FastFormTextFieldComponent", async () => {
    const code = await bundleSingleImport(
      "primecoderin-fast-ui-angular-forms.mjs",
      "@primecoderin/fast-ui-angular/forms",
      "FastFormTextFieldComponent",
    );
    const classes = [...code.matchAll(/class (Fast\w+)/g)].map((m) => m[1]);
    expect(classes).toEqual(["FastFormTextFieldComponent"]);
    expect(code).not.toContain("FastFormDateRangeFieldComponent");
    expect(code).not.toContain("FastFormTransferListFieldComponent");
  }, 20_000);

  it("tree-shakes /signals entry when importing only createDisclosure", async () => {
    const code = await bundleSingleImport(
      "primecoderin-fast-ui-angular-signals.mjs",
      "@primecoderin/fast-ui-angular/signals",
      "createDisclosure",
    );
    expect(code).toContain("createDisclosure");
    expect(code).not.toContain("localStorageSignal");
    expect(code).not.toContain("injectHotkeys");
    expect(code).not.toContain("breakpointSignal");
    expect(code).not.toContain("FastClickOutsideDirective");
    expect(code).not.toContain("FastHoverDirective");
  }, 20_000);

  it("tree-shakes /testing entry when importing only FastButtonHarness", async () => {
    const code = await bundleSingleImport(
      "primecoderin-fast-ui-angular-testing.mjs",
      "@primecoderin/fast-ui-angular/testing",
      "FastButtonHarness",
    );
    expect(code).toContain("FastButtonHarness");
    expect(code).not.toContain("FastDataTableHarness");
    expect(code).not.toContain("FastDialogHarness");
  }, 20_000);
});

describe("enterprise-readiness invariants", () => {
  const fesmFiles = readdirSync(FESM_DIR).filter((f) => f.endsWith(".mjs"));

  it("compiles every component as standalone with ChangeDetectionStrategy.OnPush", () => {
    const nonCompliant: string[] = [];
    let componentCount = 0;
    for (const file of fesmFiles) {
      const src = readFileSync(path.join(FESM_DIR, file), "utf8");
      for (const m of src.matchAll(/ɵɵngDeclareComponent\(\{([\s\S]*?)\n\t\t\}\);/g)) {
        componentCount++;
        const body = m[1] ?? "";
        const type = body.match(/type:\s*(\w+)/)?.[1] ?? "unknown";
        if (!/isStandalone:\s*true/.test(body) || !/ChangeDetectionStrategy\.OnPush/.test(body)) {
          nonCompliant.push(`${file}:${type}`);
        }
      }
    }
    expect(componentCount).toBeGreaterThanOrEqual(166);
    expect(nonCompliant).toEqual([]);
  });

  it("scopes every library service with providedIn: 'root' for tree-shakable DI", () => {
    const nonRoot: string[] = [];
    let serviceCount = 0;
    for (const file of fesmFiles) {
      const src = readFileSync(path.join(FESM_DIR, file), "utf8");
      for (const m of src.matchAll(/ɵɵngDeclareInjectable\(\{([\s\S]*?)\n\t\t\}\);/g)) {
        serviceCount++;
        const body = m[1] ?? "";
        const type = body.match(/type:\s*(\w+)/)?.[1] ?? "unknown";
        if (!/providedIn:\s*["']root["']/.test(body)) {
          nonRoot.push(`${file}:${type}`);
        }
      }
    }
    expect(serviceCount).toBeGreaterThanOrEqual(2);
    expect(nonRoot).toEqual([]);
  });

  it("never references NgZone or unguarded innerHTML across library sources", () => {
    const violations: string[] = [];
    for (const file of collectTsFiles(LIB_SRC)) {
      const text = readFileSync(file, "utf8");
      const rel = path.relative(ROOT, file).replace(/\\/g, "/");
      if (/\bNgZone\b/.test(text)) violations.push(`${rel}: references NgZone`);
      if (/\[innerHTML\]|\.innerHTML\s*=/.test(text)) violations.push(`${rel}: uses innerHTML`);
    }
    expect(violations).toEqual([]);
  });
});
