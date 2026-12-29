---
name: fast-ui-angular
description: Build accessible, zoneless, SSR-safe Angular 19–22 interfaces using @primecoderin/fast-ui-angular's 186 standalone Signal components, 16 granular APF sub-entries, 161 --fast-* Tailwind CSS 4 design tokens, Angular 22 Signal Forms, and Reactive Forms.
---

# @primecoderin/fast-ui-angular — Agent Skill Guide

Use this skill whenever generating, refactoring, theming, or reviewing Angular code that uses `@primecoderin/fast-ui-angular`.

## 1. Setup & Stylesheet Modes

Install with the official schematic (recommended) or manually:

```bash
ng add @primecoderin/fast-ui-angular
# or:
npm install @primecoderin/fast-ui-angular @angular/cdk
```

Choose **one** stylesheet import in global `styles.css`:

- **Standalone / non-Tailwind apps:** `@import "@primecoderin/fast-ui-angular/styles.css";` (precompiled CSS + Inter font; per-entry subsets also exist at `/styles/core.css`, `/styles/inputs.css`, `/styles/data.css`, etc.)
- **Strict Tailwind CSS 4 design-system apps:** `@import "tailwindcss"; @import "@primecoderin/fast-ui-angular/foundation.css";` (enforces `--fast-*` tokens only)
- **Gradual Tailwind CSS 4 migration:** `@import "tailwindcss"; @import "@primecoderin/fast-ui-angular/foundation-additive.css";` (keeps default Tailwind scales like `bg-slate-500`, `text-sm`, `rounded-2xl` alongside `--fast-*` tokens)

Bootstrap in `app.config.ts`:

```ts
import { ApplicationConfig } from "@angular/core";
import { Router, provideRouter } from "@angular/router";
import { provideFastUi, provideFastUiDefaults } from "@primecoderin/fast-ui-angular/core";

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideFastUi({
      themeMode: "system",
      direction: "ltr",
      density: "comfortable",
      router: Router, // enables SPA navigation & routerLinkActive on Fast UI nav components
    }),
    provideFastUiDefaults({
      fieldSize: "medium",
      slotClasses: {
        dialog: { panel: "rounded-xl" },
      },
    }),
  ],
};
```

Wrap the root template in `<fast-design-system-provider>` (which also mounts `<fast-app-toaster>`).

## 2. Granular APF Sub-Entries (Always Prefer Over Root Barrel)

Import directly from the domain entry so Angular production builds stay fast and tree-shaking is minimal:

| Sub-entry                                               | Contents                                                                                                                                                                                                      |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@primecoderin/fast-ui-angular/core`                    | Provider, theming, toast service, button (`<fast-button>`, `a[fastButton]`), icons, 50 core UI/layout/display/feedback components                                                                             |
| `@primecoderin/fast-ui-angular/inputs`                  | Text, textarea, masked, select, checkbox, switch, radio, combobox, multiselect, tags, slider, OTP, phone, password, currency, file upload, transfer list                                                      |
| `@primecoderin/fast-ui-angular/pickers`                 | Calendar, date/range/time/datetime/month/year pickers (subpath `date-fns/*` imports only)                                                                                                                     |
| `@primecoderin/fast-ui-angular/overlays`                | Dialog, resizable Drawer, CommandPalette, Tour, Popover, Tooltip, Menus, ContextMenu, `FastDialogService`, `FastDrawerService`, `FastConfirmService`, `FastOverlayStackService`                               |
| `@primecoderin/fast-ui-angular/data`                    | `FastDataTableComponent` (sorting, filtering, pinning, CSV export, column chooser, virtual windowing), List, TreeView, Timeline, Carousel, Kanban                                                             |
| `@primecoderin/fast-ui-angular/navigation`              | Link (`<fast-link>`, `a[fastLink]`), Tabs, Breadcrumbs, Pagination (CDK dropdown), Stepper, AppHeader, SideNav, NavigationMenu                                                                                |
| `@primecoderin/fast-ui-angular/ai`                      | `<fast-message-bubble>`, `<fast-message-scroller>`, `<fast-prompt-input>`, `<fast-prompt-suggestions>`, `<fast-code-block>`, `<fast-trace>`                                                                   |
| `@primecoderin/fast-ui-angular/qr-code`                 | `<fast-qr-code>` (isolates `uqr`)                                                                                                                                                                             |
| `@primecoderin/fast-ui-angular/directives`              | 10 standalone behavior directives (`fastCopy`, `fastHotkey`, `fastClickOutside`, `fastFocusTrap`, `fastHover`, `fastIntersection`, `fastLongPress`, `fastResizeObserver`, `fastScrollLock`, `fastAutoResize`) |
| `@primecoderin/fast-ui-angular/forms`                   | Reactive Forms CVA wrappers (`<fast-form-text-field>`, `<fast-form-select-field>`, etc.)                                                                                                                      |
| `@primecoderin/fast-ui-angular/pickers-forms`           | Reactive Forms CVA wrappers for date & time pickers                                                                                                                                                           |
| `@primecoderin/fast-ui-angular/charts`                  | Pure SVG charts (zero charting peer dependencies)                                                                                                                                                             |
| `@primecoderin/fast-ui-angular/editor` / `editor-forms` | TipTap rich text editor + Reactive Forms wrapper                                                                                                                                                              |
| `@primecoderin/fast-ui-angular/signals`                 | 29 zoneless SSR-safe signal primitives (`localStorageSignal`, `mediaQuerySignal`, `debouncedSignal`, etc.)                                                                                                    |
| `@primecoderin/fast-ui-angular/testing`                 | 16 Angular CDK `ComponentHarness` classes                                                                                                                                                                     |

## 3. Core Rules & Conventions

1. **Boolean inputs work bare:** All boolean inputs use `{ transform: booleanAttribute }` (`<fast-button loading fullWidth>`, `<fast-drawer resizable>`, `<fast-data-table filterable columnToggleable exportable>`).
2. **Angular 22 Signal Forms `[formField]` works natively on all 36 controls** without any CVA wrapper: bind `[formField]="myForm.email"` directly on `<fast-text-field>`, `<fast-select-field>`, `<fast-checkbox-field>`, `<fast-date-picker>`, etc. Validation errors (`errors`), `hidden`, `disabled`, `disabledReasons`, `readonly`, `touched`, `dirty`, `touch`, and `focus()` wire up automatically.
3. **Icons (tree-shakable):** Internal icons are inlined (zero runtime `"lucide"` barrel). Pass individual `IconNode` imports (e.g. `import { Search } from "lucide"` or `FAST_ICONS`) to `[icon]`, or register only needed icons via `provideFastUiIcons({ search: Search })`.
4. **Tokens & Styling:** Use `--fast-*` Tailwind utilities (`bg-surface`, `bg-subtle`, `text-fg`, `text-fg-secondary`, `border-line`, `bg-primary`, `text-on-primary`, `rounded-lg`, `shadow-card`) and RTL logical properties (`ps-*`, `pe-*`, `ms-*`, `me-*`, `inset-s-*`, `text-start`). Target internal parts cleanly via `[slotClasses]` or `[data-slot="..."]` attributes (`panel`, `header`, `body`, `footer`, `trigger`, `popup`, `option`, `row`, `cell`, etc.).
5. **Subtree light/dark theming:** Add `data-theme="dark"` or `data-theme="light"` to any container element to render dark cards/sidebars inside a light page (or vice versa). Use `createTheme(...)` / `applyTenantBranding(...)` with a CSP `nonce` for runtime multi-tenant branding.
6. **Toasts & Overlays:** Use `toast.promise(save(), { loading: "Saving…", success: "Saved", error: "Failed" })` for async flows. Stacked `<fast-dialog>`, `<fast-drawer>`, and `<fast-command-palette>` automatically coordinate `z-index` and topmost-only `Escape` dismissal via `FastOverlayStackService`.
7. **Angular Router:** Register `provideFastUi({ router: Router })` (or `provideFastUiRouter(Router)`) so `[routerLink]` on `<fast-link>`, `<fast-side-nav>`, and `<fast-navigation-menu>` performs SPA navigation while preserving middle-click / Cmd-click / "Open in new tab". Or compose `a[fastLink]` / `a[fastButton]` directly with native Angular `[routerLink]`.

## 4. MCP Server Verification Workflow

Configure the offline MCP docs server in one command:

```bash
npx @primecoderin/fast-ui-angular-mcp init --client vscode   # or cursor | claude | codex | all
```

When the `fast-ui-angular` MCP server is connected:

1. Call `get_export` or `get_example` to verify exact sub-entry imports, inputs, models, outputs, and content-projection slots.
2. Call `list_tokens` before inventing any colour, radius, shadow, or text token utility.
3. Call `validate_usage` on generated Angular templates to catch unknown selectors, invalid two-way bindings, or missing required inputs before finishing.
