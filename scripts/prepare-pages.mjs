// Prepares site-dist/browser/ for GitHub Pages static hosting:
// copies CHANGELOG.md and LICENSE, adds .nojekyll, 404.html, robots.txt, and sitemap.xml,
// verifies required artifacts including storybook/, and checks every docsId referenced in site/data.ts
// resolves inside site-dist/browser/storybook/index.json.
import { copyFileSync, existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.join(import.meta.dirname, "..");
const BROWSER_DIR = path.join(ROOT, "site-dist", "browser");
const INDEX = path.join(BROWSER_DIR, "index.html");
const LIB_PKG = JSON.parse(readFileSync(path.join(ROOT, "projects", "fast-ui", "package.json"), "utf8"));
const BASE_URL = LIB_PKG.homepage.endsWith("/") ? LIB_PKG.homepage : `${LIB_PKG.homepage}/`;

if (!existsSync(INDEX)) {
  console.error("site-dist/browser/index.html not found. Run ng build site first.");
  process.exit(1);
}

for (const metaFile of ["CHANGELOG.md", "LICENSE"]) {
  const src = path.join(ROOT, metaFile);
  if (existsSync(src)) copyFileSync(src, path.join(BROWSER_DIR, metaFile));
}

copyFileSync(INDEX, path.join(BROWSER_DIR, "404.html"));
writeFileSync(path.join(BROWSER_DIR, ".nojekyll"), "");
writeFileSync(
  path.join(BROWSER_DIR, "robots.txt"),
  `User-agent: *\nAllow: /\nSitemap: ${BASE_URL}sitemap.xml\n`,
  "utf8",
);

const docFiles = existsSync(path.join(BROWSER_DIR, "docs"))
  ? readdirSync(path.join(BROWSER_DIR, "docs"))
      .filter((name) => name.endsWith(".md"))
      .toSorted((a, b) => a.localeCompare(b))
  : [];

const sitemapEntries = [
  { loc: BASE_URL, changefreq: "weekly", priority: "1.0" },
  { loc: `${BASE_URL}storybook/`, changefreq: "weekly", priority: "0.95" },
  { loc: `${BASE_URL}llms.txt`, changefreq: "weekly", priority: "0.8" },
  { loc: `${BASE_URL}llms-full.txt`, changefreq: "weekly", priority: "0.7" },
  { loc: `${BASE_URL}docs/components.md`, changefreq: "weekly", priority: "0.8" },
  ...docFiles
    .filter((name) => name !== "components.md")
    .map((name) => ({ loc: `${BASE_URL}docs/${name}`, changefreq: "monthly", priority: "0.7" })),
  { loc: `${BASE_URL}CHANGELOG.md`, changefreq: "weekly", priority: "0.5" },
];

const sitemapXml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...sitemapEntries.flatMap(({ loc, changefreq, priority }) => [
    "  <url>",
    `    <loc>${loc}</loc>`,
    `    <changefreq>${changefreq}</changefreq>`,
    `    <priority>${priority}</priority>`,
    "  </url>",
  ]),
  "</urlset>",
  "",
].join("\n");

writeFileSync(path.join(BROWSER_DIR, "sitemap.xml"), sitemapXml, "utf8");

const required = [
  "index.html",
  "404.html",
  ".nojekyll",
  "robots.txt",
  "sitemap.xml",
  "llms.txt",
  "llms-full.txt",
  "CHANGELOG.md",
  "docs/components.md",
  "storybook/index.html",
  "storybook/index.json",
];
for (const file of required) {
  if (!existsSync(path.join(BROWSER_DIR, file))) {
    console.error(`Missing expected GitHub Pages artifact: site-dist/browser/${file}`);
    process.exit(1);
  }
}

// Verify every Storybook docsId linked from site/data.ts and site/app.component.ts exists in storybook/index.json.
const sbIndex = JSON.parse(readFileSync(path.join(BROWSER_DIR, "storybook", "index.json"), "utf8"));
const sbEntries = new Set(Object.keys(sbIndex.entries ?? {}));
const referencedIds = new Set();
for (const sourceFile of ["site/data.ts", "site/app.component.ts"]) {
  const txt = readFileSync(path.join(ROOT, sourceFile), "utf8");
  for (const m of txt.matchAll(/(?:docsId|guideId):\s*"([^"]+)"|storyUrl\('([^']+)'\)/g)) {
    const id = m[1] || m[2];
    if (id) referencedIds.add(id);
  }
}
const missingIds = [...referencedIds].filter((id) => !sbEntries.has(id));
if (missingIds.length > 0) {
  console.error(`Unresolved Storybook docsIds referenced in site/: ${missingIds.join(", ")}`);
  process.exit(1);
}

console.log(
  `Prepared site-dist/browser/ for GitHub Pages (${required.length} verified entries, ${docFiles.length} docs, ${sitemapEntries.length} sitemap URLs, ${referencedIds.size} Storybook links verified).`,
);
