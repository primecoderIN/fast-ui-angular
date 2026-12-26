// Verifies generated docs are up to date, every component/signal/guide is listed,
// every relative Markdown link and heading anchor resolves, docs/*.md only link to files
// that ship inside dist/fast-ui/, and package metadata & dist artifacts are complete.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { Catalog } from "../../mcp/src/catalog.js";

const ROOT = path.join(import.meta.dirname, "..", "..");
const read = (file: string): string => readFileSync(path.join(ROOT, file), "utf8").replace(/\r\n/g, "\n");

const catalog = JSON.parse(read("mcp/catalog.json")) as Catalog;
const DOCS = readdirSync(path.join(ROOT, "docs")).filter((name) => name.endsWith(".md"));
const MARKDOWN = [
  "README.md",
  "CONTRIBUTING.md",
  "SUPPORT.md",
  "CHANGELOG.md",
  "ROADMAP.md",
  "AGENTS.md",
  "llms.txt",
  "mcp/README.md",
  ...DOCS.map((name) => `docs/${name}`),
];

const withoutFences = (markdown: string): string => markdown.replace(/^```[\s\S]*?^```/gm, "");

const anchorOf = (heading: string): string =>
  heading
    .toLowerCase()
    .replace(/`/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .trim()
    .replace(/\s/g, "-");

const anchorsOf = (markdown: string): Set<string> =>
  new Set([...withoutFences(markdown).matchAll(/^#{1,6} (.+)$/gm)].map((match) => anchorOf(match[1] ?? "")));

const anchorCache = new Map<string, Set<string>>();
const anchorsOfFile = (resolved: string): Set<string> => {
  const cached = anchorCache.get(resolved);
  if (cached) return cached;
  const computed = anchorsOf(readFileSync(resolved, "utf8").replace(/\r\n/g, "\n"));
  anchorCache.set(resolved, computed);
  return computed;
};

describe("generated documentation", () => {
  const componentCount = catalog.exports.filter((e) => e.kind === "component").length;
  const signalCount = catalog.exports.filter((e) => e.kind === "signal").length;
  const tokenCount = catalog.tokens.length;

  it("is up to date (run `npm run docs`)", () => {
    expect(() =>
      execFileSync(process.execPath, ["scripts/generate-docs.mjs", "--check"], { cwd: ROOT, stdio: "pipe" }),
    ).not.toThrow();
  });

  it("keeps README, ROADMAP, CHANGELOG, and library package.json counts in sync with catalog", () => {
    for (const rel of ["README.md", "ROADMAP.md", "CHANGELOG.md", "projects/fast-ui/package.json"]) {
      const content = read(rel);
      expect(content, `${rel} component count`).toContain(String(componentCount));
      expect(content, `${rel} signal count`).toContain(String(signalCount));
    }
  });

  it("documents every component and signal in docs/components.md and llms-full.txt", () => {
    const componentsMd = read("docs/components.md");
    const llmsFull = read("llms-full.txt");
    const llmsTxt = read("llms.txt");

    expect(llmsTxt).toContain(`${tokenCount} design tokens`);
    expect(llmsTxt).toContain(`${componentCount} standalone components`);
    expect(llmsTxt).toContain(`${signalCount} SSR-safe signal primitives`);

    for (const item of catalog.exports.filter((e) => e.kind === "component")) {
      expect(componentsMd, `docs/components.md missing ### ${item.name}`).toContain(`### ${item.name}\n`);
      expect(llmsFull, `llms-full.txt missing ### ${item.name}`).toContain(`### ${item.name}\n`);
    }
    for (const item of catalog.exports.filter((e) => e.kind === "signal")) {
      expect(componentsMd, `docs/components.md missing ${item.name}`).toContain(`\`${item.name}\``);
      expect(llmsFull, `llms-full.txt missing ${item.name}`).toContain(`\`${item.name}\``);
    }
  });

  it("lists every guide in llms.txt, README.md, and mcp/catalog.json", () => {
    const index = read("llms.txt");
    const readme = read("README.md");
    const guideTopics = new Set(catalog.guides.map((g) => g.topic));

    for (const name of DOCS) {
      if (name === "components.md") continue;
      const topic = name.replace(/\.md$/, "");
      expect(index, `llms.txt missing docs/${name}`).toContain(`docs/${name}`);
      expect(readme, `README.md missing docs/${name}`).toContain(`docs/${name}`);
      expect(guideTopics.has(topic), `mcp/catalog.json missing guide "${topic}"`).toBe(true);
    }
  });
});

describe("links", () => {
  for (const file of MARKDOWN) {
    it(`${file}: every relative link and anchor resolves`, () => {
      const markdown = read(file);
      const broken: string[] = [];
      for (const match of withoutFences(markdown).matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)) {
        const target = match[1] ?? "";
        if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(target)) continue;
        const [relative = "", anchor] = target.split("#");
        const resolved =
          relative === "" ? path.join(ROOT, file) : path.resolve(path.dirname(path.join(ROOT, file)), relative);
        if (!existsSync(resolved)) {
          broken.push(target);
          continue;
        }
        if (anchor && resolved.endsWith(".md") && !anchorsOfFile(resolved).has(anchor)) {
          broken.push(target);
        }
      }
      expect(broken).toEqual([]);
    });
  }
});

describe("guides shipped in dist/fast-ui/", () => {
  const shipped = ["docs", "README.md", "LICENSE", "CHANGELOG.md", "llms.txt", "llms-full.txt", "package.json"];

  for (const name of DOCS) {
    it(`docs/${name}: links only to files shipped in dist/fast-ui/`, () => {
      const outside = [...withoutFences(read(`docs/${name}`)).matchAll(/\[[^\]]*\]\(([^)\s#]+)/g)]
        .map((match) => match[1] ?? "")
        .filter((target) => !/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(target))
        .map((target) => path.posix.normalize(`docs/${target}`))
        .filter((file) => !shipped.some((entry) => file === entry || file.startsWith(`${entry}/`)));
      expect(outside).toEqual([]);
    });
  }

  it("ships all documentation and guides inside dist/fast-ui/", () => {
    for (const rel of ["README.md", "LICENSE", "CHANGELOG.md", "llms.txt", "llms-full.txt"]) {
      expect(existsSync(path.join(ROOT, "dist", "fast-ui", rel)), `dist/fast-ui/${rel}`).toBe(true);
    }
    for (const name of DOCS) {
      expect(existsSync(path.join(ROOT, "dist", "fast-ui", "docs", name)), `dist/fast-ui/docs/${name}`).toBe(true);
    }
  });
});

describe("package metadata", () => {
  const libPkg = JSON.parse(read("projects/fast-ui/package.json")) as Record<string, unknown>;
  const mcpPkg = JSON.parse(read("mcp/package.json")) as Record<string, unknown>;

  it("is MIT licensed across library and MCP packages", () => {
    expect(libPkg["license"]).toBe("MIT");
    expect(mcpPkg["license"]).toBe("MIT");
    expect(read("LICENSE")).toMatch(/^MIT License/);
    expect(read("mcp/LICENSE")).toBe(read("LICENSE"));
  });

  it("has complete npm publish metadata and sideEffects for tree-shaking", () => {
    for (const field of ["repository", "bugs", "homepage", "keywords", "description"]) {
      expect(libPkg[field], field).toBeTruthy();
    }
    expect(libPkg["sideEffects"]).toEqual(["**/*.css"]);
    expect((libPkg["publishConfig"] as { access?: string } | undefined)?.access).toBe("public");
    expect((mcpPkg["publishConfig"] as { access?: string } | undefined)?.access).toBe("public");
    for (const file of ["CHANGELOG.md", "CONTRIBUTING.md", "SUPPORT.md", "llms.txt", "llms-full.txt", "LICENSE"]) {
      expect(existsSync(path.join(ROOT, file)), file).toBe(true);
    }
  });
});

describe("Storybook coverage", () => {
  const readStories = (dir: string, out: string[] = []): string[] => {
    if (!existsSync(dir)) return out;
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) readStories(full, out);
      else if (entry.name.endsWith(".stories.ts")) out.push(readFileSync(full, "utf8"));
    }
    return out;
  };

  it("has MDX pages for introduction, testing, and every docs/*.md guide", () => {
    expect(existsSync(path.join(ROOT, "stories", "introduction.mdx"))).toBe(true);
    expect(existsSync(path.join(ROOT, "stories", "testing.mdx"))).toBe(true);
    const special = new Set(["components.md", "design-principles.md", "testing.md"]);
    for (const name of DOCS) {
      if (special.has(name)) continue;
      const topic = name.replace(/\.md$/, "");
      expect(existsSync(path.join(ROOT, "stories", "guides", `${topic}.mdx`)), `stories/guides/${topic}.mdx`).toBe(
        true,
      );
    }
  });

  it("has all 6 foundations stories and the signals overview story", () => {
    for (const file of ["colors", "typography", "spacing", "icons", "branding", "theming"]) {
      expect(
        existsSync(path.join(ROOT, "stories", "foundations", `${file}.stories.ts`)),
        `stories/foundations/${file}.stories.ts`,
      ).toBe(true);
    }
    expect(existsSync(path.join(ROOT, "stories", "signals", "signals.stories.ts"))).toBe(true);
  });

  it("imports every component in mcp/catalog.json in at least one story file", () => {
    const storySource = readStories(path.join(ROOT, "stories")).join("\n");
    const components = catalog.exports.filter((e) => e.kind === "component");
    const missing = components.map((c) => c.name).filter((name) => !new RegExp(`\\b${name}\\b`).test(storySource));
    expect(missing).toEqual([]);
  });
});
