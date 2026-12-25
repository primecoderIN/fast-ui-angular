# Changelog

## 1.0.0 - 2026-12-24

Initial release of `@primecoderin/fast-ui-angular`, achieving 1:1 feature parity with `@primecoderin/fast-ui-react`:

- 161 `--fast-*` design tokens (Light, Dark, System, LTR/RTL, runtime white-label `createTheme`, CSP `nonce`, self-hosted Inter font).
- 6 Angular Package Format (APF) secondary entry points: main, `/forms`, `/charts`, `/editor`, `/editor-forms`, and `/signals`.
- 166 standalone, `OnPush`, Signal-driven, zoneless & SSR-safe Angular components (130 main — covering all 128 React core components plus `FastIconComponent` and `FastAppToasterComponent` — 28 `/forms`, 6 pure SVG `/charts`, 2 TipTap `/editor` + `/editor-forms`).
- 29 SSR-safe Signal primitives & directives in `/signals`.
- MCP documentation server (`@primecoderin/fast-ui-angular-mcp`) and generated `llms.txt` / `llms-full.txt` / `docs/components.md`.
