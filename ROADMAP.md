# `@primecoderin/fast-ui-angular` Roadmap

1:1 Angular 19–22 Standalone + Signals + CDK + Tailwind CSS 4 equivalent of `@primecoderin/fast-ui-react`, extended with Angular-native capabilities (16 granular APF sub-entries, Angular 22 Signal Forms, CDK harnesses, AI chat primitives, and an offline MCP server).

## Current Shipped Architecture

| Area                                                                           | Shipped Count                                                        | Entry                                                                                                                       |
| ------------------------------------------------------------------------------ | -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Design tokens (`--fast-*`, Light/Dark subtree, RTL, `createTheme` white-label) | 161 tokens                                                           | `styles.css`, `styles/*.css`, `foundation.css`, `foundation-additive.css`                                                   |
| Core, Inputs, Pickers, Overlays, Data, Navigation, AI, QR Code                 | 148 components + 8 directives                                        | `/core`, `/inputs`, `/pickers`, `/overlays`, `/data`, `/navigation`, `/ai`, `/directives`, `/qr-code` (re-exported by root) |
| Reactive Forms typed field wrappers (`Form*Field` + CVA)                       | 30 components (26 + 4 date/time)                                     | `/forms`, `/pickers-forms`                                                                                                  |
| Pure SVG theme-aware accessible charts                                         | 6 components                                                         | `/charts`                                                                                                                   |
| TipTap rich text editor + Reactive Forms wrapper                               | 2 components                                                         | `/editor`, `/editor-forms`                                                                                                  |
| SSR-safe Signal & Injection primitives (1:1 parity with React `/hooks`)        | 29 utilities + 2 directives                                          | `/signals`                                                                                                                  |
| Angular CDK `ComponentHarness` suite                                           | 26 harnesses                                                         | `/testing`                                                                                                                  |
| **Total**                                                                      | **186 components, 10 directives, 29 signal utilities, 26 harnesses** | **16 granular sub-entries + root barrel**                                                                                   |

## Completed Phases

- **Phase 0 — Foundation & Build Pipeline**: 16 granular `ng-packagr` APF sub-entries + root barrel, 161 `--fast-*` tokens with subtree `[data-theme="dark"]`/`[data-theme="light"]`, strict `foundation.css` + opt-in `foundation-additive.css` + per-entry `styles/*.css`, self-hosted Inter font, inlined Lucide SVG nodes (zero runtime `lucide` barrel), `createTheme`, `applyTenantBranding`, `FastUiThemeService`, `provideFastUi`, `provideFastUiDefaults` (including global `slotClasses`), `provideFastUiRouter`, and `FastToastService` (`promise()`, hover pause).
- **Phase 1 — Signals Entry (`/signals`)**: All 29 SSR-safe Angular Signal primitives (including callable `WritableSignal` `localStorageSignal`/`sessionStorageSignal`) + 2 directives.
- **Phase 2 — Core Primitives, Layout, Feedback & Display**: Buttons (`a[fastButton]`), Layout (`AppShell`, `ResizablePanels`, `Accordion`), Typography, Feedback, Skeletons, Media, and Cards.
- **Phase 3 — Plain Form Fields, Inputs & Pickers**: All 36 interactive controls with full Angular 22 `@angular/forms/signals` `[formField]` compatibility (`value`/`checked`, `errors`, `hidden`, `disabled`, `disabledReasons`, `readonly`, `touched`, `dirty`, `touch`, `focus()`), `FastInputDirective`, and subpath `date-fns/*` pickers.
- **Phase 4 — Overlays, Navigation, Data Display & AI Chat UI**: Focus-trapped `Dialog`, resizable `Drawer`, `FastOverlayStackService` Escape/z-index stacking, CDK-portaled `Pagination`, Router-integrated `SideNav`/`NavigationMenu`/`Link`/`Breadcrumbs`, `DataTable` (`lazy`, `multiSort`, `columnToggleable`, CSV export, virtual windowing, pinning), `TreeTable`, `VirtualList`, `ImageLightbox`, and full AI Chat UI (`MessageBubble`, `MessageScroller`, `PromptInput`, `PromptSuggestions`, `CodeBlock`, `Trace`).
- **Phase 5 — Optional Entries (`/forms`, `/pickers-forms`, `/charts`, `/editor`, `/editor-forms`, `/qr-code`, `/testing`)**: 30 Reactive Forms wrappers, 6 pure SVG charts, hardened TipTap rich text editor, isolated QR code, and 26 CDK test harnesses.
- **Phase 6 — Verification, Docs, MCP Server & Playground**: Vitest unit, security, SSR, component & V8 coverage suites, production bundle benchmarks (`bench:build`), Chromium Playwright WCAG AA E2E checks, offline MCP server (`@primecoderin/fast-ui-angular-mcp` with `init` CLI installer), packaged `SKILL.md`, `llms.txt`/`llms-full.txt`, Storybook, and live 186-component Playground.

## Planned Next

- Full virtualized spreadsheet / editable data grid (cell editing, range copy/paste, column resize/reorder).
- Month/Week/Day calendar event scheduler.
- Additional Storybook visual regression baselines.
