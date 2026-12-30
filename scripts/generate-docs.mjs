// Generates docs/components.md, llms.txt, and llms-full.txt from mcp/catalog.json and docs/*.md.
//
//   node scripts/generate-docs.mjs          write the three generated files
//   node scripts/generate-docs.mjs --check  fail without writing if any file is out of date
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.join(import.meta.dirname, "..");
const CHECK = process.argv.includes("--check");
const read = (file) => readFileSync(path.join(ROOT, file), "utf8").replace(/\r\n/g, "\n");

const catalog = JSON.parse(read("mcp/catalog.json"));
const libPkg = JSON.parse(read("projects/fast-ui/package.json"));
const PACKAGE = catalog.package;
const REPOSITORY = libPkg.repository.url.replace(/^git\+/, "").replace(/\.git$/, "");
const HOMEPAGE = libPkg.homepage;
const onGitHub = (file) => `${REPOSITORY}/blob/master/${file}`;

/** All guides in docs/ in reading order, each paired with its one-line summary for llms.txt. */
const GUIDES = [
  [
    "getting-started",
    "Install, import styles.css and Inter font, configure provideFastUi and <fast-design-system-provider>; optional peers per entry.",
  ],
  ["ssr", "Angular SSR (@angular/ssr), hydration safety, zoneless change detection, and avoiding theme flash."],
  [
    "theming",
    "Brand colours (createTheme), fonts, dark mode, white-label tenants, CSP nonce, and apps running their own Tailwind CSS 4.",
  ],
  [
    "conventions",
    "Selectors (fast-*), class names (Fast*Component), model() two-way bindings, aria-label, className and no built-in text.",
  ],
  [
    "design-principles",
    "Angular CDK + Signals + Tailwind CSS 4 tokens, CVA variants, data-* states, presentation only and responsive behaviour.",
  ],
  [
    "customization",
    "Styling a component: theme, CSS variables, className + cn(), CVA variants, data-* states and composing.",
  ],
  ["icons", "Lucide icons, FastIconComponent (<fast-icon>), FAST_ICONS, and flipping directional icons in RTL."],
  [
    "typescript",
    "Signal input/model types, strictTemplates, exactOptionalPropertyTypes, typed Reactive Forms and token types.",
  ],
  [
    "forms",
    "Plain Signal fields (with Angular 22 Signal Forms [formField]) and 30 Reactive Forms & CVA fields in /forms and /pickers-forms.",
  ],
  [
    "dates-files-data",
    "Calendar, date range, date and time pickers, file upload, tables, trees, timelines and carousel.",
  ],
  ["charts", "The /charts entry: 6 pure SVG accessible charts with zero extra chart peer dependencies."],
  [
    "advanced-components",
    "Command palette, resizable panels, transfer list, cascader, tree select, mentions, tour, QR code and TipTap rich text editor.",
  ],
  ["signals", "The /signals entry: 29 zero-dependency, SSR-safe Angular Signal primitives and 2 template directives."],
  [
    "layout-and-navigation",
    "Stack, grid, container, app shell, side nav, menus, toolbars, tabs, breadcrumbs, accordion and stepper.",
  ],
  [
    "internationalization",
    "Translating labels, right to left (@angular/cdk/bidi), locales for numbers and dates, and fonts.",
  ],
  ["testing", "Testing Angular apps with Playwright locators and Vitest + Angular TestBed."],
  ["accessibility", "What is built in, how Light/Dark/RTL WCAG AA is verified, and honest limits."],
  ["browser-support", "Supported browsers (Tailwind CSS 4 floor), Angular 19–22 peer support and FESM2022 output."],
  [
    "architecture",
    "Repository structure, 16 granular APF sub-entries + root barrel, per-entry CSS, tree-shaking, build outputs and generated files.",
  ],
  [
    "faq",
    "Troubleshooting: missing styles, Tailwind tokens, SSR, zoneless, optional peer dependencies and tree-shaking.",
  ],
  [
    "ai-assistants",
    "The offline MCP server (@primecoderin/fast-ui-angular-mcp), SKILL.md, llms.txt and llms-full.txt.",
  ],
  ["releasing", "Semantic versioning rules and publish steps for maintainers."],
];

const guideSource = (topic) => read(`docs/${topic}.md`);
const titleOf = (markdown) => markdown.match(/^# (.+)\n/)?.[1].trim() ?? "";
const guideTitle = new Map(GUIDES.map(([topic]) => [topic, titleOf(guideSource(topic))]));

const oneLine = (text) => (text ?? "").replace(/\s+/g, " ").trim();
const firstSentence = (text) => {
  const flat = oneLine(text);
  const end = flat.search(/(?<!\be\.g|\bi\.e)\.(\s|$)/);
  return end === -1 ? flat : flat.slice(0, end + 1);
};
const cell = (text) => oneLine(text).replaceAll("|", "\\|");
const code = (text) => `\`${oneLine(text).replaceAll("`", "'").replaceAll("|", "\\|")}\``;

// ---------------------------------------------------------------- docs/components.md

const ENTRY_TITLES = {
  core: `Core foundation: \`${PACKAGE}/core\``,
  inputs: `Plain Signal inputs & choices: \`${PACKAGE}/inputs\``,
  pickers: `Date & time pickers: \`${PACKAGE}/pickers\``,
  overlays: `Modals, drawers, popups & menus: \`${PACKAGE}/overlays\``,
  data: `Data display, tables & admin utilities: \`${PACKAGE}/data\``,
  navigation: `Navigation & layout controls: \`${PACKAGE}/navigation\``,
  ai: `AI chat & reasoning primitives: \`${PACKAGE}/ai\``,
  directives: `Utility directives: \`${PACKAGE}/directives\``,
  "qr-code": `SVG QR code: \`${PACKAGE}/qr-code\``,
  forms: `Reactive Forms & CVA fields: \`${PACKAGE}/forms\``,
  "pickers-forms": `Date & time Reactive Forms fields: \`${PACKAGE}/pickers-forms\``,
  charts: `Pure SVG charts: \`${PACKAGE}/charts\``,
  editor: `Rich text editor: \`${PACKAGE}/editor\``,
  "editor-forms": `Rich text Reactive Forms field: \`${PACKAGE}/editor-forms\``,
  signals: `Angular Signal primitives: \`${PACKAGE}/signals\``,
  testing: `Angular CDK ComponentHarnesses: \`${PACKAGE}/testing\``,
};

const components = catalog.exports.filter((e) => e.kind === "component");
const signals = catalog.exports.filter((e) => e.kind === "signal");
const harnesses = catalog.exports.filter((e) => e.kind === "harness");
const servicesAndDirectives = catalog.exports.filter(
  (e) => e.kind === "service" || e.kind === "directive" || e.kind === "class",
);
const functionsAndConstants = catalog.exports.filter((e) => e.kind === "function" || e.kind === "constant");
const byName = (a, b) => a.name.localeCompare(b.name);

const membersTable = (members) => {
  if (!members || members.length === 0) return "This component takes no inputs.\n";
  const lines = ["| Binding | Kind | Type | Default | Description |", "| --- | --- | --- | --- | --- |"];
  for (const m of members) {
    const binding = m.kind === "model" ? `[(${m.name})]` : m.kind === "output" ? `(${m.name})` : `[${m.name}]`;
    lines.push(
      `| \`${binding}\`${m.required ? " *" : ""} | ${m.kind} | ${code(m.type)} | ${m.default ? code(m.default) : ""} | ${cell(m.description)} |`,
    );
  }
  return `${lines.join("\n")}\n`;
};

const slotsTable = (slots) => {
  if (!slots || slots.length === 0) return "";
  const lines = [
    "**Content projection slots**",
    "",
    "| Slot / Usage | Selector | Description |",
    "| --- | --- | --- |",
  ];
  for (const s of slots) {
    const usage = s.attribute ? code(s.attribute) : "`default`";
    lines.push(`| ${usage} | ${code(s.selector)} | ${cell(s.description)} |`);
  }
  return `\n${lines.join("\n")}\n`;
};

const componentSection = (c) =>
  [
    `### ${c.name}`,
    "",
    c.selector ? `Selector: \`<${c.selector}>\`` : "",
    "",
    oneLine(c.description) || "_Standalone Angular component._",
    "",
    `\`\`\`ts\n${c.import}\n\`\`\``,
    "",
    membersTable(c.members ?? []),
    slotsTable(c.slots ?? []),
  ]
    .filter((line, idx, arr) => !(line === "" && arr[idx - 1] === ""))
    .join("\n");

const componentsIndex = () => {
  const lines = [];
  for (const { entry } of catalog.entries) {
    const inEntry = components.filter((c) => c.entry === entry).toSorted(byName);
    if (inEntry.length === 0) continue;
    lines.push(
      `**${ENTRY_TITLES[entry]} (${inEntry.length})**`,
      "",
      inEntry.map((c) => `[${c.name}](#${c.name.toLowerCase()})`).join(" · "),
      "",
    );
  }
  return lines.join("\n");
};

const componentsReference = () => {
  const parts = [];
  for (const { entry } of catalog.entries) {
    const inEntry = components.filter((c) => c.entry === entry).toSorted(byName);
    if (inEntry.length === 0) continue;
    parts.push(`## ${ENTRY_TITLES[entry]}`, "");
    parts.push(...inEntry.map(componentSection));
  }
  return parts.join("\n");
};

const summaryTable = (items) =>
  [
    "| Export | Kind | Selector / Entry | What it is |",
    "| --- | --- | --- | --- |",
    ...items
      .toSorted((a, b) => a.entry.localeCompare(b.entry) || a.name.localeCompare(b.name))
      .map(
        (e) =>
          `| \`${e.name}\` | ${e.kind} | ${e.selector ? `\`<${e.selector}>\` (\`${e.entry}\`)` : `\`${e.entry}\``} | ${cell(firstSentence(e.description) || "—")} |`,
      ),
  ].join("\n");

const refNote = `A star (\`*\`) after a binding means it is required. \`[(name)]\` marks a two-way Angular \`model()\` binding (also usable as \`[name]\` + \`(nameChange)\`), \`[name]\` an \`input()\`, and \`(name)\` an \`output()\`. User-facing strings always arrive through inputs (see [Prop conventions](conventions.md)).`;

const componentsMd = `# Components & Signal Primitives

<!-- Generated by scripts/generate-docs.mjs (npm run docs) from the source's doc comments. Do not edit by hand. -->

\`${PACKAGE}\` ${catalog.version}: **${components.length} components**, **${signals.length} signal primitives**, and **${harnesses.length} CDK test harnesses** across ${catalog.entries.length} modular Angular Package Format entries. ${refNote}

${componentsIndex()}
${componentsReference()}
## Signal Primitives (\`${PACKAGE}/signals\` — ${signals.length} utilities)

${summaryTable(signals)}

## CDK Component Harnesses (\`${PACKAGE}/testing\` — ${harnesses.length} harnesses)

${summaryTable(harnesses)}

## Services & Directives

${summaryTable(servicesAndDirectives)}

## Functions & Constants

${summaryTable(functionsAndConstants)}

For exported TypeScript interfaces and live interactive lookups, use the [MCP server](ai-assistants.md) or browse the [Full Playground](${HOMEPAGE}#playground/all).
`;

// ---------------------------------------------------------------- llms.txt

const RULES = `- Install with \`ng add ${PACKAGE}\` (or \`npm install ${PACKAGE} @angular/cdk\`). Prefer granular APF sub-entries (\`${PACKAGE}/core\`, \`/inputs\`, \`/pickers\`, \`/overlays\`, \`/data\`, \`/navigation\`, \`/ai\`, \`/directives\`, \`/qr-code\`, \`/forms\`, \`/pickers-forms\`, \`/charts\`, \`/editor\`, \`/editor-forms\`, \`/signals\`, \`/testing\`) for fastest production builds and minimal bundle sizes, or use the convenience root barrel \`${PACKAGE}\`.
- Import \`${PACKAGE}/styles.css\` once in global \`styles.css\` (or \`${PACKAGE}/foundation.css\` when running strict Tailwind CSS 4, or \`${PACKAGE}/foundation-additive.css\` to preserve default Tailwind scales during gradual migration). Configure defaults with \`provideFastUi({ themeMode: "light", direction: "ltr", density: "comfortable" })\` (plus optional \`provideFastUiRouter(Router)\`, \`provideFastUiIcons(FAST_ICONS)\`, \`provideFastUiLocale(...)\`, \`provideFastUiLabels(...)\`, \`provideFastUiDensity(...)\`) and wrap the root template in \`<fast-design-system-provider>\`.
- For imperative modals and confirmations, inject \`FastDialogService\`, \`FastDrawerService\`, or \`FastConfirmService\` from \`${PACKAGE}/overlays\` (returning typed \`FastDialogRef<R>\` / \`Promise<boolean>\`).
- Every component is standalone, \`ChangeDetectionStrategy.OnPush\`, Signal-driven (\`input()\`, \`model()\`, \`output()\`), zoneless-ready, SSR-safe and tree-shakable (\`sideEffects: ["**/*.css"]\`) with zero runtime \`lucide\` or root \`date-fns\` barrel imports.
- Components hold no text of their own: pass translated strings through \`label\`, \`hint\`, \`errorMessage\`, \`title\`, \`labels\`, or global \`provideFastUiLabels(...)\`. Give icon-only controls an \`aria-label\`.
- Bindings follow \`[(value)]\`, \`[(checked)]\`, \`[(open)]\`, \`[(pressed)]\`, \`[className]\` and \`aria-label\`. Buttons emit \`(clicked)\`. Named projection slots use \`slot="..."\` (\`slot="trigger"\`, \`slot="actions"\`, \`slot="header"\`, \`slot="sidenav"\`).
- Style with design-token utilities (\`bg-primary\`, \`text-fg-secondary\`, \`border-line\`), never raw hex values or Tailwind's default palette (\`bg-red-500\`, \`text-lg\`) unless using \`foundation-additive.css\`.
- Never invent selectors or inputs: check \`docs/components.md\` or call the MCP server's \`get_export\`.`;

const llmsTxt = `# ${PACKAGE}

> Accessible Angular 19–22 design system on Angular CDK, Angular Signals and Tailwind CSS 4: ${catalog.tokens.length} design tokens (light, dark, RTL, density modes, runtime tenant branding), ${components.length} standalone components, ${signals.length} SSR-safe signal primitives, and ${harnesses.length} CDK test harnesses across ${catalog.entries.length} granular APF entries. Version ${catalog.version}.

Things to know before writing code with it:

${RULES}

These files are plain Markdown and ship inside the npm package (\`node_modules/${PACKAGE}/llms.txt\`, with all guides under \`docs/\`). \`llms-full.txt\` combines every guide, all ${catalog.tokens.length} tokens and the full component reference into one file.

## Guides

${GUIDES.map(([topic, description]) => `- [${guideTitle.get(topic)}](docs/${topic}.md): ${description}`).join("\n")}

## Reference

- [Website](${HOMEPAGE}): package overview, features and live preview.
- [Full ${components.length}-Component Playground](${HOMEPAGE}#playground/all): every component and signal running live in Light, Dark, RTL and custom tenant themes.
- [Components & Signal Primitives](docs/components.md): every component with its selector, import and inputs/models/outputs.
- [Everything in one file](llms-full.txt): all guides, tokens and component reference combined.

## Optional

- [MCP server](${onGitHub("mcp/README.md")}): offline stdio MCP server (\`@primecoderin/fast-ui-angular-mcp\`) for looking up selectors, inputs, signals, tokens and guides on demand.
- [Changelog](CHANGELOG.md): what changed in each version.
- [Roadmap](${onGitHub("ROADMAP.md")}): what is planned next.
- [Contributing](${onGitHub("CONTRIBUTING.md")}): developing the repository itself.
`;

// ---------------------------------------------------------------- llms-full.txt

const inline = (markdown) =>
  markdown
    .replace(/\[([^\]]+)\]\(components\.md(?:#[a-z0-9-]+)?\)/g, "$1 (the Components reference below)")
    .replace(/\[([^\]]+)\]\(([a-z-]+)\.md(?:#[a-z0-9-]+)?\)/g, (_match, text, topic) =>
      guideTitle.has(topic) ? `${text} (the "${guideTitle.get(topic)}" section)` : text,
    )
    .replace(/\[([^\]]+)\]\(\.\.\/[^)]+\)/g, "$1");

const tokenLines = catalog.tokens.map(
  (t) =>
    `- \`${t.cssVariable}\` (${t.group || "token"})${t.utilities?.length ? `: ${t.utilities.join(", ")}` : ""}${t.light ? `. Light \`${t.light}\`${t.dark ? `, dark \`${t.dark}\`` : ""}${t.rtl ? `, RTL \`${t.rtl}\`` : ""}` : ""}`,
);

const llmsFull = `# ${PACKAGE} ${catalog.version}: full documentation

> Accessible Angular 19–22 design system on Angular CDK, Signals and Tailwind CSS 4. This file holds all ${GUIDES.length} guides, all ${catalog.tokens.length} design tokens and the complete ${components.length}-component / ${signals.length}-signal reference in one document.

${RULES}

${GUIDES.map(([topic]) => inline(guideSource(topic).trim())).join("\n\n---\n\n")}

---

# Design tokens (${catalog.tokens.length})

The CSS custom properties configurable through \`createTheme\` and the Tailwind CSS 4 utilities that read them.

${tokenLines.join("\n")}

---

# Components & Signal Primitives reference

${refNote.replace("(see [Prop conventions](conventions.md))", '(see the "Prop conventions" section)')}

${componentsReference()}
## Signal Primitives (${signals.length})

${summaryTable(signals)}

## CDK Component Harnesses (${harnesses.length})

${summaryTable(harnesses)}

## Services & Directives

${summaryTable(servicesAndDirectives)}

## Functions & Constants

${summaryTable(functionsAndConstants)}
`;

// ---------------------------------------------------------------- write or check

mkdirSync(path.join(ROOT, "docs"), { recursive: true });
const FILES = [
  ["docs/components.md", componentsMd],
  ["llms.txt", llmsTxt],
  ["llms-full.txt", llmsFull],
];

let stale = 0;
for (const [file, content] of FILES) {
  const text = `${content.trim()}\n`;
  const target = path.join(ROOT, file);
  if (CHECK) {
    if (!existsSync(target) || readFileSync(target, "utf8").replace(/\r\n/g, "\n") !== text) {
      console.error(`${file} is out of date: run \`npm run docs\``);
      stale++;
    }
  } else {
    writeFileSync(target, text);
    console.log(`${file}: ${Math.round(text.length / 1024)} KB`);
  }
}
if (stale > 0) process.exit(1);
