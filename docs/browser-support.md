# Browser support

The package targets current evergreen browsers. The CSS floor comes from **Tailwind CSS 4**, whose stylesheet uses
`@property`, `color-mix()` and cascade layers:

| Browser               | Minimum |
| --------------------- | ------- |
| Chrome and Edge       | 111     |
| Safari and iOS Safari | 16.4    |
| Firefox               | 128     |

These are the minimums documented by Tailwind CSS 4, not a matrix verified individually by this repository.

## Angular and TypeScript support

- **Angular:** `>=19.0.0 <23.0.0` (tested on Angular 22 with Standalone Components, Signals, `OnPush`, zoneless CD
  and `@angular/platform-server` SSR).
- **Angular CDK:** `>=19.0.0 <23.0.0`.
- **Optional peers:** `@angular/forms` (`>=19.0.0 <23.0.0`) for `/forms`, `/pickers-forms`, and `/editor-forms`;
  `@tiptap/core`, `@tiptap/pm`, `@tiptap/starter-kit` (`^3.35.0`) for `/editor` and `/editor-forms`.

## What is tested

Automated accessibility and interactive E2E tests run in **Chromium** (via Playwright) in Light LTR, Dark LTR and
Light RTL. Safari and Firefox are not run in CI, so browser-specific rendering differences there rely on user
reports. If you hit one, please open an issue with the browser and Angular version.

## Not supported

- Internet Explorer and legacy (pre-Chromium) Edge.
- Browsers without CSS cascade layers or `color-mix()`.
- Legacy NgModule-only Angular versions below 19.

Server-side rendering and zoneless apps are supported: see [SSR and zoneless](ssr.md).

## Module format

All 17 entry points (16 granular sub-entries + root barrel) are built with `ng-packagr` in Angular Package Format
(ESM / FESM2022) with `sideEffects: ["**/*.css"]` for tree-shaking. Your Angular CLI / bundler handles any
downleveling for your app's configured browserlist.
