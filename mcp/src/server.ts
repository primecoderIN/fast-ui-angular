#!/usr/bin/env node
// Offline MCP documentation server for @primecoderin/fast-ui-angular over stdio.
// Serves all exports (selectors, Signal inputs/models/outputs), 161 --fast-* tokens, and 22 guides
// generated from source into mcp/catalog.json. stdout is reserved for MCP protocol traffic.
import { readFileSync } from "node:fs";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import type { Catalog, ExportDoc, GuideDoc } from "./catalog.js";

const catalog = JSON.parse(readFileSync(new URL("../catalog.json", import.meta.url), "utf8")) as Catalog;

const GUIDE_ALIASES: Readonly<Record<string, string>> = {
  setup: "getting-started",
  install: "getting-started",
  zoneless: "ssr",
  hydration: "ssr",
  "white-label": "theming",
  branding: "theming",
  tokens: "theming",
  csp: "theming",
  nonce: "theming",
  tailwind: "theming",
  props: "conventions",
  inputs: "conventions",
  principles: "design-principles",
  styling: "customization",
  lucide: "icons",
  ts: "typescript",
  "reactive-forms": "forms",
  dates: "dates-files-data",
  calendar: "dates-files-data",
  upload: "dates-files-data",
  editor: "advanced-components",
  tiptap: "advanced-components",
  hooks: "signals",
  layout: "layout-and-navigation",
  navigation: "layout-and-navigation",
  i18n: "internationalization",
  rtl: "internationalization",
  playwright: "testing",
  a11y: "accessibility",
  browsers: "browser-support",
  troubleshooting: "faq",
  mcp: "ai-assistants",
  llms: "ai-assistants",
  release: "releasing",
};

const server = new McpServer(
  {
    name: "fast-ui-angular",
    title: `${catalog.package} docs`,
    version: catalog.version,
  },
  {
    instructions: [
      `Use this server whenever you write, review or explain Angular code using ${catalog.package}.`,
      "Start with get_overview. Before using a component, call get_export to check its exact selector and Signal inputs/models/outputs.",
      "For colours, radii, shadows and typography use --fast-* token utilities from list_tokens, never raw colours or default Tailwind scales.",
      "Setup, SSR/zoneless, theming, CSP nonce, Reactive Forms, Signals, charts, i18n/RTL and testing: list_guides, get_guide.",
    ].join(" "),
  },
);

const text = (body: string) => ({ content: [{ type: "text" as const, text: body }] });
const READ_ONLY = { readOnlyHint: true, openWorldHint: false } as const;

const cell = (v: string): string => v.replace(/\s+/g, " ").replaceAll("|", "\\|").trim();

const resolveGuide = (raw: string): GuideDoc | undefined => {
  const key = raw.trim().toLowerCase();
  const topic = GUIDE_ALIASES[key] ?? key;
  return (
    catalog.guides.find((g) => g.topic === topic) ??
    catalog.guides.find((g) => g.topic.includes(topic) || g.title.toLowerCase().includes(key))
  );
};

const formatExport = (match: ExportDoc): string => {
  const lines: string[] = [`# ${match.name} (${match.kind})`, "", "```ts", match.import, "```"];
  if (match.selector) lines.push("", `Selector: \`<${match.selector}>\``);
  if (match.description) lines.push("", match.description);

  if (match.members && match.members.length > 0) {
    lines.push(
      "",
      "## Inputs, Models & Outputs",
      "",
      "| Binding | Kind | Type | Default | Description |",
      "| --- | --- | --- | --- | --- |",
    );
    for (const m of match.members) {
      const binding = m.kind === "model" ? `[(${m.name})]` : m.kind === "output" ? `(${m.name})` : `[${m.name}]`;
      const req = m.required ? " *" : "";
      lines.push(
        `| \`${binding}\`${req} | ${m.kind} | \`${cell(m.type)}\` | ${m.default ? `\`${cell(m.default)}\`` : ""} | ${cell(m.description)} |`,
      );
    }
  }

  if (match.signatures && match.signatures.length > 0) {
    lines.push("", "## Signature", "", "```ts", ...match.signatures, "```");
  }

  if (match.declaration) {
    lines.push("", "## Declaration", "", "```ts", match.declaration, "```");
  }

  if (match.relatedTypes && match.relatedTypes.length > 0) {
    lines.push("", `Related types: ${match.relatedTypes.map((t) => `\`${t}\``).join(", ")}`);
  }

  lines.push("", `Source: \`${match.source}\``);
  return lines.join("\n");
};

server.registerTool(
  "get_overview",
  {
    title: "Overview and setup",
    description: `Overview, install steps, 7 APF entries, and tool usage for ${catalog.package}. Call this first.`,
    annotations: READ_ONLY,
  },
  () =>
    text(
      [
        `# ${catalog.package} ${catalog.version}`,
        "",
        "Accessible Angular 19–22 Standalone + Signals + CDK + Tailwind CSS 4 design system (zoneless & SSR-ready, tree-shakable FESM2022).",
        "",
        "## Install",
        "```bash",
        `ng add ${catalog.package}`,
        "# or manually:",
        `npm install ${catalog.package} @angular/cdk`,
        "```",
        "",
        "## Quick setup",
        `1. Import \`${catalog.package}/styles.css\` once in global \`styles.css\` (or \`foundation.css\` if running your own Tailwind CSS 4).`,
        "2. Add `provideFastUi({ themeMode: 'light', direction: 'ltr', density: 'comfortable' })` in `app.config.ts` (plus optional `provideFastUiLocale(...)` and `provideFastUiLabels(...)`).",
        "3. Wrap your root template in `<fast-design-system-provider>`.",
        "",
        "## Entries",
        ...catalog.entries.map((e) => `- \`${e.importPath}\` (${e.entry})`),
        "",
        `Catalog: ${catalog.exports.length} exports (${catalog.exports.filter((e) => e.kind === "component").length} components, ${catalog.exports.filter((e) => e.kind === "signal").length} signal primitives, ${catalog.exports.filter((e) => e.kind === "harness").length} CDK test harnesses), ${catalog.tokens.length} design tokens, ${catalog.guides.length} guides.`,
        "",
        "Use `get_export` for exact selectors and inputs/models/outputs, `list_tokens` for design-token utilities, and `list_guides` / `get_guide` for full guides.",
      ].join("\n"),
    ),
);

server.registerTool(
  "list_exports",
  {
    title: "List exports",
    description:
      "List components, signals, services, directives, harnesses, functions, types or constants by entry or kind.",
    inputSchema: {
      kind: z
        .enum(["component", "directive", "service", "signal", "harness", "function", "type", "constant"])
        .optional(),
      entry: z.enum(["main", "forms", "charts", "editor", "editor-forms", "signals", "testing"]).optional(),
    },
    annotations: READ_ONLY,
  },
  ({ kind, entry }) => {
    const items = catalog.exports.filter((e) => (!kind || e.kind === kind) && (!entry || e.entry === entry));
    if (items.length === 0) return text("No matching exports.");
    return text(
      [
        `${items.length} exports:`,
        "",
        "| Name | Selector | Kind | Entry |",
        "| --- | --- | --- | --- |",
        ...items.map(
          (e) => `| \`${e.name}\` | ${e.selector ? `\`<${e.selector}>\`` : "—"} | ${e.kind} | \`${e.entry}\` |`,
        ),
      ].join("\n"),
    );
  },
);

server.registerTool(
  "get_export",
  {
    title: "Get export API",
    description:
      "Look up an export's import statement, selector, description, Signal inputs/models/outputs (with types and defaults), or signature.",
    inputSchema: { name: z.string().min(1) },
    annotations: READ_ONLY,
  },
  ({ name }) => {
    const q = name.trim().toLowerCase();
    const match =
      catalog.exports.find((e) => e.name.toLowerCase() === q) ??
      catalog.exports.find((e) => e.selector?.toLowerCase() === q);
    if (!match) return text(`No export named "${name}" found.`);
    return text(formatExport(match));
  },
);

server.registerTool(
  "list_tokens",
  {
    title: "List design tokens",
    description: "List --fast-* CSS tokens with group, Tailwind utilities, and light/dark/RTL values.",
    inputSchema: {
      group: z.string().optional().describe("Filter by token group, e.g. tones, radius, text."),
      query: z.string().optional().describe("Filter by token name or note, e.g. primary."),
    },
    annotations: READ_ONLY,
  },
  ({ group, query }) => {
    const g = group?.trim().toLowerCase();
    const q = query?.trim().toLowerCase();
    const items = catalog.tokens.filter(
      (t) =>
        (!g || t.group.toLowerCase().includes(g)) &&
        (!q ||
          t.name.toLowerCase().includes(q) ||
          t.cssVariable.toLowerCase().includes(q) ||
          (t.description?.toLowerCase().includes(q) ?? false)),
    );
    if (items.length === 0) return text("No matching design tokens.");
    return text(
      [
        `${items.length} tokens:`,
        "",
        "| Token | Group | Utilities | Light | Dark |",
        "| --- | --- | --- | --- | --- |",
        ...items.map(
          (t) =>
            `| \`${t.cssVariable}\` | ${cell(t.group || "—")} | ${t.utilities.length > 0 ? t.utilities.map((u) => `\`${u}\``).join(", ") : "—"} | \`${cell(t.light ?? "")}\` | \`${cell(t.dark ?? "same")}\` |`,
        ),
      ].join("\n"),
    );
  },
);

server.registerTool(
  "list_guides",
  {
    title: "List guides",
    description:
      "List all setup and usage guides (getting started, SSR & zoneless, theming, forms, signals, charts, i18n, testing, accessibility, FAQ, etc.).",
    annotations: READ_ONLY,
  },
  () =>
    text(
      [
        `${catalog.guides.length} guides:`,
        "",
        "| Topic | Title |",
        "| --- | --- |",
        ...catalog.guides.map((g) => `| \`${g.topic}\` | ${g.title} |`),
      ].join("\n"),
    ),
);

server.registerTool(
  "get_guide",
  {
    title: "Get a guide",
    description:
      "Read a guide in full by topic (from list_guides) or alias such as setup, ssr, zoneless, theming, csp, forms, signals, charts, rtl, testing.",
    inputSchema: { topic: z.string().min(1) },
    annotations: READ_ONLY,
  },
  ({ topic }) => {
    const guide = resolveGuide(topic);
    if (!guide) {
      return text(
        `No guide matching "${topic}". Available topics: ${catalog.guides.map((g) => `\`${g.topic}\``).join(", ")}`,
      );
    }
    return text(`# ${guide.title}\n\n${guide.content}`);
  },
);

server.registerTool(
  "search_docs",
  {
    title: "Search exports, guides and tokens",
    description: "Keyword search across all components, signals, services, directives, guides, and --fast-* tokens.",
    inputSchema: {
      query: z.string().min(1),
      limit: z.number().int().min(1).max(50).optional(),
    },
    annotations: READ_ONLY,
  },
  ({ query, limit = 15 }) => {
    const q = query.trim().toLowerCase();
    const matchedExports = catalog.exports.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        (e.selector?.toLowerCase().includes(q) ?? false) ||
        e.description.toLowerCase().includes(q) ||
        (e.members?.some((m) => m.name.toLowerCase().includes(q) || m.description.toLowerCase().includes(q)) ?? false),
    );
    const matchedGuides = catalog.guides.filter(
      (g) =>
        g.topic.toLowerCase().includes(q) || g.title.toLowerCase().includes(q) || g.content.toLowerCase().includes(q),
    );
    const matchedTokens = catalog.tokens.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.cssVariable.toLowerCase().includes(q) ||
        t.group.toLowerCase().includes(q) ||
        t.utilities.some((u) => u.toLowerCase().includes(q)),
    );
    if (matchedExports.length === 0 && matchedGuides.length === 0 && matchedTokens.length === 0) {
      return text(`No exports, guides or tokens matched "${query}".`);
    }
    const lines: string[] = [`Matches for "${query}":`];
    if (matchedExports.length > 0) {
      lines.push("", `## Exports (${matchedExports.length})`);
      for (const e of matchedExports.slice(0, limit)) {
        lines.push(`- \`${e.name}\`${e.selector ? ` (\`<${e.selector}>\`)` : ""} [${e.kind}, \`${e.entry}\`]`);
      }
    }
    if (matchedGuides.length > 0) {
      lines.push("", `## Guides (${matchedGuides.length})`);
      for (const g of matchedGuides.slice(0, limit)) {
        lines.push(`- \`${g.topic}\`: ${g.title}`);
      }
    }
    if (matchedTokens.length > 0) {
      lines.push("", `## Tokens (${matchedTokens.length})`);
      for (const t of matchedTokens.slice(0, limit)) {
        lines.push(
          `- \`${t.cssVariable}\` (${t.group || "token"}): light \`${t.light ?? ""}\`${t.dark ? `, dark \`${t.dark}\`` : ""}`,
        );
      }
    }
    return text(lines.join("\n"));
  },
);

// Expose all guides as MCP resources too (`fast-ui://guides/<topic>`).
for (const guide of catalog.guides) {
  server.registerResource(
    guide.topic,
    `fast-ui://guides/${guide.topic}`,
    { title: guide.title, description: `${catalog.package}: ${guide.title}`, mimeType: "text/markdown" },
    (uri) => ({
      contents: [{ uri: uri.href, mimeType: "text/markdown", text: `# ${guide.title}\n\n${guide.content}` }],
    }),
  );
}

try {
  await server.connect(new StdioServerTransport());
} catch (error) {
  console.error("fast-ui-angular MCP server failed to start:", error);
  process.exitCode = 1;
}
