# AI coding assistants

Two tools help coding assistants (Claude Code, Cursor, VS Code Copilot, Windsurf and other MCP clients) use
`@primecoderin/fast-ui-angular` accurately: the `llms.txt` files, which need zero setup, and an offline MCP server,
which answers targeted questions on demand. Both are generated directly from the library's TypeScript source and
guides, so they always match the installed version.

## llms.txt and llms-full.txt

The npm package ships two plain Markdown files following the [llms.txt](https://llmstxt.org) convention:

- **`llms.txt`** is a compact index: the rules to know before writing code (entries, selectors, Signals/zoneless,
  no built-in text, tokens instead of colour values) plus a one-line summary and link to every guide in `docs/`.
- **`llms-full.txt`** inlines every guide, all 161 `--fast-*` design tokens and the complete component and signal
  reference into one file for loading whole into a context window.

They ship directly inside `node_modules` (no network required) and are also published on the docs site:

```text
node_modules/@primecoderin/fast-ui-angular/SKILL.md
node_modules/@primecoderin/fast-ui-angular/llms.txt
node_modules/@primecoderin/fast-ui-angular/llms-full.txt
```

`SKILL.md` is a concise, self-contained agent skill file (also exported at `@primecoderin/fast-ui-angular/SKILL.md`)
covering installation, all 16 sub-entries, Angular 22 Signal Forms, Router integration, tokens, and MCP verification.
For example, add to your project's `CLAUDE.md` or `AGENTS.md`: "UI components come from
`@primecoderin/fast-ui-angular`; read `node_modules/@primecoderin/fast-ui-angular/SKILL.md` before creating or
editing UI." In this repository, `npm run docs` regenerates `llms.txt` and `llms-full.txt`.

## The MCP server

`@primecoderin/fast-ui-angular-mcp` gives Claude Code, Cursor, VS Code and other MCP assistants the library's exact
API across 9 tools (`get_overview`, `list_exports`, `get_export`, `get_example`, `validate_usage`, `list_tokens`,
`list_guides`, `get_guide`, `search_docs`), 4 built-in prompts (`use_component`, `build_form`, `theme_app`,
`audit_usage`), and 200+ resources (`fast-ui://index.json`, `fast-ui://components/<selector>`,
`fast-ui://guides/<topic>`): all 186 components across all 16 granular APF sub-entries (with content-projection slots
and Storybook examples), 29 `/signals` utilities, 10 directives, 26 CDK harnesses, 161 tokens (light, dark, RTL and
Tailwind utilities), and 22 guides. Configure it in one command for VS Code, Cursor, Claude Code, or Codex:

```bash
npx @primecoderin/fast-ui-angular-mcp init --client vscode   # or cursor | claude | codex | all
```

Configuration for Cursor, Windsurf, VS Code and the full list of tools and `fast-ui://guides/<topic>` resources are
in [the MCP server's README](https://github.com/primecoderIN/fast-ui-angular/blob/master/mcp/README.md).

## Which one

|          | `llms.txt`                                                         | MCP server                                                         |
| -------- | ------------------------------------------------------------------ | ------------------------------------------------------------------ |
| Setup    | none: files ship inside `node_modules`                             | one command, run on demand via `npx`                               |
| Cost     | loads the whole file (`llms-full.txt` is large)                    | returns only the answer to each lookup                             |
| Best for | project instruction files (`AGENTS.md`, `CLAUDE.md`), non-MCP apps | looking up exact selectors, inputs, signals, tokens or guides live |
