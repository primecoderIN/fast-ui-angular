# Architecture

How `@primecoderin/fast-ui-angular` is structured, how its 16 granular Angular Package Format (APF) sub-entries (plus
root convenience barrel) and per-entry CSS bundles are built, and what a consuming application receives.

## The repository

| Folder / File                                | Content                                                                                                                                                  |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `projects/fast-ui/src/`                      | Root convenience barrel `@primecoderin/fast-ui-angular` (~0.8 kB gzip re-exports) + static Tailwind 4 CSS & Inter font sources                           |
| `projects/fast-ui/core/`                     | Layer 0 foundation `@primecoderin/fast-ui-angular/core`: provider, router bridge, theming, 161 tokens, inlined icon tuples, Button, Link & 47 core parts |
| `projects/fast-ui/inputs/`                   | `@primecoderin/fast-ui-angular/inputs`: plain text, choice, numeric, password, currency, transfer list & advanced inputs (zero `date-fns` or forms)      |
| `projects/fast-ui/pickers/`                  | `@primecoderin/fast-ui-angular/pickers`: 7 date, time, range, month & year pickers (direct `date-fns/*` subpath imports)                                 |
| `projects/fast-ui/overlays/`                 | `@primecoderin/fast-ui-angular/overlays`: dialogs, drawers, popovers, tooltips, menus, command palette, tour & overlay services                          |
| `projects/fast-ui/data/`                     | `@primecoderin/fast-ui-angular/data`: DataTable, TreeTable, VirtualList, ImageLightbox, Table, List, TreeView, Timeline & admin tools                    |
| `projects/fast-ui/navigation/`               | `@primecoderin/fast-ui-angular/navigation`: Tabs, Breadcrumbs, Pagination, Stepper, Toolbar, Menubar, NavigationMenu & SideNav                           |
| `projects/fast-ui/ai/`                       | `@primecoderin/fast-ui-angular/ai`: AI chat primitives (`MessageBubble`, `MessageScroller`, `PromptInput`, `PromptSuggestions`, `CodeBlock`, `Trace`)    |
| `projects/fast-ui/directives/`               | `@primecoderin/fast-ui-angular/directives`: 4 zero-dependency utility directives (`fastAutoFocus`, `fastSensitive`, `fastHighlight`, `fastKeyFilter`)    |
| `projects/fast-ui/qr-code/`                  | `@primecoderin/fast-ui-angular/qr-code`: isolated SVG QR code component (`FastQrCodeComponent` + `qrPath`), keeping `uqr` out of `/core` and `/data`     |
| `projects/fast-ui/forms/`                    | Secondary entry `@primecoderin/fast-ui-angular/forms`: `bindFormControl` + 26 Reactive Forms & CVA fields (zero `/pickers`, `date-fns`, or `/data`)      |
| `projects/fast-ui/pickers-forms/`            | Secondary entry `@primecoderin/fast-ui-angular/pickers-forms`: 4 date/time Reactive Forms & CVA fields (isolating `/pickers` + `date-fns`)               |
| `projects/fast-ui/charts/`                   | Secondary entry `@primecoderin/fast-ui-angular/charts`: 6 pure SVG accessible charts                                                                     |
| `projects/fast-ui/editor/` & `editor-forms/` | Secondary entries for TipTap 3 `FastRichTextEditorComponent` and `FastFormRichTextFieldComponent`                                                        |
| `projects/fast-ui/signals/`                  | Secondary entry `@primecoderin/fast-ui-angular/signals`: 29 SSR-safe Angular Signal primitives + 2 directives                                            |
| `projects/fast-ui/testing/`                  | Secondary entry `@primecoderin/fast-ui-angular/testing`: 26 Angular CDK `ComponentHarness` classes                                                       |
| `projects/fast-ui/schematics/`               | Angular CLI `ng add @primecoderin/fast-ui-angular` schematic (CommonJS-safe for ESM packages)                                                            |
| `site/`                                      | Interactive landing page and 186-component Playground app (Angular CLI)                                                                                  |
| `tests/`                                     | Vitest unit (`unit/`), Angular TestBed component (`components/`), Node SSR (`ssr/`) and Chromium Playwright WCAG AA (`e2e/`) suites                      |
| `mcp/`                                       | Offline MCP documentation server (`@primecoderin/fast-ui-angular-mcp`)                                                                                   |
| `scripts/`                                   | Generators and build scripts: tokens, fonts, icons, CSS packaging, MCP catalogue, docs & `llms.txt`, GitHub Pages prep                                   |
| `docs/`                                      | These guides and the generated `docs/components.md` reference                                                                                            |

## The layers

```
Angular CDK        behaviour: overlays, focus trap, keyboard bidi, portals (unstyled)
Angular Signals    reactive state: input(), model(), output(), computed(), OnPush, zoneless
Tailwind CSS 4     every style, from the 161 --fast-* tokens               (no default Tailwind palette)
CVA + cn()         variants, and class merging with caller's className
Components         standalone, SSR-safe, zero built-in text
Optional Entries   /forms (Reactive Forms), /charts (pure SVG), /editor (TipTap), /signals
```

Components import only from this library and its declared dependencies; anything tied to app routing, backend APIs
or translation catalogues belongs in the consuming app. See [Prop conventions](conventions.md).

## Entries, isolation and tree-shaking

Every secondary entry is compiled as its own APF entry point by `ng-packagr`:

- **Entry isolation:** the main entry and `/signals` never import `@angular/forms` or `@tiptap/*`, and `/charts`
  imports no external charting package. `tests/unit/entries.test.ts` enforces this in CI.
- **Tree-shaking:** `projects/fast-ui/package.json` declares `"sideEffects": ["**/*.css"]`, every service uses
  `@Injectable({ providedIn: "root" })`, module-level `cva(...)` / lookup initializers are side-effect-free, and
  `tests/unit/tree-shaking.test.ts` bundles a single-component import (`FastButtonComponent`) with Rollup/Vite to
  verify unrelated heavy components (`FastDataTableComponent`, `FastCalendarComponent`, `FastQrCodeComponent`, etc.)
  are eliminated from production bundles.

## What the build produces (`dist/fast-ui/`)

| Output                                                                                                                  | Built by      | Content                                                                                                                    |
| ----------------------------------------------------------------------------------------------------------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `fesm2022/*.mjs` & `types/*.d.ts`                                                                                       | `ng-packagr`  | Angular Package Format ESM bundles and strict `.d.ts` declarations for all 17 entry points (16 sub-entries + root barrel)  |
| `styles.css` & `styles/*.css`                                                                                           | Tailwind CLI  | Ready-made minified full & per-entry stylesheets containing tokens, base rules, Inter `@font-face` and component utilities |
| `foundation.css`, `foundation-additive.css`, `fonts.css`, `tokens.css`, `theme.css`, `theme-additive.css`, `global.css` | `copy-styles` | Unprocessed foundation (strict & additive) for apps running Tailwind CSS 4 (see [Theme, branding and tokens](theming.md))  |
| `fonts/`                                                                                                                | `copy-styles` | Self-hosted Inter variable WOFF2 files and SIL Open Font License                                                           |
| `docs/`, `README.md`, `CHANGELOG.md`, `LICENSE`, `llms.txt`, `llms-full.txt`                                            | `copy-styles` | Shipped documentation and AI assistant context files                                                                       |

## Generated files

Do not edit these by hand; their scripts regenerate them:

| File                                                         | Command                             | Source                                                                   |
| ------------------------------------------------------------ | ----------------------------------- | ------------------------------------------------------------------------ |
| `projects/fast-ui/core/theme/token-names.ts`                 | `npm run tokens` (run by `build`)   | `projects/fast-ui/src/styles/tokens.css`                                 |
| `projects/fast-ui/core/icons/lucide-nodes.ts`                | `npm run icons` (run by `build`)    | Inlined Lucide ISC SVG icon tuples (`lucide` devDependency)              |
| `projects/fast-ui/src/styles/fonts.css`, `.../styles/fonts/` | `npm run fonts` (run by `build`)    | `@fontsource-variable/inter` devDependency                               |
| `mcp/catalog.json`                                           | `npm run mcp:build` (run by `test`) | All 16 granular APF entries, `tokens.css`, `theme.css`, stories, `docs/` |
| `docs/components.md`, `llms.txt`, `llms-full.txt`            | `npm run docs`                      | `mcp/catalog.json` and `docs/*.md`                                       |

`tests/unit/docs.test.ts` fails if generated files drift out of date or any link or heading anchor breaks.
