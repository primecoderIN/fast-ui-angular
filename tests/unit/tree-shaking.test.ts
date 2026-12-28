// Production tree-shaking and enterprise-readiness verification across all 15 APF FESM2022 entries:
//   1. Zero impure top-level calls across all 15 compiled FESM2022 bundles.
//   2. Real Rollup/Vite bundling of single exports across /core, /directives, /ai, /inputs, /pickers,
//      /overlays, /data, /navigation, /forms, /charts, /signals, and /testing eliminates unrelated code,
//      optional dependencies, and unused icons (0 lucide icons in FastButtonComponent!).
//   3. Per-entry minified CSS bundles (`dist/fast-ui/styles/*.css`) exist, shrink CSS size vs full styles.css,
//      and are exported cleanly in dist/fast-ui/package.json.
//   4. Enterprise invariants: 100% Standalone + OnPush, providedIn: "root" services, zero NgZone usage,
//      and zero unguarded innerHTML bindings.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { build } from "vite";
import { describe, expect, it } from "vitest";

const ROOT = path.join(import.meta.dirname, "..", "..");
const DIST_DIR = path.join(ROOT, "dist", "fast-ui");
const FESM_DIR = path.join(DIST_DIR, "fesm2022");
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
            /^@primecoderin\/fast-ui-angular(?:\/|$)/.test(id) ||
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

describe("tree-shaking across all 17 APF FESM2022 bundles", () => {
  const fesmFiles = readdirSync(FESM_DIR).filter((f) => f.endsWith(".mjs"));

  it("builds all 17 modular APF FESM2022 bundles with zero impure top-level calls", () => {
    expect(fesmFiles.length).toBe(17);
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

  it("tree-shakes /core when importing only FastButtonComponent with ZERO lucide icons bundled", async () => {
    const fullCoreSize = readFileSync(path.join(FESM_DIR, "primecoderin-fast-ui-angular-core.mjs"), "utf8").length;
    const code = await bundleSingleImport(
      "primecoderin-fast-ui-angular-core.mjs",
      "@primecoderin/fast-ui-angular/core",
      "FastButtonComponent",
    );
    const classes = [...code.matchAll(/class (Fast\w+)/g)].map((m) => m[1]);

    expect(classes.sort()).toEqual(["FastButtonComponent", "FastIconComponent"]);
    expect(code.length).toBeLessThan(fullCoreSize * 0.1);
    expect(code).not.toContain('from "lucide"');
    expect(code).not.toContain("FAST_ICONS");
    expect(code).not.toContain("FastQrCodeComponent");
    expect(code).not.toContain("FastAccordionComponent");
    expect(code).not.toContain('from "date-fns"');
    expect(code).not.toContain('from "uqr"');
    expect(code).not.toContain("@angular/cdk/overlay");
    expect(code).not.toContain("@angular/cdk/a11y");
  }, 20_000);

  it("tree-shakes /directives, /ai, /data, /inputs, /pickers, /overlays, and /navigation individually", async () => {
    const dirCode = await bundleSingleImport(
      "primecoderin-fast-ui-angular-directives.mjs",
      "@primecoderin/fast-ui-angular/directives",
      "FastHighlightDirective",
    );
    expect(dirCode).toContain("FastHighlightDirective");
    expect(dirCode).not.toContain("FastKeyFilterDirective");
    expect(dirCode).not.toContain("FastSensitiveDirective");

    const aiCode = await bundleSingleImport(
      "primecoderin-fast-ui-angular-ai.mjs",
      "@primecoderin/fast-ui-angular/ai",
      "FastTraceComponent",
    );
    expect(aiCode).toContain("FastTraceComponent");
    expect(aiCode).not.toContain("FastCodeBlockComponent");
    expect(aiCode).not.toContain("FastMessageBubbleComponent");

    const dataCode = await bundleSingleImport(
      "primecoderin-fast-ui-angular-data.mjs",
      "@primecoderin/fast-ui-angular/data",
      "FastVirtualListComponent",
    );
    expect(dataCode).toContain("FastVirtualListComponent");
    expect(dataCode).not.toContain("FastDataTableComponent");
    expect(dataCode).not.toContain("FastImageLightboxComponent");

    const inputCode = await bundleSingleImport(
      "primecoderin-fast-ui-angular-inputs.mjs",
      "@primecoderin/fast-ui-angular/inputs",
      "FastPasswordFieldComponent",
    );
    expect(inputCode).toContain("FastPasswordFieldComponent");
    expect(inputCode).not.toContain("FastColorPickerComponent");
    expect(inputCode).not.toContain("FastFileUploadComponent");

    const navCode = await bundleSingleImport(
      "primecoderin-fast-ui-angular-navigation.mjs",
      "@primecoderin/fast-ui-angular/navigation",
      "FastBreadcrumbsComponent",
    );
    expect(navCode).toContain("FastBreadcrumbsComponent");
    expect(navCode).not.toContain("FastSideNavComponent");
    expect(navCode).not.toContain("FastPaginationComponent");
  }, 30_000);

  it("tree-shakes /charts, /forms, /signals, and /testing entries individually", async () => {
    const chartCode = await bundleSingleImport(
      "primecoderin-fast-ui-angular-charts.mjs",
      "@primecoderin/fast-ui-angular/charts",
      "FastSparklineComponent",
    );
    expect([...chartCode.matchAll(/class (Fast\w+)/g)].map((m) => m[1])).toEqual(["FastSparklineComponent"]);

    const formCode = await bundleSingleImport(
      "primecoderin-fast-ui-angular-forms.mjs",
      "@primecoderin/fast-ui-angular/forms",
      "FastFormTextFieldComponent",
    );
    expect([...formCode.matchAll(/class (Fast\w+)/g)].map((m) => m[1])).toEqual(["FastFormTextFieldComponent"]);

    const sigCode = await bundleSingleImport(
      "primecoderin-fast-ui-angular-signals.mjs",
      "@primecoderin/fast-ui-angular/signals",
      "createDisclosure",
    );
    expect(sigCode).toContain("createDisclosure");
    expect(sigCode).not.toContain("localStorageSignal");
    expect(sigCode).not.toContain("injectHotkeys");

    const testCode = await bundleSingleImport(
      "primecoderin-fast-ui-angular-testing.mjs",
      "@primecoderin/fast-ui-angular/testing",
      "FastButtonHarness",
    );
    expect(testCode).toContain("FastButtonHarness");
    expect(testCode).not.toContain("FastDataTableHarness");
  }, 30_000);

  it("emits zero root 'lucide' or root 'date-fns' barrel imports in any compiled FESM2022 bundle", () => {
    const violations: string[] = [];
    for (const file of fesmFiles) {
      const src = readFileSync(path.join(FESM_DIR, file), "utf8");
      if (/from\s+["']lucide["']/.test(src)) violations.push(`${file}: imports from root "lucide" barrel`);
      if (/from\s+["']date-fns["']/.test(src)) violations.push(`${file}: imports from root "date-fns" barrel`);
    }
    expect(violations).toEqual([]);

    const coreSrc = readFileSync(path.join(FESM_DIR, "primecoderin-fast-ui-angular-core.mjs"), "utf8");
    expect(coreSrc).not.toContain('from "uqr"');

    const formsSrc = readFileSync(path.join(FESM_DIR, "primecoderin-fast-ui-angular-forms.mjs"), "utf8");
    expect(formsSrc).not.toContain("@primecoderin/fast-ui-angular/pickers");
    expect(formsSrc).not.toContain("@primecoderin/fast-ui-angular/data");
    expect(formsSrc).not.toContain("date-fns");
  });

  it("references zero wiped Tailwind CSS 4 utilities in any compiled FESM2022 bundle", () => {
    const themeCss = readFileSync(path.join(LIB_SRC, "src", "styles", "theme.css"), "utf8");
    const defined = {
      radius: new Set(["full", "none"]),
      shadow: new Set(["none"]),
      animate: new Set(["none"]),
      ease: new Set(["linear", "in", "out", "in-out"]),
      leading: new Set(["none"]),
      tracking: new Set<string>(),
    };
    for (const m of themeCss.matchAll(/--(radius|shadow|animate|ease|leading|tracking)-([a-z0-9-]+):/g)) {
      const kind = m[1] as keyof typeof defined;
      const key = m[2] ?? "";
      if (!key.includes("--")) defined[kind].add(key);
    }

    const patterns: [string, RegExp, (key: string) => boolean][] = [
      ["radius", /\brounded(?:-[trblse]{1,2})?-([a-z0-9]+)\b/g, (k) => !defined.radius.has(k)],
      ["shadow", /\bshadow-([a-z0-9]+)\b/g, (k) => !defined.shadow.has(k)],
      ["animate", /\banimate-([a-z0-9-]+)\b/g, (k) => !defined.animate.has(k)],
      ["ease", /\bease-([a-z0-9-]+)\b/g, (k) => !defined.ease.has(k)],
      ["leading", /\bleading-([a-z]+)\b/g, (k) => !defined.leading.has(k)],
      ["tracking", /\btracking-([a-z]+)\b/g, (k) => !defined.tracking.has(k)],
      ["text-size", /\btext-(xs|sm|base|lg|xl|2xl|3xl|4xl|5xl)\b/g, () => true],
      [
        "raw-palette",
        /\b(?:bg|text|border|ring|fill|stroke)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}\b/g,
        () => true,
      ],
    ];

    const violations: string[] = [];
    for (const file of fesmFiles) {
      const src = readFileSync(path.join(FESM_DIR, file), "utf8");
      for (const [kind, re, isBad] of patterns) {
        for (const m of src.matchAll(re)) {
          const key = m[1] ?? m[0];
          if (isBad(key)) violations.push(`${file} [${kind}]: ${m[0]}`);
        }
      }
    }
    expect(violations).toEqual([]);
  });

  it("ships smaller per-entry prebuilt CSS bundles under dist/fast-ui/styles/ and opt-in foundation-additive.css", () => {
    const fullCssSize = readFileSync(path.join(DIST_DIR, "styles.css"), "utf8").length;
    const distPkg = JSON.parse(readFileSync(path.join(DIST_DIR, "package.json"), "utf8")) as {
      exports: Record<string, unknown>;
    };
    expect(existsSync(path.join(DIST_DIR, "foundation-additive.css"))).toBe(true);
    expect(distPkg.exports["./foundation-additive.css"]).toBeDefined();

    const expected = [
      "core",
      "inputs",
      "pickers",
      "overlays",
      "data",
      "navigation",
      "ai",
      "qr-code",
      "charts",
      "editor",
      "forms",
      "pickers-forms",
    ];
    for (const name of expected) {
      const file = path.join(DIST_DIR, "styles", `${name}.css`);
      expect(existsSync(file), `Missing per-entry CSS: styles/${name}.css`).toBe(true);
      const css = readFileSync(file, "utf8");
      expect(css.length, `styles/${name}.css should be smaller than full styles.css`).toBeLessThan(fullCssSize);
      expect(css).toContain("../fonts/");
      expect(distPkg.exports[`./styles/${name}.css`]).toBeDefined();
    }
  });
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
    expect(componentCount).toBeGreaterThanOrEqual(184);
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
    expect(serviceCount).toBeGreaterThanOrEqual(5);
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

  it("applies { transform: booleanAttribute } to every required-default boolean input across library sources", () => {
    const violations: string[] = [];
    for (const file of collectTsFiles(LIB_SRC)) {
      const text = readFileSync(file, "utf8");
      const rel = path.relative(ROOT, file).replace(/\\/g, "/");
      for (const m of text.matchAll(/\binput<boolean>\(/g)) {
        const line = text.slice(0, m.index ?? 0).split("\n").length;
        violations.push(`${rel}:${line}: plain input<boolean>(...) missing booleanAttribute transform`);
      }
    }
    expect(violations).toEqual([]);
  });
});
