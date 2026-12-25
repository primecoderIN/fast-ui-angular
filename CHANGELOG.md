# Changelog

All notable changes to `@primecoderin/fast-ui-angular` are documented in this file.

## Unreleased

### Added

- Full 23-guide documentation suite in `docs/` matching `@primecoderin/fast-ui-react` (getting started, SSR &
  zoneless, theming, prop conventions, design principles, customization, icons, TypeScript, forms, dates/files/data,
  charts, advanced components, signals, layout & navigation, internationalization, testing, accessibility, browser
  support, architecture, troubleshooting & FAQ, AI coding assistants, releasing, plus upgraded auto-generated
  `docs/components.md` with selectors and Signal inputs/models/outputs).
- Root repository documentation (`README.md` overhaul, `CONTRIBUTING.md`, `SUPPORT.md`, expanded `AGENTS.md` and
  `mcp/README.md`) and GitHub issue/PR templates.
- MCP server `list_guides` and `get_guide` tools, `fast-ui://guides/<topic>` resources, token groups/utilities, and
  component Signal `input()` / `model()` / `output()` extraction in `mcp/catalog.json`.
- GitHub Actions workflows for CI, automated npm releases, and GitHub Pages deployment of the live Docs &
  166-Component Playground (`https://primecoderin.github.io/fast-ui-angular/`).
- Automated production bundle tree-shaking verification (`tests/unit/tree-shaking.test.ts`) and `/* @__PURE__ */`
  annotations across library modules to guarantee unused components are eliminated by bundlers.
- **Tier 1 Angular-Native DX & Enterprise Foundations**:
  - Programmatic overlay services (`FastDialogService`, `FastDrawerService`, `FastConfirmService`, `FastDialogRef`,
    `FAST_DIALOG_DATA`, `FAST_DIALOG_REF`) built on `@angular/cdk/overlay` with focus trapping, scroll lock,
    RTL-aware logical drawer edges, and typed `afterClosed()` promises + signals.
  - Global DI density, locale, component defaults and i18n label providers (`provideFastUiDensity`,
    `provideFastUiLocale`, `provideFastUiLabels`, `provideFastUiDefaults`) with automatic fallbacks in
    `<fast-app-toaster>`, calendars/pickers, and `FastConfirmService`.
  - New `@primecoderin/fast-ui-angular/testing` secondary APF entry shipping 14 Angular CDK `ComponentHarness`
    classes (`FastButtonHarness`, `FastTextFieldHarness`, `FastSelectFieldHarness`, `FastCheckboxFieldHarness`,
    `FastSwitchFieldHarness`, `FastTabsHarness`, `FastDialogHarness`, `FastDrawerHarness`, `FastMenuHarness`,
    `FastDataTableHarness`, `FastAlertHarness`, `FastAccordionHarness`, `FastPaginationHarness`, `FastToasterHarness`).
  - Angular CLI `ng add @primecoderin/fast-ui-angular` schematic with interactive prompts for prebuilt vs Tailwind 4
    styles, theme, direction, density, and optional VS Code / Cursor MCP config.

## 1.0.0 - 2026-12-24

Initial release of `@primecoderin/fast-ui-angular`, achieving 1:1 feature parity with `@primecoderin/fast-ui-react`:

- 161 `--fast-*` design tokens (Light, Dark, System, LTR/RTL, runtime white-label `createTheme`, CSP `nonce`,
  self-hosted Inter font).
- 6 Angular Package Format (APF) secondary entry points: main, `/forms`, `/charts`, `/editor`, `/editor-forms`, and
  `/signals`.
- 166 standalone, `OnPush`, Signal-driven, zoneless & SSR-safe Angular components (130 main — covering all 128 React
  core components plus `FastIconComponent` and `FastAppToasterComponent` — 28 `/forms`, 6 pure SVG `/charts`, 2
  TipTap `/editor` + `/editor-forms`).
- 29 SSR-safe Signal primitives & 2 template directives in `/signals`.
- MCP documentation server (`@primecoderin/fast-ui-angular-mcp`) and generated `llms.txt` / `llms-full.txt` /
  `docs/components.md`.
