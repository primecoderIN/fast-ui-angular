# Changelog

All notable changes to `@primecoderin/fast-ui-angular` are documented in this file.

## Unreleased

## 1.1.0 - 2026-12-27

Major developer experience, Angular 22 Signal Forms, enterprise data, AI chat UI, and MCP v1.1 upgrade (184 standalone
components, 6 directives, 29 signal primitives, 26 CDK test harnesses):

- **Canonical API Polish & Angular 22 Signal Forms Readiness:**
  - Unified `readonly` (replacing `readOnly`), `loading` (replacing `isLoading`), and `FastToastService` (replacing
    `FastUiToastService`) across all components, stories, docs, and tests.
  - Added Angular `{ transform: booleanAttribute }` transforms on boolean inputs (`disabled`, `required`, `readonly`,
    `loading`, `fullWidth`, `striped`, `dense`, `selectable`, `expandable`, `multiple`, `showTicks`, etc.) so bare
    HTML attributes work natively (`<fast-button disabled loading>`).
  - Updated `<fast-status-badge>` to accept projected `<ng-content />` with optional `[label]`.
  - Forwarded `[required]` / `aria-required` across all `/forms` and `/editor-forms` wrappers.
  - Wired Angular 22 Stable Signal Forms (`FormValueControl` / `FormCheckboxControl`) compliance across plain controls
    (`readonly`, `invalid`, `required`, and `(touch)` output emitted on blur).
  - Added lightweight `slotClasses` overrides on complex composites (`FastSelectFieldComponent`, `FastTabsComponent`,
    `FastDataTableComponent`) and quick `presets` on `FastDateRangePickerComponent`, `prefix`/`suffix` on
    `FastNumberFieldComponent`, `integerOnly`/`groupSize` on `FastOtpInputComponent`, and `showTicks` on `FastSliderComponent`.
- **Declarative Child Composition:**
  - Added `<fast-tab>` inside `<fast-tabs>`, `<fast-accordion-item>` inside `<fast-accordion>`, and `<fast-column>`
    inside `<fast-data-table>` alongside existing `[items]` / `[columns]` arrays.
- **Enterprise Data & Financial/Auth Inputs:**
  - Upgraded `FastDataTableComponent` with global & per-column filtering (`filterable`, `[(filterQuery)]`,
    `[(columnFilters)]`), Shift+Click multi-column sorting (`multiSort`, `[(sorts)]`), logical start/end column pinning
    (`pinned: "start" | "end"`), built-in RFC 4180 CSV export (`dataTableToCsv`, `exportCsv()`, `exportable`), and
    optional zero-dependency signal virtual row windowing (`virtualHeight`, `rowHeight`).
  - Added `FastTreeTableComponent`, `FastVirtualListComponent`, `FastImageLightboxComponent`,
    `FastPasswordFieldComponent` (+ `evaluatePasswordStrength` & `FastFormPasswordFieldComponent`), and
    `FastCurrencyFieldComponent` (+ `FastFormCurrencyFieldComponent`).
- **AI Chat UI, Enterprise Admin, Utility Directives & Harnesses:**
  - Added AI chat UI primitives: `FastMessageBubbleComponent`, `FastMessageScrollerComponent`, `FastCodeBlockComponent`,
    and `FastTraceComponent`.
  - Added enterprise admin components: `FastReorderListComponent`, `FastWatermarkComponent`, `FastAffixComponent`, and
    `FastBackToTopComponent`.
  - Added 4 zero-bloat utility directives: `FastAutoFocusDirective`, `FastSensitiveDirective`,
    `FastHighlightDirective` (DOM-safe, zero `innerHTML`), and `FastKeyFilterDirective`.
  - Expanded `@primecoderin/fast-ui-angular/testing` from 14 to **26 Angular CDK `ComponentHarness` classes**.
- **MCP Server v1.1 (`@primecoderin/fast-ui-angular-mcp`):**
  - Added `get_example` (Storybook-backed code examples), `validate_usage` (static Angular `<fast-*>` template
    validator), `fast-ui://index.json` + per-component `fast-ui://components/<selector>` resources, and 4 built-in
    prompts (`use_component`, `build_form`, `theme_app`, `audit_usage`).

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
