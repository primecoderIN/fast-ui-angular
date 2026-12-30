# Theme, branding and tokens

`<fast-design-system-provider>` takes these inputs (and `provideFastUi(...)` accepts the same defaults except
`toastLabels`):

| Input         | Type                                           | What it does                                                                                                                                             |
| ------------- | ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `themeMode`   | `"light"` \| `"dark"` \| `"system"`            | The colour theme. `"system"` follows the operating system's setting and changes with it. The app keeps a user's own choice; the provider stores nothing. |
| `direction`   | `"ltr"` \| `"rtl"`                             | The text direction (`dir` on `<html>` and Angular CDK `BidiModule`).                                                                                     |
| `density`     | `"compact"` \| `"comfortable"` \| `"spacious"` | Global spacing & table density (`data-density` on `<html>`). Also configurable via `provideFastUiDensity(...)`.                                          |
| `theme`       | `Theme \| null`                                | A theme made with `createTheme` (below): the primary colour and any other design token.                                                                  |
| `branding`    | `TenantBranding \| null`                       | Only the primary colour, with its shades derived from it. `createTheme`'s `branding` is the same object; use one of the two.                             |
| `locale`      | `Locale \| undefined`                          | Global default `date-fns` locale for calendars and pickers (also `provideFastUiLocale(...)`).                                                            |
| `intlLocale`  | `string \| undefined`                          | BCP 47 locale tag (e.g. `"de-DE"`, `"fr-FR"`) for `Intl.NumberFormat` currency, number, and file-size formatting.                                        |
| `labels`      | `FastUiGlobalLabels \| undefined`              | Global i18n label defaults for toasts, pickers and confirm dialogs (also `provideFastUiLabels(...)`).                                                    |
| `toastLabels` | `ToastLabelsInput \| undefined`                | The toasts' titles and dismiss text, in the user's language. Overrides `labels.toast`.                                                                   |
| `nonce`       | `string \| undefined`                          | The page's Content-Security-Policy nonce (below).                                                                                                        |

**`createTheme`** sets the primary colour and any design token, for both themes or for one. Create the theme once at
module level (or inside a `computed()` signal when derived from tenant state) and pass it to the provider:

```ts
import { ChangeDetectionStrategy, Component } from "@angular/core";
import { createTheme, FastDesignSystemProviderComponent } from "@primecoderin/fast-ui-angular";

const acmeTheme = createTheme({
  branding: { primary: "#6d28d9", onPrimary: "#fff" }, // the primary colour; its shades are derived
  tokens: { "font-family": "Georgia, serif" }, // both themes
  light: { surface: "#faf8ff" }, // the light theme only
  dark: { surface: "#17122b" }, // the dark theme only
});

@Component({
  selector: "app-root",
  imports: [FastDesignSystemProviderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fast-design-system-provider themeMode="system" direction="ltr" [theme]="theme">
      <!-- ... -->
    </fast-design-system-provider>
  `,
})
export class AppComponent {
  readonly theme = acmeTheme;
}
```

- **Token names** are the 161 `--fast-*` variables in the package's `tokens.css` without the prefix: colours
  (`surface`, `fg-secondary`, `tone-error-solid`), the font (`font-family`), radii (`radius-md`), shadows
  (`shadow-card`) and the type scale (`text-body`, `text-body-line-height`, `text-h1-font-weight`). They are typed
  (`TokenName`), so the editor completes them and a typo does not compile; `TOKEN_NAMES` lists them at run time.
- **What is left out.** A name that is not a token, or a value that could leave its declaration (it holds `;`, a
  brace, a comment, `url()` or `image()`, or an unclosed quote or bracket), is dropped, and the rest of the theme
  still applies. `theme.ignored` lists what was dropped, such as `"light.surfce"`, so data that arrives at run time
  can be checked.
- **What follows the primary.** The ramp of fills, hovers, links and focus, and also selected rows, row hover, the
  info card and `--fast-chart-1`. The success, warning, error and info tones stay as they are, so a red or green
  brand never looks like an error or a success.
- **Which wins.** `light` and `dark` beat `tokens`, and `theme` beats `branding`: set a token in one place. A theme
  also beats the stylesheet's right-to-left rule, so a `font-family` in `tokens`, `light` or `dark` replaces the
  Arial the design system uses on right-to-left pages: give a font that covers the page's script, or keep Arial after
  it in the list (`"Georgia, Arial, serif"`).
- **Another font is the app's to load.** The package ships Inter only; an app that sets another `font-family` loads
  that font itself (a `<link>`, its own `@font-face`, or a Fontsource package).
- **White label.** A tenant's look is one `createTheme` call: the primary colour, any other colour, the font, the
  corner radii, the shadows and the type scale, made from data fetched for the tenant at run time.

## Changing it at run time

Everything `<fast-design-system-provider>` and `FastUiThemeService` take can change while the app runs, with no
reload and no rebuild:

```ts
import { computed, signal } from "@angular/core";
import { createTheme, type TextDirection, type ThemePreference } from "@primecoderin/fast-ui-angular";

readonly mode = signal<ThemePreference>("light");
readonly direction = signal<TextDirection>("ltr");
readonly primary = signal("#4f46e5");
readonly font = signal("Inter, sans-serif");

readonly theme = computed(() =>
  createTheme({
    branding: { primary: this.primary(), onPrimary: "#ffffff" },
    tokens: { "font-family": this.font() },
  }),
);
```

```html
<fast-design-system-provider [themeMode]="mode()" [direction]="direction()" [theme]="theme()">
  <router-outlet />
</fast-design-system-provider>
```

You can also read or update theme state anywhere in the DI tree by injecting `FastUiThemeService` (or calling
`injectTheme()` from `@primecoderin/fast-ui-angular/signals`).

- **Colours and font.** Pass a new `theme` (or `branding`): a colour the user picked, a font, or tenant settings
  fetched after sign-in. `FastUiThemeService` rewrites its `<style>` element in place. The variables live on
  `<html>`, so every component — CDK overlays and popups in `<body>` included — picks up the new values at once. The
  helper compares CSS text, so rebuilding a theme with identical values costs nothing.
- **Light and dark (page-wide or per-subtree).** Change `themeMode` on the provider for page-wide switching (with
  view-transition cross-fade when supported and reduced motion is off), or set `data-theme="dark"` /
  `data-theme="light"` on any container element to nest dark sidebars, preview cards, or marketing hero sections inside
  a light page (or vice versa). Both `tokens.css` and runtime `createTheme(...)` / `brandingToCss(...)` respect
  subtree theme attributes.
- **Direction.** Change `direction`; see [Internationalization](internationalization.md).

## Several tenants

One provider sets the page's look, so a page shows one tenant at a time: a multi-tenant app builds the theme from the
signed-in tenant's data. That data is checked (unknown token names and unsafe values are dropped and listed in
`theme.ignored`), but not judged:

- **Contrast is the tenant's.** `onPrimary`, the text on the primary fill, is not derived from the primary colour: it
  stays the default dark text unless given, so a dark primary needs `onPrimary: "#fff"`. Nothing checks that a
  tenant's colours are readable.
- **Not every value is a token.** Colours, the font, the type scale, radii, shadows and the layout sizes are; the
  spacing scale, the focus ring's width and the animation timings are not.

## A Content-Security-Policy nonce

A policy that allows inline styles only by nonce (`style-src 'nonce-…'`, without `'unsafe-inline'`) blocks every
`<style>` element that has no nonce. Pass the page's nonce to `provideFastUi({ nonce })` or
`<fast-design-system-provider [nonce]="nonce">`, alongside Angular's own `CSP_NONCE` token:

```ts
import { ApplicationConfig, CSP_NONCE } from "@angular/core";
import { provideFastUi } from "@primecoderin/fast-ui-angular";

export const createAppConfig = (nonce: string): ApplicationConfig => ({
  providers: [{ provide: CSP_NONCE, useValue: nonce }, provideFastUi({ themeMode: "light", direction: "ltr", nonce })],
});
```

The nonce goes on every `<style>` element the design system adds (the theme, the branding, the instant theme switch,
and TipTap's editor stylesheet). `applyTheme`, `applyTenantBranding`, `applyThemeMode` and `applyThemePreference`
take a `nonce` parameter too, for apps calling them directly.

## An app that runs its own Tailwind 4

An app that writes its own classes with the design system's tokens (`bg-primary`, `text-fg-secondary`,
`rounded-tile`) imports `foundation.css` instead of `styles.css`, and tells Tailwind CSS 4 to scan the installed
package for the classes the components use:

```css
/* styles.css */
@import "tailwindcss";
@import "@primecoderin/fast-ui-angular/foundation.css";
@source "../node_modules/@primecoderin/fast-ui-angular";
```

The foundation empties Tailwind's own colour, type, radius and shadow scales, so `bg-red-500` or `text-lg` generate
nothing: only the design system's tokens exist. It brings the font too (`fonts.css`, the same Inter files as
`styles.css`), which the Angular builder copies from the package like any other asset.

### Gradual migration (`foundation-additive.css`)

When migrating an existing Tailwind CSS 4 application that still uses default Tailwind utilities (`bg-slate-500`,
`text-sm`, `rounded-2xl`, `shadow-xs`), import `foundation-additive.css` instead of `foundation.css`:

```css
/* styles.css */
@import "tailwindcss";
@import "@primecoderin/fast-ui-angular/foundation-additive.css";
@source "../node_modules/@primecoderin/fast-ui-angular";
```

`foundation-additive.css` loads the Inter font, all 161 `--fast-*` tokens, and every Fast UI theme utility without
wiping Tailwind's default colour, type, radius, shadow, or animation scales. Once your migration is complete, switch
back to `foundation.css` to enforce strict token-only styling.
