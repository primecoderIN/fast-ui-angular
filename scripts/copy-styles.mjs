// Copies unprocessed foundation CSS, Inter fonts, and docs into dist/fast-ui/ and adds CSS exports to dist/fast-ui/package.json.
import { copyFileSync, cpSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.join(import.meta.dirname, "..");
const SOURCE_DIRECTORY = path.join(ROOT, "projects", "fast-ui", "src", "styles");
const OUTPUT_DIRECTORY = path.join(ROOT, "dist", "fast-ui");
const FOUNDATION_FILES = ["foundation.css", "fonts.css", "tokens.css", "theme.css", "global.css"];

for (const fileName of FOUNDATION_FILES) {
  copyFileSync(path.join(SOURCE_DIRECTORY, fileName), path.join(OUTPUT_DIRECTORY, fileName));
}

cpSync(path.join(SOURCE_DIRECTORY, "fonts"), path.join(OUTPUT_DIRECTORY, "fonts"), { recursive: true });

for (const metaFile of ["README.md", "LICENSE", "CHANGELOG.md", "llms.txt", "llms-full.txt"]) {
  const source = path.join(ROOT, metaFile);
  if (existsSync(source)) copyFileSync(source, path.join(OUTPUT_DIRECTORY, metaFile));
}

if (existsSync(path.join(ROOT, "docs"))) {
  cpSync(path.join(ROOT, "docs"), path.join(OUTPUT_DIRECTORY, "docs"), { recursive: true });
}

if (existsSync(path.join(ROOT, "projects", "fast-ui", "schematics"))) {
  cpSync(path.join(ROOT, "projects", "fast-ui", "schematics"), path.join(OUTPUT_DIRECTORY, "schematics"), {
    recursive: true,
  });
}

const distPkgPath = path.join(OUTPUT_DIRECTORY, "package.json");
const distPkg = JSON.parse(readFileSync(distPkgPath, "utf8"));
distPkg.exports = {
  ...(distPkg.exports ?? {}),
  "./styles.css": { default: "./styles.css" },
  "./foundation.css": { default: "./foundation.css" },
};
writeFileSync(distPkgPath, `${JSON.stringify(distPkg, null, 2)}\n`);
