# Getting started

```bash
ng add @primecoderin/fast-ui-angular
```

Or install manually:

```bash
npm install @primecoderin/fast-ui-angular @angular/cdk
```

`ng add @primecoderin/fast-ui-angular` prompts for prebuilt `styles.css` vs Tailwind CSS 4 `foundation.css` or
`foundation-additive.css`, default `themeMode`, `direction`, `density`, optional Angular `Router` integration
(`--router`), and optional VS Code / Cursor MCP configuration, then updates `styles.css` and `app.config.ts`
idempotently.

The package needs Angular 19–22 (`@angular/core`, `@angular/common`, which an Angular app already has) and
`@angular/cdk`. Everything else — CVA, `tailwind-merge`, `date-fns`, `uqr`, and inlined Lucide SVG icon tuples — comes
with it (with zero runtime `lucide` or root `date-fns` barrel imports). Optional features live in their own secondary
entry points, so an app that does not use them never installs, downloads or bundles what they need:

| You use                                                                                                                                        | Import from                                                                | Also install                                                     |
| ---------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Granular domain entries (`/core`, `/inputs`, `/pickers`, `/overlays`, `/data`, `/navigation`, `/ai`, `/directives`, `/qr-code`) or root barrel | `@primecoderin/fast-ui-angular/<entry>` or `@primecoderin/fast-ui-angular` | `@angular/cdk`                                                   |
| 26 Reactive Forms / CVA fields without date/time pickers ([Forms](forms.md))                                                                   | `@primecoderin/fast-ui-angular/forms`                                      | `@angular/forms`                                                 |
| 4 Date & time Reactive Forms / CVA fields ([Forms](forms.md))                                                                                  | `@primecoderin/fast-ui-angular/pickers-forms`                              | `@angular/forms`                                                 |
| Pure SVG charts ([Charts](charts.md))                                                                                                          | `@primecoderin/fast-ui-angular/charts`                                     | nothing                                                          |
| The rich text editor ([Advanced components](advanced-components.md#rich-text))                                                                 | `@primecoderin/fast-ui-angular/editor`                                     | `@tiptap/core @tiptap/pm @tiptap/starter-kit`, 3.35 or later 3.x |
| The rich text editor as a Reactive Forms field                                                                                                 | `@primecoderin/fast-ui-angular/editor-forms`                               | the TipTap packages and `@angular/forms`                         |
| 29 SSR-safe Angular Signal primitives and directives ([Signals](signals.md))                                                                   | `@primecoderin/fast-ui-angular/signals`                                    | nothing                                                          |
| 26 Angular CDK `ComponentHarness` classes ([Testing](testing.md))                                                                              | `@primecoderin/fast-ui-angular/testing`                                    | nothing (uses `@angular/cdk/testing`)                            |

`@angular/forms` and `@tiptap/*` are optional peer dependencies (`peerDependenciesMeta` in `package.json`): an app on
TipTap 2 gets a peer-dependency warning from npm and must upgrade to TipTap 3 to use `/editor` or `/editor-forms`.

**1. Import the stylesheet once**, in your global `styles.css` (or `angular.json` `styles` array). It carries the
font, the tokens, the base rules and every Tailwind class the components use, so the app needs no Tailwind and no
font of its own:

```css
/* src/styles.css */
@import "@primecoderin/fast-ui-angular/styles.css";
```

The font is Inter, served from the package's own files (`fonts/`): no `<link>` to add and no request to another site,
so a Content-Security-Policy of `font-src 'self'` allows it. One variable file per character set covers every weight,
and a browser downloads only the files whose characters a page shows, and none if the app sets another font with
`createTheme`. A right-to-left page uses Arial instead, since Inter has no Hebrew or Arabic. The font's licence
(SIL Open Font License) ships next to it.

**2. Provide defaults in `app.config.ts`** (optional, recommended for SSR and zoneless apps):

```ts
import { ApplicationConfig, provideZonelessChangeDetection } from "@angular/core";
import { provideFastUi } from "@primecoderin/fast-ui-angular";

export const appConfig: ApplicationConfig = {
  providers: [provideZonelessChangeDetection(), provideFastUi({ themeMode: "light", direction: "ltr" })],
};
```

**3. Wrap the root template in `<fast-design-system-provider>`.** It synchronises `data-theme` and `dir` on `<html>`,
applies tenant branding, configures Angular CDK directionality (`BidiModule`), and hosts `<fast-app-toaster>`.

```ts
import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import {
  FastButtonComponent,
  FastDesignSystemProviderComponent,
  FastTextFieldComponent,
} from "@primecoderin/fast-ui-angular";

@Component({
  selector: "app-root",
  imports: [FastDesignSystemProviderComponent, FastTextFieldComponent, FastButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fast-design-system-provider themeMode="light" direction="ltr">
      <fast-text-field label="Workspace" [(value)]="name" />
      <fast-button variant="primary">Save</fast-button>
    </fast-design-system-provider>
  `,
})
export class AppComponent {
  readonly name = signal("");
}
```

## Build setups and meta-frameworks

- **Angular CLI (`@angular/build:application`)** works out of the box with no extra plugins: all 17 bundles ship in
  Angular Package Format (APF, FESM2022) with static CSS and zero `lucide` or root `date-fns` barrel imports. The
  package's own docs and playground site runs on the Angular CLI application builder.
- **Angular SSR (`@angular/ssr`) and zoneless change detection** have [their own page](ssr.md).
- **Analog, Nx and custom Vite setups** are not tested in CI yet. Because the package is standard APF ESM with
  plain CSS and guards browser APIs behind `isPlatformBrowser`, any Angular 19–22 bundler that imports CSS should
  work. Please report a problem with the framework and its version.

## Next steps

- **Your brand and fonts:** [Theme, branding and tokens](theming.md).
- **SSR, hydration and zoneless:** [SSR and zoneless](ssr.md).
- **Forms:** [Forms](forms.md), plain signal fields and Reactive Forms (`Form*Field`).
- **Styling one component:** [Styling and customization](customization.md); types: [TypeScript](typescript.md).
- **Signal primitives:** [Signals](signals.md) (29 zero-dependency utilities in `/signals`).
- **Every component, selector and input:** [Components](components.md).
- **Right to left, translation, accessibility:** [Internationalization](internationalization.md), [Accessibility](accessibility.md).
- **Something not working:** [Troubleshooting and FAQ](faq.md).
