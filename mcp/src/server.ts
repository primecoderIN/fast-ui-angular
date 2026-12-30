#!/usr/bin/env node
// Offline MCP documentation server for @primecoderin/fast-ui-angular over stdio.
// Serves all exports (selectors, Signal inputs/models/outputs), 161 --fast-* tokens, and 22 guides
// generated from source into mcp/catalog.json. stdout is reserved for MCP protocol traffic.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import type { Catalog, ExportDoc, GuideDoc } from "./catalog.js";

type InitClient = "vscode" | "cursor" | "claude" | "codex";

const ALL_INIT_CLIENTS: readonly InitClient[] = ["vscode", "cursor", "claude", "codex"];
const MCP_PACKAGE = "@primecoderin/fast-ui-angular-mcp";

function writeJsonServerConfig(
  filePath: string,
  rootKey: "servers" | "mcpServers",
  entry: Record<string, unknown>,
  dryRun: boolean,
): "created" | "updated" | "unchanged" {
  let existing: Record<string, unknown> = {};
  const existed = existsSync(filePath);
  if (existed) {
    const raw = readFileSync(filePath, "utf8").trim();
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
        throw new Error(`Expected JSON object in ${filePath}`);
      }
      existing = parsed as Record<string, unknown>;
    }
  }
  const bucket =
    typeof existing[rootKey] === "object" && existing[rootKey] !== null && !Array.isArray(existing[rootKey])
      ? { ...(existing[rootKey] as Record<string, unknown>) }
      : {};
  const prevSerialized = JSON.stringify(bucket["fast-ui-angular"] ?? null);
  const nextSerialized = JSON.stringify(entry);
  if (existed && prevSerialized === nextSerialized) return "unchanged";

  bucket["fast-ui-angular"] = entry;
  const nextDoc = { ...existing, [rootKey]: bucket };
  if (!dryRun) {
    mkdirSync(path.dirname(filePath), { recursive: true });
    writeFileSync(filePath, `${JSON.stringify(nextDoc, null, 2)}\n`, "utf8");
  }
  return existed ? "updated" : "created";
}

function writeCodexTomlConfig(filePath: string, dryRun: boolean): "created" | "updated" | "unchanged" {
  const block = ["[mcp_servers.fast-ui-angular]", 'command = "npx"', `args = ["-y", "${MCP_PACKAGE}"]`].join("\n");
  const existed = existsSync(filePath);
  const current = existed ? readFileSync(filePath, "utf8") : "";
  if (/^\[mcp_servers\.["']?fast-ui-angular["']?\]/m.test(current)) return "unchanged";
  const sep = current.length === 0 ? "" : current.endsWith("\n\n") ? "" : current.endsWith("\n") ? "\n" : "\n\n";
  if (!dryRun) {
    mkdirSync(path.dirname(filePath), { recursive: true });
    writeFileSync(filePath, `${current}${sep}${block}\n`, "utf8");
  }
  return existed ? "updated" : "created";
}

function runInitCli(args: readonly string[]): number {
  let clientArg = "";
  let targetDir = process.cwd();
  let dryRun = false;

  for (let i = 0; i < args.length; i++) {
    const token = args[i] ?? "";
    if (token === "--help" || token === "-h") {
      console.log(
        [
          `Usage: npx ${MCP_PACKAGE} init --client <vscode|cursor|claude|codex|all> [--dir <path>] [--dry-run]`,
          "",
          "Writes idempotent MCP client configuration for @primecoderin/fast-ui-angular-mcp:",
          "  vscode  -> .vscode/mcp.json",
          "  cursor  -> .cursor/mcp.json",
          "  claude  -> .mcp.json",
          "  codex   -> .codex/config.toml",
          "  all     -> all four clients",
        ].join("\n"),
      );
      return 0;
    }
    if (token === "--client" || token === "-c") {
      clientArg = (args[++i] ?? "").trim().toLowerCase();
    } else if (token.startsWith("--client=")) {
      clientArg = token.slice("--client=".length).trim().toLowerCase();
    } else if (token === "--dir" || token === "-d") {
      targetDir = path.resolve(args[++i] ?? process.cwd());
    } else if (token.startsWith("--dir=")) {
      targetDir = path.resolve(token.slice("--dir=".length));
    } else if (token === "--dry-run") {
      dryRun = true;
    }
  }

  const selected: InitClient[] =
    clientArg === "all"
      ? [...ALL_INIT_CLIENTS]
      : ALL_INIT_CLIENTS.includes(clientArg as InitClient)
        ? [clientArg as InitClient]
        : [];

  if (selected.length === 0) {
    console.error(
      `Missing or unsupported --client "${clientArg}". Use: vscode, cursor, claude, codex, or all.\nExample: npx ${MCP_PACKAGE} init --client vscode`,
    );
    return 1;
  }

  for (const client of selected) {
    let targetPath: string;
    let status: "created" | "updated" | "unchanged";
    if (client === "vscode") {
      targetPath = path.join(targetDir, ".vscode", "mcp.json");
      status = writeJsonServerConfig(
        targetPath,
        "servers",
        { type: "stdio", command: "npx", args: ["-y", MCP_PACKAGE] },
        dryRun,
      );
    } else if (client === "cursor") {
      targetPath = path.join(targetDir, ".cursor", "mcp.json");
      status = writeJsonServerConfig(targetPath, "mcpServers", { command: "npx", args: ["-y", MCP_PACKAGE] }, dryRun);
    } else if (client === "claude") {
      targetPath = path.join(targetDir, ".mcp.json");
      status = writeJsonServerConfig(
        targetPath,
        "mcpServers",
        { type: "stdio", command: "npx", args: ["-y", MCP_PACKAGE] },
        dryRun,
      );
    } else {
      targetPath = path.join(targetDir, ".codex", "config.toml");
      status = writeCodexTomlConfig(targetPath, dryRun);
    }
    const rel = path.relative(targetDir, targetPath) || targetPath;
    console.log(`[${dryRun ? "dry-run:" : ""}${status}] ${client} -> ${rel}`);
  }
  return 0;
}

if (process.argv[2] === "init") {
  process.exit(runInitCli(process.argv.slice(3)));
}
if (process.argv[2] === "--help" || process.argv[2] === "-h") {
  console.log(
    [
      `${MCP_PACKAGE} — Offline MCP docs & template validation server for @primecoderin/fast-ui-angular`,
      "",
      "Commands:",
      `  npx ${MCP_PACKAGE}                               Start stdio MCP server (default)`,
      `  npx ${MCP_PACKAGE} init --client <client>        Write MCP config for vscode | cursor | claude | codex | all`,
    ].join("\n"),
  );
  process.exit(0);
}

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
      "Start with get_overview. Before using a component, call get_export or get_example to check its exact selector, Signal inputs/models/outputs, and real template examples.",
      "Before finalizing generated Angular templates, call validate_usage to verify every <fast-*> selector and binding against the real catalog.",
      "For colours, radii, shadows and typography use --fast-* token utilities from list_tokens, never raw colours or default Tailwind scales.",
      "Setup, SSR/zoneless, theming, CSP nonce, Reactive Forms, Signal Forms, Signals, charts, i18n/RTL and testing: list_guides, get_guide.",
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

const MAIN_DOMAIN_ENTRIES = new Set([
  "core",
  "inputs",
  "pickers",
  "overlays",
  "data",
  "navigation",
  "ai",
  "directives",
  "qr-code",
]);

const ENTRY_ENUM = [
  "main",
  "core",
  "inputs",
  "pickers",
  "overlays",
  "data",
  "navigation",
  "ai",
  "directives",
  "qr-code",
  "forms",
  "pickers-forms",
  "charts",
  "editor",
  "editor-forms",
  "signals",
  "testing",
] as const;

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

  if (match.slots && match.slots.length > 0) {
    lines.push(
      "",
      "## Content Projection Slots",
      "",
      "| Slot / Usage | Selector | Description |",
      "| --- | --- | --- |",
    );
    for (const s of match.slots) {
      const usage = s.attribute ? `\`${cell(s.attribute)}\`` : "`default` (body)";
      lines.push(`| ${usage} | \`${cell(s.selector)}\` | ${cell(s.description)} |`);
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
    description: `Overview, install steps, ${catalog.entries.length} granular APF entries, and tool usage for ${catalog.package}. Call this first.`,
    annotations: READ_ONLY,
  },
  () =>
    text(
      [
        `# ${catalog.package} ${catalog.version}`,
        "",
        "Accessible Angular 19–22 Standalone + Signals + CDK + Tailwind CSS 4 design system (zoneless & SSR-ready, tree-shakable FESM2022, zero runtime `lucide` barrel imports).",
        "",
        "## Install",
        "```bash",
        `ng add ${catalog.package}`,
        "# or manually:",
        `npm install ${catalog.package} @angular/cdk`,
        "```",
        "",
        "## Quick setup",
        `1. Import \`${catalog.package}/styles.css\` once in global \`styles.css\` (or \`foundation.css\` for strict Tailwind 4, or \`foundation-additive.css\` to keep Tailwind's default palette during gradual migration).`,
        "2. Add `provideFastUi({ themeMode: 'light', direction: 'ltr', density: 'comfortable' })` in `app.config.ts` (plus optional `provideFastUiRouter(Router)`, `provideFastUiIcons(FAST_ICONS)`, `provideFastUiLocale(...)`, and `provideFastUiLabels(...)`).",
        "3. Wrap your root template in `<fast-design-system-provider>`.",
        "",
        "## Entries (prefer granular sub-entries for fastest builds & minimal bundles)",
        ...catalog.entries.map((e) => `- \`${e.importPath}\` (\`${e.entry}\`)`),
        `- \`${catalog.package}\` (convenience root barrel re-exporting core, inputs, pickers, overlays, data, navigation, ai, directives, and qr-code)`,
        "",
        `Catalog: ${catalog.exports.length} exports (${catalog.exports.filter((e) => e.kind === "component").length} components, ${catalog.exports.filter((e) => e.kind === "directive").length} directives, ${catalog.exports.filter((e) => e.kind === "signal").length} signal primitives, ${catalog.exports.filter((e) => e.kind === "harness").length} CDK test harnesses), ${catalog.tokens.length} design tokens, ${catalog.guides.length} guides.`,
        "",
        "Use `get_export` for exact sub-entry imports, selectors, inputs/models/outputs, and projection slots; `get_example` for Storybook template snippets; `list_tokens` for design-token utilities; and `list_guides` / `get_guide` for full guides.",
      ].join("\n"),
    ),
);

server.registerTool(
  "list_exports",
  {
    title: "List exports",
    description:
      "List components, signals, services, directives, harnesses, functions, types or constants by granular APF sub-entry (or 'main' for all root-re-exported domain entries) or kind.",
    inputSchema: {
      kind: z
        .enum(["component", "directive", "service", "signal", "harness", "function", "type", "constant"])
        .optional(),
      entry: z.enum(ENTRY_ENUM).optional(),
    },
    annotations: READ_ONLY,
  },
  ({ kind, entry }) => {
    const items = catalog.exports.filter((e) => {
      if (kind && e.kind !== kind) return false;
      if (!entry) return true;
      if (entry === "main") return MAIN_DOMAIN_ENTRIES.has(e.entry);
      return e.entry === entry;
    });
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
    const q = name.trim().replace(/^<|>$/g, "").toLowerCase();
    const match =
      catalog.exports.find((e) => e.name.toLowerCase() === q) ??
      catalog.exports.find((e) => e.selector?.toLowerCase() === q) ??
      catalog.exports.find((e) => e.selector?.split(",").some((part) => part.trim().toLowerCase() === q));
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

const componentBySelector = new Map<string, ExportDoc>();
for (const item of catalog.exports) {
  if (item.kind === "component" && item.selector) {
    for (const part of item.selector.split(",")) {
      const sel = part.trim().toLowerCase();
      if (sel.startsWith("fast-")) componentBySelector.set(sel, item);
    }
  }
}

const directiveInputs = new Set<string>();
const directiveOutputs = new Set<string>();
for (const item of catalog.exports) {
  if (item.kind === "directive") {
    for (const m of item.members ?? []) {
      if (m.kind === "input" || m.kind === "model") directiveInputs.add(m.name);
      if (m.kind === "output") directiveOutputs.add(m.name);
      if (m.kind === "model") directiveOutputs.add(`${m.name}Change`);
    }
  }
}

const STANDARD_BINDINGS = new Set([
  "id",
  "name",
  "class",
  "style",
  "title",
  "role",
  "slot",
  "dir",
  "lang",
  "hidden",
  "tabindex",
  "tabIndex",
  "autofocus",
  "formControl",
  "formControlName",
  "ngModel",
  "field",
  "formField",
  "routerLink",
  "routerLinkActive",
  "routerLinkActiveOptions",
  "queryParams",
  "fragment",
  "actions",
  "click",
  "keydown",
  "keyup",
  "focus",
  "blur",
  "mouseenter",
  "mouseleave",
  "pointerdown",
  "pointerup",
  "input",
  "change",
]);

const LEGACY_SUGGESTIONS: Readonly<Record<string, string>> = {
  isLoading: "loading",
  readOnly: "readonly",
  isDisabled: "disabled",
  isRequired: "required",
  ariaLabel: "aria-label",
  ariaLabelledBy: "aria-labelledby",
  ariaDescribedBy: "aria-describedby",
  ariaInvalid: "invalid",
};

const scanFastTags = (code: string): { tag: string; attrsRaw: string }[] => {
  const tags: { tag: string; attrsRaw: string }[] = [];
  const openRe = /<(fast-[a-z0-9-]+)(?=[\s/>])/gi;
  let m: RegExpExecArray | null;
  while ((m = openRe.exec(code)) !== null) {
    const tag = (m[1] ?? "").toLowerCase();
    let i = openRe.lastIndex;
    let quote: '"' | "'" | null = null;
    while (i < code.length) {
      const ch = code[i]!;
      if (quote) {
        if (ch === "\\" && i + 1 < code.length) {
          i += 2;
          continue;
        }
        if (ch === quote) quote = null;
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === ">") {
        break;
      }
      i += 1;
    }
    let end = i;
    if (end > openRe.lastIndex && code[end - 1] === "/") end -= 1;
    tags.push({ tag, attrsRaw: code.slice(openRe.lastIndex, end) });
    openRe.lastIndex = Math.min(code.length, i + 1);
  }
  return tags;
};

const validateTemplateMarkup = (code: string): string => {
  const issues: string[] = [];
  const checkedTags: string[] = [];

  for (const { tag, attrsRaw } of scanFastTags(code)) {
    const comp = componentBySelector.get(tag);
    if (!comp) {
      const candidates = [...componentBySelector.keys()]
        .filter((s) => s.includes(tag.replace(/^fast-/, "").split("-")[0] ?? ""))
        .slice(0, 5);
      issues.push(
        `ERROR: Unknown component selector \`<${tag}>\`.${candidates.length ? ` Did you mean: ${candidates.map((c) => `\`<${c}>\``).join(", ")}?` : ""}`,
      );
      continue;
    }
    checkedTags.push(tag);
    const members = comp.members ?? [];
    const inputNames = new Set(members.filter((m) => m.kind === "input" || m.kind === "model").map((m) => m.name));
    const modelNames = new Set(members.filter((m) => m.kind === "model").map((m) => m.name));
    const outputNames = new Set([
      ...members.filter((m) => m.kind === "output").map((m) => m.name),
      ...members.filter((m) => m.kind === "model").map((m) => `${m.name}Change`),
    ]);
    const requiredInputs = members.filter((m) => m.required).map((m) => m.name);

    const presentBindings = new Set<string>();
    const attrRe =
      /([#*@][a-zA-Z0-9_.-]+|\[\([a-zA-Z0-9_-]+\)\]|\[[a-zA-Z0-9_.:-]+\]|\([a-zA-Z0-9_.-]+\)|[a-zA-Z0-9_:-]+)(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?/g;
    let am: RegExpExecArray | null;
    while ((am = attrRe.exec(attrsRaw)) !== null) {
      const token = am[1] ?? "";
      if (!token || token.startsWith("#") || token.startsWith("*") || token.startsWith("@")) continue;

      if (token.startsWith("[(") && token.endsWith(")]")) {
        const name = token.slice(2, -2);
        presentBindings.add(name);
        if (!STANDARD_BINDINGS.has(name) && !modelNames.has(name)) {
          const hint = inputNames.has(name)
            ? ` \`${name}\` is a one-way input, not a two-way model — use \`[${name}]\`.`
            : "";
          issues.push(`ERROR on \`<${tag}>\`: Invalid two-way binding \`[(${name})]\`.${hint}`);
        }
      } else if (token.startsWith("[") && token.endsWith("]")) {
        const name = token.slice(1, -1);
        if (
          name.startsWith("attr.") ||
          name.startsWith("class.") ||
          name.startsWith("style.") ||
          name.startsWith("fast") ||
          directiveInputs.has(name)
        ) {
          continue;
        }
        presentBindings.add(name);
        if (!STANDARD_BINDINGS.has(name) && !inputNames.has(name)) {
          const fix = LEGACY_SUGGESTIONS[name];
          issues.push(
            `ERROR on \`<${tag}>\`: Unknown input \`[${name}]\`.${fix && inputNames.has(fix) ? ` Use \`[${fix}]\` instead.` : ""}`,
          );
        }
      } else if (token.startsWith("(") && token.endsWith(")")) {
        const name = token.slice(1, -1);
        const baseEvent = name.split(".")[0] ?? name;
        if (name.startsWith("fast") || directiveOutputs.has(name)) continue;
        if (!STANDARD_BINDINGS.has(baseEvent) && !outputNames.has(name)) {
          issues.push(
            `ERROR on \`<${tag}>\`: Unknown output \`(${name})\`. Valid outputs: ${[...outputNames].map((o) => `\`(${o})\``).join(", ") || "none"}.`,
          );
        }
      } else {
        if (token.startsWith("aria-") || token.startsWith("data-") || token.startsWith("fast")) continue;
        if (directiveInputs.has(token)) continue;
        presentBindings.add(token);
        if (!STANDARD_BINDINGS.has(token) && !inputNames.has(token)) {
          const fix = LEGACY_SUGGESTIONS[token];
          issues.push(
            `WARN on \`<${tag}>\`: Attribute \`${token}\` is not a declared input.${fix && inputNames.has(fix) ? ` Use \`${fix}\` instead.` : ""}`,
          );
        }
      }
    }

    for (const req of requiredInputs) {
      if (!presentBindings.has(req)) {
        issues.push(`ERROR on \`<${tag}>\`: Missing required input \`[${req}]\`.`);
      }
    }
  }

  if (checkedTags.length === 0 && issues.length === 0) {
    return "No `<fast-*>` tags found in the supplied template snippet.";
  }
  if (issues.length === 0) {
    return `VALID: Checked ${checkedTags.length} component tag(s) (${[...new Set(checkedTags)].map((t) => `\`<${t}>\``).join(", ")}) — all selectors, required inputs, models, and outputs match ${catalog.package}@${catalog.version}.`;
  }
  return [
    `Found ${issues.length} issue(s) across ${checkedTags.length} tag(s):`,
    "",
    ...issues.map((i) => `- ${i}`),
  ].join("\n");
};

server.registerTool(
  "get_example",
  {
    title: "Get component code examples",
    description:
      "Return real Storybook-backed Angular import and template examples for a component name or <fast-*> selector.",
    inputSchema: { name: z.string().min(1) },
    annotations: READ_ONLY,
  },
  ({ name }) => {
    const q = name.trim().toLowerCase().replace(/^<|>$/g, "");
    const match =
      catalog.exports.find((e) => e.name.toLowerCase() === q) ??
      catalog.exports.find((e) =>
        e.selector
          ?.toLowerCase()
          .split(",")
          .some((s) => s.trim() === q),
      );
    if (!match) return text(`No component named "${name}" found.`);
    const examples = match.examples ?? [];
    if (examples.length === 0) {
      return text(
        [
          `# ${match.name} Example`,
          "",
          "```ts",
          match.import,
          "```",
          "",
          match.selector
            ? `\`\`\`html\n<${match.selector.split(",")[0]?.trim()} />\n\`\`\``
            : "No template example available.",
        ].join("\n"),
      );
    }
    const lines = [`# ${match.name} Examples`, "", "```ts", match.import, "```"];
    for (const ex of examples) {
      lines.push("", `## ${ex.title} (\`${ex.source}\`)`, "", "```html", ex.template, "```");
    }
    return text(lines.join("\n"));
  },
);

server.registerTool(
  "validate_usage",
  {
    title: "Validate Angular template usage",
    description:
      "Validate supplied Angular HTML template markup containing <fast-*> tags against the real component catalog (selectors, required inputs, models, outputs, and legacy prop names).",
    inputSchema: { code: z.string().min(1) },
    annotations: READ_ONLY,
  },
  ({ code }) => text(validateTemplateMarkup(code)),
);

// Expose all guides, components, and the catalog index as MCP resources.
server.registerResource(
  "catalog-index",
  "fast-ui://index.json",
  {
    title: `${catalog.package} catalog index`,
    description: "Structured summary of all entries, components, directives, services, signals, harnesses, and guides.",
    mimeType: "application/json",
  },
  (uri) => ({
    contents: [
      {
        uri: uri.href,
        mimeType: "application/json",
        text: JSON.stringify(
          {
            package: catalog.package,
            version: catalog.version,
            entries: catalog.entries,
            counts: {
              exports: catalog.exports.length,
              components: catalog.exports.filter((e) => e.kind === "component").length,
              directives: catalog.exports.filter((e) => e.kind === "directive").length,
              services: catalog.exports.filter((e) => e.kind === "service").length,
              signals: catalog.exports.filter((e) => e.kind === "signal").length,
              harnesses: catalog.exports.filter((e) => e.kind === "harness").length,
              tokens: catalog.tokens.length,
              guides: catalog.guides.length,
            },
          },
          null,
          2,
        ),
      },
    ],
  }),
);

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

for (const [sel, comp] of componentBySelector.entries()) {
  server.registerResource(
    sel,
    `fast-ui://components/${sel}`,
    { title: comp.name, description: comp.description || `${comp.name} (<${sel}>)`, mimeType: "text/markdown" },
    (uri) => ({
      contents: [{ uri: uri.href, mimeType: "text/markdown", text: formatExport(comp) }],
    }),
  );
}

// Built-in workflow prompts for AI coding assistants.
server.registerPrompt(
  "use_component",
  {
    title: "Use a fast-ui-angular component",
    description: "Look up a component's exact Signal API and Storybook examples, then write idiomatic Angular code.",
    argsSchema: { component: z.string().min(1).describe("Component name or <fast-*> selector") },
  },
  ({ component }) => ({
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: `Look up "${component}" with get_export and get_example, then write a standalone Angular component using only verified selectors, Signal bindings, and --fast-* token utilities. Validate the template with validate_usage before answering.`,
        },
      },
    ],
  }),
);

server.registerPrompt(
  "build_form",
  {
    title: "Build an accessible Angular form",
    description: "Build a validated form using Angular 22 Signal Forms or @primecoderin/fast-ui-angular/forms.",
    argsSchema: { description: z.string().min(1).describe("Fields and validation rules to build") },
  },
  ({ description }) => ({
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: `Read get_guide("forms") and list_exports(entry="forms"), then build an accessible Angular form for: ${description}. Use canonical readonly/loading/required inputs, zero hard-coded unlocalized strings where labels are configurable, and verify the template with validate_usage.`,
        },
      },
    ],
  }),
);

server.registerPrompt(
  "theme_app",
  {
    title: "Configure multi-tenant theming and dark mode",
    description: "Set up provideFastUi, createTheme, applyTenantBranding, and CSP nonce safely.",
    argsSchema: { requirements: z.string().optional().describe("Brand colors, dark mode, RTL, or CSP requirements") },
  },
  ({ requirements }) => ({
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: `Read get_guide("theming") and list_tokens(group="tones"), then implement runtime theming and dark mode for: ${requirements ?? "light/dark/RTL with custom primary brand color"}.`,
        },
      },
    ],
  }),
);

server.registerPrompt(
  "audit_usage",
  {
    title: "Audit Angular template for fast-ui-angular issues",
    description: "Validate an Angular template's <fast-*> tags, bindings, tokens, and accessibility.",
    argsSchema: { template: z.string().min(1).describe("Angular HTML template snippet to audit") },
  },
  ({ template }) => ({
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: `Run validate_usage on the following template, check any token classes with list_tokens, and list concrete fixes:\n\n\`\`\`html\n${template}\n\`\`\``,
        },
      },
    ],
  }),
);

try {
  await server.connect(new StdioServerTransport());
} catch (error) {
  console.error("fast-ui-angular MCP server failed to start:", error);
  process.exitCode = 1;
}
