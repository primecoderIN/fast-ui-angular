# TypeScript

The package ships Angular Package Format declarations (`dist/fast-ui/**/*.d.ts`) and needs no `@types` package.

## Component inputs, models and unions

Each component class exposes typed Angular Signal inputs (`InputSignal`), two-way models (`ModelSignal`) and outputs
(`OutputEmitterRef`), alongside the union and data types its inputs use (`ButtonVariant`, `ButtonSize`, `AlertTone`,
`SelectOption`, `DataTableColumn`, ...):

```ts
import type { ButtonSize, ButtonVariant, SelectOption } from "@primecoderin/fast-ui-angular";

const variant: ButtonVariant = "primary";
const size: ButtonSize = "medium";
const roles: SelectOption[] = [
  { value: "admin", label: "Admin" },
  { value: "member", label: "Member" },
];
```

Enable `"strictTemplates": true` in `angularCompilerOptions` so template bindings (`[variant]`, `[(value)]`,
`(valueChange)`) are checked against every component's Signal types at build time.

## Strictness (`exactOptionalPropertyTypes`)

Optional interface properties and Signal inputs explicitly include `| undefined`, so the declarations work cleanly
under `strict: true` and `exactOptionalPropertyTypes: true` in consuming apps.

## Typed Reactive Forms

Every `FastForm*FieldComponent` in `@primecoderin/fast-ui-angular/forms` accepts a typed `AbstractControl<T>` via
`[control]` as well as Angular's `formControlName`, `[formControl]` and `[(ngModel)]` directives through
`ControlValueAccessor`:

```ts
import { ChangeDetectionStrategy, Component } from "@angular/core";
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { FastFormTextFieldComponent } from "@primecoderin/fast-ui-angular/forms";

@Component({
  selector: "app-email-form",
  imports: [ReactiveFormsModule, FastFormTextFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form [formGroup]="form">
      <fast-form-text-field [control]="form.controls.email" label="Email" />
    </form>
  `,
})
export class EmailFormComponent {
  readonly form = new FormGroup({
    email: new FormControl("", { nonNullable: true, validators: [Validators.required, Validators.email] }),
  });
}
```

Plain fields in the main entry (`FastTextFieldComponent`, `FastSelectFieldComponent`, ...) require no form module:
their `model()` signals carry the value type directly.

## Theme and tokens

- `TokenName` is the union of all 161 `--fast-*` token names (generated from `tokens.css`), and `TokenValues` is
  `Partial<Record<TokenName, string>>`, so a misspelled token in `createTheme` is a compile-time error.
- `FastUiConfig` types `provideFastUi(...)`; `ThemePreference` (`"light" | "dark" | "system"`) types `themeMode`,
  `ThemeMode` (`"light" | "dark"`) is the resolved theme, `TextDirection` (`"ltr" | "rtl"`) types `direction`,
  `TenantBranding` types `branding`, and `Theme` (returned by `createTheme(ThemeDefinition)`) types `theme`.

## Entries and module settings

The package is ESM-only (FESM2022) and exposes 17 entry points (16 granular sub-entries plus the root barrel) and
static/per-entry CSS exports through `package.json` `exports` (see [Getting started](getting-started.md)). Use
`"moduleResolution": "bundler"` (the Angular CLI default) or `"node16"` / `"nodenext"` in `tsconfig.json`; legacy
`"node"` (node10) does not resolve subpath `exports`.
