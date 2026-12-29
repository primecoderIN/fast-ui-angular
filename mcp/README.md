# @primecoderin/fast-ui-angular-mcp

An [MCP](https://modelcontextprotocol.io) server that teaches coding assistants (Claude Code, Cursor, VS Code
Copilot, Windsurf, and any MCP client) how to use **@primecoderin/fast-ui-angular**: exact granular import paths across
all 16 Angular Package Format sub-entries, all 186 components with selectors, Signal inputs/models/outputs and
content-projection slots, all 29 `/signals` primitives, 10 directives, 26 CDK harnesses, all 161 `--fast-*` design
tokens, Storybook-backed examples, template validation, and all 22 guides. Everything it serves is generated from the
library's TypeScript source, Storybook stories, and `docs/`, so it matches the version it ships with.

## Add it to your assistant

It runs via `npx`; nothing to install in your Angular app.

**One-command setup (VS Code, Cursor, Claude Code, Codex)**

```bash
npx @primecoderin/fast-ui-angular-mcp init --client vscode   # or cursor | claude | codex | all
```

Or configure manually:

**Claude Code**

```bash
claude mcp add fast-ui-angular -- npx -y @primecoderin/fast-ui-angular-mcp
```

**Cursor** (`.cursor/mcp.json`) and **Windsurf** (`~/.codeium/windsurf/mcp_config.json`)

```json
{
  "mcpServers": {
    "fast-ui-angular": {
      "command": "npx",
      "args": ["-y", "@primecoderin/fast-ui-angular-mcp"]
    }
  }
}
```

**VS Code** (`.vscode/mcp.json`)

```json
{
  "servers": {
    "fast-ui-angular": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@primecoderin/fast-ui-angular-mcp"]
    }
  }
}
```

Then ask your assistant, for example: "Add a filter drawer with a status select to this standalone Angular component
using fast-ui-angular", or "Theme the app for tenant Acme with primary #6d28d9 and 10px corners".

## What it offers

| Tool                       | Answers                                                                                                                                         |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `get_overview`             | What the library is, how to install and configure `provideFastUi`, its 16 granular APF sub-entries, and how to use these tools.                 |
| `list_exports`             | All 186 components, 29 signal primitives, 7 services, 10 directives, 26 harnesses, functions & types, with selector and exact sub-entry import. |
| `get_export`               | One export in full: granular sub-entry import, selector, description, Signal `input()` / `model()` / `output()` members, and projection slots.  |
| `get_example`              | Real Storybook-backed Angular usage examples for any component or selector.                                                                     |
| `validate_usage`           | Static template audit checking `<fast-*>` selectors, inputs/outputs, deprecated aliases, and required attributes.                               |
| `list_tokens`              | All 161 `--fast-*` design tokens with group, light, dark and right-to-left values and the Tailwind CSS 4 utilities that read each token.        |
| `list_guides`, `get_guide` | All 22 Markdown guides (getting started, SSR & zoneless, theming, forms, signals, charts, customization, testing, accessibility, FAQ, etc.).    |
| `search_docs`              | Keyword search across exports, guides and design tokens.                                                                                        |

Every tool is read-only and works offline. The server also exposes 4 workflow prompts (`use_component`, `build_form`,
`theme_app`, `audit_usage`) and 200+ MCP resources (`fast-ui://index.json`, `fast-ui://components/<selector>`, and
`fast-ui://guides/<topic>`).

## Develop

From the repository root: `npm run mcp:build` writes `mcp/catalog.json` from the library's source and `docs/` and
compiles the server to `mcp/dist/`. `npm test` builds it and runs its tests (`tests/unit/mcp*.test.ts`), including
a stdio MCP client integration test. Inspect it interactively with the MCP Inspector:

```bash
npx @modelcontextprotocol/inspector node mcp/dist/server.js
```

Publish with `npm publish -w mcp --access public` using the same version as `@primecoderin/fast-ui-angular`.
