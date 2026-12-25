# Architecture

How `@primecoderin/fast-ui-angular` is structured, how its seven Angular Package Format (APF) entry points are built,
and what a consuming application receives.

## The repository

| Folder / File                                                 | Content                                                                                                                                  |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `projects/fast-ui/src/components/shared/`                     | Shared internal/public building blocks: `FastFieldFrameComponent`, `FastInlineErrorComponent`, `FastCheckboxBoxComponent`                |
| `projects/fast-ui/src/components/button/`                     | `FastButtonComponent`                                                                                                                    |
| `projects/fast-ui/src/components/core/`                       | Actions, layout containers, display marks and feedback components                                                                        |
| `projects/fast-ui/src/components/inputs/`                     | Plain text, choice, numeric, advanced and date/time input components                                                                     |
| `projects/fast-ui/src/components/overlays/`                   | Dialogs, drawers, popovers, tooltips, menus, context menus, command palette and tour                                                     |
| `projects/fast-ui/src/components/nav-data/`                   | Navigation, tabs, pagination, stepper, toolbar, menubar, carousel, table and data table                                                  |
| `projects/fast-ui/src/provider/`                              | `FastDesignSystemProviderComponent`, `FastUiThemeService`, `provideFastUi`, `FastUiToastService`, `FastAppToasterComponent`              |
| `projects/fast-ui/src/theme/`                                 | `createTheme`, tenant branding, theme switching, chart palette helpers and generated `token-names.ts`                                    |
| `projects/fast-ui/src/styles/`                                | `tokens.css` (161 `--fast-*` variables), `theme.css` (Tailwind 4 mappings), `global.css`, `foundation.css`, `index.css`, generated fonts |
| `projects/fast-ui/src/helpers/`, `icons/`, `types/`, `utils/` | Pure date/time/mask/phone/color/file/progress/QR logic, Lucide `FastIconComponent` & `FAST_ICONS`, `cn()`, field & layout helpers        |
| `projects/fast-ui/forms/`                                     | Secondary entry `@primecoderin/fast-ui-angular/forms`: `bindFormControl` + 28 Reactive Forms & CVA `Form*Field` components               |
| `projects/fast-ui/charts/`                                    | Secondary entry `@primecoderin/fast-ui-angular/charts`: 6 pure SVG accessible charts                                                     |
| `projects/fast-ui/editor/` & `editor-forms/`                  | Secondary entries for TipTap 3 `FastRichTextEditorComponent` and `FastFormRichTextFieldComponent`                                        |
| `projects/fast-ui/signals/`                                   | Secondary entry `@primecoderin/fast-ui-angular/signals`: 29 SSR-safe Angular Signal primitives + 2 directives                            |
| `projects/fast-ui/testing/`                                   | Secondary entry `@primecoderin/fast-ui-angular/testing`: 14 Angular CDK `ComponentHarness` classes                                       |
| `projects/fast-ui/schematics/`                                | Angular CLI `ng add @primecoderin/fast-ui-angular` schematic (CommonJS-safe for ESM packages)                                            |
| `site/`                                                       | Interactive landing page and 166-component Playground app (Angular CLI)                                                                  |
| `tests/`                                                      | Vitest unit (`unit/`), Angular TestBed component (`components/`), Node SSR (`ssr/`) and Chromium Playwright WCAG AA (`e2e/`) suites      |
| `mcp/`                                                        | Offline MCP documentation server (`@primecoderin/fast-ui-angular-mcp`)                                                                   |
| `scripts/`                                                    | Generators and build scripts: tokens, fonts, CSS packaging, MCP catalogue, docs & `llms.txt`, GitHub Pages prep                          |
| `docs/`                                                       | These guides and the generated `docs/components.md` reference                                                                            |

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

| Output                                                                       | Built by      | Content                                                                                                         |
| ---------------------------------------------------------------------------- | ------------- | --------------------------------------------------------------------------------------------------------------- |
| `fesm2022/*.mjs` & `types/*.d.ts`                                            | `ng-packagr`  | Angular Package Format ESM bundles and strict `.d.ts` declarations for all 6 entry points                       |
| `styles.css`                                                                 | Tailwind CLI  | Ready-made minified CSS containing all tokens, base rules, Inter `@font-face` rules and component utilities     |
| `foundation.css`, `fonts.css`, `tokens.css`, `theme.css`, `global.css`       | `copy-styles` | Unprocessed foundation for apps running their own Tailwind CSS 4 (see [Theme, branding and tokens](theming.md)) |
| `fonts/`                                                                     | `copy-styles` | Self-hosted Inter variable WOFF2 files and SIL Open Font License                                                |
| `docs/`, `README.md`, `CHANGELOG.md`, `LICENSE`, `llms.txt`, `llms-full.txt` | `copy-styles` | Shipped documentation and AI assistant context files                                                            |

## Generated files

Do not edit these by hand; their scripts regenerate them:

| File                                                         | Command                             | Source                                                     |
| ------------------------------------------------------------ | ----------------------------------- | ---------------------------------------------------------- |
| `projects/fast-ui/src/theme/token-names.ts`                  | `npm run tokens` (run by `build`)   | `projects/fast-ui/src/styles/tokens.css`                   |
| `projects/fast-ui/src/styles/fonts.css`, `.../styles/fonts/` | `npm run fonts` (run by `build`)    | `@fontsource-variable/inter` devDependency                 |
| `mcp/catalog.json`                                           | `npm run mcp:build` (run by `test`) | All 6 APF entry points, `tokens.css`, `theme.css`, `docs/` |
| `docs/components.md`, `llms.txt`, `llms-full.txt`            | `npm run docs`                      | `mcp/catalog.json` and `docs/*.md`                         |

`tests/unit/docs.test.ts` fails if generated files drift out of date or any link or heading anchor breaks.
