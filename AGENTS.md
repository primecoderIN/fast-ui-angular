# Agent guide

For AI coding agents working on `@primecoderin/fast-ui-angular`: the Angular 19–22 equivalent of
`@primecoderin/fast-ui-react`, built with Standalone Components, Angular Signals, Angular CDK, and Tailwind CSS 4.

## Package entries (6 entries via `ng-packagr`)

- `@primecoderin/fast-ui-angular` (`projects/fast-ui/src/public-api.ts`) — 130 components, provider/services, theming, tokens, icons, `cn()`
- `@primecoderin/fast-ui-angular/forms` (`projects/fast-ui/forms/public-api.ts`) — 28 typed Reactive Forms `Form*Field` components
- `@primecoderin/fast-ui-angular/charts` (`projects/fast-ui/charts/public-api.ts`) — 6 pure SVG accessible charts reading `--fast-chart-*` tokens
- `@primecoderin/fast-ui-angular/editor` (`projects/fast-ui/editor/public-api.ts`) — TipTap `RichTextEditor`
- `@primecoderin/fast-ui-angular/editor-forms` (`projects/fast-ui/editor-forms/public-api.ts`) — TipTap `FormRichTextField`
- `@primecoderin/fast-ui-angular/signals` (`projects/fast-ui/signals/public-api.ts`) — 29 zero-dependency, SSR-safe Angular Signal primitives

## Rules for every component

- **Standalone + OnPush + Signals (zoneless-ready).** Every component is standalone (`standalone: true` default in Angular 19+), uses `ChangeDetectionStrategy.OnPush`, and uses `input()`, `model()`, `output()`, `computed()`, and `effect()`.
- **No text of its own.** Every user-visible string arrives through inputs or a `labels` input (English defaults only for pickers and toasts).
- **Selectors & inputs:** `fast-<kebab-case>` selector, `Fast<Name>Component` class name, `value`/`checked`/`open` via `model()` (supports `[(value)]` and `[value]`/`(valueChange)`), `className` merged last via `cn()`, `aria-label` via `input(..., { alias: "aria-label" })`.
- **Styling:** design tokens (`bg-primary`, `text-fg-secondary`, `border-line`) only — never raw colours or Tailwind's default palette; logical utilities (`ps-*`, `ms-*`, `text-start`) for RTL; CVA for variants; state via `data-*` attributes.
- **SSR safe:** never read `window` or `document` unconditionally; guard with `isPlatformBrowser` or `typeof window !== "undefined"`.
- **Entry isolation:** main and `/signals` entries must never import `@tiptap/*` or `@angular/forms`.

## Commands

```bash
npm run build           # tokens, fonts, ng-packagr (all 6 entries), styles.css, foundation.css
npm run typecheck       # library, specs, MCP server
npm run test:unit       # Vitest Node tests
npm run test:components # Vitest component tests
npm run format:check    # Prettier with Tailwind class sorting
npm run docs            # regenerate mcp/catalog.json, docs/components.md, llms.txt, llms-full.txt
```
