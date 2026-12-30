# Changelog

All notable changes to `@primecoderin/fast-ui-angular` are documented in this file.

## Unreleased

## 2.0.0 - 2026-12-30

Major release delivering zero-barrel `lucide` / `date-fns` production builds, finer APF sub-entry isolation
(`/pickers-forms`, `/qr-code`), Angular 22 Signal Forms (`[formField]`) completion across all 36 controls, Angular
Router integration, AI prompt composer components (**186 components**, **10 directives**, **29 signal primitives**),
deep static-audit security/overlay/a11y hardening, and a 100% real-Chromium Playwright full-API E2E suite.

### Breaking Changes

- **Breaking:** Removed `lucide` from library runtime dependencies by inlining the 73 Lucide SVG `IconNode` tuples
  used by Fast UI and `FAST_ICONS` into generated internal modules (`npm run icons`). **Migration:** If your app
  imported icons from `"lucide"`, install `lucide` directly in your app or pass icons from `FAST_ICONS` /
  `provideFastUiIcons(FAST_ICONS)`.
- **Breaking:** Split date/time form fields (`FastFormDateInputFieldComponent`, `FastFormTimeInputFieldComponent`,
  `FastFormDateTimeFieldComponent`, `FastFormDateRangeFieldComponent`) out of `@primecoderin/fast-ui-angular/forms`
  into `@primecoderin/fast-ui-angular/pickers-forms`, moved `FastTransferListComponent` from `/data` to `/inputs`, and
  moved `FastQrCodeComponent` + `qrPath` out of `/core` into `@primecoderin/fast-ui-angular/qr-code`. **Migration:**
  Update sub-entry imports accordingly (root barrel `@primecoderin/fast-ui-angular` still re-exports all symbols).
- **Breaking:** `localStorageSignal` and `sessionStorageSignal` now return a callable Angular `WritableSignal<T>` with
  a `.remove()` method instead of `{ value, set, remove }`. **Migration:** Replace `sig.value()` with `sig()`.
- **Breaking:** `<fast-message-bubble>` now projects custom actions via canonical `slot="actions"` instead of the
  `[actions]` attribute. **Migration:** Replace `<span actions>...</span>` with `<span slot="actions">...</span>`.
- **Breaking:** Pruned duplicate legacy alias inputs (`visible`, `current`, `fill`, `level`, `tone`, `hideGrid`,
  `hideLegend`, `hideIndicators`, `standard`, `row`/`column`, `bodyLarge`/`bodySmall`, `read`, `chosen`/`moveTo*`) so
  every concept has a single canonical input name. **Migration:** Use the canonical inputs documented in
  `docs/components.md`.

### Added

- **Angular 22 Signal Forms `[formField]` Support:** Completed `FormUiControl` bindings (`errors`, `hidden`,
  `disabledReasons`, `touched`, `dirty`, `touch`, `focus()`) across all 36 interactive controls with zero
  `@angular/forms` dependency in non-form entries.
- **AI Prompt Composer (186 components total):** Added `FastPromptInputComponent` (`<fast-prompt-input>`) and
  `FastPromptSuggestionsComponent` (`<fast-prompt-suggestions>`) to `@primecoderin/fast-ui-angular/ai`.
- **Angular Router Integration & Native Directives (10 directives total):** Added zero-dependency
  `provideFastUiRouter(Router)` / `provideFastUi({ router })` with `routerLink`, `queryParams`, `fragment`, and
  `routerLinkActiveOptions` on `<fast-link>`, `<fast-side-nav>`, `<fast-navigation-menu>`, `<fast-breadcrumbs>`, and
  `<fast-menu-link-item>`, plus `FastLinkDirective`, `FastButtonDirective`, `FastInputDirective`, and
  `FastTooltipDirective`.
- **Overlay Stacking, Drawer Resize, DataTable Enterprise Features & Toast Promises:** Added `FastOverlayStackService`
  (dynamic `z-index` + topmost-only `Escape` coordination), `FastToastService.promise(...)` / `loading(...)` /
  `update(...)`, pointer & keyboard resizing on `FastDrawerComponent`, `lazy` server-side mode + `(stateChange)` +
  CDK-portaled column visibility chooser + `[footerTemplate]` on `FastDataTableComponent`, and `FastIdService` for
  per-request SSR-safe IDs.
- **Additive Tailwind CSS 4 & Subtree Theming:** Added opt-in `@primecoderin/fast-ui-angular/foundation-additive.css`
  (and `theme-additive.css`), scoped subtree `[data-theme="dark"]` / `[data-theme="light"]` nesting, semantic
  `data-slot="..."` attributes across 15 composites, global `provideFastUiDefaults({ slotClasses })`, and
  `[optionTemplate]` / `[itemTemplate]` overrides on `FastSelectFieldComponent`, `FastComboboxComponent`,
  `FastMultiSelectComponent`, `FastTreeSelectComponent`, `FastCascaderComponent`, and `FastListComponent`.
- **MCP Server, Agent Skill & Tooling:** Packaged `@primecoderin/fast-ui-angular/SKILL.md`, added idempotent
  `npx @primecoderin/fast-ui-angular-mcp init --client vscode|cursor|claude|codex|all`, surfaced exact granular
  sub-entry paths and `<ng-content>` slots in MCP catalog & docs, upgraded `ng add` with `tailwind-additive` and
  `--router`, added `npm run bench:build` and `npm run test:coverage`, and added a 100% real-Chromium Playwright
  full-API E2E suite (`npm run build:e2e`, `npm run test:e2e`) covering **186/186 components**, **10/10 directives**,
  **2,137/2,137 API members**, **116/116 live-fired outputs**, and **18 behavioral scenarios**.

### Changed

- **Fast Production Builds:** Replaced root `from "date-fns"` imports in `/pickers` with direct subpath imports
  (`date-fns/addDays`, `date-fns/format`, etc.) and eliminated all runtime `"lucide"` barrel imports.
- **CDK-Portaled Pagination & Universal `booleanAttribute`:** Replaced the native `<select>` in `<fast-pagination>`
  `[pageSizeOptions]` with a CDK-portaled combobox/listbox dropdown, added `avatarSrc`/`avatarAlt`/`avatarName`/`align`
  to `<fast-message-bubble>`, unified `"error"` / `"danger"` / `"destructive"` tone handling, and applied
  `{ transform: booleanAttribute }` to all 451 boolean inputs across the library.

### Security

- Exported `isSafeUrl()` from `/core` and root, rejecting `javascript:` / `vbscript:` / `data:` / control-character
  obfuscation as well as `/\` and `\/` protocol-relative bypasses across `FastRouterBridgeService`, `FastListComponent`,
  and TipTap's Link extension (`protocols`, `isAllowedUri`, `shouldAutoLink`), backed by `npm run test:security`.

### Fixed

- **Overlays & Focus:** Moved `cdkOverlayOrigin` off `display: contents` hosts (`FastComboboxComponent`,
  `FastAutocompleteComponent`, `FastMultiSelectComponent`, `FastMentionsInputComponent`), eliminated synchronous
  `ref.close()` TDZ races and route-navigation scroll-lock leaks in `FastDialogService` / `FastDrawerService`, fixed
  portaled submenu clicks inside `FastContextMenuComponent`, fixed `FastPopconfirmComponent` async `[loading]`
  auto-close, fixed `FastEditableTextComponent` zoneless focus/restore, and hardened `FastImageLightboxComponent`
  z-index, backdrop, focus trap, and key event deduplication.
- **Inputs, Forms, Pickers, Data, Charts, Directives & Signals:** Preserved `updateOn: 'blur' | 'submit'` drafts in
  `bindFormControl()`, added locale-aware decimal parsing (`de-DE`, etc.) without rounding/100x errors in
  `FastCurrencyFieldComponent` and `FastNumberFieldComponent`, enforced `[readonly]` across all interactive controls,
  fixed mid-entry `FastTimeInputComponent` clamping, virtual-table shrink scroll clamping, numeric sort ordering,
  compact density `td.p-0` padding, `FastDonutChartComponent` `NaN` guards, projected `FastCarouselComponent` slide
  sizing, `FastCodeBlockComponent` `[wrap]` sync, hidden-to-visible `FastPromptInputComponent` height,
  `FastPaginationComponent` `siblingCount` & page clamping, `FastTabsComponent` roving tabindex with disabled first
  tabs, `FastSensitiveDirective` keyboard toggling, non-destructive `aria-describedby` merging on
  `FastTooltipDirective`, non-clobbering host classes on `FastButtonDirective` / `FastLinkDirective` /
  `FastInputDirective`, and `NG0950` safety for required inputs in `debouncedSignal` / `throttledSignal` /
  `previousSignal`.
- **Styles, MCP, Schematics & Storybook:** Removed all internal wiped Tailwind CSS 4 utilities (`rounded-2xl`,
  `shadow-xs`, etc.), fixed subtree light-in-dark `@custom-variant dark` and RTL font preservation, restored
  ProseMirror `<code>` background, upgraded quote-aware tag scanning in MCP `validate_usage`, and fixed `ng add`
  schematic detection and Storybook CI builds.

## 1.2.1 - 2026-12-27

- Patch release for direct npm publishing of `@primecoderin/fast-ui-angular` and `@primecoderin/fast-ui-angular-mcp` so
  package READMEs render cleanly on `npmjs.com`.

## 1.2.0 - 2026-12-27

Best-in-class tree-shaking, granular APF entry points, per-entry CSS bundles, zero-bloat opt-in icon registry, and
Chromium WCAG AA hardening across all 184 components:

- **15 Granular Angular Package Format (APF) Entry Points:**
  - Split the root entry into 8 focused, zero-cycle domain secondary entries — `@primecoderin/fast-ui-angular/core`,
    `/inputs`, `/pickers` (isolating `date-fns`), `/overlays`, `/data`, `/navigation`, `/ai`, and `/directives` (zero
    internal or CDK dependencies, ~2.2 kB gzip) — alongside `/forms`, `/charts`, `/editor`, `/editor-forms`, `/signals`,
    `/testing`, and the convenience root barrel `@primecoderin/fast-ui-angular` (~0.8 kB gzip pure re-exports).
  - Dramatically reduces `tsc` / `ng serve` parse size and lets Tailwind CSS 4 `@source` scan only the sub-entries your
    application imports.
- **Per-Entry Prebuilt Minified CSS (`styles/<entry>.css`):**
  - Added 10 per-entry minified stylesheets (`styles/core.css`, `styles/inputs.css`, `styles/pickers.css`,
    `styles/overlays.css`, `styles/data.css`, `styles/navigation.css`, `styles/ai.css`, `styles/charts.css`,
    `styles/editor.css`, `styles/forms.css`) alongside the all-in-one `styles.css` and `foundation.css`.
- **Zero-Bloat Opt-In Icon Registry (`provideFastUiIcons` & `FAST_ICON_REGISTRY`):**
  - Decoupled `FastIconComponent` from static `FAST_ICONS`, so importing `FastButtonComponent` bundles **zero** `lucide`
    icons when passing direct icon nodes (`[icon]="plusIcon"`). Call `provideFastUiIcons(FAST_ICONS)` (or pass
    `provideFastUi({ icons })`) only if you use string icon names (`icon="search"`).
- **Accessibility & Hardening Fixes:**
  - Stripped reflected host `role` attribute from `<fast-message-bubble>` (`[attr.role]="null"`) for strict WCAG 4.1.2
    ARIA compliance.
  - Added `tabindex="0"` keyboard focus access to scrollable containers in `FastVirtualListComponent`,
    `FastMessageScrollerComponent`, and `FastCodeBlockComponent`.
  - Expanded Node SSR tests (`@angular/platform-server`), Full Playground (`184` components), all 26 CDK harness specs,
    and Chromium Playwright `axe-core` WCAG AA audits across all `v1.1` Storybook stories.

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
