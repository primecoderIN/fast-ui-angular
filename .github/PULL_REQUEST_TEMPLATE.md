## What changed and why

<!-- One topic per pull request. Link the issue it closes. -->

## How it was checked

- [ ] `npm run format:check`
- [ ] `npm run build`
- [ ] `npm run typecheck`
- [ ] `npm run test:all` (MCP build, unit, tree-shaking, component, SSR, site build & Playwright WCAG AA)
- [ ] Checked in the browser (`npm run dev:site`), including keyboard, dark mode and RTL

## Checklist

- [ ] Standalone, `ChangeDetectionStrategy.OnPush`, Signals (`input()`, `model()`, `output()`), zoneless & SSR-safe
- [ ] No text of its own: every string arrives through inputs or `labels`
- [ ] Tokens, not colour values; logical utilities so it mirrors in right to left
- [ ] Tree-shakable: zero top-level side effects; `/* @__PURE__ */` on module-level helpers
- [ ] Doc comments on the export and its inputs/models/outputs
- [ ] Exported from the right entry; main and `/signals` entries never reach optional peers
- [ ] `docs/` updated, `CHANGELOG.md` has an entry under "Unreleased", and `npm run docs` has been run

## Breaking changes

<!-- A removed or renamed export, selector, input or token, or a changed default. "None" if none. -->
