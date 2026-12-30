# Troubleshooting and FAQ

## The components have no styles

Import the stylesheet once in your global `styles.css`:

```css
@import "@primecoderin/fast-ui-angular/styles.css";
```

If your Angular app runs its own Tailwind CSS 4 pipeline, import `foundation.css` instead and add `@source` so
Tailwind scans the installed package: see
[Theme, branding and tokens](theming.md#an-app-that-runs-its-own-tailwind-4).

## `bg-red-500` or `text-lg` produces nothing

Intended. The library switches Tailwind's default colour, type, radius and shadow scales off in favour of its 161
design tokens (`bg-primary`, `text-fg-secondary`, `border-line`, `text-body-sm`). An app importing `styles.css`
without Tailwind of its own only gets the utilities used by the components — write custom CSS or run Tailwind 4 with
`foundation.css` for extra utility classes.

## "Cannot find module `@angular/forms`" (or `@tiptap/core`, `@tiptap/starter-kit`)

Those are optional peer dependencies isolated to secondary entry points: `@primecoderin/fast-ui-angular/forms` and
`/pickers-forms` need `@angular/forms`, `/editor` needs `@tiptap/core @tiptap/pm @tiptap/starter-kit` (v3.35+), and
`/editor-forms` needs both. See the entry table in [Getting started](getting-started.md).

## Errors about `window` or `document` during Angular SSR

Every component, service and `/signals` primitive guards browser APIs behind `isPlatformBrowser` /
`typeof window !== "undefined"`. If an error occurs inside your own component or theme setup, check
[SSR and zoneless](ssr.md).

## Does it work with zoneless change detection?

Yes. Every component is standalone, `ChangeDetectionStrategy.OnPush`, and Signal-driven (`input()`, `model()`,
`output()`, `computed()`). Reactive Forms wrappers subscribe to `AbstractControl.events` and update Signals directly,
so `provideZonelessChangeDetection()` works without Zone.js.

## Are unused components tree-shaken?

Yes. All 17 entry points (16 granular sub-entries + root barrel) build in Angular Package Format (FESM2022) with
`"sideEffects": ["**/*.css"]`, `providedIn: "root"` services, and pure module definitions. Importing one component
(such as `FastButtonComponent`) excludes unrelated components like `FastDataTableComponent`, `FastCalendarComponent`,
`FastQrCodeComponent` and secondary entries from production bundles (verified by `tests/unit/tree-shaking.test.ts`).

## The font is not Inter, or the page has no font

Check that `styles.css` (or `foundation.css`) is imported and that your Content-Security-Policy allows
`font-src 'self'`. If your app sets a different `font-family` through `createTheme`, the browser skips downloading
Inter altogether. See [Theme, branding and tokens](theming.md).

## Inline styles are blocked by my Content-Security-Policy

Pass your request nonce to `provideFastUi({ nonce })` or `<fast-design-system-provider [nonce]="nonce">` alongside
Angular's `CSP_NONCE`. See [A Content-Security-Policy nonce](theming.md#a-content-security-policy-nonce).

## Can I use components without `<fast-design-system-provider>`?

Individual components render with default light tokens, and `provideFastUi(...)` initializes `FastUiThemeService`
without the wrapper element. However, `<fast-design-system-provider>` is still recommended at the root because it
hosts `<fast-app-toaster>` (required for toasts) and configures Angular CDK `BidiModule` directionality.

## Can I use my own brand colour?

Yes — pass `[branding]` or a `createTheme(...)` theme at bootstrap or at runtime; see
[Theme, branding and tokens](theming.md).

## Which Angular versions are supported?

Angular 19 through 22 (`>=19.0.0 <23.0.0`) with `@angular/cdk` in the same range. Legacy NgModule-only Angular
versions below 19 are not supported.

## Is there a React version?

Yes: [`@primecoderin/fast-ui-react`](https://github.com/primecoderIN/fast-ui-react) shares the exact same 161
`--fast-*` design tokens, visual language and component/hook parity for React 19.

## A test cannot find a component

Components expose standard ARIA roles and accessible names (and attach popups to `.cdk-overlay-container`). Query by
role and label instead of CSS classes — see [Testing with Playwright and Vitest](testing.md).

## Where do I report a bug or request a component?

Open an issue on GitHub (bug report and feature request templates are provided). For new components, describe the
use case and check the [roadmap](https://github.com/primecoderIN/fast-ui-angular/blob/master/ROADMAP.md) first.
