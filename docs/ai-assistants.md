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
node_modules/@primecoderin/fast-ui-angular/llms.txt
node_modules/@primecoderin/fast-ui-angular/llms-full.txt
```

For example, add to your project's `CLAUDE.md` or `AGENTS.md`: "UI components come from
`@primecoderin/fast-ui-angular`; read `node_modules/@primecoderin/fast-ui-angular/llms.txt` before creating or
editing UI." In this repository, `npm run docs` regenerates them.

## The MCP server

`@primecoderin/fast-ui-angular-mcp` gives Claude Code, Cursor, VS Code and other MCP assistants the library's exact
API: every component's selector, import path, inputs/models/outputs, all 29 `/signals` utilities, all 161 tokens
(light, dark, RTL and Tailwind utilities), and all 22 guides. Add it once:

```bash
claude mcp add fast-ui-angular -- npx -y @primecoderin/fast-ui-angular-mcp
```

Configuration for Cursor, Windsurf, VS Code and the full list of tools and `fast-ui://guides/<topic>` resources are
in [the MCP server's README](https://github.com/primecoderIN/fast-ui-angular/blob/master/mcp/README.md).

## Which one

|          | `llms.txt`                                                         | MCP server                                                         |
| -------- | ------------------------------------------------------------------ | ------------------------------------------------------------------ |
| Setup    | none: files ship inside `node_modules`                             | one command, run on demand via `npx`                               |
| Cost     | loads the whole file (`llms-full.txt` is large)                    | returns only the answer to each lookup                             |
| Best for | project instruction files (`AGENTS.md`, `CLAUDE.md`), non-MCP apps | looking up exact selectors, inputs, signals, tokens or guides live |
