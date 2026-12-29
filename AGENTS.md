# Agent guide

For AI coding agents working on this repository (Claude Code, Cursor, Copilot, Codex ...). Humans: read
[CONTRIBUTING.md](CONTRIBUTING.md), which this summarises. To use the package in an Angular app, read
[llms.txt](llms.txt) instead.

## What this is

`@primecoderin/fast-ui-angular`: an Angular 19–22 design system on Angular CDK, Angular Signals (zoneless &
SSR-ready) and Tailwind CSS 4 — the 1:1 Angular equivalent of `@primecoderin/fast-ui-react`. Six Angular Package
Format (APF, FESM2022) entries (`.`, `./forms`, `./charts`, `./editor`, `./editor-forms`, `./signals`) built via
`ng-packagr`. Structure and build: [docs/architecture.md](docs/architecture.md).

## Commands

```bash
npm run format:check    # Prettier (with Tailwind CSS class sorting); `npm run format` writes
npm run typecheck       # root, library, specs, playground site, MCP server
npm run build           # tokens, fonts, ng-packagr (all 17 entries), styles.css, foundation.css, dist docs
npm run mcp:build       # regenerate mcp/catalog.json from source + docs, compile mcp/dist/
npm run docs            # regenerate mcp/catalog.json, docs/components.md, llms.txt, llms-full.txt
npm run test:unit       # Vitest Node tests (entries, helpers, theme, tree-shaking, docs, MCP, security, parity)
npm run test:components # Vitest + Angular TestBed tests (all 186 components, 10 directives, 29 signals & behaviors)
npm run test:ssr        # Node @angular/platform-server SSR test
npm run test:security   # URL sanitizer, CSS injection, and DOM/XSS security tests
npm run test:coverage   # Vitest V8 sourcemap-mapped line/branch/function coverage across all suites
npm run bench:build     # Production tree-shaken minified + gzipped bundle-size benchmarks
npm run build:site      # build interactive docs & playground site to site-dist/browser/
npm run build:pages     # build GitHub Pages bundle with /fast-ui-angular/ base-href, 404.html & .nojekyll
npm run test:a11y       # Chromium Playwright axe-core WCAG 2.0/2.1 AA + interactive E2E checks
npm test                # mcp:build, test:unit, test:components, test:ssr
npm run test:all        # npm test, build:site, test:a11y
```

Run `npm run format:check`, `npm run typecheck`, `npm run build`, and `npm test` before finishing; run
`npm run docs` (then `npm run build` so `dist/fast-ui/` ships fresh docs) after changing a component's inputs, doc
comments or a guide, and `npm run build:site` + `npm run test:a11y` after changing a component or the playground site.

## Rules for a component

- **Standalone + OnPush + Signals (zoneless-ready).** Every component is standalone, uses
  `ChangeDetectionStrategy.OnPush`, uses `input()`, `model()`, `output()`, `computed()` and `effect()`, and never
  depends on Zone.js.
- **No text of its own.** Every user-visible string arrives through inputs or a `labels` input (`ENGLISH_*_LABELS`
  defaults exist only for pickers, toasts and the rich text editor).
- **Selectors & inputs:** `fast-<kebab-case>` selector, `Fast<Name>Component` class name, `value`/`checked`/`open`/
  `pressed` via `model()`, `className` merged last via `cn()`, `aria-label` via `input(..., { alias: "aria-label" })`.
  Declare optional inputs and properties `| undefined` (apps use `exactOptionalPropertyTypes`).
- **Styling:** design tokens (`bg-primary`, `text-fg-secondary`, `border-line`) only — never raw colours or
  Tailwind's default palette; logical utilities (`ps-*`, `ms-*`, `text-start`) for RTL; CVA for variants; state via
  `data-*` attributes.
- **Tree-shakable and SSR-safe.** Never read `window` or `document` unconditionally; guard with `isPlatformBrowser`
  or `typeof window !== "undefined"`. Mark top-level pure helper calls (`/* @__PURE__ */ cva(...)`, etc.) pure and
  keep zero side effects at import time (`tests/unit/tree-shaking.test.ts` checks).
- **Entries:** export from the right entry only. Main and `/signals` entries must never import `@angular/forms` or
  `@tiptap/*`; `/charts` must stay pure SVG with zero charting peers (`tests/unit/entries.test.ts` checks).
- **Doc comments** on the component and its inputs/models/outputs: `docs/components.md` and the MCP catalogue are
  generated from them.

## Generated files: never edit by hand

`projects/fast-ui/src/theme/token-names.ts` (`npm run tokens`), `projects/fast-ui/src/styles/fonts.css` and
`projects/fast-ui/src/styles/fonts/` (`npm run fonts`), `mcp/catalog.json` (`npm run mcp:build`), and
`docs/components.md`, `llms.txt`, `llms-full.txt` (`npm run docs`).

## Documentation

Guides live in `docs/*.md`; each starts with a `# Title` line. Every guide goes in `DOC_TOPICS` in
`scripts/generate-mcp-catalog.mjs`, `GUIDES` in `scripts/generate-docs.mjs`, and the Documentation table in
`README.md`. Relative links inside `docs/*.md` may only target files shipped in `dist/fast-ui/`; link repo-only
files (such as `ROADMAP.md` or `mcp/README.md`) by absolute GitHub URL. `tests/unit/docs.test.ts` fails on stale
generated files, broken links/anchors, or unlisted guides. Add a `CHANGELOG.md` entry under "Unreleased" for
user-visible changes.

## Pitfalls

- Run `npm run build` before `npm run test:components`, `npm run test:ssr`, `npm run test:unit` (tree-shaking test)
  or `npm run build:site` when library source changes, because specs and the site resolve `@primecoderin/fast-ui-angular`
  against `dist/fast-ui/`.
- Watch for Signal `effect()` cycles when reading and writing signals inside the same effect: wrap non-tracked reads
  in `untracked(...)` and guard writes with equality checks.
- Do not claim what you have not checked. Documentation states limits plainly (see
  [docs/accessibility.md](docs/accessibility.md)); keep it that way.

## Git

One logical change per commit, with an imperative subject under ~70 characters and a body explaining why. Do not
commit `.env` files or credentials, and do not change global git configuration. Push only when asked. `SECURITY.md`
and `CODE_OF_CONDUCT.md` are deliberately absent until a contact is chosen: do not add them, or any email address,
on your own.
