# Forms

Every form field comes in two forms. The **plain field** lives in the main entry (`@primecoderin/fast-ui-angular`)
and needs no `@angular/forms`: it uses Angular Signals (`[(value)]`, or `[(checked)]` for checkboxes and switches)
and accepts its validation message as `[errorMessage]`. The **bound field** lives in `@primecoderin/fast-ui-angular/forms` (26 fields, zero `date-fns` or `/data` coupling)
or `@primecoderin/fast-ui-angular/pickers-forms` (4 date/time fields isolating `/pickers` and `date-fns`), and connects
to Angular Reactive Forms and Template-Driven Forms via `[control]`, `formControlName`, `[formControl]`, or
`[(ngModel)]` (`ControlValueAccessor`), rendering the same plain field underneath. An app that does not use
`@angular/forms` never loads it.

| Plain field (main entry)                   | Bound to Reactive Forms / CVA (`/forms`)            |
| ------------------------------------------ | --------------------------------------------------- |
| `FastTextFieldComponent`                   | `FastFormTextFieldComponent`                        |
| `FastPasswordFieldComponent`               | `FastFormPasswordFieldComponent`                    |
| `FastCurrencyFieldComponent`               | `FastFormCurrencyFieldComponent`                    |
| `FastTextAreaFieldComponent`               | `FastFormTextAreaFieldComponent`                    |
| `FastSelectFieldComponent`                 | `FastFormSelectFieldComponent`                      |
| `FastCheckboxFieldComponent`               | `FastFormCheckboxFieldComponent`                    |
| `FastCheckboxGroupFieldComponent`          | `FastFormCheckboxGroupFieldComponent`               |
| `FastSwitchFieldComponent`                 | `FastFormSwitchFieldComponent`                      |
| `FastRadioGroupFieldComponent`             | `FastFormRadioGroupFieldComponent`                  |
| `FastMaskedTextFieldComponent`             | `FastFormMaskedFieldComponent`                      |
| `FastPhoneFieldComponent`                  | `FastFormPhoneFieldComponent`                       |
| `FastDateTimePickerComponent` (`/pickers`) | `FastFormDateTimeFieldComponent` (`/pickers-forms`) |
| `FastTreeSelectComponent`                  | `FastFormTreeSelectFieldComponent`                  |

These inputs are **bare controls**, like `FastDateTimePickerComponent` and `FastTreeSelectComponent`: the control
alone, without a surrounding label, hint or error message. Each has a bound twin in `/forms` that wraps it in
`FastFieldFrameComponent`:

| Bare control (main entry)                               | Bound to Reactive Forms / CVA (`/forms`)             | The value                                               |
| ------------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------- |
| `FastComboboxComponent`                                 | `FastFormComboboxFieldComponent`                     | the chosen option's `value`, or `""`                    |
| `FastAutocompleteComponent`                             | `FastFormAutocompleteFieldComponent`                 | the text                                                |
| `FastMultiSelectComponent`                              | `FastFormMultiSelectFieldComponent`                  | an array of the chosen options' `value`s                |
| `FastTagsInputComponent`                                | `FastFormTagsInputFieldComponent`                    | an array of the tags                                    |
| `FastNumberFieldComponent`                              | `FastFormNumberFieldComponent`                       | a number, or `null` while empty                         |
| `FastSliderComponent`                                   | `FastFormSliderFieldComponent`                       | a number, or an array of numbers for a range            |
| `FastRatingComponent`                                   | `FastFormRatingFieldComponent`                       | a number from 0 (none) to the number of stars           |
| `FastColorPickerComponent`                              | `FastFormColorFieldComponent`                        | the colour as `"#rrggbb"`, or `""`                      |
| `FastDateRangePickerComponent` (`/pickers`)             | `FastFormDateRangeFieldComponent` (`/pickers-forms`) | `{ start, end }`, `"yyyy-MM-dd"` each                   |
| `FastDateInputComponent` (`/pickers`)                   | `FastFormDateInputFieldComponent` (`/pickers-forms`) | `"yyyy-MM-dd"`, or `""`                                 |
| `FastTimeInputComponent` (`/pickers`)                   | `FastFormTimeInputFieldComponent` (`/pickers-forms`) | `"HH:mm"` (or `"HH:mm:ss"` with `showSeconds`), or `""` |
| `FastChipGroupComponent`                                | `FastFormChipGroupFieldComponent`                    | an array of the selected chips' `value`s                |
| `FastCardChoiceComponent`                               | `FastFormCardChoiceFieldComponent`                   | a chosen `value` string, or `string[]` with `multiple`  |
| `FastFileUploadComponent`                               | `FastFormFileUploadFieldComponent`                   | an array of `File`s                                     |
| `FastTransferListComponent`                             | `FastFormTransferListFieldComponent`                 | an array of the chosen items' `id`s                     |
| `FastCascaderComponent`                                 | `FastFormCascaderFieldComponent`                     | the path: an array of the `value` of each step          |
| `FastMentionsInputComponent`                            | `FastFormMentionsFieldComponent`                     | the text, with each mention written into it             |
| `FastRichTextEditorComponent` (`/editor`)               | `FastFormRichTextFieldComponent` (`/editor-forms`)   | the text as HTML                                        |
| `FastToggleButtonComponent`, `FastToggleGroupComponent` | none                                                 | pressed or not; an array of the pressed items' `value`s |

## Wrapping a bare control with `FastFieldFrameComponent`

Without `@angular/forms`, place a bare control inside `<fast-field-frame>` to give it a label, hint and validation
message, and connect the control to `labelId` with `[aria-labelledby]`:

```ts
import { ChangeDetectionStrategy, Component, input, signal } from "@angular/core";
import { FastComboboxComponent, FastFieldFrameComponent, type ComboboxOption } from "@primecoderin/fast-ui-angular";

@Component({
  selector: "app-team-field",
  imports: [FastFieldFrameComponent, FastComboboxComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fast-field-frame label="Team" labelId="team-field-label" [invalid]="false">
      <fast-combobox
        aria-labelledby="team-field-label"
        [options]="teams()"
        [(value)]="team"
        emptyText="No team matches"
      />
    </fast-field-frame>
  `,
})
export class TeamFieldComponent {
  readonly teams = input.required<readonly ComboboxOption[]>();
  readonly team = signal("");
}
```

## Plain fields with Signals

```ts
import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import {
  FastButtonComponent,
  FastSelectFieldComponent,
  FastTextFieldComponent,
  type SelectOption,
} from "@primecoderin/fast-ui-angular";

@Component({
  selector: "app-member-form",
  imports: [FastTextFieldComponent, FastSelectFieldComponent, FastButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form (submit)="$event.preventDefault(); save()">
      <fast-text-field
        label="Name"
        [(value)]="name"
        [errorMessage]="submitted() && name() === '' ? 'Enter a name' : undefined"
      />
      <fast-select-field label="Role" [(value)]="role" [options]="roles" />
      <fast-button type="submit" variant="primary">Save</fast-button>
    </form>
  `,
})
export class MemberFormComponent {
  readonly name = signal("");
  readonly role = signal("");
  readonly submitted = signal(false);
  readonly roles: SelectOption[] = [
    { value: "admin", label: "Admin" },
    { value: "member", label: "Member" },
  ];

  save(): void {
    this.submitted.set(true);
  }
}
```

## Reactive Forms and `ControlValueAccessor` (`/forms`)

Every `FastForm*FieldComponent` supports both explicit `[control]="form.controls.name"` and standard Angular form
directives (`formControlName`, `[formControl]`, `[(ngModel)]`):

```ts
import { ChangeDetectionStrategy, Component } from "@angular/core";
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { FastButtonComponent, type SelectOption } from "@primecoderin/fast-ui-angular";
import { FastFormSelectFieldComponent, FastFormTextFieldComponent } from "@primecoderin/fast-ui-angular/forms";

@Component({
  selector: "app-member-reactive-form",
  imports: [ReactiveFormsModule, FastFormTextFieldComponent, FastFormSelectFieldComponent, FastButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form [formGroup]="form" (ngSubmit)="save()">
      <fast-form-text-field formControlName="name" label="Name" [formatError]="formatError" />
      <fast-form-select-field formControlName="role" label="Role" [options]="roles" [formatError]="formatError" />
      <fast-button type="submit" variant="primary">Save</fast-button>
    </form>
  `,
})
export class MemberReactiveFormComponent {
  readonly roles: SelectOption[] = [
    { value: "admin", label: "Admin" },
    { value: "member", label: "Member" },
  ];

  readonly form = new FormGroup({
    name: new FormControl("", { nonNullable: true, validators: [Validators.required] }),
    role: new FormControl("", { nonNullable: true, validators: [Validators.required] }),
  });

  readonly formatError = (key: string): string => (key === "required" ? "This field is required" : key);

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    // Submit this.form.getRawValue()
  }
}
```

Bound fields forward the plain field's inputs and sync `value`, `disabled`, `touched`, `dirty`, `invalid` and
validation errors reactively via `AbstractControl.events` (works cleanly with zoneless change detection). Pass
`formatError` to turn Angular validator keys (like `"required"`, `"email"`, `"minlength"`) or custom error strings
into translated user copy.

The pieces to build a field of your own (`FastFieldFrameComponent`, `fieldControl`, `fieldInput`, `toErrorText` in
the main entry, and `bindFormControl` / `buildDescribedBy` in `/forms`) are all exported.

## Angular 22 Signal Forms (`[formField]`) & `FastInputDirective`

All 36 interactive controls in `/core`, `/inputs`, `/pickers`, and `/editor` implement Angular 22's `FormValueControl` /
`FormCheckboxControl` contracts (`value`/`checked` model, `errors`, `hidden`, `disabled`, `disabledReasons`, `readonly`,
`invalid`, `required`, `touched`, `dirty`, `(touch)` output, and `focus()`), with **zero** `@angular/forms` dependency
bundled into non-form entries:

```ts
import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { email, form, FormField, required } from "@angular/forms/signals";
import { FastTextFieldComponent } from "@primecoderin/fast-ui-angular/inputs";

@Component({
  selector: "app-invite-form",
  imports: [FormField, FastTextFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<fast-text-field label="Work email" [formField]="inviteForm.email" />`,
})
export class InviteFormComponent {
  readonly model = signal({ email: "" });
  readonly inviteForm = form(this.model, (s) => {
    required(s.email, { message: "Email is required" });
    email(s.email, { message: "Enter a valid email" });
  });
}
```

When you prefer a native `<input>` or `<textarea>` with zero wrapper DOM (for `[formField]`, `formControlName`, or
custom field layouts), apply `FastInputDirective` (`@primecoderin/fast-ui-angular/inputs`):

```html
<input fastInput size="medium" [invalid]="emailError()" placeholder="you@example.com" />
<textarea fastInput placeholder="Additional notes"></textarea>
```
