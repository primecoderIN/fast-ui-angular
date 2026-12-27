// Writes mcp/catalog.json from all 6 Angular entry points, tokens.css, theme.css, and docs/*.md.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";

const ROOT = path.join(import.meta.dirname, "..");
const read = (rel) => readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");
const libPkg = JSON.parse(read("projects/fast-ui/package.json"));
const PACKAGE = libPkg.name;

const ENTRIES = [
  { entry: "main", file: "projects/fast-ui/src/public-api.ts", importPath: PACKAGE },
  { entry: "forms", file: "projects/fast-ui/forms/public-api.ts", importPath: `${PACKAGE}/forms` },
  { entry: "charts", file: "projects/fast-ui/charts/public-api.ts", importPath: `${PACKAGE}/charts` },
  { entry: "editor", file: "projects/fast-ui/editor/public-api.ts", importPath: `${PACKAGE}/editor` },
  { entry: "editor-forms", file: "projects/fast-ui/editor-forms/public-api.ts", importPath: `${PACKAGE}/editor-forms` },
  { entry: "signals", file: "projects/fast-ui/signals/public-api.ts", importPath: `${PACKAGE}/signals` },
  { entry: "testing", file: "projects/fast-ui/testing/public-api.ts", importPath: `${PACKAGE}/testing` },
];

export const DOC_TOPICS = [
  "getting-started",
  "ssr",
  "theming",
  "conventions",
  "design-principles",
  "customization",
  "icons",
  "typescript",
  "forms",
  "dates-files-data",
  "charts",
  "advanced-components",
  "signals",
  "layout-and-navigation",
  "internationalization",
  "testing",
  "accessibility",
  "browser-support",
  "architecture",
  "faq",
  "ai-assistants",
  "releasing",
];

const CONVENTIONAL_MEMBER_DOCS = {
  className: "Extra classes merged last via `cn()`, so caller overrides win.",
  open: "Whether the overlay is open (`[(open)]`).",
  value: "Current value (`[(value)]`).",
  checked: "Whether the control is checked (`[(checked)]`).",
  pressed: "Whether the toggle is pressed (`[(pressed)]`).",
  disabled: "Non-interactive and styled as disabled.",
  invalid: "Marks the control invalid (`aria-invalid`).",
  required: "Marks the field required.",
  readonly: "Prevents editing while keeping the value focusable.",
  loading: "Shows a loading indicator and marks the control busy.",
  slotClasses: "Optional slot-level Tailwind class overrides for internal parts.",
  "aria-label": "Accessible name where no visible label names the control.",
  "aria-labelledby": "ID of the element that labels this control.",
  "aria-describedby": "IDs of elements that describe this control (hint or error).",
  control: "Angular Reactive Forms `AbstractControl` (`[control]`); `formControlName` / `[(ngModel)]` also work.",
  label: "Visible label text.",
  hideLabel: "Visually hides the label while keeping it accessible to screen readers.",
  hint: "Helper text shown below the field.",
  errorMessage: 'Validation error text shown and announced via `role="alert"`.',
  successMessage: "Success helper text shown when no error is active.",
  formatError: "Transforms an Angular validator error key or message into translated display text.",
  labels: "Localised labels for every user-facing string in this control.",
  title: "Visible and accessible title.",
  size: "Visual size variant.",
  variant: "Visual style variant.",
  tone: "Semantic colour tone.",
  orientation: "Field layout orientation (`vertical` or `horizontal`).",
  placeholder: "Placeholder text shown while empty.",
  icon: "Lucide `IconNode` or `FAST_ICONS` key.",
  clicked: "Emitted when activated (does not collide with native DOM click bubbling).",
  blurred: "Emitted when the control loses focus.",
  touch: "Angular 22 Signal Forms `FormValueControl` touch signal emitted on blur.",
};

const config = ts.readConfigFile(path.join(ROOT, "tsconfig.lib.json"), (f) => ts.sys.readFile(f));
const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, ROOT);
const program = ts.createProgram({
  rootNames: ENTRIES.map((e) => path.join(ROOT, e.file)),
  options: { ...parsed.options, noEmit: true, declaration: false },
});
const checker = program.getTypeChecker();
const FORMAT = ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope;

const relPath = (file) => path.relative(ROOT, file).replace(/\\/g, "/");
const docOf = (sym) => (sym ? ts.displayPartsToString(sym.getDocumentationComment(checker)).trim() : "");
const typeText = (type) => checker.typeToString(type, undefined, FORMAT);

const selectorOf = (decl) => {
  const text = decl.getText();
  const match = text.match(/selector:\s*["'`]([^"'`]+)["'`]/);
  return match?.[1];
};

const unwrapSignalType = (typeStr) => {
  const match = typeStr.match(/^(?:InputSignalWithTransform|InputSignal|ModelSignal|OutputEmitterRef)<(.+)>$/s);
  if (!match) return typeStr;
  let inner = match[1].trim();
  if (typeStr.startsWith("InputSignalWithTransform<")) {
    // Take first generic arg cleanly at depth 0
    let depth = 0;
    for (let i = 0; i < inner.length; i++) {
      const ch = inner[i];
      if (ch === "<" || ch === "(" || ch === "{" || ch === "[") depth++;
      else if (ch === ">" || ch === ")" || ch === "}" || ch === "]") depth--;
      else if (ch === "," && depth === 0) {
        inner = inner.slice(0, i).trim();
        break;
      }
    }
  }
  return inner.replace(/ \| undefined$/, "").replace(/^undefined \| /, "");
};

const aliasFromOptionsArg = (arg) => {
  if (!arg || !ts.isObjectLiteralExpression(arg)) return undefined;
  for (const prop of arg.properties) {
    if (ts.isPropertyAssignment(prop)) {
      const key = prop.name.getText().replace(/^["']|["']$/g, "");
      if (key === "alias" && ts.isStringLiteral(prop.initializer)) {
        return prop.initializer.text;
      }
    }
  }
  return undefined;
};

const membersOfClass = (decl) => {
  if (!ts.isClassDeclaration(decl)) return [];
  const members = [];
  for (const member of decl.members) {
    if (!ts.isPropertyDeclaration(member) || !member.initializer) continue;
    const isPrivateOrProtected = member.modifiers?.some(
      (m) => m.kind === ts.SyntaxKind.PrivateKeyword || m.kind === ts.SyntaxKind.ProtectedKeyword,
    );
    if (isPrivateOrProtected) continue;
    if (!ts.isCallExpression(member.initializer)) continue;

    const exprText = member.initializer.expression.getText();
    let kind = null;
    let required = false;
    if (exprText === "input" || exprText === "input.required") {
      kind = "input";
      required = exprText === "input.required";
    } else if (exprText === "model" || exprText === "model.required") {
      kind = "model";
      required = exprText === "model.required";
    } else if (exprText === "output") {
      kind = "output";
      required = false;
    }
    if (!kind) continue;

    const args = member.initializer.arguments;
    const optsArg = kind === "output" || required ? args[0] : args[1];
    const propName = member.name.getText().replace(/^["']|["']$/g, "");
    const publicName = aliasFromOptionsArg(optsArg) ?? propName;
    const defaultArg = !required && kind !== "output" ? args[0] : undefined;
    const defaultText = defaultArg ? defaultArg.getText().replace(/\s+/g, " ").trim() : undefined;

    const sym = checker.getSymbolAtLocation(member.name);
    const fullType = typeText(checker.getTypeAtLocation(member));
    const innerType = unwrapSignalType(fullType);

    members.push({
      name: publicName,
      kind,
      type: innerType,
      required,
      ...(defaultText && defaultText !== "undefined" ? { default: defaultText } : {}),
      description: docOf(sym) || CONVENTIONAL_MEMBER_DOCS[publicName] || "",
    });
  }
  // Required inputs first, then models, then optional inputs, then outputs.
  const rank = (m) => (m.required ? 0 : m.kind === "model" ? 1 : m.kind === "input" ? 2 : 3);
  return members.toSorted((a, b) => rank(a) - rank(b));
};

const exportsList = [];
for (const { entry, file, importPath } of ENTRIES) {
  const sf = program.getSourceFile(path.join(ROOT, file));
  if (!sf) continue;
  const modSym = checker.getSymbolAtLocation(sf);
  if (!modSym) continue;
  for (const exp of checker.getExportsOfModule(modSym)) {
    const target = exp.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exp) : exp;
    const decl = target.declarations?.[0];
    if (!decl) continue;
    const name = exp.name;
    const source = relPath(decl.getSourceFile().fileName);
    const isValue = Boolean(target.flags & ts.SymbolFlags.Value);
    let kind = "constant";
    let selector;
    let members;
    let signatures;
    let declaration;

    if (!isValue) {
      kind = "type";
      declaration = decl.getText().trim();
    } else if (/Component$/.test(name)) {
      kind = "component";
      selector = selectorOf(decl);
      members = membersOfClass(decl);
    } else if (/Directive$/.test(name)) {
      kind = "directive";
      selector = selectorOf(decl);
      members = membersOfClass(decl);
    } else if (/Service$/.test(name)) {
      kind = "service";
    } else if (/Harness$/.test(name)) {
      kind = "harness";
    } else if (entry === "signals" && /^(inject|create|use|merge|clickOutside|[a-z].*Signal)/.test(name)) {
      kind = "signal";
      const type = checker.getTypeOfSymbolAtLocation(target, decl);
      signatures = type.getCallSignatures().map((s) => checker.signatureToString(s, undefined, FORMAT));
    } else {
      const type = checker.getTypeOfSymbolAtLocation(target, decl);
      const sigs = type.getCallSignatures();
      if (sigs.length > 0) {
        kind = "function";
        signatures = sigs.map((s) => checker.signatureToString(s, undefined, FORMAT));
      } else {
        kind = "constant";
      }
    }

    exportsList.push({
      name,
      ...(selector ? { selector } : {}),
      entry,
      import: `import ${isValue ? "" : "type "}{ ${name} } from "${importPath}";`,
      source,
      kind,
      description: docOf(target),
      ...(members ? { members } : {}),
      ...(signatures && signatures.length > 0 ? { signatures } : {}),
      ...(declaration ? { declaration } : {}),
    });
  }
}

exportsList.sort((a, b) => a.name.localeCompare(b.name));

const exportedTypeNames = new Set(exportsList.filter((e) => e.kind === "type").map((e) => e.name));
for (const item of exportsList) {
  if (!item.members) continue;
  const mentioned = new Set();
  for (const m of item.members) {
    for (const word of m.type.match(/[A-Z][A-Za-z]+/g) ?? []) {
      if (exportedTypeNames.has(word)) mentioned.add(word);
    }
  }
  if (mentioned.size > 0) item.relatedTypes = [...mentioned].toSorted();
}

// ---------------------------------------------------------------- tokens + Tailwind utilities

const tokensCss = read("projects/fast-ui/src/styles/tokens.css");
const themeCss = read("projects/fast-ui/src/styles/theme.css");

const tokens = new Map();
let block = null;
let group = "";
let pendingNote = "";
for (const raw of tokensCss.split("\n")) {
  const line = raw.trim();
  if (/^:root\s*\{$/.test(line)) block = "light";
  else if (/^:root\[data-theme="dark"\]\s*\{$/.test(line)) block = "dark";
  else if (/^:root\[dir="rtl"\]\s*\{$/.test(line)) block = "rtl";
  else if (line === "}") block = null;

  const heading = line.match(/^\/\* -+ (.+?) -+ \*\/$/);
  if (heading) {
    group = heading[1];
    pendingNote = "";
    continue;
  }
  const note = line.match(/^\/\*\s*(.+?)\s*\*\/$/);
  if (note) {
    pendingNote = note[1];
    continue;
  }
  const m = line.match(/^--fast-([a-z0-9-]+):\s*(.+);$/);
  if (m && block) {
    const [, name, value] = m;
    const item = tokens.get(name) ?? { name, cssVariable: `--fast-${name}`, group: "", utilities: [] };
    if (block === "light") {
      item.light = value;
      item.group = group;
      if (pendingNote) item.description = pendingNote;
    } else {
      item[block] = value;
    }
    tokens.set(name, item);
  }
  if (!line.startsWith("/*")) pendingNote = "";
}

const UTILITY = {
  color: (key) => [`bg-${key}`, `text-${key}`, `border-${key}`],
  radius: (key) => [`rounded-${key}`],
  shadow: (key) => [`shadow-${key}`],
  text: (key) => [`text-${key}`],
  font: (key) => [`font-${key}`],
};
for (const match of themeCss.matchAll(
  /--(color|radius|shadow|text|font)-([a-z0-9-]+?)(?:--[a-z-]+)?:\s*var\(--fast-([a-z0-9-]+)\);/g,
)) {
  const [, kind, key, tokenName] = match;
  const token = tokens.get(tokenName);
  if (!token) continue;
  for (const utility of UTILITY[kind](key)) {
    if (!token.utilities.includes(utility)) token.utilities.push(utility);
  }
}

// ---------------------------------------------------------------- story examples

const storyFiles = [];
const walkStories = (dir) => {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkStories(full);
    else if (entry.name.endsWith(".stories.ts")) storyFiles.push(full);
  }
};
walkStories(path.join(ROOT, "stories"));

const examplesBySelector = new Map();
for (const file of storyFiles) {
  const src = readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  const rel = relPath(file);
  const storyMatches = [...src.matchAll(/export const (\w+):\s*Story\s*=\s*\{[\s\S]*?template:\s*`([\s\S]*?)`/g)];
  for (const [, storyName, rawTemplate] of storyMatches) {
    const template = rawTemplate.trim();
    if (!template || template.length > 1600) continue;
    const selectors = new Set([...template.matchAll(/<(fast-[a-z0-9-]+)/g)].map((m) => m[1]));
    for (const sel of selectors) {
      const list = examplesBySelector.get(sel) ?? [];
      if (list.length < 3 && !list.some((x) => x.title === storyName && x.source === rel)) {
        list.push({ title: storyName, source: rel, template });
        examplesBySelector.set(sel, list);
      }
    }
  }
}

for (const item of exportsList) {
  if (item.kind !== "component" || !item.selector) continue;
  const primarySel = item.selector.split(",")[0].trim();
  const found = examplesBySelector.get(primarySel);
  if (found && found.length > 0) item.examples = found;
}

// ---------------------------------------------------------------- guides

const guides = DOC_TOPICS.map((topic) => {
  const markdown = read(`docs/${topic}.md`);
  const heading = markdown.match(/^# (.+)\n/);
  if (!heading) throw new Error(`docs/${topic}.md must start with a "# Title" line`);
  const content = markdown
    .slice(heading[0].length)
    .trim()
    .replace(/\[([^\]]+)\]\(components\.md(?:#[a-z0-9-]+)?\)/g, "$1 (the `list_exports` and `get_export` tools)")
    .replace(/\[([^\]]+)\]\(([a-z-]+)\.md(?:#[a-z0-9-]+)?\)/g, "$1 (guide `$2`)")
    .replace(/\[([^\]]+)\]\(\.\.\/[^)]+\)/g, "$1");
  return { topic, title: heading[1].trim(), content };
});

// ---------------------------------------------------------------- write

const catalog = {
  package: PACKAGE,
  version: libPkg.version,
  entries: ENTRIES.map(({ entry, importPath }) => ({ entry, importPath })),
  exports: exportsList,
  tokens: [...tokens.values()],
  guides,
};

writeFileSync(path.join(ROOT, "mcp", "catalog.json"), `${JSON.stringify(catalog, null, 2)}\n`);
const count = (k) => exportsList.filter((e) => e.kind === k).length;
console.log(
  `mcp/catalog.json: ${exportsList.length} exports (${count("component")} components, ${count("signal")} signals, ${count("service")} services, ${count("directive")} directives, ${count("harness")} harnesses, ${count("function")} functions, ${count("type")} types), ${tokens.size} tokens, ${guides.length} guides`,
);
