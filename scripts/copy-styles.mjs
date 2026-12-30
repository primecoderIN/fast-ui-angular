// Copies unprocessed foundation CSS, Inter fonts, docs, schematics, and builds per-entry minified CSS
// (`dist/fast-ui/styles/<entry>.css`) so micro-frontends and non-Tailwind apps can ship minimal CSS per entry.
import { execFileSync } from "node:child_process";
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.join(import.meta.dirname, "..");
const SOURCE_DIRECTORY = path.join(ROOT, "projects", "fast-ui", "src", "styles");
const OUTPUT_DIRECTORY = path.join(ROOT, "dist", "fast-ui");
const STYLES_OUT_DIR = path.join(OUTPUT_DIRECTORY, "styles");
const FOUNDATION_FILES = [
  "foundation.css",
  "foundation-additive.css",
  "fonts.css",
  "tokens.css",
  "theme.css",
  "theme-additive.css",
  "global.css",
];

for (const fileName of FOUNDATION_FILES) {
  copyFileSync(path.join(SOURCE_DIRECTORY, fileName), path.join(OUTPUT_DIRECTORY, fileName));
}

cpSync(path.join(SOURCE_DIRECTORY, "fonts"), path.join(OUTPUT_DIRECTORY, "fonts"), { recursive: true });

for (const metaFile of ["README.md", "LICENSE", "CHANGELOG.md", "llms.txt", "llms-full.txt"]) {
  const source = path.join(ROOT, metaFile);
  if (existsSync(source)) copyFileSync(source, path.join(OUTPUT_DIRECTORY, metaFile));
}

const skillSource = path.join(ROOT, "projects", "fast-ui", "SKILL.md");
if (existsSync(skillSource)) {
  copyFileSync(skillSource, path.join(OUTPUT_DIRECTORY, "SKILL.md"));
}

if (existsSync(path.join(ROOT, "docs"))) {
  cpSync(path.join(ROOT, "docs"), path.join(OUTPUT_DIRECTORY, "docs"), { recursive: true });
}

if (existsSync(path.join(ROOT, "projects", "fast-ui", "schematics"))) {
  cpSync(path.join(ROOT, "projects", "fast-ui", "schematics"), path.join(OUTPUT_DIRECTORY, "schematics"), {
    recursive: true,
  });
}

// Build per-entry minified CSS bundles scanning only each domain entry's source directory (+ core where shared).
// Each stylesheet includes tokens/base/fonts once (adjusting relative font URLs to ../fonts/*) so small apps
// importing a single entry (e.g. `@primecoderin/fast-ui-angular/styles/core.css`) ship minimal CSS.
const PER_ENTRY_STYLES = [
  { name: "core", sources: ["../../core/"] },
  { name: "inputs", sources: ["../../core/", "../../inputs/"] },
  { name: "pickers", sources: ["../../core/", "../../pickers/"] },
  { name: "overlays", sources: ["../../core/", "../../overlays/"] },
  { name: "data", sources: ["../../core/", "../../data/"] },
  { name: "navigation", sources: ["../../core/", "../../overlays/", "../../navigation/"] },
  { name: "ai", sources: ["../../core/", "../../ai/"] },
  { name: "qr-code", sources: ["../../core/", "../../qr-code/"] },
  { name: "charts", sources: ["../../core/", "../../charts/"] },
  { name: "editor", sources: ["../../core/", "../../navigation/", "../../editor/"] },
  { name: "editor-forms", sources: ["../../core/", "../../navigation/", "../../editor/", "../../editor-forms/"] },
  { name: "forms", sources: ["../../core/", "../../inputs/", "../../forms/"] },
  { name: "pickers-forms", sources: ["../../core/", "../../pickers/", "../../pickers-forms/"] },
];

mkdirSync(STYLES_OUT_DIR, { recursive: true });
const twBin = path.join(ROOT, "node_modules", "@tailwindcss", "cli", "dist", "index.mjs");
const styleExports = {
  "./styles.css": { default: "./styles.css" },
  "./foundation.css": { default: "./foundation.css" },
  "./foundation-additive.css": { default: "./foundation-additive.css" },
  "./SKILL.md": { default: "./SKILL.md" },
};

const toPosixRel = (fromDir, targetPath) => {
  const rel = path.relative(fromDir, targetPath).replace(/\\/g, "/");
  return rel.startsWith(".") ? rel : `./${rel}`;
};

for (const entry of PER_ENTRY_STYLES) {
  const tmpInput = path.join(OUTPUT_DIRECTORY, `.tmp-${entry.name}.css`);
  const outFile = path.join(STYLES_OUT_DIR, `${entry.name}.css`);
  const sourcesDirectives = entry.sources
    .map((s) => `@source "${toPosixRel(OUTPUT_DIRECTORY, path.resolve(SOURCE_DIRECTORY, s))}";`)
    .join("\n");
  const foundationImport = toPosixRel(OUTPUT_DIRECTORY, path.join(SOURCE_DIRECTORY, "foundation.css"));
  writeFileSync(
    tmpInput,
    `@layer theme, base, components, utilities;\n@import "tailwindcss/theme.css" layer(theme);\n@import "tailwindcss/utilities.css" layer(utilities) source(none);\n${sourcesDirectives}\n@import "${foundationImport}";\n`,
  );
  try {
    execFileSync(process.execPath, [twBin, "--input", tmpInput, "--output", outFile, "--minify"], {
      cwd: ROOT,
      stdio: "pipe",
    });
    // Adjust relative font path from ./fonts/ to ../fonts/ since per-entry stylesheets live in dist/fast-ui/styles/.
    const compiled = readFileSync(outFile, "utf8").replace(/url\(\.?\/?fonts\//g, "url(../fonts/");
    writeFileSync(outFile, compiled);
    styleExports[`./styles/${entry.name}.css`] = { default: `./styles/${entry.name}.css` };
  } finally {
    if (existsSync(tmpInput)) rmSync(tmpInput);
  }
}

const distPkgPath = path.join(OUTPUT_DIRECTORY, "package.json");
const distPkg = JSON.parse(readFileSync(distPkgPath, "utf8"));
distPkg.exports = {
  ...(distPkg.exports ?? {}),
  ...styleExports,
};
writeFileSync(distPkgPath, `${JSON.stringify(distPkg, null, 2)}\n`);
