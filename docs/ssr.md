# SSR and zoneless

Every component, service and signal primitive in `@primecoderin/fast-ui-angular` is built for Angular's modern
rendering model: standalone components, `ChangeDetectionStrategy.OnPush`, Angular Signals (`input()`, `model()`,
`output()`, `computed()`), zoneless change detection, and server-side rendering (`@angular/ssr` /
`@angular/platform-server`).

## Zoneless change detection

No component calls `NgZone` or relies on Zone.js monkey-patching. Every interactive state change flows through
Signals (`signal()`, `model()`, `computed()`), so an app configured with `provideZonelessChangeDetection()` works
identically to one running with Zone.js:

```ts
import { ApplicationConfig, provideZonelessChangeDetection } from "@angular/core";
import { provideFastUi } from "@primecoderin/fast-ui-angular";

export const appConfig: ApplicationConfig = {
  providers: [provideZonelessChangeDetection(), provideFastUi({ themeMode: "light", direction: "ltr" })],
};
```

In `/forms`, `bindFormControl` subscribes to `AbstractControl.events` (Angular 18+) and updates Signals directly, so
validation errors, touched/dirty states and programmatic `setValue()` / `disable()` calls reflect immediately in
zoneless applications.

## Server-side rendering and hydration

Browser-only APIs (`window`, `document`, `matchMedia`, `localStorage`, `ResizeObserver`, `IntersectionObserver`,
TipTap's ProseMirror view) are guarded with `isPlatformBrowser(PLATFORM_ID)` or `typeof window !== "undefined"`.
You can render any component on the server without crashing Node:

- **`FastUiThemeService`** holds reactive Signals for `themeMode`, `direction`, `branding`, `theme` and `nonce` on
  both server and client, and touches `document.documentElement` only in the browser.
- **`FastRichTextEditorComponent` (`/editor`)** mounts TipTap only in the browser and renders its accessible container
  shell cleanly during SSR.
- **`FastCalendarComponent` and date pickers** avoid reading the client's local "today" date on the server when no
  initial month is provided, preventing hydration mismatches across time zones.
- **All 29 primitives in `/signals`** return deterministic initial values on the server and synchronise with browser
  APIs via `afterNextRender` after hydration (see [Signals](signals.md#ssr-and-hydration-safety)).

A dedicated server-render test (`tests/ssr/server-render.spec.ts`) renders the provider, core components, forms,
charts, editor and signals under `@angular/platform-server` in Node on every test run.

## No flash of the wrong theme

On the server, `<fast-design-system-provider>` sets `dir` on its wrapper and updates `<html>` once hydrated. To
avoid a flash of the default light theme or default colours before hydration, set `data-theme` and `dir` on `<html>`
and inline the theme's CSS in `<head>` under `THEME_STYLE_ID`:

```ts
import { DOCUMENT } from "@angular/common";
import { inject } from "@angular/core";
import { createTheme, THEME_STYLE_ID } from "@primecoderin/fast-ui-angular";

// Inside an APP_INITIALIZER or server bootstrap hook where the tenant/theme is known:
export function applyServerTheme(mode: "light" | "dark", primary: string): void {
  const doc = inject(DOCUMENT);
  const theme = createTheme({ branding: { primary, onPrimary: "#ffffff" } });

  doc.documentElement.setAttribute("data-theme", mode);
  const style = doc.createElement("style");
  style.id = THEME_STYLE_ID;
  style.textContent = theme.css;
  doc.head.appendChild(style);
}
```

When the browser hydrates, `FastUiThemeService` finds the existing `<style id="fast-ui-theme">` element and updates
it in place only if the CSS text changed, so there is no flash and no duplicate style tag.

`theme.css` is safe to write into `<head>`: `createTheme` keeps only known `--fast-*` token names and drops any
value that could leave its CSS declaration (see [Theme, branding and tokens](theming.md)). Under a nonce-based
Content-Security-Policy, attach the request's `nonce` to both the server-rendered `<style>` and
`provideFastUi({ nonce })` / `<fast-design-system-provider [nonce]="nonce">`.

For `themeMode="system"`, the server cannot know the visitor's OS preference. A small inline script in `index.html`
(with your CSP nonce if required) can read `matchMedia("(prefers-color-scheme: dark)")` or `localStorage` and set
`document.documentElement.setAttribute("data-theme", ...)` before first paint.
