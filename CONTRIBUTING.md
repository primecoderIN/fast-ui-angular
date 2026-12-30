# Contributing

Thank you for helping with `@primecoderin/fast-ui-angular`. This page explains how to set up the workspace, what a
change must include, and how pull requests are reviewed. AI assistants: read [AGENTS.md](AGENTS.md). The package
architecture is in [docs/architecture.md](docs/architecture.md), and planned work is in the [roadmap](ROADMAP.md).

## Set up

Developing the repository needs **Node 22 or later** (Node 24 in CI). Apps that install the published package do not.

```bash
git clone https://github.com/primecoderIN/fast-ui-angular.git
cd fast-ui-angular
npm install
npx playwright install chromium   # browser for the WCAG AA and E2E suite
npm run build                     # build dist/fast-ui/ (all 17 APF entries + CSS + fonts)
npm run dev:site                  # interactive docs & 186-component playground at http://localhost:4200
```

## Commands

```bash
npm run build           # tokens, fonts, ng-packagr (all 17 APF entries), styles.css, foundation.css
npm run typecheck       # root, library, specs, playground site and MCP server
npm run format          # Prettier (with Tailwind CSS class sorting)
npm run format:check    # verify formatting without writing files
npm run mcp:build       # generate mcp/catalog.json from source + docs, then compile mcp/dist/
npm run docs            # regenerate mcp/catalog.json, docs/components.md, llms.txt and llms-full.txt
npm run test:unit       # Vitest Node tests (entries, helpers, theme, tree-shaking, docs, MCP, parity)
npm run test:components # Vitest + Angular TestBed tests (all 186 components, 10 directives, 29 signals & behaviors)
npm run test:ssr        # Node @angular/platform-server SSR rendering suite
npm run build:site      # build the docs & playground site to site-dist/browser/
npm run build:pages     # build the GitHub Pages site with /fast-ui-angular/ base-href, 404.html & .nojekyll
npm run test:a11y       # Chromium Playwright axe-core WCAG 2.0/2.1 AA + interactive E2E audit
npm test                # mcp:build, test:unit, test:components, test:ssr
npm run test:all        # npm test, build:site and test:a11y
```

## What a change needs

A component, signal primitive or pattern is done when all of this is true:

- **Standalone, `OnPush`, Signals and zoneless-safe.** Every component uses `ChangeDetectionStrategy.OnPush`, Angular
  Signals (`input()`, `model()`, `output()`, `computed()`), and avoids `NgZone` or Zone.js assumptions.
- **Follows the conventions** in [docs/conventions.md](docs/conventions.md): `fast-<kebab-case>` selector,
  `Fast<Name>Component` class name, `value`/`checked`/`open`/`pressed` via `model()`, `aria-label` via
  `input(..., { alias: "aria-label" })`, `className` merged last with `cn()`, and **no built-in text**: every string
  a user reads arrives through inputs or a `labels` input.
- **Styles use tokens**, never raw colour values or Tailwind's default palette (`bg-primary`, `text-fg-secondary`,
  `border-line`), logical utilities (`ps-*`, `ms-*`, `text-start`) for RTL mirroring, CVA for variants, and `data-*`
  attributes for interactive states.
- **Tree-shakable and SSR-safe.** Never read `window` or `document` unconditionally (guard with `isPlatformBrowser`
  or `typeof window !== "undefined"`). Avoid module-level side effects; annotate pure top-level helper calls like
  `/* @__PURE__ */ cva(...)` where needed so unused components remain eliminated from production bundles.
- **Strict TypeScript (`exactOptionalPropertyTypes`).** Optional inputs and interface properties explicitly include
  `| undefined`.
- **Properly exported and isolated.** Export from the right entry point only (`core`, `inputs`, `pickers`, `overlays`,
  `data`, `navigation`, `ai`, `directives`, `qr-code`, `forms`, `pickers-forms`, `charts`, `editor`, `editor-forms`,
  `signals`, `testing`, or the root `src/public-api.ts` barrel). The main and `/signals` entries must never import
  `@angular/forms` or `@tiptap/*`; `/charts` must never depend on an external charting library
  (`tests/unit/entries.test.ts` checks this).
- **Doc comments on the export and its inputs/models/outputs:** `mcp/catalog.json`, `docs/components.md` and
  `llms-full.txt` are generated from them.
- **Tested and showcased.** Add unit/component/behavioral coverage in `tests/`, add a live card in `site/` so it is
  audited by Playwright `axe-core` in Light, Dark and RTL, and update `CHANGELOG.md` under "Unreleased".
- **Docs regenerated.** Run `npm run docs` and `npm run build` so `docs/components.md`, `llms.txt`, `llms-full.txt`
  and `dist/fast-ui/` stay current (`tests/unit/docs.test.ts` verifies this).

### Generated files

Do not edit `projects/fast-ui/src/theme/token-names.ts` (`npm run tokens`), `projects/fast-ui/src/styles/fonts.css`
and `projects/fast-ui/src/styles/fonts/` (`npm run fonts`), `mcp/catalog.json` (`npm run mcp:build`),
`docs/components.md`, `llms.txt` or `llms-full.txt` (`npm run docs`). Edit their source and run the script.

## Documenting a change

1. **Doc comments** on the component class and its `input()` / `model()` / `output()` members.
2. **Relevant guide** in `docs/` when adding or changing a concept. A new guide goes in `DOC_TOPICS`
   (`scripts/generate-mcp-catalog.mjs`), `GUIDES` (`scripts/generate-docs.mjs`), and the Documentation table in
   [README.md](README.md).
3. **`CHANGELOG.md`** under "Unreleased" for anything a user would notice.
4. **`npm run docs`** to regenerate `docs/components.md`, `llms.txt` and `llms-full.txt` (`tests/unit/docs.test.ts`
   fails on stale generated files, broken relative links or missing heading anchors).

Write plainly and state limitations honestly; see [docs/accessibility.md](docs/accessibility.md) for the tone.

## AI-assisted contributions

Using an assistant is fine; the author is responsible for the change. Read and understand every line you submit,
run the checks yourself, and note in the pull request which parts an assistant wrote. Do not claim checks you did
not run. [AGENTS.md](AGENTS.md) is the guide for assistants working in this repo.

## Commits and pull requests

- **One logical change per commit**, with an imperative subject under ~70 characters and a body explaining why.
- Branch from `master`, keep each pull request focused on one topic, and run `npm run format:check`,
  `npm run typecheck`, `npm run build` and `npm run test:all` before opening it.
- Open an issue first for a new component, secondary entry, dependency or breaking change.

## Reporting problems and asking for components

Use the GitHub issue templates. For a bug, include the component, minimal reproduction, package version, Angular
version, browser and expected behaviour. An accessibility defect is a bug.

## Releases

Maintainers publish: see [docs/releasing.md](docs/releasing.md).

## Licence

By contributing you agree that your contribution is licensed under the [MIT licence](LICENSE).
