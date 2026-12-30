// Writes mcp/catalog.json from all 16 granular Angular APF entry points, tokens.css, theme.css, stories, and docs/*.md.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";

const ROOT = path.join(import.meta.dirname, "..");
const read = (rel) => readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");
const libPkg = JSON.parse(read("projects/fast-ui/package.json"));
const PACKAGE = libPkg.name;

const ENTRIES = [
  { entry: "core", file: "projects/fast-ui/core/public-api.ts", importPath: `${PACKAGE}/core` },
  { entry: "inputs", file: "projects/fast-ui/inputs/public-api.ts", importPath: `${PACKAGE}/inputs` },
  { entry: "pickers", file: "projects/fast-ui/pickers/public-api.ts", importPath: `${PACKAGE}/pickers` },
  { entry: "overlays", file: "projects/fast-ui/overlays/public-api.ts", importPath: `${PACKAGE}/overlays` },
  { entry: "data", file: "projects/fast-ui/data/public-api.ts", importPath: `${PACKAGE}/data` },
  { entry: "navigation", file: "projects/fast-ui/navigation/public-api.ts", importPath: `${PACKAGE}/navigation` },
  { entry: "ai", file: "projects/fast-ui/ai/public-api.ts", importPath: `${PACKAGE}/ai` },
  { entry: "directives", file: "projects/fast-ui/directives/public-api.ts", importPath: `${PACKAGE}/directives` },
  { entry: "qr-code", file: "projects/fast-ui/qr-code/public-api.ts", importPath: `${PACKAGE}/qr-code` },
  { entry: "forms", file: "projects/fast-ui/forms/public-api.ts", importPath: `${PACKAGE}/forms` },
  {
    entry: "pickers-forms",
    file: "projects/fast-ui/pickers-forms/public-api.ts",
    importPath: `${PACKAGE}/pickers-forms`,
  },
  { entry: "charts", file: "projects/fast-ui/charts/public-api.ts", importPath: `${PACKAGE}/charts` },
  { entry: "editor", file: "projects/fast-ui/editor/public-api.ts", importPath: `${PACKAGE}/editor` },
  { entry: "editor-forms", file: "projects/fast-ui/editor-forms/public-api.ts", importPath: `${PACKAGE}/editor-forms` },
  { entry: "signals", file: "projects/fast-ui/signals/public-api.ts", importPath: `${PACKAGE}/signals` },
  { entry: "testing", file: "projects/fast-ui/testing/public-api.ts", importPath: `${PACKAGE}/testing` },
];

const ENTRY_NAME_SET = new Set(ENTRIES.map((e) => e.entry));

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
  icon: "Lucide-compatible `FastIconNode` or registered `FAST_ICONS` key.",
  clicked: "Emitted when activated (does not collide with native DOM click bubbling).",
  blurred: "Emitted when the control loses focus.",
  touch: "Angular 22 Signal Forms `FormValueControl` touch signal emitted on blur.",
  hidden: "Angular 22 Signal Forms `hidden` state; hides the control when `true`.",
  touched: "Angular 22 Signal Forms `touched` state.",
  dirty: "Angular 22 Signal Forms `dirty` state.",
  errors: "Angular 22 Signal Forms validation errors displayed automatically when `errorMessage` is unset.",
  disabledReasons: "Angular 22 Signal Forms disabled reasons.",
  routerLink: "Angular Router link commands (`'/path'` or `['/users', id]`) powered by `provideFastUiRouter(Router)`.",
  queryParams: "Optional URL query parameters appended when `[routerLink]` is used.",
  fragment: "Optional URL fragment (`#section`) appended when `[routerLink]` is used.",
  routerLinkActiveOptions: "Active-route match options (`{ exact: true }` or Angular `IsActiveMatchOptions`).",
};

const SLOT_DESCRIPTIONS = {
  trigger: 'Interactive element that toggles or anchors the overlay (`slot="trigger"`).',
  actions: 'Footer or trailing action controls (`slot="actions"`).',
  header: 'Top application header bar content (`slot="header"`).',
  footer: 'Bottom toolbar or footer content (`slot="footer"`).',
  sidenav: 'Primary sidebar navigation content (`slot="sidenav"`, alias `slot="sidebar"`).',
  sidebar: 'Primary sidebar navigation content (`slot="sidenav"`, alias `slot="sidebar"`).',
  "sidenav-mobile": 'Optional mobile drawer navigation override (`slot="sidenav-mobile"`).',
  menu: 'Menu items projected inside the context menu popup (`slot="menu"`).',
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

const decoratorMetaOf = (decl) => {
  if (!ts.isClassDeclaration(decl)) return {};
  const decorators = ts.canHaveDecorators(decl) ? ts.getDecorators(decl) : undefined;
  if (!decorators) return {};
  for (const dec of decorators) {
    if (!ts.isCallExpression(dec.expression)) continue;
    const decName = dec.expression.expression.getText();
    if (decName !== "Component" && decName !== "Directive") continue;
    const arg = dec.expression.arguments[0];
    if (!arg || !ts.isObjectLiteralExpression(arg)) continue;
    let selector;
    let template;
    for (const prop of arg.properties) {
      if (!ts.isPropertyAssignment(prop)) continue;
      const key = prop.name.getText().replace(/^["']|["']$/g, "");
      if (
        key === "selector" &&
        (ts.isStringLiteral(prop.initializer) || ts.isNoSubstitutionTemplateLiteral(prop.initializer))
      ) {
        selector = prop.initializer.text;
      } else if (
        key === "template" &&
        (ts.isStringLiteral(prop.initializer) || ts.isNoSubstitutionTemplateLiteral(prop.initializer))
      ) {
        template = prop.initializer.text;
      }
    }
    return { selector, template };
  }
  return {};
};

const slotsOfTemplate = (template) => {
  if (!template) return [];
  const slots = [];
  const seen = new Set();
  for (const match of template.matchAll(/<ng-content\b([^>]*)\/?>/gi)) {
    const attrs = match[1] ?? "";
    const selectMatch = attrs.match(/\bselect\s*=\s*(?:"([^"]+)"|'([^']+)')/i);
    const select = (selectMatch?.[1] ?? selectMatch?.[2] ?? "").trim();
    if (!select) {
      if (!seen.has("default")) {
        seen.add("default");
        slots.push({
          selector: "default",
          description: "Default projected content.",
        });
      }
      continue;
    }
    if (seen.has(select)) continue;
    seen.add(select);

    const slotAttrMatch = select.match(/\[slot=["']?([a-z0-9-]+)["']?\]/i);
    const slotKey = slotAttrMatch?.[1];
    const attribute = slotKey ? `slot="${slotKey}"` : select;
    const description =
      (slotKey && SLOT_DESCRIPTIONS[slotKey]) || `Named projection slot matching CSS selector \`${select}\`.`;
    slots.push({ selector: select, attribute, description });
  }
  return slots;
};

const unwrapSignalType = (typeStr) => {
  const match = typeStr.match(/^(?:InputSignalWithTransform|InputSignal|ModelSignal|OutputEmitterRef)<(.+)>$/s);
  if (!match) return typeStr;
  let inner = match[1].trim();
  if (typeStr.startsWith("InputSignalWithTransform<")) {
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
  const rank = (m) => (m.required ? 0 : m.kind === "model" ? 1 : m.kind === "input" ? 2 : 3);
  return members.toSorted((a, b) => rank(a) - rank(b));
};

const exportsList = [];
const seenExports = new Set();

for (const { entry, file, importPath } of ENTRIES) {
  const sf = program.getSourceFile(path.join(ROOT, file));
  if (!sf) continue;
  const modSym = checker.getSymbolAtLocation(sf);
  if (!modSym) continue;
  for (const exp of checker.getExportsOfModule(modSym)) {
    const name = exp.name;
    // Skip Angular/internal private exports prefixed with ɵ (e.g. inlined Lucide icon nodes).
    if (name.startsWith("ɵ")) continue;

    const target = exp.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exp) : exp;
    const decl = target.declarations?.[0];
    if (!decl) continue;
    const source = relPath(decl.getSourceFile().fileName);

    // Deduplicate cross-entry re-exports: attribute each export strictly to its owning APF entry.
    const ownerMatch = source.match(/^projects\/fast-ui\/([^/]+)\//);
    const owner = ownerMatch?.[1];
    if (owner && ENTRY_NAME_SET.has(owner) && owner !== entry) continue;
    if (seenExports.has(name)) continue;
    seenExports.add(name);

    const isValue = Boolean(target.flags & ts.SymbolFlags.Value);
    let kind = "constant";
    let selector;
    let members;
    let slots;
    let signatures;
    let declaration;

    if (!isValue) {
      kind = "type";
      declaration = decl.getText().trim();
    } else if (/Component$/.test(name)) {
      kind = "component";
      const meta = decoratorMetaOf(decl);
      selector = meta.selector;
      members = membersOfClass(decl);
      const foundSlots = slotsOfTemplate(meta.template);
      if (foundSlots.length > 0) slots = foundSlots;
    } else if (/Directive$/.test(name)) {
      kind = "directive";
      const meta = decoratorMetaOf(decl);
      selector = meta.selector;
      members = membersOfClass(decl);
    } else if (/Service$/.test(name)) {
      kind = "service";
    } else if (/Harness$/.test(name)) {
      kind = "harness";
    } else if (ts.isClassDeclaration(decl)) {
      kind = "class";
      const type = checker.getTypeOfSymbolAtLocation(target, decl);
      signatures = type.getConstructSignatures().map((s) => `new ${checker.signatureToString(s, undefined, FORMAT)}`);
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
      ...(slots ? { slots } : {}),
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
  if (/^(?::root|\[data-theme="light"\])\s*\{$/.test(line)) block = "light";
  else if (/^(?::root)?\[data-theme="dark"\]\s*\{$/.test(line)) block = "dark";
  else if (/^(?::root)?\[dir="rtl"\]\s*\{$/.test(line)) block = "rtl";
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

// ---------------------------------------------------------------- AST story example extraction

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

const dedentTemplate = (raw) => {
  const lines = raw.replace(/\r\n/g, "\n").split("\n");
  while (lines.length > 0 && lines[0].trim() === "") lines.shift();
  while (lines.length > 0 && lines[lines.length - 1].trim() === "") lines.pop();
  const indents = lines.filter((l) => l.trim().length > 0).map((l) => l.match(/^\s*/)[0].length);
  const minIndent = indents.length > 0 ? Math.min(...indents) : 0;
  return lines
    .map((l) => l.slice(minIndent))
    .join("\n")
    .trim();
};

const extractTemplatesFromNode = (node, sf, out = []) => {
  const visit = (n) => {
    if (ts.isPropertyAssignment(n)) {
      const key = n.name.getText(sf).replace(/^["']|["']$/g, "");
      if (
        key === "template" &&
        (ts.isNoSubstitutionTemplateLiteral(n.initializer) || ts.isStringLiteral(n.initializer))
      ) {
        const text = dedentTemplate(n.initializer.text);
        if (text && text.length <= 2400) out.push(text);
        return;
      }
    }
    ts.forEachChild(n, visit);
  };
  visit(node);
  return out;
};

const extractObjectLiteralsArgs = (obj, sf) => {
  const res = {};
  for (const prop of obj.properties) {
    if (!ts.isPropertyAssignment(prop)) continue;
    const key = prop.name.getText(sf).replace(/^["']|["']$/g, "");
    const init = prop.initializer;
    if (ts.isStringLiteral(init) || ts.isNoSubstitutionTemplateLiteral(init)) {
      res[key] = { kind: "string", value: init.text };
    } else if (init.kind === ts.SyntaxKind.TrueKeyword || init.kind === ts.SyntaxKind.FalseKeyword) {
      res[key] = { kind: "boolean", value: init.kind === ts.SyntaxKind.TrueKeyword };
    } else if (ts.isNumericLiteral(init)) {
      res[key] = { kind: "number", value: init.text };
    } else if (ts.isIdentifier(init)) {
      res[key] = { kind: "expr", value: init.text };
    } else if (ts.isArrayLiteralExpression(init) || ts.isObjectLiteralExpression(init)) {
      const raw = init.getText(sf).replace(/\s+/g, " ").trim();
      if (raw.length <= 120) res[key] = { kind: "expr", value: raw };
    }
  }
  return res;
};

const examplesByKey = new Map();
const storyArgsByComponent = new Map();

const addExample = (key, candidate) => {
  const list = examplesByKey.get(key) ?? [];
  if (!list.some((x) => x.template === candidate.template)) {
    list.push(candidate);
    examplesByKey.set(key, list);
  }
};

for (const file of storyFiles) {
  const src = readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  const rel = relPath(file);
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true);
  const collected = [];

  for (const stmt of sf.statements) {
    // 1. Wrapper @Component({ template: `...` }) classes inside stories
    if (ts.isClassDeclaration(stmt) && stmt.name) {
      const decs = ts.canHaveDecorators(stmt) ? ts.getDecorators(stmt) : undefined;
      for (const dec of decs ?? []) {
        if (!ts.isCallExpression(dec.expression) || dec.expression.expression.getText(sf) !== "Component") continue;
        const tpls = extractTemplatesFromNode(dec.expression, sf);
        const title = stmt.name.text.replace(/(Host|Demo|Story|Wrapper)?Component$/, "") || "Usage";
        for (const template of tpls) collected.push({ title, source: rel, template, priority: 2 });
      }
    }

    // 2. const meta: Meta<...> = { component, args, render: () => ({ template }) }
    //    and export const StoryName: Story = { args, render: () => ({ template }) }
    if (ts.isVariableStatement(stmt)) {
      const isExported = Boolean(stmt.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword));
      for (const decl of stmt.declarationList.declarations) {
        if (!ts.isIdentifier(decl.name) || !decl.initializer) continue;
        const varName = decl.name.text;
        const init = decl.initializer;

        if (varName === "meta" && ts.isObjectLiteralExpression(init)) {
          let metaCompName = null;
          let metaArgs = null;
          for (const prop of init.properties) {
            if (!ts.isPropertyAssignment(prop)) continue;
            const k = prop.name.getText(sf).replace(/^["']|["']$/g, "");
            if (k === "component" && ts.isIdentifier(prop.initializer)) metaCompName = prop.initializer.text;
            if (k === "args" && ts.isObjectLiteralExpression(prop.initializer)) {
              metaArgs = extractObjectLiteralsArgs(prop.initializer, sf);
            }
          }
          if (metaCompName && metaArgs && !storyArgsByComponent.has(metaCompName)) {
            storyArgsByComponent.set(metaCompName, { source: rel, args: metaArgs });
          }
          const tpls = extractTemplatesFromNode(init, sf);
          for (const template of tpls) collected.push({ title: "Playground", source: rel, template, priority: 1 });
        } else if (isExported) {
          const tpls = extractTemplatesFromNode(init, sf);
          for (const template of tpls) collected.push({ title: varName, source: rel, template, priority: 3 });
        }
      }
    }
  }

  for (const ex of collected) {
    const keys = new Set();
    for (const m of ex.template.matchAll(/<(fast-[a-z0-9-]+)/g)) keys.add(m[1]);
    for (const m of ex.template.matchAll(/\b(fast[A-Z][A-Za-z0-9]+)/g)) keys.add(m[1]);
    for (const key of keys) addExample(key, ex);
  }
}

const sampleValueForType = (member) => {
  const n = member.name;
  const t = member.type;
  if (n === "control") return "formControl";
  if (n === "label") return '"Label"';
  if (n === "title") return '"Title"';
  if (n === "placeholder") return '"Enter value..."';
  if (n === "href") return '"/overview"';
  if (n === "code") return "\"const greeting = 'hello';\"";
  if (n === "value" && t.includes("string[]")) return "selectedValues";
  if (n === "value" && t.includes("number")) return "50";
  if (n === "value" && t.includes("boolean")) return "true";
  if (n === "value") return "value";
  if (n === "options" || n === "items" || n === "rows" || n === "steps" || n === "data" || n === "sections") return n;
  if (t.includes("boolean")) return "true";
  if (t.includes("number")) return "10";
  if (t.includes("string")) return `"${n}"`;
  return n;
};

const synthesizeExample = (item) => {
  if (!item.selector) return null;
  const primarySel = item.selector.split(",")[0].trim();
  const storyInfo = storyArgsByComponent.get(item.name);
  const storyArgs = storyInfo?.args ?? {};
  const members = item.members ?? [];
  const memberByName = new Map(members.map((m) => [m.name, m]));

  // Directives use host elements
  if (item.kind === "directive") {
    const attrMatch = primarySel.match(/\[([a-zA-Z0-9_-]+)\]/);
    const attr = attrMatch?.[1] ?? primarySel;
    if (primarySel.startsWith("a[")) {
      return {
        title: "Usage",
        source: item.source,
        template: `<a ${attr} [routerLink]="['/overview']">Open overview</a>`,
      };
    }
    if (primarySel.startsWith("input[")) {
      return {
        title: "Usage",
        source: item.source,
        template: `<input type="text" ${attr}="int" aria-label="Numeric input" />`,
      };
    }
    return {
      title: "Usage",
      source: item.source,
      template: `<div ${attr}>Content</div>`,
    };
  }

  const attrs = [];
  const used = new Set();

  // Include required inputs and primary models first
  for (const m of members) {
    if (m.required) {
      used.add(m.name);
      const fromStory = storyArgs[m.name];
      if (fromStory?.kind === "string") attrs.push(`${m.name}="${fromStory.value.replace(/"/g, "&quot;")}"`);
      else if (fromStory?.kind === "boolean" || fromStory?.kind === "number" || fromStory?.kind === "expr") {
        attrs.push(`[${m.name}]="${fromStory.value}"`);
      } else {
        const sample = sampleValueForType(m);
        attrs.push(sample.startsWith('"') ? `${m.name}=${sample}` : `[${m.name}]="${sample}"`);
      }
    } else if (m.kind === "model") {
      used.add(m.name);
      attrs.push(`[(${m.name})]="${m.name}"`);
    }
  }

  // Add helpful story args (up to 4 total optional args)
  let addedOptional = 0;
  for (const [k, v] of Object.entries(storyArgs)) {
    if (used.has(k) || !memberByName.has(k) || addedOptional >= 4) continue;
    used.add(k);
    addedOptional++;
    if (v.kind === "string") attrs.push(`${k}="${v.value.replace(/"/g, "&quot;")}"`);
    else attrs.push(`[${k}]="${v.value}"`);
  }

  // For Reactive Forms wrappers, always show [control] or formControlName
  if (memberByName.has("control") && !used.has("control")) {
    attrs.unshift(`[control]="control"`);
    if (memberByName.has("label") && !used.has("label")) attrs.push(`label="Field label"`);
  }

  const slots = item.slots ?? [];
  const hasNamedSlots = slots.some((s) => s.selector !== "default");
  const hasDefaultSlot = slots.some((s) => s.selector === "default");

  const attrStr = attrs.length > 0 ? ` ${attrs.join(" ")}` : "";
  if (hasNamedSlots) {
    const inner = [];
    for (const s of slots) {
      if (s.selector === "default") {
        inner.push("  <p>Content</p>");
      } else if (s.attribute === 'slot="trigger"') {
        inner.push('  <fast-button slot="trigger" variant="secondary">Open</fast-button>');
      } else if (s.attribute === 'slot="actions"') {
        inner.push('  <fast-button slot="actions" variant="primary">Confirm</fast-button>');
      } else if (s.attribute) {
        inner.push(`  <div ${s.attribute}>Slot content</div>`);
      }
    }
    return {
      title: "Usage",
      source: storyInfo?.source ?? item.source,
      template: `<${primarySel}${attrStr}>\n${inner.join("\n")}\n</${primarySel}>`,
    };
  }

  if (hasDefaultSlot) {
    return {
      title: "Usage",
      source: storyInfo?.source ?? item.source,
      template: `<${primarySel}${attrStr}>Content</${primarySel}>`,
    };
  }

  return {
    title: "Usage",
    source: storyInfo?.source ?? item.source,
    template: `<${primarySel}${attrStr} />`,
  };
};

for (const item of exportsList) {
  if ((item.kind !== "component" && item.kind !== "directive") || !item.selector) continue;
  const selectorParts = item.selector.split(",").map((s) => s.trim());
  const lookupKeys = new Set();
  for (const part of selectorParts) {
    if (part.startsWith("fast-")) lookupKeys.add(part);
    const attrM = part.match(/\[([a-zA-Z0-9_-]+)\]/);
    if (attrM?.[1]) lookupKeys.add(attrM[1]);
  }

  const slug = selectorParts[0].replace(/^fast-/, "").replace(/[^a-z0-9-]/gi, "");
  const candidates = [];
  for (const key of lookupKeys) {
    for (const ex of examplesByKey.get(key) ?? []) {
      if (!candidates.some((c) => c.template === ex.template)) candidates.push(ex);
    }
  }

  if (candidates.length > 0) {
    // Prefer templates from the component's own story file, then higher priority, then shorter concise templates.
    candidates.sort((a, b) => {
      const aOwn = slug && a.source.toLowerCase().includes(slug.toLowerCase()) ? 0 : 1;
      const bOwn = slug && b.source.toLowerCase().includes(slug.toLowerCase()) ? 0 : 1;
      if (aOwn !== bOwn) return aOwn - bOwn;
      if (a.priority !== b.priority) return b.priority - a.priority;
      return a.template.length - b.template.length;
    });
    item.examples = candidates.slice(0, 3).map(({ title, source, template }) => ({ title, source, template }));
  } else {
    const fallback = synthesizeExample(item);
    if (fallback) item.examples = [fallback];
  }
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
const withExamples = exportsList.filter((e) => e.kind === "component" && (e.examples?.length ?? 0) > 0).length;
const withSlots = exportsList.filter((e) => e.kind === "component" && (e.slots?.length ?? 0) > 0).length;
console.log(
  `mcp/catalog.json: ${exportsList.length} exports (${count("component")} components [${withExamples} with examples, ${withSlots} with slots], ${count("signal")} signals, ${count("service")} services, ${count("directive")} directives, ${count("harness")} harnesses, ${count("function")} functions, ${count("type")} types), ${tokens.size} tokens, ${guides.length} guides`,
);
