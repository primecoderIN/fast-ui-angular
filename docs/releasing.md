# Releasing

For maintainers. Releases follow [semantic versioning](https://semver.org) because consuming Angular apps upgrade on
their own schedule: renaming an export, selector, input or token without a major bump breaks them.

## What counts as which

| Change                                                                                                   | Version |
| -------------------------------------------------------------------------------------------------------- | ------- |
| A fix that changes no export, selector, input, output or token                                           | patch   |
| A new component, signal primitive, input, token or entry                                                 | minor   |
| A removed or renamed export, selector, input or token; a changed default; a raised peer dependency range | major   |

## Steps

1. **Update `CHANGELOG.md`.** Move items under "Unreleased" into a heading for the new version and date, grouped
   following [Keep a Changelog](https://keepachangelog.com) (Added, Changed, Deprecated, Removed, Fixed, Security).
   Prefix breaking changes with "**Breaking:**" and explain the migration path.
2. **Bump the version consistently.** Update `version` to the same semver string in `package.json`,
   `projects/fast-ui/package.json`, `mcp/package.json` and `site/data.ts` (`PACKAGE_VERSION`): the MCP catalogue and
   docs carry the library's version.
3. **Regenerate docs and build.** Run `npm run docs`, then `npm run build`, so `mcp/catalog.json`,
   `docs/components.md`, `llms.txt`, `llms-full.txt`, and `dist/fast-ui/` all ship with the new version and freshly
   generated docs. Run `npm install --package-lock-only` if dependencies changed.
4. **Verify everything.** Run `npm run format:check`, `npm run typecheck`, `npm run test:all` (unit, tree-shaking,
   component, SSR, site build and Chromium Playwright WCAG AA checks).
5. **Inspect what will ship.** Run `npm pack --dry-run` inside `dist/fast-ui/` and `npm pack --dry-run -w mcp` to
   verify shipped files (`fesm2022/`, `types/`, `styles.css`, `foundation.css`, `fonts/`, `docs/`, `CHANGELOG.md`,
   `LICENSE`, `README.md`, `llms.txt`, `llms-full.txt` for the library; `dist/` and `catalog.json` for the MCP
   server). Both packages set `"publishConfig": { "access": "public" }`.
6. **Commit and tag.** Commit the version bump, changelog and regenerated docs on `master`, then create an annotated
   tag `v<version>` (for example `git tag -a v1.1.0 -m "v1.1.0"`).
7. **Publish.** Push the commit and tag (`git push origin master --follow-tags`). Pushing a `v*` tag triggers
   `.github/workflows/release.yml`, which verifies the tag matches `projects/fast-ui/package.json` and
   `mcp/package.json`, builds, runs checks, and publishes `@primecoderin/fast-ui-angular` (from `dist/fast-ui/`) and
   `@primecoderin/fast-ui-angular-mcp` (from `mcp/`) with npm provenance. To publish manually instead, run
   `npm publish ./dist/fast-ui --access public` and `npm publish -w mcp --access public` after building.
8. **Release notes.** Create the GitHub Release for the tag using the changelog entry.

Deprecate rather than delete: mark an export `@deprecated` in its JSDoc comment for at least one minor version
before removing it in a major release.
