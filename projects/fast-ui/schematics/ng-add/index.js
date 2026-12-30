"use strict";

const path = require("node:path");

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

/** Strips single-line (`//`), block (`/* ... *\/`), and trailing commas so VS Code JSONC files parse safely. */
function parseJsonc(raw) {
  let out = "";
  let inString = false;
  let escape = false;
  let inLineComment = false;
  let inBlockComment = false;

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    const next = raw[i + 1];

    if (inLineComment) {
      if (ch === "\n") {
        inLineComment = false;
        out += ch;
      }
      continue;
    }
    if (inBlockComment) {
      if (ch === "*" && next === "/") {
        inBlockComment = false;
        i++;
      }
      continue;
    }
    if (inString) {
      out += ch;
      if (escape) {
        escape = false;
      } else if (ch === "\\") {
        escape = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
      out += ch;
      continue;
    }
    if (ch === "/" && next === "/") {
      inLineComment = true;
      i++;
      continue;
    }
    if (ch === "/" && next === "*") {
      inBlockComment = true;
      i++;
      continue;
    }
    out += ch;
  }

  const withoutTrailingCommas = out.replace(/,\s*([}\]])/g, "$1");
  return JSON.parse(withoutTrailingCommas);
}

function detectStylesPath(tree, explicitPath) {
  if (explicitPath) return explicitPath;
  if (tree.exists("angular.json")) {
    try {
      const ws = JSON.parse(readText(tree, "angular.json") || "{}");
      const projects = ws.projects || {};
      const entries = Object.values(projects);
      const preferred =
        entries.find((p) => p && p.projectType === "application" && p.architect?.build?.options?.styles) ||
        entries.find((p) => p && p.architect?.build?.options?.styles);
      const styles = preferred?.architect?.build?.options?.styles;
      if (Array.isArray(styles)) {
        for (const item of styles) {
          const candidate = typeof item === "string" ? item : item && typeof item.input === "string" ? item.input : "";
          if (candidate && !candidate.startsWith("node_modules/") && !candidate.includes("node_modules/")) {
            return candidate;
          }
        }
      }
    } catch {
      // Fall through to standard paths.
    }
  }
  for (const candidate of ["src/styles.css", "src/styles.scss", "src/styles.sass", "src/styles.less"]) {
    if (tree.exists(candidate)) return candidate;
  }
  return "src/styles.css";
}

function computeSourceRelativePath(stylesPath) {
  const normalized = stylesPath.replace(/\\/g, "/").replace(/^\.\//, "");
  const dir = path.posix.dirname(normalized);
  const rel = path.posix.relative(dir === "." ? "" : dir, `node_modules/${PACKAGE_NAME}`);
  return rel.startsWith(".") ? rel : `./${rel}`;
}

function configureStyles(tree, options, log) {
  const stylesPath = detectStylesPath(tree, options.stylesPath);
  const existing = readText(tree, stylesPath) || "";

  if (options.styleMode === "tailwind" || options.styleMode === "tailwind-additive") {
    const cssEntry =
      options.styleMode === "tailwind-additive"
        ? `${PACKAGE_NAME}/foundation-additive.css`
        : `${PACKAGE_NAME}/foundation.css`;
    const tailwindRe = /^@import\s+["']tailwindcss["']\s*;?/m;
    const foundationLine = `@import "${cssEntry}";`;
    const foundationRe = new RegExp(`@import\\s+["']${cssEntry.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["']\\s*;?`);
    const sourceRel = computeSourceRelativePath(stylesPath);
    const sourceLine = `@source "${sourceRel}";`;
    const sourceRe = new RegExp(
      `@source\\s+["'][^"']*node_modules/${PACKAGE_NAME.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["']\\s*;?`,
    );

    let next = existing;
    const hasTailwind = tailwindRe.test(next);
    const hasFoundation = foundationRe.test(next);
    const hasSource = sourceRe.test(next);

    if (hasTailwind && hasFoundation && hasSource) {
      return stylesPath;
    }

    if (!hasTailwind) {
      const additions = ['@import "tailwindcss";'];
      if (!hasFoundation) additions.push(foundationLine);
      if (!hasSource) additions.push(sourceLine);
      next = `${additions.join("\n")}\n${next.trimStart()}`;
    } else {
      // Insert Fast UI @import and @source AFTER @import "tailwindcss"; so CSS @import order and Tailwind 4
      // cascade precedence stay valid (Fast UI theme/global rules must evaluate after Tailwind's defaults).
      const afterTailwind = [];
      if (!hasFoundation) afterTailwind.push(foundationLine);
      if (!hasSource) afterTailwind.push(sourceLine);
      next = next.replace(tailwindRe, (match) => `${match}\n${afterTailwind.join("\n")}`);
    }

    writeText(tree, stylesPath, next);
    log(`Configured Tailwind CSS 4 (${cssEntry}) in ${stylesPath}`);
    return stylesPath;
  }

  const prebuiltRe = new RegExp(
    `@import\\s+["']${PACKAGE_NAME.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/styles\\.css["']\\s*;?`,
  );
  const prebuiltImport = `@import "${PACKAGE_NAME}/styles.css";`;
  if (!prebuiltRe.test(existing)) {
    const next = `${prebuiltImport}\n${existing.trimStart()}`;
    writeText(tree, stylesPath, next);
    log(`Added ${PACKAGE_NAME}/styles.css import to ${stylesPath}`);
  }
  return stylesPath;
}

function ensureRouterImport(source) {
  if (/import\s*\{[^}]*\bRouter\b[^}]*\}\s*from\s*["']@angular\/router["']/.test(source)) {
    return source;
  }
  const existingRouterImport = /import\s*\{([^}]+)\}\s*from\s*["']@angular\/router["'](;?)/;
  if (existingRouterImport.test(source)) {
    return source.replace(existingRouterImport, (_m, names, semi) => {
      const clean = names.trim().replace(/,\s*$/, "");
      return `import { ${clean}, Router } from "@angular/router"${semi}`;
    });
  }
  return `import { Router } from "@angular/router";\n${source}`;
}

function configureAppConfig(tree, options, log, warn) {
  const configPath = options.appConfigPath || "src/app/app.config.ts";
  const existing = readText(tree, configPath);
  if (!existing) {
    warn(`Skipped provider registration: ${configPath} not found. Add provideFastUi(...) manually.`);
    return false;
  }

  let next = existing;
  if (next.includes("provideFastUi(")) {
    if (options.router && !next.includes("provideFastUiRouter(") && !/\brouter\s*:\s*Router\b/.test(next)) {
      next = ensureRouterImport(next);
      const routerHelperImport = `import { provideFastUiRouter } from "${PACKAGE_NAME}/core";`;
      if (!next.includes("provideFastUiRouter")) {
        next = `${routerHelperImport}\n${next}`;
      }
      if (/providers\s*:\s*\[/.test(next)) {
        next = next.replace(/providers\s*:\s*\[/, (match) => `${match}\n    provideFastUiRouter(Router),`);
        tree.overwrite(configPath, next);
        log(`Added provideFastUiRouter(Router) to ${configPath}`);
      } else {
        warn(`Could not find providers array in ${configPath}. Add provideFastUiRouter(Router) manually.`);
      }
    }
    return true;
  }

  const importLine = `import { provideFastUi } from "${PACKAGE_NAME}/core";`;
  if (!next.includes(importLine) && !next.includes(`import { provideFastUi } from "${PACKAGE_NAME}"`)) {
    next = `${importLine}\n${next}`;
  }
  if (options.router) {
    next = ensureRouterImport(next);
  }

  const themeMode = options.themeMode || "light";
  const direction = options.direction || "ltr";
  const density = options.density || "comfortable";
  const cfgParts = [`themeMode: "${themeMode}"`, `direction: "${direction}"`];
  if (density !== "comfortable") cfgParts.push(`density: "${density}"`);
  if (options.router) cfgParts.push("router: Router");
  const providerCall = `provideFastUi({ ${cfgParts.join(", ")} })`;

  if (/providers\s*:\s*\[/.test(next)) {
    next = next.replace(/providers\s*:\s*\[/, (match) => `${match}\n    ${providerCall},`);
    tree.overwrite(configPath, next);
    log(`Added ${providerCall} to ${configPath}`);
    return true;
  }
  warn(`Could not find providers array in ${configPath}. Add ${providerCall} manually.`);
  return false;
}

function configureMcp(tree, options, log, warn) {
  if (!options.mcp || options.mcp === "none") return;

  const isVscode = options.mcp === "vscode";
  const isCursor = options.mcp === "cursor";
  if (!isVscode && !isCursor) return;

  const filePath = isVscode ? ".vscode/mcp.json" : ".cursor/mcp.json";
  const raw = readText(tree, filePath);
  let json = {};
  if (raw && raw.trim() !== "") {
    try {
      const parsed = parseJsonc(raw);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        warn(`Skipped ${filePath}: root JSON value is not an object.`);
        return;
      }
      json = parsed;
    } catch {
      warn(
        `Skipped ${filePath}: could not parse existing JSON/JSONC safely. Add ${MCP_PACKAGE_NAME} manually without losing existing servers.`,
      );
      return;
    }
  }

  if (isVscode) {
    json.servers = json.servers || {};
    json.servers["fast-ui-angular"] = {
      type: "stdio",
      command: "npx",
      args: ["-y", MCP_PACKAGE_NAME],
    };
  } else {
    json.mcpServers = json.mcpServers || {};
    json.mcpServers["fast-ui-angular"] = {
      command: "npx",
      args: ["-y", MCP_PACKAGE_NAME],
    };
  }

  writeText(tree, filePath, `${JSON.stringify(json, null, 2)}\n`);
  log(`Configured ${MCP_PACKAGE_NAME} in ${filePath}`);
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
    router: false,
    mcp: "none",
    ...(rawOptions || {}),
  };

  return (tree, context) => {
    const log = (msg) => context?.logger?.info?.(msg);
    const warn = (msg) => context?.logger?.warn?.(msg);
    configureStyles(tree, options, log);
    configureAppConfig(tree, options, log, warn);
    configureMcp(tree, options, log, warn);
    return tree;
  };
}

module.exports = { ngAdd };
