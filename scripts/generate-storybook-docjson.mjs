// Generates .storybook/documentation.json in Compodoc JSON schema directly from mcp/catalog.json.
// Compodoc 2.0 does not yet understand TypeScript 6 and Angular 22 Signal input()/model()/output() functions cleanly,
// whereas mcp/catalog.json already extracts every component selector, JSDoc description, and Signal member accurately.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.join(import.meta.dirname, "..");
const CATALOG_PATH = path.join(ROOT, "mcp", "catalog.json");
const OUTPUT_PATH = path.join(ROOT, ".storybook", "documentation.json");

const catalog = JSON.parse(readFileSync(CATALOG_PATH, "utf8"));

const mapMembers = (members = []) => {
  const inputsClass = [];
  const outputsClass = [];

  for (const m of members) {
    if (m.kind === "input" || m.kind === "model") {
      inputsClass.push({
        name: m.name,
        type: m.type,
        ...(m.default !== undefined ? { defaultValue: m.default } : {}),
        description: m.description || "",
        optional: !m.required,
      });
    }
    if (m.kind === "output") {
      outputsClass.push({
        name: m.name,
        type: m.type,
        description: m.description || "",
      });
    } else if (m.kind === "model") {
      outputsClass.push({
        name: `${m.name}Change`,
        type: m.type,
        description: `Two-way binding change output for \`${m.name}\`.`,
      });
    }
  }

  return { inputsClass, outputsClass };
};

const components = catalog.exports
  .filter((e) => e.kind === "component")
  .map((c) => {
    const { inputsClass, outputsClass } = mapMembers(c.members);
    return {
      name: c.name,
      id: `component-${c.name}`,
      file: c.source,
      type: "component",
      selector: c.selector || "",
      description: c.description || "",
      inputsClass,
      outputsClass,
      propertiesClass: [],
      methodsClass: [],
    };
  });

const directives = catalog.exports
  .filter((e) => e.kind === "directive")
  .map((d) => {
    const { inputsClass, outputsClass } = mapMembers(d.members);
    return {
      name: d.name,
      id: `directive-${d.name}`,
      file: d.source,
      type: "directive",
      selector: d.selector || "",
      description: d.description || "",
      inputsClass,
      outputsClass,
      propertiesClass: [],
      methodsClass: [],
    };
  });

const injectables = catalog.exports
  .filter((e) => e.kind === "service")
  .map((s) => ({
    name: s.name,
    id: `injectable-${s.name}`,
    file: s.source,
    type: "injectable",
    description: s.description || "",
    properties: [],
    methods: [],
  }));

const docJson = {
  components,
  directives,
  injectables,
  pipes: [],
  interfaces: [],
  classes: [],
  miscellaneous: {
    variables: [],
    functions: [],
    typealiases: [],
  },
};

mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
writeFileSync(OUTPUT_PATH, `${JSON.stringify(docJson, null, 2)}\n`, "utf8");
console.log(
  `.storybook/documentation.json: ${components.length} components, ${directives.length} directives, ${injectables.length} injectables`,
);
