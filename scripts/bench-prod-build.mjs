#!/usr/bin/env node
// Production tree-shaking & bundle-size benchmark for `@primecoderin/fast-ui-angular`.
// Verifies real minified + gzipped output for realistic app slices and guards against bundle regressions.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { gzipSync } from "node:zlib";
import { build } from "vite";

const ROOT = path.resolve(import.meta.dirname, "..");
const DIST_DIR = path.join(ROOT, "dist", "fast-ui");
const FESM_DIR = path.join(DIST_DIR, "fesm2022");
const STYLES_DIR = path.join(DIST_DIR, "styles");

const ENTRY_MAP = {
  "@primecoderin/fast-ui-angular": "primecoderin-fast-ui-angular.mjs",
  "@primecoderin/fast-ui-angular/core": "primecoderin-fast-ui-angular-core.mjs",
  "@primecoderin/fast-ui-angular/inputs": "primecoderin-fast-ui-angular-inputs.mjs",
  "@primecoderin/fast-ui-angular/pickers": "primecoderin-fast-ui-angular-pickers.mjs",
  "@primecoderin/fast-ui-angular/overlays": "primecoderin-fast-ui-angular-overlays.mjs",
  "@primecoderin/fast-ui-angular/data": "primecoderin-fast-ui-angular-data.mjs",
  "@primecoderin/fast-ui-angular/navigation": "primecoderin-fast-ui-angular-navigation.mjs",
  "@primecoderin/fast-ui-angular/ai": "primecoderin-fast-ui-angular-ai.mjs",
  "@primecoderin/fast-ui-angular/directives": "primecoderin-fast-ui-angular-directives.mjs",
  "@primecoderin/fast-ui-angular/qr-code": "primecoderin-fast-ui-angular-qr-code.mjs",
  "@primecoderin/fast-ui-angular/forms": "primecoderin-fast-ui-angular-forms.mjs",
  "@primecoderin/fast-ui-angular/pickers-forms": "primecoderin-fast-ui-angular-pickers-forms.mjs",
  "@primecoderin/fast-ui-angular/charts": "primecoderin-fast-ui-angular-charts.mjs",
  "@primecoderin/fast-ui-angular/editor": "primecoderin-fast-ui-angular-editor.mjs",
  "@primecoderin/fast-ui-angular/editor-forms": "primecoderin-fast-ui-angular-editor-forms.mjs",
  "@primecoderin/fast-ui-angular/signals": "primecoderin-fast-ui-angular-signals.mjs",
  "@primecoderin/fast-ui-angular/testing": "primecoderin-fast-ui-angular-testing.mjs",
};

const lowerAngularForTreeShake = (code) => {
  const withoutMetadata = code.replace(/i0\.ɵɵngDeclareClassMetadata\(\{[\s\S]*?\n\}\);/g, "");
  return withoutMetadata.replace(
    /var (\w+) = class(?:\s+\1)?(?:\s+extends\s+[\w.]+)? \{([\s\S]*?)\n\};/g,
    (fullMatch, name, body) => {
      const header = fullMatch.slice(0, fullMatch.indexOf("{")).replace(`var ${name} = `, "");
      const statics = [];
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

const fmtKb = (bytes) => `${(bytes / 1024).toFixed(2)} kB`;

const cache = new Map();
const loadEntry = (specifier) => {
  if (!cache.has(specifier)) {
    const abs = path.join(FESM_DIR, ENTRY_MAP[specifier]);
    cache.set(specifier, lowerAngularForTreeShake(readFileSync(abs, "utf8")));
  }
  return cache.get(specifier);
};

const bundleSlice = async (label, entryCode) => {
  const virtualEntry = "\0bench-entry";
  const t0 = performance.now();
  const res = await build({
    logLevel: "silent",
    plugins: [
      {
        name: "fast-ui-bench",
        resolveId(id) {
          if (id === virtualEntry) return id;
          if (ENTRY_MAP[id]) return `\0fast-ui:${id}`;
          return null;
        },
        load(id) {
          if (id === virtualEntry) return entryCode;
          if (id.startsWith("\0fast-ui:")) return loadEntry(id.slice("\0fast-ui:".length));
          return null;
        },
      },
    ],
    build: {
      write: false,
      minify: true,
      rollupOptions: {
        input: virtualEntry,
        treeshake: { moduleSideEffects: false },
        external: (id) =>
          id !== virtualEntry &&
          !id.startsWith("\0fast-ui:") &&
          !ENTRY_MAP[id] &&
          (/^@angular\//.test(id) ||
            /^@tiptap\//.test(id) ||
            /^date-fns(?:\/|$)/.test(id) ||
            ["rxjs", "tslib", "lucide", "uqr", "clsx", "tailwind-merge", "class-variance-authority"].includes(id)),
      },
    },
  });
  const ms = Math.round(performance.now() - t0);
  const first = Array.isArray(res) ? res[0] : res;
  const chunk = first && "output" in first ? first.output[0] : undefined;
  const code = chunk && "code" in chunk ? chunk.code : "";
  const raw = Buffer.byteLength(code, "utf8");
  const gz = gzipSync(code).byteLength;
  const imports = chunk && "imports" in chunk ? chunk.imports : [];
  return { label, raw, gz, ms, imports, code };
};

const scenarios = [
  {
    label: "1. Single Button (/core)",
    maxGzBytes: 6 * 1024,
    forbiddenImports: ["lucide", "uqr", "date-fns", "@angular/cdk/overlay"],
    code: `import { FastButtonComponent } from "@primecoderin/fast-ui-angular/core";\nconsole.log(FastButtonComponent);\n`,
  },
  {
    label: "2. Reactive Login Form (/forms + /core)",
    maxGzBytes: 18 * 1024,
    forbiddenImports: ["lucide", "uqr", "date-fns"],
    code: `import { FastButtonComponent } from "@primecoderin/fast-ui-angular/core";\nimport { FastFormTextFieldComponent } from "@primecoderin/fast-ui-angular/forms";\nconsole.log(FastButtonComponent, FastFormTextFieldComponent);\n`,
  },
  {
    label: "3. Dashboard (DataTable + LineChart + SideNav + Pagination)",
    maxGzBytes: 42 * 1024,
    forbiddenImports: ["lucide", "uqr", "date-fns", "@tiptap/core"],
    code: [
      `import { FastDataTableComponent } from "@primecoderin/fast-ui-angular/data";`,
      `import { FastLineChartComponent } from "@primecoderin/fast-ui-angular/charts";`,
      `import { FastSideNavComponent, FastPaginationComponent } from "@primecoderin/fast-ui-angular/navigation";`,
      `console.log(FastDataTableComponent, FastLineChartComponent, FastSideNavComponent, FastPaginationComponent);`,
    ].join("\n"),
  },
];

let failed = false;

console.log("\n=== Production Tree-Shaken App Slice Benchmarks (minified + gzip) ===");
console.log("| Scenario | Minified | Gzipped | Build | External Peers |");
console.log("| --- | ---: | ---: | ---: | --- |");

for (const sc of scenarios) {
  const out = await bundleSlice(sc.label, sc.code);
  const badPeers = sc.forbiddenImports.filter((p) => out.imports.some((imp) => imp === p || imp.startsWith(`${p}/`)));
  const overBudget = out.gz > sc.maxGzBytes;
  if (badPeers.length > 0 || overBudget) failed = true;
  const status = badPeers.length > 0 ? ` [FORBIDDEN: ${badPeers.join(", ")}]` : overBudget ? " [OVER BUDGET]" : "";
  console.log(
    `| ${out.label}${status} | ${fmtKb(out.raw)} | ${fmtKb(out.gz)} | ${out.ms} ms | ${out.imports.join(", ")} |`,
  );
}

console.log("\n=== Compiled FESM2022 Entries ===");
let totalFesmGz = 0;
for (const file of readdirSync(FESM_DIR)
  .filter((f) => f.endsWith(".mjs"))
  .sort()) {
  const buf = readFileSync(path.join(FESM_DIR, file));
  const gz = gzipSync(buf).byteLength;
  totalFesmGz += gz;
  console.log(`  ${file.padEnd(48)} ${fmtKb(buf.byteLength).padStart(10)} raw  ${fmtKb(gz).padStart(10)} gz`);
}
console.log(`  ${"TOTAL (all 17 entries)".padEnd(48)} ${fmtKb(totalFesmGz).padStart(25)} gz`);

console.log("\n=== Prebuilt CSS Bundles ===");
const fullCss = readFileSync(path.join(DIST_DIR, "styles.css"));
console.log(
  `  ${"styles.css (full)".padEnd(32)} ${fmtKb(fullCss.byteLength).padStart(10)} raw  ${fmtKb(gzipSync(fullCss).byteLength).padStart(10)} gz`,
);
for (const file of readdirSync(STYLES_DIR)
  .filter((f) => f.endsWith(".css"))
  .sort()) {
  const buf = readFileSync(path.join(STYLES_DIR, file));
  console.log(
    `  ${`styles/${file}`.padEnd(32)} ${fmtKb(buf.byteLength).padStart(10)} raw  ${fmtKb(gzipSync(buf).byteLength).padStart(10)} gz`,
  );
}

if (failed) {
  console.error("\nBundle benchmark regression detected!");
  process.exit(1);
}
console.log("\nAll production bundle budgets passed.");
