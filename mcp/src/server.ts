#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import type { Catalog } from "./catalog.js";

const catalog = JSON.parse(readFileSync(new URL("../catalog.json", import.meta.url), "utf8")) as Catalog;

const server = new McpServer({
  name: "fast-ui-angular",
  title: `${catalog.package} docs`,
  version: catalog.version,
});

const text = (body: string) => ({ content: [{ type: "text" as const, text: body }] });
const READ_ONLY = { readOnlyHint: true, openWorldHint: false } as const;

server.registerTool(
  "get_overview",
  {
    title: "Overview and setup",
    description: `Overview, install steps, and 6 entries for ${catalog.package}.`,
    annotations: READ_ONLY,
  },
  () =>
    text(
      [
        `# ${catalog.package} ${catalog.version}`,
        "",
        "Accessible Angular 19-22 Standalone + Signals + CDK + Tailwind CSS 4 design system.",
        "",
        "## Install",
        "```bash",
        `npm install ${catalog.package} @angular/cdk`,
        "```",
        "",
        "## Entries",
        ...catalog.entries.map((e) => `- \`${e.importPath}\` (${e.entry})`),
        "",
        `Exports: ${catalog.exports.length} total (${catalog.exports.filter((e) => e.kind === "component").length} components), ${catalog.tokens.length} design tokens.`,
      ].join("\n"),
    ),
);

server.registerTool(
  "list_exports",
  {
    title: "List exports",
    description: "List components, signals, services, directives, functions, or types by entry or kind.",
    inputSchema: {
      kind: z.enum(["component", "directive", "service", "signal", "function", "type", "constant"]).optional(),
      entry: z.enum(["main", "forms", "charts", "editor", "editor-forms", "signals"]).optional(),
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
    title: "Get export details",
    description: "Look up import statement, selector, and source path for an export.",
    inputSchema: { name: z.string().min(1) },
    annotations: READ_ONLY,
  },
  ({ name }) => {
    const match = catalog.exports.find((e) => e.name.toLowerCase() === name.trim().toLowerCase());
    if (!match) return text(`No export named "${name}" found.`);
    return text(
      [
        `# ${match.name} (${match.kind})`,
        "",
        "```ts",
        match.import,
        "```",
        match.selector ? `\nSelector: \`<${match.selector}>\`` : "",
        match.description ? `\n${match.description}` : "",
        `\nSource: \`${match.source}\``,
      ].join("\n"),
    );
  },
);

server.registerTool(
  "list_tokens",
  {
    title: "List design tokens",
    description: "List --fast-* CSS tokens with light and dark values.",
    inputSchema: { query: z.string().optional() },
    annotations: READ_ONLY,
  },
  ({ query }) => {
    const q = query?.toLowerCase();
    const items = catalog.tokens.filter((t) => !q || t.name.includes(q));
    return text(
      [
        `${items.length} tokens:`,
        "",
        "| Token | Light | Dark |",
        "| --- | --- | --- |",
        ...items.map((t) => `| \`${t.cssVariable}\` | \`${t.light ?? ""}\` | \`${t.dark ?? "same"}\` |`),
      ].join("\n"),
    );
  },
);

server.registerTool(
  "search_docs",
  {
    title: "Search exports and tokens",
    description: "Keyword search across all components, signals, services, directives, and --fast-* design tokens.",
    inputSchema: { query: z.string().min(1) },
    annotations: READ_ONLY,
  },
  ({ query }) => {
    const q = query.trim().toLowerCase();
    const matchedExports = catalog.exports.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        (e.selector?.toLowerCase().includes(q) ?? false) ||
        e.description.toLowerCase().includes(q),
    );
    const matchedTokens = catalog.tokens.filter(
      (t) => t.name.toLowerCase().includes(q) || t.cssVariable.toLowerCase().includes(q),
    );
    if (matchedExports.length === 0 && matchedTokens.length === 0) {
      return text(`No exports or tokens matched "${query}".`);
    }
    const lines: string[] = [`Matches for "${query}":`];
    if (matchedExports.length > 0) {
      lines.push("", `## Exports (${matchedExports.length})`);
      for (const e of matchedExports.slice(0, 25)) {
        lines.push(`- \`${e.name}\`${e.selector ? ` (\`<${e.selector}>\`)` : ""} [${e.kind}, \`${e.entry}\`]`);
      }
    }
    if (matchedTokens.length > 0) {
      lines.push("", `## Tokens (${matchedTokens.length})`);
      for (const t of matchedTokens.slice(0, 25)) {
        lines.push(`- \`${t.cssVariable}\`: light \`${t.light ?? ""}\`${t.dark ? `, dark \`${t.dark}\`` : ""}`);
      }
    }
    return text(lines.join("\n"));
  },
);

try {
  await server.connect(new StdioServerTransport());
} catch (error) {
  console.error("fast-ui-angular MCP server failed to start:", error);
  process.exitCode = 1;
}
