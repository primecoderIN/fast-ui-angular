"use strict";

const PACKAGE_NAME = "@primecoderin/fast-ui-angular";
const MCP_PACKAGE_NAME = "@primecoderin/fast-ui-angular-mcp";

function readText(tree, filePath) {
  const buf = tree.read(filePath);
  return buf ? buf.toString("utf8") : null;
}

function writeText(tree, filePath, content) {
  if (tree.exists(filePath)) tree.overwrite(filePath, content);
  else tree.create(filePath, content);
}

function detectStylesPath(tree, explicitPath) {
  if (explicitPath) return explicitPath;
  if (tree.exists("angular.json")) {
    try {
      const ws = JSON.parse(readText(tree, "angular.json") || "{}");
      const projects = ws.projects || {};
      const firstKey = Object.keys(projects)[0];
      const styles = firstKey && projects[firstKey]?.architect?.build?.options?.styles;
      if (Array.isArray(styles) && typeof styles[0] === "string") return styles[0];
    } catch {
      // Fall through to standard paths.
    }
  }
  for (const candidate of ["src/styles.css", "src/styles.scss", "src/styles.sass", "src/styles.less"]) {
    if (tree.exists(candidate)) return candidate;
  }
  return "src/styles.css";
}

function configureStyles(tree, options, log) {
  const stylesPath = detectStylesPath(tree, options.stylesPath);
  const existing = readText(tree, stylesPath) || "";

  if (options.styleMode === "tailwind") {
    const imports = [
      '@import "tailwindcss";',
      `@import "${PACKAGE_NAME}/foundation.css";`,
      `@source "../node_modules/${PACKAGE_NAME}";`,
    ];
    const missing = imports.filter((line) => !existing.includes(line));
    if (missing.length > 0) {
      const next = `${missing.join("\n")}\n${existing.trimStart()}`;
      writeText(tree, stylesPath, next);
      log(`Configured Tailwind CSS 4 foundation in ${stylesPath}`);
    }
    return stylesPath;
  }

  const prebuiltImport = `@import "${PACKAGE_NAME}/styles.css";`;
  if (!existing.includes(prebuiltImport)) {
    const next = `${prebuiltImport}\n${existing.trimStart()}`;
    writeText(tree, stylesPath, next);
    log(`Added ${PACKAGE_NAME}/styles.css import to ${stylesPath}`);
  }
  return stylesPath;
}

function configureAppConfig(tree, options, log) {
  const configPath = options.appConfigPath || "src/app/app.config.ts";
  const existing = readText(tree, configPath);
  if (!existing) return false;
  if (existing.includes("provideFastUi(")) return true;

  let next = existing;
  const importLine = `import { provideFastUi } from "${PACKAGE_NAME}";`;
  if (!next.includes(importLine)) {
    next = `${importLine}\n${next}`;
  }

  const themeMode = options.themeMode || "light";
  const direction = options.direction || "ltr";
  const density = options.density || "comfortable";
  const cfgParts = [`themeMode: "${themeMode}"`, `direction: "${direction}"`];
  if (density !== "comfortable") cfgParts.push(`density: "${density}"`);
  const providerCall = `provideFastUi({ ${cfgParts.join(", ")} })`;

  if (/providers\s*:\s*\[/.test(next)) {
    next = next.replace(/providers\s*:\s*\[/, (match) => `${match}\n    ${providerCall},`);
    tree.overwrite(configPath, next);
    log(`Added ${providerCall} to ${configPath}`);
    return true;
  }
  return false;
}

function configureMcp(tree, options, log) {
  if (!options.mcp || options.mcp === "none") return;

  if (options.mcp === "vscode") {
    const filePath = ".vscode/mcp.json";
    let json = {};
    try {
      json = JSON.parse(readText(tree, filePath) || "{}");
    } catch {
      json = {};
    }
    json.servers = json.servers || {};
    json.servers["fast-ui-angular"] = {
      type: "stdio",
      command: "npx",
      args: ["-y", MCP_PACKAGE_NAME],
    };
    writeText(tree, filePath, `${JSON.stringify(json, null, 2)}\n`);
    log(`Configured ${MCP_PACKAGE_NAME} in ${filePath}`);
  } else if (options.mcp === "cursor") {
    const filePath = ".cursor/mcp.json";
    let json = {};
    try {
      json = JSON.parse(readText(tree, filePath) || "{}");
    } catch {
      json = {};
    }
    json.mcpServers = json.mcpServers || {};
    json.mcpServers["fast-ui-angular"] = {
      command: "npx",
      args: ["-y", MCP_PACKAGE_NAME],
    };
    writeText(tree, filePath, `${JSON.stringify(json, null, 2)}\n`);
    log(`Configured ${MCP_PACKAGE_NAME} in ${filePath}`);
  }
}

/**
 * Angular CLI `ng add @primecoderin/fast-ui-angular` schematic factory.
 * Configures stylesheet imports, `provideFastUi(...)` in `app.config.ts`, and optional editor MCP setup.
 */
function ngAdd(rawOptions) {
  const options = {
    styleMode: "prebuilt",
    themeMode: "light",
    direction: "ltr",
    density: "comfortable",
    mcp: "none",
    ...(rawOptions || {}),
  };

  return (tree, context) => {
    const log = (msg) => context?.logger?.info?.(msg);
    configureStyles(tree, options, log);
    configureAppConfig(tree, options, log);
    configureMcp(tree, options, log);
    return tree;
  };
}

module.exports = { ngAdd };
