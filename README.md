# @primecoderin/fast-ui-angular

Accessible Angular 19–22 design system and component library built on **Angular CDK**, **Angular Signals** (zoneless & SSR-ready), and **Tailwind CSS 4** — the 1:1 Angular equivalent of `@primecoderin/fast-ui-react`.

- **166 standalone components** (`OnPush`, Signals, `input()`/`model()`/`output()` — 1:1 parity with all 164 `@primecoderin/fast-ui-react` components plus `FastIconComponent` and `FastAppToasterComponent`), **29 SSR-safe signal primitives**, and **161 `--fast-*` design tokens**.
- **Runtime white-label theming (`createTheme`)**, Light/Dark/System mode with View Transitions, CSP `nonce`, and logical **LTR/RTL** mirroring (`@angular/cdk/bidi`).
- **No Tailwind required in consumer apps**: import `@primecoderin/fast-ui-angular/styles.css` (includes self-hosted Inter font, tokens, and utilities), or `@primecoderin/fast-ui-angular/foundation.css` if your app already runs Tailwind CSS 4.
- **Zero heavy chart peer dependencies**: all 6 charts in `/charts` are pure SVG reading `--fast-chart-*` tokens with interactive hover tooltips and `sr-only` data tables.
- **AI-ready**: includes `@primecoderin/fast-ui-angular-mcp` and `llms.txt` / `llms-full.txt`.

## Install

```bash
npm install @primecoderin/fast-ui-angular @angular/cdk
```

## Quick start

```css
/* styles.css */
@import "@primecoderin/fast-ui-angular/styles.css";
```

```ts
// app.config.ts
import { ApplicationConfig } from "@angular/core";
import { provideFastUi } from "@primecoderin/fast-ui-angular";

export const appConfig: ApplicationConfig = {
  providers: [provideFastUi({ themeMode: "light", direction: "ltr" })],
};
```

```ts
// app.component.ts
import { Component, signal } from "@angular/core";
import {
  FastButtonComponent,
  FastDesignSystemProviderComponent,
  FastTextFieldComponent,
} from "@primecoderin/fast-ui-angular";

@Component({
  selector: "app-root",
  imports: [FastDesignSystemProviderComponent, FastTextFieldComponent, FastButtonComponent],
  template: `
    <fast-design-system-provider themeMode="light" direction="ltr">
      <fast-text-field label="Workspace" [(value)]="name" />
      <fast-button variant="primary">Save</fast-button>
    </fast-design-system-provider>
  `,
})
export class AppComponent {
  name = signal("");
}
```

## Entries

| Import                                         | Content                                                                             | Optional peers                                |
| ---------------------------------------------- | ----------------------------------------------------------------------------------- | --------------------------------------------- |
| `@primecoderin/fast-ui-angular`                | Core components, layouts, overlays, navigation, pickers, tables, theming            | `@angular/cdk`                                |
| `@primecoderin/fast-ui-angular/forms`          | 28 Reactive Forms `Form*Field` wrappers (`FormControl` & `ControlValueAccessor`)    | `@angular/forms`                              |
| `@primecoderin/fast-ui-angular/charts`         | 6 pure SVG accessible charts (`Line`, `Area`, `Bar`, `Donut`, `Gauge`, `Sparkline`) | none                                          |
| `@primecoderin/fast-ui-angular/editor`         | TipTap `FastRichTextEditorComponent`                                                | `@tiptap/core @tiptap/pm @tiptap/starter-kit` |
| `@primecoderin/fast-ui-angular/editor-forms`   | TipTap `FastFormRichTextFieldComponent`                                             | TipTap + `@angular/forms`                     |
| `@primecoderin/fast-ui-angular/signals`        | 29 SSR-safe Angular Signal primitives & directives                                  | none                                          |
| `@primecoderin/fast-ui-angular/styles.css`     | Ready-made stylesheet + Inter font                                                  | none                                          |
| `@primecoderin/fast-ui-angular/foundation.css` | Unprocessed tokens & base rules for apps using Tailwind CSS 4                       | none                                          |

## Licence

MIT
