# @primecoderin/fast-ui-angular

[![npm version](https://img.shields.io/npm/v/@primecoderin/fast-ui-angular.svg)](https://www.npmjs.com/package/@primecoderin/fast-ui-angular)
[![Website](https://img.shields.io/badge/Website-fast--ui--angular-00c5c1.svg)](https://primecoderin.github.io/fast-ui-angular/)
[![Playground](https://img.shields.io/badge/Playground-186_components-4f46e5.svg)](https://primecoderin.github.io/fast-ui-angular/#playground/all)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Angular 19-22](https://img.shields.io/badge/Angular-19--22-dd0031.svg)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8.svg)
![TypeScript](https://img.shields.io/badge/types-included-3178c6.svg)

An Angular 19–22 design system: 161 design tokens (colour, type, radius, shadows, light/dark subtree themes, right to left, tenant
branding), 186 standalone components and patterns, 10 directives, 29 SSR-safe signal primitives, 30 form fields for
Angular Reactive Forms, native Angular 22 Signal Forms `[formField]` support across all 36 interactive controls, and 26
Angular CDK test harnesses — the 1:1 Angular equivalent of
[`@primecoderin/fast-ui-react`](https://github.com/primecoderIN/fast-ui-react). **Angular CDK** provides accessible
overlay, focus-trap and directionality behaviour, **Angular Signals** (`OnPush`, zoneless-ready) drive reactive
state, **Tailwind CSS 4** handles styling, **CVA** defines variants and inlined **Lucide** SVG tuples power the icons
with zero runtime `lucide` barrel dependency.

- **Accessible by construction.** Every component is tested in Light, Dark and Right-to-Left, keyboard navigation is
  tested with real key presses, and the live docs and 186-component Playground pass Chromium Playwright `axe-core`
  WCAG 2.0/2.1 AA audits with zero violations.
- **Brandable at runtime.** One call, `createTheme`, sets the primary colour, the font and any of the 161 `--fast-*`
  tokens, per app or per tenant, with CSP `nonce` support and no rebuild.
- **Right to left and translatable.** Components hold no text of their own: every string arrives through inputs, so
  your app translates it with `@angular/localize`, Transloco, `ngx-translate` or any i18n setup.
- **No CSS-in-JS and best-in-class tree-shaking.** Static CSS (`styles.css` all-in-one, per-entry
  `styles/<entry>.css`, strict `foundation.css`, or opt-in `foundation-additive.css`, self-hosted Inter font included),
  **16 granular Angular Package Format (FESM2022) sub-entries + root barrel** (`/core`, `/inputs`, `/pickers`,
  `/overlays`, `/data`, `/navigation`, `/ai`, `/directives`, `/qr-code`, `/forms`, `/pickers-forms`, `/charts`,
  `/editor`, `/editor-forms`, `/signals`, `/testing`), **0 impure top-level calls**, **0 runtime `lucide` or root
  `date-fns` barrel imports**, and an opt-in icon registry (`provideFastUiIcons`) so importing a single button bundles
  **0 unused icons** and **0 `date-fns`/`uqr`/CDK overlay code**.
- **Angular Router ready with zero extra peer requirement.** Call `provideFastUiRouter(Router)` once to enable SPA
  navigation, real `<a href>` serialization (preserving middle-click / Cmd+click), and reactive active-route tracking on
  `<fast-link>`, `<fast-side-nav>`, `<fast-navigation-menu>`, `<fast-breadcrumbs>`, and `<fast-menu-link-item>` — or
  compose Angular's native `[routerLink]` directly with `a[fastLink]` and `a[fastButton]`.
- **Zero heavy chart dependencies.** All 6 charts in `/charts` are pure SVG reading `--fast-chart-*` tokens with
  interactive hover tooltips and `sr-only` screen-reader tables. Reactive Forms (`/forms`) and TipTap (`/editor`)
  live in isolated secondary entries so optional peers are only installed when imported.
- **Zoneless and SSR-ready.** Standalone `OnPush` components built with `input()`, `model()` and `output()`, guarded
  with `isPlatformBrowser` and verified under `@angular/platform-server`.
- **Made for AI coding assistants too.** An offline [MCP server](mcp/README.md) with one-command setup
  (`npx @primecoderin/fast-ui-angular-mcp init --client vscode|cursor|claude|codex`), a packaged `SKILL.md`, and
  [`llms.txt`](llms.txt) / [`llms-full.txt`](llms-full.txt) let coding assistants use every selector, input, signal and
  token accurately.

## Install

```bash
ng add @primecoderin/fast-ui-angular
```

Or install manually:

```bash
npm install @primecoderin/fast-ui-angular @angular/cdk
```

`ng add` configures `styles.css` (or Tailwind 4 `foundation.css` / `foundation-additive.css` + `@source`), adds
`provideFastUi(...)` (with optional Angular `Router` wiring via `--router`) to `app.config.ts`, and optionally
configures the offline MCP server for VS Code or Cursor. It needs Angular 19–22 (`@angular/core`, `@angular/common`)
and `@angular/cdk`, and nothing else for the main, `/charts`, `/signals` and `/testing` entries.

## Quick start

```css
/* 1. Import the stylesheet once in styles.css. It carries the Inter font, the 161 tokens and every class. */
@import "@primecoderin/fast-ui-angular/styles.css";
```

```ts
// 2. Provide defaults in app.config.ts (optional, recommended for zoneless & SSR).
import { ApplicationConfig, provideZonelessChangeDetection } from "@angular/core";
import { provideFastUi } from "@primecoderin/fast-ui-angular";

export const appConfig: ApplicationConfig = {
  providers: [provideZonelessChangeDetection(), provideFastUi({ themeMode: "light", direction: "ltr" })],
};
```

```ts
// 3. Wrap your root template in <fast-design-system-provider> and use standalone components.
import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import {
  FastButtonComponent,
  FastDesignSystemProviderComponent,
  FastTextFieldComponent,
} from "@primecoderin/fast-ui-angular";

@Component({
  selector: "app-root",
  imports: [FastDesignSystemProviderComponent, FastTextFieldComponent, FastButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fast-design-system-provider themeMode="light" direction="ltr">
      <fast-text-field label="Workspace" [(value)]="name" />
      <fast-button variant="primary">Save</fast-button>
    </fast-design-system-provider>
  `,
})
export class AppComponent {
  readonly name = signal("");
}
```

More in [Getting started](docs/getting-started.md): the font, the granular entries, SSR, zoneless, router integration and theming.

## Entries

| Import                                                  | Content                                                                                                                                                               | Also install                                  |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| `@primecoderin/fast-ui-angular`                         | Root convenience barrel re-exporting all 9 main domain entries (~0.8 kB gzip)                                                                                         | `@angular/cdk`                                |
| `@primecoderin/fast-ui-angular/core`                    | Layer 0 foundation: provider, router bridge, theming, 161 tokens, inlined icons, Button, Link, `a[fastLink]`, `a[fastButton]` & 47 core parts                         | `@angular/cdk`                                |
| `@primecoderin/fast-ui-angular/inputs`                  | Plain Signal fields, `input[fastInput]`, PasswordField, CurrencyField, TransferList & choice inputs (zero `date-fns` / forms)                                         | `@angular/cdk`                                |
| `@primecoderin/fast-ui-angular/pickers`                 | 7 Date/Time/Range/Month/Year pickers (direct `date-fns/*` subpath imports)                                                                                            | `@angular/cdk` (`date-fns` included)          |
| `@primecoderin/fast-ui-angular/overlays`                | Dialog, Drawer, Popover, Tooltip, `[fastTooltip]`, Menus, CommandPalette, Tour & overlay services                                                                     | `@angular/cdk`                                |
| `@primecoderin/fast-ui-angular/data`                    | DataTable, TreeTable, VirtualList, ImageLightbox, Table, List, TreeView & admin tools                                                                                 | `@angular/cdk`                                |
| `@primecoderin/fast-ui-angular/navigation`              | Tabs, Breadcrumbs, Pagination (CDK dropdown), Stepper, Toolbar, Menubar, SideNav & NavigationMenu                                                                     | `@angular/cdk`                                |
| `@primecoderin/fast-ui-angular/ai`                      | AI & chat UI (`MessageBubble` with `avatarSrc`/`align`/`slot="actions"`, `MessageScroller`, `PromptInput`, `PromptSuggestions`, `CodeBlock`, `Trace`)                 | nothing                                       |
| `@primecoderin/fast-ui-angular/directives`              | 4 zero-dependency utility directives (`fastAutoFocus`, `fastSensitive`, `fastHighlight`, `fastKeyFilter`)                                                             | nothing                                       |
| `@primecoderin/fast-ui-angular/qr-code`                 | Isolated SVG QR code (`FastQrCodeComponent`, `qrPath`) keeping `uqr` out of `/core` and `/data`                                                                       | nothing                                       |
| `@primecoderin/fast-ui-angular/forms`                   | 26 form fields bound to Angular Reactive Forms & `ControlValueAccessor` (zero `/pickers`, `date-fns`, or `/data`)                                                     | `@angular/forms`                              |
| `@primecoderin/fast-ui-angular/pickers-forms`           | 4 Date/Time Reactive Forms & CVA fields (`FormDateInput`, `FormTimeInput`, `FormDateTime`, `FormDateRange`)                                                           | `@angular/forms` (`date-fns` included)        |
| `@primecoderin/fast-ui-angular/charts`                  | 6 pure SVG line, area, bar, donut, gauge charts and sparklines                                                                                                        | nothing                                       |
| `@primecoderin/fast-ui-angular/editor`                  | Rich text editor (`FastRichTextEditorComponent`)                                                                                                                      | `@tiptap/core @tiptap/pm @tiptap/starter-kit` |
| `@primecoderin/fast-ui-angular/editor-forms`            | Rich text editor as a Reactive Forms / CVA field (`FastFormRichTextFieldComponent`)                                                                                   | the TipTap packages and `@angular/forms`      |
| `@primecoderin/fast-ui-angular/signals`                 | 29 zero-dependency, SSR-safe Angular Signal primitives (callable `localStorageSignal`) and 2 directives                                                               | nothing                                       |
| `@primecoderin/fast-ui-angular/testing`                 | 26 Angular CDK `ComponentHarness` classes for Vitest/TestBed and E2E suites                                                                                           | nothing (`@angular/cdk/testing`)              |
| `@primecoderin/fast-ui-angular/styles.css`              | Ready-made stylesheet + self-hosted Inter variable font                                                                                                               | nothing                                       |
| `@primecoderin/fast-ui-angular/styles/*.css`            | Per-entry minified CSS (`core`, `inputs`, `pickers`, `overlays`, `data`, `navigation`, `ai`, `qr-code`, `charts`, `editor`, `editor-forms`, `forms`, `pickers-forms`) | nothing                                       |
| `@primecoderin/fast-ui-angular/foundation.css`          | Strict token-only Tailwind CSS 4 foundation (tokens + base rules)                                                                                                     | nothing                                       |
| `@primecoderin/fast-ui-angular/foundation-additive.css` | Opt-in additive Tailwind CSS 4 foundation preserving default Tailwind scales during gradual migration                                                                 | nothing                                       |

## What is in it

| Area                   | Examples                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Forms                  | `FastTextFieldComponent`, `FastPasswordFieldComponent`, `FastCurrencyFieldComponent`, `FastTextAreaFieldComponent`, `FastMaskedTextFieldComponent`, `FastSelectFieldComponent`, `FastCheckboxFieldComponent`, `FastCheckboxGroupFieldComponent`, `FastSwitchFieldComponent`, `FastRadioGroupFieldComponent`, `FastCardChoiceComponent`, `FastChipComponent`, `FastChipGroupComponent`, `FastPhoneFieldComponent`, `FastNumberFieldComponent`, `FastComboboxComponent`, `FastAutocompleteComponent`, `FastMultiSelectComponent`, `FastTagsInputComponent`, `FastSliderComponent`, `FastRatingComponent`, `FastColorPickerComponent`, `FastOtpInputComponent`, `FastFileUploadComponent`, `FastMentionsInputComponent`, `FastEditableTextComponent`, plus 26 `FastForm*FieldComponent` twins in `/forms` and 4 in `/pickers-forms` |
| Dates                  | `FastCalendarComponent`, `FastDateRangePickerComponent`, `FastDateTimePickerComponent`, `FastDateInputComponent`, `FastTimeInputComponent`, `FastMonthPickerComponent`, `FastYearPickerComponent`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Overlays               | `FastDialogComponent`, `FastDrawerComponent`, `FastPopoverComponent`, `FastHoverPopoverComponent`, `FastPopconfirmComponent`, `FastTooltipComponent`, `FastMenuComponent`, `FastContextMenuComponent`, `FastCommandPaletteComponent`, `FastTourComponent`, toasts (`FastToastService` / `injectAppToast`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Layout                 | `FastStackComponent`, `FastGridComponent`, `FastContainerComponent`, `FastAspectRatioComponent`, `FastAppShellComponent`, `FastResizablePanelsComponent`, `FastScrollAreaComponent`, `FastSeparatorComponent`, `FastAccordionComponent`, `FastCollapsibleComponent`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Navigation             | `FastTabsComponent`, `FastSideNavComponent`, `FastNavigationMenuComponent`, `FastMenubarComponent`, `FastToolbarComponent`, `FastBreadcrumbsComponent`, `FastPaginationComponent`, `FastStepperComponent`, `FastLinkComponent`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Data display           | `FastDataTableComponent` (+ `<fast-column>`, filtering, multi-sort, lazy server mode, built-in `columnToggleable` popover, footer summaries, pinning, CSV, virtual windowing), `FastTreeTableComponent`, `FastVirtualListComponent`, `FastImageLightboxComponent`, `FastTableComponent`, `FastListComponent`, `FastCardComponent`, `FastStatComponent`, `FastStatGroupComponent`, `FastTimelineComponent`, `FastTreeViewComponent`, `FastDescriptionListComponent`, `FastAvatarComponent`, `FastAvatarGroupComponent`, `FastImageComponent`, `FastIndicatorComponent`, `FastStatusBadgeComponent`, `FastSkeletonTextComponent` and skeleton variants, `FastCarouselComponent`, `FastQrCodeComponent`                                                                                                                             |
| AI, Admin & Directives | `FastMessageBubbleComponent`, `FastMessageScrollerComponent`, `FastPromptInputComponent`, `FastPromptSuggestionsComponent`, `FastCodeBlockComponent`, `FastTraceComponent`, `FastReorderListComponent`, `FastWatermarkComponent`, `FastAffixComponent`, `FastBackToTopComponent`, `FastAutoFocusDirective`, `FastSensitiveDirective`, `FastHighlightDirective`, `FastKeyFilterDirective`, `FastTooltipDirective`, `FastInputDirective`, `FastButtonDirective`, `FastLinkDirective`                                                                                                                                                                                                                                                                                                                                               |
| Feedback & Actions     | `FastButtonComponent`, `FastButtonGroupComponent`, `FastSplitButtonComponent`, `FastToggleButtonComponent`, `FastToggleGroupComponent`, `FastSegmentedControlComponent`, `FastFloatingActionButtonComponent`, `FastAlertComponent`, `FastEmptyStateComponent`, `FastResultComponent`, `FastNotificationListComponent`, `FastLoadingOverlayComponent`, `FastSpinnerComponent`, `FastProgressBarComponent`, `FastProgressCircleComponent`, `FastTagComponent`, `FastAppToasterComponent`                                                                                                                                                                                                                                                                                                                                           |
| Charts (`/charts`)     | `FastLineChartComponent`, `FastAreaChartComponent`, `FastBarChartComponent`, `FastDonutChartComponent`, `FastGaugeChartComponent`, `FastSparklineComponent`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Rich content           | `FastRichTextEditorComponent` (`/editor`), `FastFormRichTextFieldComponent` (`/editor-forms`), `FastCodeSnippetComponent`, `FastKbdComponent`, `FastTransferListComponent`, `FastCascaderComponent`, `FastTreeSelectComponent`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Signals (`/signals`)   | `injectTheme`, `injectAppToast`, `createDisclosure`, `controllableSignal`, `debouncedSignal`, `createDebouncedCallback`, `throttledSignal`, `toggleSignal`, `previousSignal`, `localStorageSignal`, `sessionStorageSignal`, `createClipboard`, `mediaQuerySignal`, `breakpointSignal`, `reducedMotionSignal`, `colorSchemeSignal`, `onlineSignal`, `useDocumentTitle`, `injectHotkeys`, `clickOutside`, `elementSizeSignal`, `viewportSizeSignal`, `intersectionSignal`, `windowScrollSignal`, `hoverSignal`, `mergeElementRefs`, `hydratedSignal`, `createInterval`, `createTimeout`, `FastClickOutsideDirective`, `FastHoverDirective`                                                                                                                                                                                         |

The complete list, with every selector, import path and input/model/output table, is in the
[component reference](docs/components.md). The
[live Docs & 186-Component Playground](https://primecoderin.github.io/fast-ui-angular/#playground/all) (or locally via
[Develop](#develop)) runs every component and signal interactively in Light, Dark, RTL and multi-tenant themes.

## Who is it for

A good fit for:

- **Modern Angular business applications** (admin panels, dashboards, back offices) using Standalone Components,
  Signals, Reactive Forms and zoneless change detection.
- **Branded or multi-tenant apps**: one `createTheme` call changes brand colours, fonts, radii and chart palettes per
  tenant at runtime with CSP `nonce` support.
- **Cross-framework organizations (React + Angular)**: shares the exact 161 `--fast-*` tokens, styling and component
  semantics with [`@primecoderin/fast-ui-react`](https://github.com/primecoderIN/fast-ui-react).
- **Translated and right-to-left apps**: zero built-in text, logical CSS utilities and Angular CDK `BidiModule`
  mirroring.
- **Teams using Tailwind CSS 4, or no Tailwind at all**: `styles.css` works with zero Tailwind config;
  `foundation.css` plugs cleanly into an existing Tailwind 4 setup.

Not a fit for: legacy NgModule Angular apps below v19; strict Material Design 3 look-alikes; teams that want
component source scaffolded and owned inside their own repo (see Spartan UI below); or apps needing an Excel-style
virtualized spreadsheet data grid today (see the [roadmap](ROADMAP.md)).

## Compared to

| Library                        | How `fast-ui-angular` differs                                                                                                                                                                                                                |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Angular Material**           | Follows Material Design 3 with SCSS theming and a smaller core widget set. `fast-ui-angular` ships 186 business components (pickers, pure SVG charts, TipTap editor, AI chat, command palette, tour) on Tailwind CSS 4 with runtime theming. |
| **PrimeNG**                    | Large enterprise suite with its own theme engine and Chart.js peer for charts. `fast-ui-angular` is Signal-first and zoneless-native, renders pure SVG charts with zero extra peers, and maintains 1:1 parity with `fast-ui-react`.          |
| **Spartan UI / ng-primitives** | Copy-paste source ownership similar to shadcn/ui. `fast-ui-angular` ships as a versioned 16-sub-entry APF npm package with unified design tokens, 30 built-in Reactive Forms twins, 26 CDK harnesses and an offline MCP server.              |
| **Taiga UI**                   | Feature-rich Angular library with custom DI and proprietary styling primitives. `fast-ui-angular` stays close to Angular CDK + Tailwind CSS 4 logical utilities with zero hard-coded strings.                                                |

Where `fast-ui-angular` is behind today: it is new, has a smaller community than mature Angular suites, and does not
yet include a virtual spreadsheet grid or calendar scheduler. The [roadmap](ROADMAP.md) tracks what is planned.

## Browser support

Current Chrome, Edge, Firefox and Safari: the floor is Tailwind CSS 4's (Chrome 111, Safari 16.4, Firefox 128), on
Angular 19–22. Automated accessibility and E2E checks run in Chromium. Details in
[Browser support](docs/browser-support.md).

## Documentation

All guides live in [docs/](docs/) and ship inside the npm package (`node_modules/@primecoderin/fast-ui-angular/docs/`),
the [MCP server](mcp/README.md) (`list_guides` / `get_guide`), and [`llms-full.txt`](llms-full.txt).

|                                                        |                                                                                      |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| [Getting started](docs/getting-started.md)             | Install, stylesheet, Inter font, `provideFastUi`, provider, entries                  |
| [SSR and zoneless](docs/ssr.md)                        | `@angular/ssr`, hydration, `provideZonelessChangeDetection`, zero flash              |
| [Theme, branding and tokens](docs/theming.md)          | Brand colours, fonts, dark mode, white-label, CSP nonce, own Tailwind 4              |
| [Prop conventions](docs/conventions.md)                | Selectors, `model()` bindings, `aria-label`, `className`, no built-in text           |
| [Styling and customization](docs/customization.md)     | Theme, CSS variables, `className` + `cn()`, CVA variants, `data-*` states            |
| [TypeScript](docs/typescript.md)                       | Signal inputs/models, `strictTemplates`, typed forms, token types                    |
| [Forms](docs/forms.md)                                 | Plain Signal fields and 30 Reactive Forms / CVA fields (`/forms` & `/pickers-forms`) |
| [Dates, files and data](docs/dates-files-data.md)      | Calendars, pickers, file upload, tables, trees, timelines, carousel                  |
| [Charts](docs/charts.md)                               | 6 pure SVG charts in `/charts` (zero chart peer dependencies)                        |
| [Advanced components](docs/advanced-components.md)     | Command palette, panels, transfer list, cascader, tour, QR code, TipTap              |
| [Signals](docs/signals.md)                             | 29 SSR-safe Angular Signal primitives and 2 directives in `/signals`                 |
| [Layout and navigation](docs/layout-and-navigation.md) | App shell, side nav, menus, toolbars, tabs, breadcrumbs, stepper                     |
| [Icons](docs/icons.md)                                 | `lucide`, `FastIconComponent`, `FAST_ICONS`, RTL flipping                            |
| [Design principles](docs/design-principles.md)         | Tokens, CVA variants, `data-*` state, presentation only, responsive layout           |
| [Internationalization](docs/internationalization.md)   | Translation (`labels`), RTL (`@angular/cdk/bidi`), locales, fonts                    |
| [Testing](docs/testing.md)                             | Testing apps with Playwright and Vitest / Angular `TestBed`                          |
| [Accessibility](docs/accessibility.md)                 | What is built in, how it is tested, and honest limits                                |
| [Browser support](docs/browser-support.md)             | Supported browsers, Angular 19–22 peers and module format                            |
| [Components](docs/components.md)                       | Every component, selector, input/model/output, signal, service & directive           |
| [Troubleshooting and FAQ](docs/faq.md)                 | Common issues: styles, Tailwind tokens, SSR, zoneless, optional peers                |
| [Architecture](docs/architecture.md)                   | Repository layout, 16 APF sub-entries, per-entry CSS, tree-shaking & build           |
| [AI coding assistants](docs/ai-assistants.md)          | The offline MCP server, `llms.txt` and `llms-full.txt`                               |
| [Changelog](CHANGELOG.md) · [Roadmap](ROADMAP.md)      | What changed, what is planned                                                        |

## Getting help

Start with [Troubleshooting and FAQ](docs/faq.md); then open an issue (bug report and feature request templates are
provided). See [SUPPORT.md](SUPPORT.md). Coding assistants can use [`llms.txt`](llms.txt) or the
[MCP server](mcp/README.md).

## Develop

Developing the repository needs **Node 22 or later** (Node 24 in CI). Consuming apps only install the compiled APF
package.

```bash
npm install
npm run build       # compile all 17 APF bundles, styles.css, per-entry styles/*.css, foundation-additive.css & fonts
npm run dev:site    # interactive landing page & 186-component Playground at http://localhost:4200
npm run test:all    # MCP build, unit, tree-shaking, component, SSR, site build & Chromium Playwright WCAG AA
```

[CONTRIBUTING.md](CONTRIBUTING.md) has all commands, the definition of done for a component and how to submit a
pull request. Maintainers: [Releasing](docs/releasing.md).

## Status and versioning

The package follows [semantic versioning](https://semver.org): breaking changes ship only in a major version and are
marked in [the changelog](CHANGELOG.md). The [roadmap](ROADMAP.md) lists what is planned.

## Licence

[MIT](LICENSE). The bundled Inter font is under the SIL Open Font License; its licence ships next to the font files.
