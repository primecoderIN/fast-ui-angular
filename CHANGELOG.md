# Changelog

All notable changes to `@primecoderin/fast-ui-angular` are documented in this file.

## Unreleased

## 1.0.0 - 2026-12-25

Initial release of `@primecoderin/fast-ui-angular`, an accessible Angular 19–22 design system and component library
with 1:1 feature parity with `@primecoderin/fast-ui-react` plus Angular-native DX foundations:

- **Design Tokens & Theming:** 161 `--fast-*` CSS custom properties across Light, Dark, System, and LTR/RTL modes,
  runtime multi-tenant branding via `createTheme`, CSP `nonce` injection, density modes (`compact`, `comfortable`,
  `spacious`), and self-hosted variable Inter WOFF2 font files.
- **7 Angular Package Format (APF) Entry Points:** main (`.`), `/forms`, `/charts`, `/editor`, `/editor-forms`,
  `/signals`, and `/testing`, verified with automated tree-shaking bundle checks (`/* @__PURE__ */` annotations and
  > 95% dead-code elimination on single-component imports).
- **166 Standalone `OnPush` Signal Components:** 130 core UI components, 28 Reactive Forms & `ControlValueAccessor`
  field wrappers (`/forms`), 6 pure SVG responsive data visualization components (`/charts`), and 2 TipTap 3 rich text
  editor components (`/editor`, `/editor-forms`) — zoneless and SSR-safe (`@angular/platform-server`).
- **29 SSR-Safe Signal Primitives & 2 Directives (`/signals`):** browser, observer, keyboard, layout, timer, state,
  and context signals plus `FastFocusTrapDirective` and `FastClickOutsideDirective`.
- **Enterprise DI & Programmatic Overlays:** composable `provideFastUi`, `provideFastUiDensity`,
  `provideFastUiLocale`, `provideFastUiLabels`, and `provideFastUiDefaults` providers, plus `FastDialogService`,
  `FastDrawerService`, and `FastConfirmService` built on `@angular/cdk/overlay`.
- **Testing Harnesses & CLI Schematics:** 14 Angular CDK `ComponentHarness` classes in
  `@primecoderin/fast-ui-angular/testing` and interactive `ng add @primecoderin/fast-ui-angular` schematic.
- **Documentation, AI & MCP Tooling:** 23 guides in `docs/`, generated `llms.txt` / `llms-full.txt`, interactive
  166-component playground site (`https://primecoderin.github.io/fast-ui-angular/`), and companion
  `@primecoderin/fast-ui-angular-mcp` documentation server.
