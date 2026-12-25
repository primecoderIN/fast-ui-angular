// Prepares site-dist/browser/ for GitHub Pages static hosting:
// adds .nojekyll (so files and folders are served raw) and copies index.html -> 404.html for deep links.
import { copyFileSync, existsSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.join(import.meta.dirname, "..");
const BROWSER_DIR = path.join(ROOT, "site-dist", "browser");
const INDEX = path.join(BROWSER_DIR, "index.html");

if (!existsSync(INDEX)) {
  console.error("site-dist/browser/index.html not found. Run ng build site first.");
  process.exit(1);
}

copyFileSync(INDEX, path.join(BROWSER_DIR, "404.html"));
writeFileSync(path.join(BROWSER_DIR, ".nojekyll"), "");
console.log("Prepared site-dist/browser/ for GitHub Pages (.nojekyll + 404.html)");
