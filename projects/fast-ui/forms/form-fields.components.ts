import { booleanAttribute, ChangeDetectionStrategy, Component, computed, input } from "@angular/core";
import type { AbstractControl } from "@angular/forms";
import {
  FastChipGroupComponent,
  FastFieldFrameComponent,
  type ChipGroupItem,
  type FieldOrientation,
  type FieldSize,
} from "@primecoderin/fast-ui-angular/core";
import {
  FastCardChoiceComponent,
  FastCheckboxFieldComponent,
  FastCheckboxGroupFieldComponent,
  FastMaskedTextFieldComponent,
  FastNumberFieldComponent,
  FastPhoneFieldComponent,
  FastRadioGroupFieldComponent,
  FastRatingComponent,
  FastSelectFieldComponent,
  FastSliderComponent,
  FastSwitchFieldComponent,
  FastTextAreaFieldComponent,
  FastTextFieldComponent,
  type CardChoiceOption,
  type CheckboxOption,
  type NumberFieldLabels,
  type PhoneCountry,
  type PhoneFieldLabels,
  type RadioOption,
  type SelectOption,
} from "@primecoderin/fast-ui-angular/inputs";
import { bindFormControl, buildDescribedBy } from "./form-control-bridge";

/** Reactive Forms & CVA bound `TextField` (`[control]`, `formControlName`, `[formControl]`, `[(ngModel)]`). */
@Component({
  selector: "fast-form-text-field",
  imports: [FastTextFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <fast-text-field
      [label]="label()"
      [hideLabel]="hideLabel()"
      [hint]="hint()"
      [successMessage]="successMessage()"
      [placeholder]="placeholder()"
      [type]="type()"
      [passwordReveal]="passwordReveal()"
      [size]="size()"
      [orientation]="orientation()"
      [required]="required()"
      [readonly]="readonly()"
      [value]="bound.value()"
      [disabled]="bound.disabled()"
      [invalid]="bound.invalid()"
      [errorMessage]="bound.errorMessage()"
      [className]="className()"
      (valueChange)="bound.write($event)"
      (blurred)="bound.touch()"
    />
  `,
})
export class FastFormTextFieldComponent {
  readonly control = input<AbstractControl<string> | null | undefined>(undefined);
  readonly label = input<string | undefined>(undefined);
  readonly hideLabel = input(false, { transform: booleanAttribute });
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly placeholder = input<string | undefined>(undefined);
  readonly type = input<"text" | "email" | "password" | "url" | "tel" | "search">("text");
  readonly passwordReveal = input(false, { transform: booleanAttribute });
  readonly size = input<FieldSize>("medium");
  readonly orientation = input<FieldOrientation>("vertical");
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly errorMessage = input<string | undefined>(undefined);
  readonly formatError = input<((msg: string) => string) | undefined>(undefined);
  readonly className = input<string>("");

  protected readonly bound = bindFormControl(this.control, "", this.formatError, this.errorMessage, this.disabled);
}

/** Reactive Forms & CVA bound `TextAreaField`. */
@Component({
  selector: "fast-form-text-area-field",
  imports: [FastTextAreaFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <fast-text-area-field
      [label]="label()"
      [hideLabel]="hideLabel()"
      [hint]="hint()"
      [successMessage]="successMessage()"
      [placeholder]="placeholder()"
      [rows]="rows()"
      [maxLength]="maxLength()"
      [showCount]="showCount()"
      [size]="size()"
      [orientation]="orientation()"
      [required]="required()"
      [readonly]="readonly()"
      [value]="bound.value()"
      [disabled]="bound.disabled()"
      [invalid]="bound.invalid()"
      [errorMessage]="bound.errorMessage()"
      [className]="className()"
      (valueChange)="bound.write($event)"
      (blurred)="bound.touch()"
    />
  `,
})
export class FastFormTextAreaFieldComponent {
  readonly control = input<AbstractControl<string> | null | undefined>(undefined);
  readonly label = input<string | undefined>(undefined);
  readonly hideLabel = input(false, { transform: booleanAttribute });
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly placeholder = input<string | undefined>(undefined);
  readonly rows = input<number>(4);
  readonly maxLength = input<number | undefined>(undefined);
  readonly showCount = input(false, { transform: booleanAttribute });
  readonly size = input<FieldSize>("medium");
  readonly orientation = input<FieldOrientation>("vertical");
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly errorMessage = input<string | undefined>(undefined);
  readonly formatError = input<((msg: string) => string) | undefined>(undefined);
  readonly className = input<string>("");

  protected readonly bound = bindFormControl(this.control, "", this.formatError, this.errorMessage, this.disabled);
}

/** Reactive Forms & CVA bound `MaskedTextField`. */
@Component({
  selector: "fast-form-masked-field",
  imports: [FastMaskedTextFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <fast-masked-text-field
      [mask]="mask()"
      [valueMode]="valueMode()"
      [label]="label()"
      [hideLabel]="hideLabel()"
      [hint]="hint()"
      [successMessage]="successMessage()"
      [placeholder]="placeholder()"
      [size]="size()"
      [orientation]="orientation()"
      [required]="required()"
      [readonly]="readonly()"
      [value]="bound.value()"
      [disabled]="bound.disabled()"
      [invalid]="bound.invalid()"
      [errorMessage]="bound.errorMessage()"
      [className]="className()"
      (valueChange)="bound.write($event)"
      (blurred)="bound.touch()"
    />
  `,
})
export class FastFormMaskedFieldComponent {
  readonly control = input<AbstractControl<string> | null | undefined>(undefined);
  readonly mask = input.required<string>();
  readonly valueMode = input<"masked" | "unmasked">("masked");
  readonly label = input<string | undefined>(undefined);
  readonly hideLabel = input(false, { transform: booleanAttribute });
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly placeholder = input<string | undefined>(undefined);
  readonly size = input<FieldSize>("medium");
  readonly orientation = input<FieldOrientation>("vertical");
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly errorMessage = input<string | undefined>(undefined);
  readonly formatError = input<((msg: string) => string) | undefined>(undefined);
  readonly className = input<string>("");

  protected readonly bound = bindFormControl(this.control, "", this.formatError, this.errorMessage, this.disabled);
}

/** Reactive Forms & CVA bound `SelectField`. */
@Component({
  selector: "fast-form-select-field",
  imports: [FastSelectFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <fast-select-field
      [options]="options()"
      [label]="label()"
      [hideLabel]="hideLabel()"
      [hint]="hint()"
      [successMessage]="successMessage()"
      [placeholder]="placeholder()"
      [size]="size()"
      [orientation]="orientation()"
      [required]="required()"
      [value]="bound.value()"
      [disabled]="bound.disabled()"
      [invalid]="bound.invalid()"
      [errorMessage]="bound.errorMessage()"
      [className]="className()"
      (valueChange)="bound.write($event); bound.touch()"
      (blurred)="bound.touch()"
    />
  `,
})
export class FastFormSelectFieldComponent {
  readonly control = input<AbstractControl<string> | null | undefined>(undefined);
  readonly options = input<readonly SelectOption[]>([]);
  readonly label = input<string | undefined>(undefined);
  readonly hideLabel = input(false, { transform: booleanAttribute });
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly placeholder = input<string | undefined>(undefined);
  readonly size = input<FieldSize>("medium");
  readonly orientation = input<FieldOrientation>("vertical");
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly errorMessage = input<string | undefined>(undefined);
  readonly formatError = input<((msg: string) => string) | undefined>(undefined);
  readonly className = input<string>("");

  protected readonly bound = bindFormControl(this.control, "", this.formatError, this.errorMessage, this.disabled);
}

/** Reactive Forms & CVA bound `CheckboxField`. */
@Component({
  selector: "fast-form-checkbox-field",
  imports: [FastCheckboxFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <fast-checkbox-field
      [label]="label()"
      [description]="description()"
      [hint]="hint()"
      [required]="required()"
      [checked]="bound.value()"
      [disabled]="bound.disabled()"
      [invalid]="bound.invalid()"
      [errorMessage]="bound.errorMessage()"
      [className]="className()"
      (checkedChange)="bound.write($event); bound.touch()"
      (blurred)="bound.touch()"
    />
  `,
})
export class FastFormCheckboxFieldComponent {
  readonly control = input<AbstractControl<boolean> | null | undefined>(undefined);
  readonly label = input.required<string>();
  readonly description = input<string | undefined>(undefined);
  readonly hint = input<string | undefined>(undefined);
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly errorMessage = input<string | undefined>(undefined);
  readonly formatError = input<((msg: string) => string) | undefined>(undefined);
  readonly className = input<string>("");

  protected readonly bound = bindFormControl(this.control, false, this.formatError, this.errorMessage, this.disabled);
}

/** Reactive Forms & CVA bound `CheckboxGroupField`. */
@Component({
  selector: "fast-form-checkbox-group-field",
  imports: [FastCheckboxGroupFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <fast-checkbox-group-field
      [options]="options()"
      [label]="label()"
      [hint]="hint()"
      [orientation]="orientation()"
      [required]="required()"
      [value]="bound.value()"
      [disabled]="bound.disabled()"
      [invalid]="bound.invalid()"
      [errorMessage]="bound.errorMessage()"
      [className]="className()"
      (valueChange)="bound.write($event); bound.touch()"
      (blurred)="bound.touch()"
    />
  `,
})
export class FastFormCheckboxGroupFieldComponent {
  readonly control = input<AbstractControl<string[]> | null | undefined>(undefined);
  readonly options = input<readonly CheckboxOption[]>([]);
  readonly label = input<string | undefined>(undefined);
  readonly hint = input<string | undefined>(undefined);
  readonly orientation = input<"vertical" | "horizontal">("vertical");
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly errorMessage = input<string | undefined>(undefined);
  readonly formatError = input<((msg: string) => string) | undefined>(undefined);
  readonly className = input<string>("");

  protected readonly bound = bindFormControl<string[]>(
    this.control,
    () => [],
    this.formatError,
    this.errorMessage,
    this.disabled,
  );
}

/** Reactive Forms & CVA bound `SwitchField`. */
@Component({
  selector: "fast-form-switch-field",
  imports: [FastSwitchFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <fast-switch-field
      [label]="label()"
      [description]="description()"
      [hint]="hint()"
      [required]="required()"
      [checked]="bound.value()"
      [disabled]="bound.disabled()"
      [invalid]="bound.invalid()"
      [errorMessage]="bound.errorMessage()"
      [className]="className()"
      (checkedChange)="bound.write($event); bound.touch()"
      (blurred)="bound.touch()"
    />
  `,
})
export class FastFormSwitchFieldComponent {
  readonly control = input<AbstractControl<boolean> | null | undefined>(undefined);
  readonly label = input.required<string>();
  readonly description = input<string | undefined>(undefined);
  readonly hint = input<string | undefined>(undefined);
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly errorMessage = input<string | undefined>(undefined);
  readonly formatError = input<((msg: string) => string) | undefined>(undefined);
  readonly className = input<string>("");

  protected readonly bound = bindFormControl(this.control, false, this.formatError, this.errorMessage, this.disabled);
}

/** Reactive Forms & CVA bound `RadioGroupField`. */
@Component({
  selector: "fast-form-radio-group-field",
  imports: [FastRadioGroupFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <fast-radio-group-field
      [options]="options()"
      [label]="label()"
      [hint]="hint()"
      [orientation]="orientation()"
      [required]="required()"
      [value]="bound.value()"
      [disabled]="bound.disabled()"
      [invalid]="bound.invalid()"
      [errorMessage]="bound.errorMessage()"
      [className]="className()"
      (valueChange)="bound.write($event); bound.touch()"
      (blurred)="bound.touch()"
    />
  `,
})
export class FastFormRadioGroupFieldComponent {
  readonly control = input<AbstractControl<string> | null | undefined>(undefined);
  readonly options = input<readonly RadioOption[]>([]);
  readonly label = input<string | undefined>(undefined);
  readonly hint = input<string | undefined>(undefined);
  readonly orientation = input<"vertical" | "horizontal">("vertical");
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly errorMessage = input<string | undefined>(undefined);
  readonly formatError = input<((msg: string) => string) | undefined>(undefined);
  readonly className = input<string>("");

  protected readonly bound = bindFormControl(this.control, "", this.formatError, this.errorMessage, this.disabled);
}

/** Reactive Forms & CVA bound `CardChoice` (with mode-aware single/multiple fallback). */
@Component({
  selector: "fast-form-card-choice-field",
  imports: [FastFieldFrameComponent, FastCardChoiceComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <fast-field-frame
      [label]="label()"
      [hideLabel]="hideLabel()"
      [triggerLabel]="true"
      [labelId]="bound.labelId"
      [hintId]="bound.hintId"
      [errorId]="bound.errorId"
      [successId]="bound.successId"
      [hint]="hint()"
      [successMessage]="successMessage()"
      [required]="required()"
      [disabled]="bound.disabled()"
      [invalid]="bound.invalid()"
      [touched]="bound.touched()"
      [dirty]="bound.dirty()"
      [errorMessage]="bound.errorMessage()"
      [className]="className()"
    >
      <fast-card-choice
        [options]="options()"
        [multiple]="multiple()"
        [columns]="columns()"
        [value]="bound.value()"
        [disabled]="bound.disabled()"
        [invalid]="bound.invalid()"
        [required]="required()"
        [aria-label]="label() ? undefined : 'Choice'"
        [aria-labelledby]="label() ? bound.labelId : undefined"
        [aria-describedby]="describedBy()"
        (valueChange)="bound.write($event); bound.touch()"
        (blurred)="bound.touch()"
      />
    </fast-field-frame>
  `,
})
export class FastFormCardChoiceFieldComponent {
  readonly control = input<AbstractControl<string | string[]> | null | undefined>(undefined);
  readonly options = input<readonly CardChoiceOption[]>([]);
  readonly multiple = input(false, { transform: booleanAttribute });
  readonly columns = input<1 | 2 | 3>(2);
  readonly label = input<string | undefined>(undefined);
  readonly hideLabel = input(false, { transform: booleanAttribute });
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly errorMessage = input<string | undefined>(undefined);
  readonly formatError = input<((msg: string) => string) | undefined>(undefined);
  readonly className = input<string>("");

  protected readonly bound = bindFormControl<string | string[]>(
    this.control,
    () => (this.multiple() ? [] : ""),
    this.formatError,
    this.errorMessage,
    this.disabled,
  );

  protected readonly describedBy = computed(() =>
    buildDescribedBy(
      this.bound.errorId,
      Boolean(this.bound.errorMessage()),
      this.bound.hintId,
      Boolean(this.hint()),
      this.bound.successId,
      Boolean(this.successMessage()),
    ),
  );
}

/** Reactive Forms & CVA bound `ChipGroup`. */
@Component({
  selector: "fast-form-chip-group-field",
  imports: [FastFieldFrameComponent, FastChipGroupComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <fast-field-frame
      [label]="label()"
      [hideLabel]="hideLabel()"
      [triggerLabel]="true"
      [labelId]="bound.labelId"
      [hintId]="bound.hintId"
      [errorId]="bound.errorId"
      [successId]="bound.successId"
      [hint]="hint()"
      [successMessage]="successMessage()"
      [required]="required()"
      [disabled]="bound.disabled()"
      [invalid]="bound.invalid()"
      [touched]="bound.touched()"
      [dirty]="bound.dirty()"
      [errorMessage]="bound.errorMessage()"
      [className]="className()"
    >
      <fast-chip-group
        [items]="items()"
        [multiple]="multiple()"
        [size]="size()"
        [value]="bound.value()"
        [disabled]="bound.disabled()"
        [invalid]="bound.invalid()"
        [required]="required()"
        [aria-label]="label()"
        [aria-labelledby]="label() ? bound.labelId : undefined"
        [aria-describedby]="describedBy()"
        (valueChange)="bound.write($event); bound.touch()"
        (blurred)="bound.touch()"
      />
    </fast-field-frame>
  `,
})
export class FastFormChipGroupFieldComponent {
  readonly control = input<AbstractControl<string[]> | null | undefined>(undefined);
  readonly items = input<readonly ChipGroupItem[]>([]);
  readonly multiple = input(true, { transform: booleanAttribute });
  readonly size = input<"small" | "medium">("medium");
  readonly label = input<string | undefined>(undefined);
  readonly hideLabel = input(false, { transform: booleanAttribute });
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly errorMessage = input<string | undefined>(undefined);
  readonly formatError = input<((msg: string) => string) | undefined>(undefined);
  readonly className = input<string>("");

  protected readonly bound = bindFormControl<string[]>(
    this.control,
    () => [],
    this.formatError,
    this.errorMessage,
    this.disabled,
  );

  protected readonly describedBy = computed(() =>
    buildDescribedBy(
      this.bound.errorId,
      Boolean(this.bound.errorMessage()),
      this.bound.hintId,
      Boolean(this.hint()),
      this.bound.successId,
      Boolean(this.successMessage()),
    ),
  );
}

/** Reactive Forms & CVA bound `PhoneField`. */
@Component({
  selector: "fast-form-phone-field",
  imports: [FastPhoneFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <fast-phone-field
      [countries]="countries()"
      [defaultCountry]="defaultCountry()"
      [label]="label()"
      [hideLabel]="hideLabel()"
      [hint]="hint()"
      [successMessage]="successMessage()"
      [placeholder]="placeholder()"
      [size]="size()"
      [orientation]="orientation()"
      [required]="required()"
      [labels]="labels()"
      [value]="bound.value()"
      [disabled]="bound.disabled()"
      [invalid]="bound.invalid()"
      [errorMessage]="bound.errorMessage()"
      [className]="className()"
      (valueChange)="bound.write($event)"
      (blurred)="bound.touch()"
    />
  `,
})
export class FastFormPhoneFieldComponent {
  readonly control = input<AbstractControl<string> | null | undefined>(undefined);
  readonly countries = input<readonly PhoneCountry[]>([
    { code: "US", dialCode: "+1", label: "United States" },
    { code: "GB", dialCode: "+44", label: "United Kingdom" },
    { code: "IN", dialCode: "+91", label: "India" },
  ]);
  readonly defaultCountry = input<string>("+1");
  readonly label = input<string | undefined>(undefined);
  readonly hideLabel = input(false, { transform: booleanAttribute });
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly placeholder = input<string | undefined>(undefined);
  readonly size = input<FieldSize>("medium");
  readonly orientation = input<FieldOrientation>("vertical");
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly labels = input<PhoneFieldLabels>({ countryCode: "Country calling code", phoneNumber: "Phone number" });
  readonly errorMessage = input<string | undefined>(undefined);
  readonly formatError = input<((msg: string) => string) | undefined>(undefined);
  readonly className = input<string>("");

  protected readonly bound = bindFormControl(this.control, "", this.formatError, this.errorMessage, this.disabled);
}

/** Reactive Forms & CVA bound `NumberField`. */
@Component({
  selector: "fast-form-number-field",
  imports: [FastFieldFrameComponent, FastNumberFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <fast-field-frame
      [label]="label()"
      [hideLabel]="hideLabel()"
      [triggerLabel]="true"
      [labelId]="bound.labelId"
      [hintId]="bound.hintId"
      [errorId]="bound.errorId"
      [successId]="bound.successId"
      [hint]="hint()"
      [successMessage]="successMessage()"
      [required]="required()"
      [size]="size()"
      [orientation]="orientation()"
      [disabled]="bound.disabled()"
      [invalid]="bound.invalid()"
      [touched]="bound.touched()"
      [dirty]="bound.dirty()"
      [errorMessage]="bound.errorMessage()"
      [className]="className()"
    >
      <fast-number-field
        [min]="min()"
        [max]="max()"
        [step]="step()"
        [size]="size()"
        [labels]="labels()"
        [value]="bound.value()"
        [disabled]="bound.disabled()"
        [readonly]="readonly()"
        [invalid]="bound.invalid()"
        [required]="required()"
        [aria-labelledby]="label() ? bound.labelId : undefined"
        [aria-describedby]="describedBy()"
        (valueChange)="bound.write($event)"
        (blurred)="bound.touch()"
      />
    </fast-field-frame>
  `,
})
export class FastFormNumberFieldComponent {
  readonly control = input<AbstractControl<number | null> | null | undefined>(undefined);
  readonly min = input<number | undefined>(undefined);
  readonly max = input<number | undefined>(undefined);
  readonly step = input<number>(1);
  readonly label = input<string | undefined>(undefined);
  readonly hideLabel = input(false, { transform: booleanAttribute });
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly size = input<FieldSize>("medium");
  readonly orientation = input<FieldOrientation>("vertical");
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly labels = input<NumberFieldLabels>({ increment: "Increase", decrement: "Decrease" });
  readonly errorMessage = input<string | undefined>(undefined);
  readonly formatError = input<((msg: string) => string) | undefined>(undefined);
  readonly className = input<string>("");

  protected readonly bound = bindFormControl<number | null>(
    this.control,
    null,
    this.formatError,
    this.errorMessage,
    this.disabled,
  );

  protected readonly describedBy = computed(() =>
    buildDescribedBy(
      this.bound.errorId,
      Boolean(this.bound.errorMessage()),
      this.bound.hintId,
      Boolean(this.hint()),
      this.bound.successId,
      Boolean(this.successMessage()),
    ),
  );
}

/** Reactive Forms & CVA bound `Slider` (with `min()`-based fallback). */
@Component({
  selector: "fast-form-slider-field",
  imports: [FastFieldFrameComponent, FastSliderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <fast-field-frame
      [label]="label()"
      [hideLabel]="hideLabel()"
      [triggerLabel]="true"
      [labelId]="bound.labelId"
      [hintId]="bound.hintId"
      [errorId]="bound.errorId"
      [successId]="bound.successId"
      [hint]="hint()"
      [successMessage]="successMessage()"
      [required]="required()"
      [disabled]="bound.disabled()"
      [invalid]="bound.invalid()"
      [touched]="bound.touched()"
      [dirty]="bound.dirty()"
      [errorMessage]="bound.errorMessage()"
      [className]="className()"
    >
      <fast-slider
        [min]="min()"
        [max]="max()"
        [step]="step()"
        [range]="range()"
        [showValue]="showValue()"
        [value]="bound.value()"
        [disabled]="bound.disabled()"
        [invalid]="bound.invalid()"
        [required]="required()"
        [aria-labelledby]="label() ? bound.labelId : undefined"
        [aria-describedby]="describedBy()"
        (valueChange)="bound.write($event); bound.touch()"
        (blurred)="bound.touch()"
      />
    </fast-field-frame>
  `,
})
export class FastFormSliderFieldComponent {
  readonly control = input<AbstractControl<number | readonly number[]> | null | undefined>(undefined);
  readonly min = input<number>(0);
  readonly max = input<number>(100);
  readonly step = input<number>(1);
  readonly range = input(false, { transform: booleanAttribute });
  readonly showValue = input(true, { transform: booleanAttribute });
  readonly label = input<string | undefined>(undefined);
  readonly hideLabel = input(false, { transform: booleanAttribute });
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly errorMessage = input<string | undefined>(undefined);
  readonly formatError = input<((msg: string) => string) | undefined>(undefined);
  readonly className = input<string>("");

  protected readonly bound = bindFormControl<number | readonly number[]>(
    this.control,
    () => (this.range() ? [this.min(), this.max()] : this.min()),
    this.formatError,
    this.errorMessage,
    this.disabled,
  );

  protected readonly describedBy = computed(() =>
    buildDescribedBy(
      this.bound.errorId,
      Boolean(this.bound.errorMessage()),
      this.bound.hintId,
      Boolean(this.hint()),
      this.bound.successId,
      Boolean(this.successMessage()),
    ),
  );
}

/** Reactive Forms & CVA bound `Rating`. */
@Component({
  selector: "fast-form-rating-field",
  imports: [FastFieldFrameComponent, FastRatingComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <fast-field-frame
      [label]="label()"
      [hideLabel]="hideLabel()"
      [triggerLabel]="true"
      [labelId]="bound.labelId"
      [hintId]="bound.hintId"
      [errorId]="bound.errorId"
      [successId]="bound.successId"
      [hint]="hint()"
      [successMessage]="successMessage()"
      [required]="required()"
      [disabled]="bound.disabled()"
      [invalid]="bound.invalid()"
      [touched]="bound.touched()"
      [dirty]="bound.dirty()"
      [errorMessage]="bound.errorMessage()"
      [className]="className()"
    >
      <fast-rating
        [max]="max()"
        [value]="bound.value()"
        [disabled]="bound.disabled()"
        [readonly]="readonly()"
        [invalid]="bound.invalid()"
        [required]="required()"
        [aria-labelledby]="label() ? bound.labelId : undefined"
        [aria-describedby]="describedBy()"
        (valueChange)="bound.write($event); bound.touch()"
        (blurred)="bound.touch()"
      />
    </fast-field-frame>
  `,
})
export class FastFormRatingFieldComponent {
  readonly control = input<AbstractControl<number> | null | undefined>(undefined);
  readonly max = input<number>(5);
  readonly label = input<string | undefined>(undefined);
  readonly hideLabel = input(false, { transform: booleanAttribute });
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly errorMessage = input<string | undefined>(undefined);
  readonly formatError = input<((msg: string) => string) | undefined>(undefined);
  readonly className = input<string>("");

  protected readonly bound = bindFormControl<number>(
    this.control,
    0,
    this.formatError,
    this.errorMessage,
    this.disabled,
  );

  protected readonly describedBy = computed(() =>
    buildDescribedBy(
      this.bound.errorId,
      Boolean(this.bound.errorMessage()),
      this.bound.hintId,
      Boolean(this.hint()),
      this.bound.successId,
      Boolean(this.successMessage()),
    ),
  );
}
