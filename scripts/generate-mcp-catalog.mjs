// Writes mcp/catalog.json from all 6 Angular entry points and tokens.css.
import { readFileSync, writeFileSync } from "node:fs";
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
];

const config = ts.readConfigFile(path.join(ROOT, "tsconfig.lib.json"), (f) => ts.sys.readFile(f));
const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, ROOT);
const program = ts.createProgram({
  rootNames: ENTRIES.map((e) => path.join(ROOT, e.file)),
  options: { ...parsed.options, noEmit: true, declaration: false },
});
const checker = program.getTypeChecker();

const relPath = (file) => path.relative(ROOT, file).replace(/\\/g, "/");
const docOf = (sym) => ts.displayPartsToString(sym.getDocumentationComment(checker)).trim();

const selectorOf = (decl) => {
  const text = decl.getText();
  const match = text.match(/selector:\s*["'`]([^"'`]+)["'`]/);
  return match?.[1];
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
    if (!isValue) {
      kind = "type";
    } else if (/Component$/.test(name)) {
      kind = "component";
      selector = selectorOf(decl);
    } else if (/Directive$/.test(name)) {
      kind = "directive";
      selector = selectorOf(decl);
    } else if (/Service$/.test(name)) {
      kind = "service";
    } else if (entry === "signals" && /^(inject|create|use|merge|clickOutside|[a-z].*Signal)/.test(name)) {
      kind = "signal";
    } else {
      const type = checker.getTypeOfSymbolAtLocation(target, decl);
      kind = type.getCallSignatures().length > 0 ? "function" : "constant";
    }
    exportsList.push({
      name,
      ...(selector ? { selector } : {}),
      entry,
      import: `import ${isValue ? "" : "type "}{ ${name} } from "${importPath}";`,
      source,
      kind,
      description: docOf(target),
    });
  }
}

exportsList.sort((a, b) => a.name.localeCompare(b.name));

const tokensCss = read("projects/fast-ui/src/styles/tokens.css");
const tokens = new Map();
let block = null;
for (const raw of tokensCss.split("\n")) {
  const line = raw.trim();
  if (/^:root\s*\{$/.test(line)) block = "light";
  else if (/^:root\[data-theme="dark"\]\s*\{$/.test(line)) block = "dark";
  else if (line === "}") block = null;
  const m = line.match(/^--fast-([a-z0-9-]+):\s*(.+);$/);
  if (m && block) {
    const [, name, value] = m;
    const item = tokens.get(name) ?? { name, cssVariable: `--fast-${name}` };
    item[block] = value;
    tokens.set(name, item);
  }
}

const catalog = {
  package: PACKAGE,
  version: libPkg.version,
  entries: ENTRIES.map(({ entry, importPath }) => ({ entry, importPath })),
  exports: exportsList,
  tokens: [...tokens.values()],
};

writeFileSync(path.join(ROOT, "mcp", "catalog.json"), `${JSON.stringify(catalog, null, 2)}\n`);
const count = (k) => exportsList.filter((e) => e.kind === k).length;
console.log(
  `mcp/catalog.json: ${exportsList.length} exports (${count("component")} components, ${count("signal")} signals, ${count("service")} services, ${count("directive")} directives, ${count("function")} functions, ${count("type")} types), ${tokens.size} tokens`,
);
