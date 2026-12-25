# Prop conventions

Every component follows the same naming and Angular Signals conventions, so a component you have not used yet works
like the ones you have:

| What                                                 | Convention                                                              | Examples                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ---------------------------------------------------- | ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Component class & selector                           | `Fast<Name>Component`, `<fast-kebab-case>`                              | `FastButtonComponent` (`<fast-button>`), `FastDateTimePickerComponent` (`<fast-date-time-picker>`), `FastFormTextFieldComponent` (`<fast-form-text-field>`)                                                                                                                                                                                                                                                                                     |
| A value the user picks                               | `value` `model()` (`[(value)]`, or `[value]` + `(valueChange)`)         | `FastTabsComponent`, `FastSegmentedControlComponent`, `FastTextFieldComponent`, `FastSelectFieldComponent`, `FastRadioGroupFieldComponent`, `FastPhoneFieldComponent`, `FastComboboxComponent`, `FastMultiSelectComponent`, `FastSliderComponent`, `FastNumberFieldComponent`, `FastRatingComponent`, `FastColorPickerComponent`, `FastDateTimePickerComponent`, `FastSearchInputComponent`, `FastTreeSelectComponent`, `FastOtpInputComponent` |
| On or off                                            | `checked` `model()` (`[(checked)]`, or `[checked]` + `(checkedChange)`) | `FastCheckboxBoxComponent`, `FastCheckboxFieldComponent`, `FastSwitchFieldComponent`                                                                                                                                                                                                                                                                                                                                                            |
| Pressed or not                                       | `pressed` `model()` (a group: `value` `model()`, an array)              | `FastToggleButtonComponent`, `FastToggleGroupComponent`                                                                                                                                                                                                                                                                                                                                                                                         |
| A popup's open state                                 | `open` `model()` (`[(open)]`, or `[open]` + `(openChange)`)             | `FastDialogComponent`, `FastDrawerComponent`, `FastPopoverComponent`, `FastCommandPaletteComponent`, `FastTourComponent`                                                                                                                                                                                                                                                                                                                        |
| Button click action                                  | `(clicked)` output (not colliding with native DOM `(click)` bubbling)   | `FastButtonComponent`, `FastFloatingActionButtonComponent`                                                                                                                                                                                                                                                                                                                                                                                      |
| Extra classes on root surface                        | `[className]` input merged last via `cn()`                              | `FastButtonComponent`, `FastCardComponent`, `FastAvatarComponent`, `FastStackComponent`, `FastStatComponent`                                                                                                                                                                                                                                                                                                                                    |
| The accessible name, where there is no visible label | `aria-label` input (`input(..., { alias: "aria-label" })`)              | `FastTabsComponent`, `FastSegmentedControlComponent`, `FastDataTableComponent`, `FastPopoverComponent`, `FastStatGroupComponent`                                                                                                                                                                                                                                                                                                                |
| Text the user reads                                  | an input (`label`, `labels`, `title`), never built in                   | every component                                                                                                                                                                                                                                                                                                                                                                                                                                 |

## Two-way Signal bindings (`model()`)

Interactive state uses Angular's `model()`, so both banana-in-a-box two-way binding and split one-way binding work
seamlessly:

```html
<!-- Two-way with a WritableSignal -->
<fast-text-field label="Email" [(value)]="email" />

<!-- Explicit one-way + event -->
<fast-text-field label="Email" [value]="email()" (valueChange)="onEmailChange($event)" />
```

Outputs emit the new value directly (`"active"`, `true`, `42`), not a raw DOM event. Check each component's exact
inputs, models and outputs in the [component reference](components.md).

## No built-in copy

Components hold no hard-coded text of their own: labels, hints, validation messages, empty states and button names
arrive through inputs (`label`, `hint`, `errorMessage`, `title`, `labels`). A few pickers, toasts and the rich text
editor export `ENGLISH_*_LABELS` defaults so demos work immediately; replace them with your app's translations (see
[Internationalization](internationalization.md)).
