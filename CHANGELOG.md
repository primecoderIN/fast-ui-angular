# Changelog

All notable changes to `@primecoderin/fast-ui-angular` are documented in this file.

## Unreleased

- **Comprehensive Static Audit Fixes & 100% Chromium Playwright Full-API E2E Suite:**
  - Hardened overlay positioning, stacking, and focus behavior: moved `cdkOverlayOrigin` off `display: contents` hosts
    (`FastComboboxComponent`, `FastAutocompleteComponent`, `FastMultiSelectComponent`, `FastMentionsInputComponent`),
    eliminated synchronous `ref.close()` TDZ races and route-navigation scroll-lock leaks in `FastDialogService` /
    `FastDrawerService`, unified topmost-only `Escape` dismissal across stacked dialogs/drawers/popovers/tooltips/menus/
    submenus/context menus/lightboxes via `FastOverlayStackService`, fixed portaled submenu clicks inside
    `FastContextMenuComponent`, fixed `FastPopconfirmComponent` async `[loading]` dismissal, fixed
    `FastEditableTextComponent` zoneless focus/restore, and hardened `FastImageLightboxComponent` z-index, backdrop,
    focus trap, and event deduplication.
  - Hardened inputs, forms, pickers, data, charts, directives, signals, and security: rejected `/\` and `\/`
    protocol-relative URL bypasses in `isSafeUrl()`, preserved `updateOn: 'blur' | 'submit'` drafts in
    `bindFormControl()`, enforced `[readonly]` across all interactive choice/select/editor/transfer controls, added
    locale-aware decimal parsing (`de-DE`, etc.) without rounding/100x bugs in `FastCurrencyFieldComponent` and
    `FastNumberFieldComponent`, fixed mid-entry `FastTimeInputComponent` clamping, wired `optionTemplate` / `slotClasses`
    in `FastTreeSelectComponent` and `FastCascaderComponent`, fixed virtual-table shrink scroll clamping, numeric sort
    ordering, compact density `td.p-0` styling, `FastDonutChartComponent` `NaN` guards, projected `FastCarouselComponent`
    scroll sizing, `FastCodeBlockComponent` `[wrap]` sync, hidden-to-visible `FastPromptInputComponent` height,
    `FastTabsComponent` roving tabindex with disabled first tabs, `FastSensitiveDirective` keyboard toggling,
    non-destructive `aria-describedby` merging in `FastTooltipDirective`, non-clobbering host classes in
    `FastButtonDirective`/`FastLinkDirective`/`FastInputDirective`, and `NG0950` safety for required inputs in
    `debouncedSignal` / `throttledSignal` / `previousSignal`.
  - Fixed CSS, tooling, schematics, Storybook, and MCP server: scoped `@custom-variant dark` and subtree light-in-dark
    themes in `theme.css` / `theme-additive.css` / `tokens.css` (preserving RTL font family and ProseMirror `<code>`
    background), added `--fast-z-overlay`, fixed `ng add` schematic style modes & standalone detection, fixed Storybook
    CSS and CI builds, upgraded `mcp/src/server.ts` `validate_usage` tag scanning for quoted `>` attributes, and
    corrected `FastPaginationComponent` `siblingCount` & page clamping.
  - Added a real-Chromium Playwright 100% API E2E suite (`npm run build:e2e`, `npm run test:e2e`) verifying **186/186
    components**, **10/10 directives**, **2,137/2,137 declared inputs/models/outputs**, **116/116 live-fired outputs**,
    and **18 behavioral & regression scenarios** with zero browser errors or overlay/scroll-lock leaks.
- **Angular 22 Signal Forms `[formField]` Completion, AI Prompt Composer, & Competitive Platform Upgrades (186 components):**
  - Completed full Angular 22 `@angular/forms/signals` (`FormUiControl`) support across all 36 interactive controls
    (`errors`, `hidden`, `disabledReasons`, `touched`, `dirty`, `touch`, `focus()`) with zero `@angular/forms`
    dependency in non-form entries — `<fast-text-field [formField]="f.email" />` automatically displays validation
    messages, hides when `hidden()`, and syncs touched/disabled/readonly state.
  - Added `FastPromptInputComponent` (`<fast-prompt-input>` with auto-growing textarea, IME-safe `Enter`/`Shift+Enter`,
    `streaming` Stop button, and `slot="header"`/`slot="footer"`/`slot="actions"`) and `FastPromptSuggestionsComponent`
    (`<fast-prompt-suggestions>` in `"pills"` and `"cards"` variants) to `@primecoderin/fast-ui-angular/ai`, bringing
    the catalog to **186 components**.
  - Added `FastToastService.promise(...)`, `toast.loading(...)`, `toast.update(...)`, remaining-time pause tracking,
    and `data-paused` / `data-intent` attributes on `<fast-app-toaster>`.
  - Added `FastOverlayStackService` (`@primecoderin/fast-ui-angular/overlays`) coordinating dynamic `z-index` and
    topmost-only `Escape` dismissal across stacked `<fast-dialog>`, `<fast-drawer>`, and `<fast-command-palette>`
    overlays.
  - Enabled subtree `[data-theme="dark"]` and `[data-theme="light"]` scoping across `tokens.css`, `brandingToCss()`,
    and `createTheme()` so dark and light sections nest cleanly on the same page.
  - Added semantic `data-slot="..."` attributes across all 15 composite components and global `slotClasses` overrides
    in `provideFastUiDefaults({ slotClasses })` (deep-merged cleanly before per-instance `[slotClasses]`).
  - Added pointer & keyboard edge resizing (`resizable`, `minSize`, `maxSize`, `resizeLabel`, `(resized)`) to
    `FastDrawerComponent` and a built-in CDK-portaled column visibility popover (`columnToggleable`, `columnsLabel`)
    to `FastDataTableComponent`.
  - Shipped a packaged agent `SKILL.md` (`@primecoderin/fast-ui-angular/SKILL.md`) and added the idempotent
    `npx @primecoderin/fast-ui-angular-mcp init --client vscode|cursor|claude|codex|all` CLI installer.
  - Expanded interactive component test coverage (`tests/components/v1-3-upgrades.spec.ts` and
    `tests/components/coverage-interactions.spec.ts`) across Signal Forms, advanced inputs, data display, menus, and
    date/time pickers.
- **Zero Runtime Barrel Imports (`lucide` & `date-fns`) for Fast Production Builds:**
  - Inlined the 70 Lucide SVG `IconNode` tuples used by Fast UI and `FAST_ICONS` into generated
    `core/icons/lucide-nodes.ts` (`npm run icons`), eliminating all runtime imports from the 2,212-file `"lucide"`
    barrel and removing `lucide` from library runtime dependencies.
  - Replaced root `from "date-fns"` imports in `/pickers` with direct subpath imports (`date-fns/addDays`,
    `date-fns/format`, etc.) so Angular production builds no longer transform all 304 `date-fns` modules.
- **Finer Sub-Entry Isolation (`/pickers-forms` & `/qr-code`):**
  - Split `FastFormDateInputFieldComponent`, `FastFormTimeInputFieldComponent`, `FastFormDateTimeFieldComponent`, and
    `FastFormDateRangeFieldComponent` into `@primecoderin/fast-ui-angular/pickers-forms` (and moved
    `FastTransferListComponent` to `/inputs`), removing `/pickers`, `date-fns`, and `/data` from `/forms`.
  - Moved `FastQrCodeComponent` and `qrPath` into `@primecoderin/fast-ui-angular/qr-code` (still re-exported from the
    root barrel), removing `uqr` from `/core` and `/data`.
- **CDK-Portaled Pagination Selector & Angular Router Integration:**
  - Replaced the native `<select>` in `<fast-pagination>` `[pageSizeOptions]` with an accessible CDK-portaled
    combobox/listbox dropdown (and added `getPageSize()` / `selectPageSize()` to `FastPaginationHarness`).
  - Added zero-dependency Angular Router integration (`provideFastUiRouter(Router)` and `provideFastUi({ router })`)
    with `routerLink`, `queryParams`, `fragment`, and `routerLinkActiveOptions` on `<fast-link>`, `<fast-side-nav>`,
    `<fast-navigation-menu>`, `<fast-breadcrumbs>`, and `<fast-menu-link-item>` (preserving middle-click / Ctrl+click
    and automatic active state), plus `FastLinkDirective` (`a[fastLink]`) and `FastButtonDirective`
    (`a[fastButton], button[fastButton]`) for native `[routerLink]` composition.
- **Messaging, Theme, & API Polish:**
  - Added `avatarSrc`, `avatarAlt`, `avatarName`, neutral `align` (`"auto" | "start" | "end" | "center"`), and
    canonical `slot="actions"` projection to `<fast-message-bubble>` (replacing `[actions]`).
  - Fixed all internal wiped Tailwind CSS 4 utilities (`rounded-2xl`, `rounded-xs`, `shadow-xs`, `shadow-xl`,
    `leading-relaxed`) across `ai`, `data`, and `directives`, and added an automated CI check across all compiled FESM
    bundles.
  - Added opt-in `@primecoderin/fast-ui-angular/foundation-additive.css` (and `theme-additive.css`) preserving default
    Tailwind CSS 4 scales alongside `--fast-*` tokens for gradual app migrations.
  - Unified `"error"`, `"danger"`, and `"destructive"` tone handling across `FastAlertComponent`, `FastTagComponent`,
    `FastStatusBadgeComponent`, `FastMenuItemComponent`, `FastPopconfirmComponent`, and `FastConfirmService`.
  - Upgraded `localStorageSignal` and `sessionStorageSignal` to return callable Angular `WritableSignal<T>` instances
    (`sig()`, `sig.set()`, `sig.update()`, `sig.asReadonly()`, plus `.remove()`).
- **MCP Server (`@primecoderin/fast-ui-angular-mcp`) Upgrades:**
  - Indexed all 16 granular APF sub-entries so `get_export`, `get_example`, and `list_exports` surface exact sub-entry
    import paths (while retaining `entry: "main"` as a filter alias).
  - Extracted `<ng-content>` content-projection slots into `mcp/catalog.json`, `get_export`, and `docs/components.md`.
  - Upgraded the Storybook AST example extractor so all 184 components return real working examples instead of bare
    stubs.
- **Universal `booleanAttribute`, Canonical API Cleanup, & Security Hardening:**
  - Applied `{ transform: booleanAttribute }` to all remaining 145 boolean inputs across the entire library (451/451
    boolean inputs now work as bare HTML attributes) with an automated regression guard in `tree-shaking.test.ts`.
  - Pruned duplicate legacy alias inputs (`visible`, `current`, `fill`, `level`, `tone`, `hideGrid`, `hideLegend`,
    `hideIndicators`, `standard`, `row`/`column`, `bodyLarge`/`bodySmall`, `read`, `chosen`/`moveTo*`) so every
    concept has a single canonical name.
  - Exported `isSafeUrl()` from `/core` and root, hardened `FastRouterBridgeService` and TipTap's Link extension
    (`protocols`, `isAllowedUri`, `shouldAutoLink`) against `javascript:`/`vbscript:`/`data:` and control-character
    obfuscation, and added dedicated `tests/unit/security.test.ts` and `tests/components/security.spec.ts` suites
    (`npm run test:security`).
- **Native Directives, Consistent Customization, DataTable Server Mode, & Benchmarks:**
  - Added `FastTooltipDirective` (`[fastTooltip]` in `/overlays`) and `FastInputDirective`
    (`input[fastInput], textarea[fastInput]` in `/inputs`), bringing the library to 10 standalone directives.
  - Standardized `[slotClasses]` overrides across 11 multi-part composites (`FastDialogComponent`,
    `FastDrawerComponent`, `FastSideNavComponent`, `FastMessageBubbleComponent`, `FastFieldFrameComponent`,
    `FastAccordionComponent`, `FastAppShellComponent`, `FastPaginationComponent`, `FastComboboxComponent`,
    `FastMultiSelectComponent`, `FastListComponent`) and added `[optionTemplate]` / `[itemTemplate]` custom
    `TemplateRef` overrides to `FastSelectFieldComponent`, `FastComboboxComponent`, `FastMultiSelectComponent`, and
    `FastListComponent`.
  - Upgraded `FastDataTableComponent` with `lazy` server-side mode, `(stateChange)` (`DataTableState`),
    `[(hiddenColumns)]`, and `[footerTemplate]` `<tfoot>` summaries.
  - Upgraded `ng add @primecoderin/fast-ui-angular` with `styleMode: "tailwind-additive"` and `--router` options.
  - Added `scripts/bench-prod-build.mjs` (`npm run bench:build`) measuring minified & gzipped production app slices,
    plus Vitest V8 sourcemap-mapped coverage (`npm run test:coverage` via `@vitest/coverage-v8`).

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
