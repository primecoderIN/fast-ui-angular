import { booleanAttribute, ChangeDetectionStrategy, Component, computed, input } from "@angular/core";
import type { AbstractControl } from "@angular/forms";
import { FastFieldFrameComponent, type FieldOrientation, type FieldSize } from "@primecoderin/fast-ui-angular/core";
import {
  FastTransferListComponent,
  type TransferListItem,
  type TransferListLabels,
} from "@primecoderin/fast-ui-angular/data";
import {
  FastAutocompleteComponent,
  FastCascaderComponent,
  FastColorPickerComponent,
  FastComboboxComponent,
  FastFileUploadComponent,
  FastMentionsInputComponent,
  FastMultiSelectComponent,
  FastTagsInputComponent,
  FastTreeSelectComponent,
  type CascaderOption,
  type ComboboxOption,
  type MentionSuggestion,
  type TreeSelectOption,
} from "@primecoderin/fast-ui-angular/inputs";
import {
  FastDateInputComponent,
  FastDateRangePickerComponent,
  FastDateTimePickerComponent,
  FastTimeInputComponent,
  type DateOrder,
  type DateRangePreset,
  type DateRangeValue,
  type TimeHourCycle,
} from "@primecoderin/fast-ui-angular/pickers";
import { bindFormControl, buildDescribedBy } from "./form-control-bridge";

/** Reactive Forms & CVA bound `ColorPicker` (uses empty `""` fallback instead of hardcoded colour). */
@Component({
  selector: "fast-form-color-field",
  imports: [FastFieldFrameComponent, FastColorPickerComponent],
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
      <fast-color-picker
        [swatches]="swatches()"
        [value]="bound.value()"
        [disabled]="bound.disabled()"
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
export class FastFormColorFieldComponent {
  readonly control = input<AbstractControl<string> | null | undefined>(undefined);
  readonly swatches = input<readonly string[]>(["#00c5c1", "#4f46e5", "#059669", "#e11d48", "#f59e0b"]);
  readonly label = input<string | undefined>(undefined);
  readonly hideLabel = input<boolean>(false);
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly errorMessage = input<string | undefined>(undefined);
  readonly formatError = input<((msg: string) => string) | undefined>(undefined);
  readonly className = input<string>("");

  protected readonly bound = bindFormControl(this.control, "", this.formatError, this.errorMessage, this.disabled);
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

/** Reactive Forms & CVA bound `Combobox`. */
@Component({
  selector: "fast-form-combobox-field",
  imports: [FastFieldFrameComponent, FastComboboxComponent],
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
      <fast-combobox
        [options]="options()"
        [placeholder]="placeholder()"
        [size]="size()"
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
export class FastFormComboboxFieldComponent {
  readonly control = input<AbstractControl<string> | null | undefined>(undefined);
  readonly options = input<readonly ComboboxOption[]>([]);
  readonly label = input<string | undefined>(undefined);
  readonly hideLabel = input<boolean>(false);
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

/** Reactive Forms & CVA bound `Autocomplete`. */
@Component({
  selector: "fast-form-autocomplete-field",
  imports: [FastFieldFrameComponent, FastAutocompleteComponent],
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
      <fast-autocomplete
        [suggestions]="suggestions()"
        [placeholder]="placeholder()"
        [size]="size()"
        [value]="bound.value()"
        [disabled]="bound.disabled()"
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
export class FastFormAutocompleteFieldComponent {
  readonly control = input<AbstractControl<string> | null | undefined>(undefined);
  readonly suggestions = input<readonly string[]>([]);
  readonly label = input<string | undefined>(undefined);
  readonly hideLabel = input<boolean>(false);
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

/** Reactive Forms & CVA bound `MultiSelect`. */
@Component({
  selector: "fast-form-multi-select-field",
  imports: [FastFieldFrameComponent, FastMultiSelectComponent],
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
      <fast-multi-select
        [options]="options()"
        [placeholder]="placeholder()"
        [size]="size()"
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
export class FastFormMultiSelectFieldComponent {
  readonly control = input<AbstractControl<string[]> | null | undefined>(undefined);
  readonly options = input<readonly ComboboxOption[]>([]);
  readonly label = input<string | undefined>(undefined);
  readonly hideLabel = input<boolean>(false);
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

/** Reactive Forms & CVA bound `TagsInput`. */
@Component({
  selector: "fast-form-tags-input-field",
  imports: [FastFieldFrameComponent, FastTagsInputComponent],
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
      <fast-tags-input
        [placeholder]="placeholder()"
        [maxTags]="maxTags()"
        [size]="size()"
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
export class FastFormTagsInputFieldComponent {
  readonly control = input<AbstractControl<string[]> | null | undefined>(undefined);
  readonly label = input<string | undefined>(undefined);
  readonly hideLabel = input<boolean>(false);
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly placeholder = input<string | undefined>(undefined);
  readonly maxTags = input<number | undefined>(undefined);
  readonly size = input<FieldSize>("medium");
  readonly orientation = input<FieldOrientation>("vertical");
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

/** Reactive Forms & CVA bound `DateInput`. */
@Component({
  selector: "fast-form-date-input-field",
  imports: [FastFieldFrameComponent, FastDateInputComponent],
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
      <fast-date-input
        [order]="order()"
        [min]="min()"
        [max]="max()"
        [showCalendar]="showCalendar()"
        [clearable]="clearable()"
        [size]="size()"
        [value]="bound.value()"
        [disabled]="bound.disabled()"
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
export class FastFormDateInputFieldComponent {
  readonly control = input<AbstractControl<string> | null | undefined>(undefined);
  readonly order = input<DateOrder>("dmy");
  readonly min = input<string | undefined>(undefined);
  readonly max = input<string | undefined>(undefined);
  readonly showCalendar = input<boolean>(true);
  readonly clearable = input<boolean>(false);
  readonly label = input<string | undefined>(undefined);
  readonly hideLabel = input<boolean>(false);
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly size = input<FieldSize>("medium");
  readonly orientation = input<FieldOrientation>("vertical");
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly errorMessage = input<string | undefined>(undefined);
  readonly formatError = input<((msg: string) => string) | undefined>(undefined);
  readonly className = input<string>("");

  protected readonly bound = bindFormControl(this.control, "", this.formatError, this.errorMessage, this.disabled);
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

/** Reactive Forms & CVA bound `TimeInput`. */
@Component({
  selector: "fast-form-time-input-field",
  imports: [FastFieldFrameComponent, FastTimeInputComponent],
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
      <fast-time-input
        [hourCycle]="hourCycle()"
        [showSeconds]="showSeconds()"
        [min]="min()"
        [max]="max()"
        [showSliders]="showSliders()"
        [clearable]="clearable()"
        [size]="size()"
        [value]="bound.value()"
        [disabled]="bound.disabled()"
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
export class FastFormTimeInputFieldComponent {
  readonly control = input<AbstractControl<string> | null | undefined>(undefined);
  readonly hourCycle = input<TimeHourCycle>(24);
  readonly showSeconds = input<boolean>(false);
  readonly min = input<string | undefined>(undefined);
  readonly max = input<string | undefined>(undefined);
  readonly showSliders = input<boolean>(true);
  readonly clearable = input<boolean>(false);
  readonly label = input<string | undefined>(undefined);
  readonly hideLabel = input<boolean>(false);
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly size = input<FieldSize>("medium");
  readonly orientation = input<FieldOrientation>("vertical");
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly errorMessage = input<string | undefined>(undefined);
  readonly formatError = input<((msg: string) => string) | undefined>(undefined);
  readonly className = input<string>("");

  protected readonly bound = bindFormControl(this.control, "", this.formatError, this.errorMessage, this.disabled);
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

/** Reactive Forms & CVA bound `DateTimePicker`. */
@Component({
  selector: "fast-form-date-time-field",
  imports: [FastFieldFrameComponent, FastDateTimePickerComponent],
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
      <fast-date-time-picker
        [mode]="mode()"
        [showSeconds]="showSeconds()"
        [min]="min()"
        [max]="max()"
        [defaultTime]="defaultTime()"
        [clearable]="clearable()"
        [showNow]="showNow()"
        [display]="display()"
        [placeholder]="placeholder()"
        [size]="size()"
        [value]="bound.value()"
        [disabled]="bound.disabled()"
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
export class FastFormDateTimeFieldComponent {
  readonly control = input<AbstractControl<string> | null | undefined>(undefined);
  readonly mode = input<"date" | "datetime" | "time">("date");
  readonly showSeconds = input<boolean>(false);
  readonly min = input<string | undefined>(undefined);
  readonly max = input<string | undefined>(undefined);
  readonly defaultTime = input<string | undefined>(undefined);
  readonly clearable = input<boolean>(false);
  readonly showNow = input<boolean>(true);
  readonly display = input<"full" | "dayMonth">("full");
  readonly label = input<string | undefined>(undefined);
  readonly hideLabel = input<boolean>(false);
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

/** Reactive Forms & CVA bound `DateRangePicker`. */
@Component({
  selector: "fast-form-date-range-field",
  imports: [FastFieldFrameComponent, FastDateRangePickerComponent],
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
      <fast-date-range-picker
        [min]="min()"
        [max]="max()"
        [presets]="presets()"
        [placeholder]="placeholder()"
        [size]="size()"
        [value]="bound.value()"
        [disabled]="bound.disabled()"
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
export class FastFormDateRangeFieldComponent {
  readonly control = input<AbstractControl<DateRangeValue> | null | undefined>(undefined);
  readonly min = input<string | undefined>(undefined);
  readonly max = input<string | undefined>(undefined);
  readonly presets = input<readonly DateRangePreset[]>([]);
  readonly label = input<string | undefined>(undefined);
  readonly hideLabel = input<boolean>(false);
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

  protected readonly bound = bindFormControl<DateRangeValue>(
    this.control,
    () => ({ start: "", end: "" }),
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

/** Reactive Forms & CVA bound `TreeSelect`. */
@Component({
  selector: "fast-form-tree-select-field",
  imports: [FastFieldFrameComponent, FastTreeSelectComponent],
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
      <fast-tree-select
        [options]="options()"
        [placeholder]="placeholder()"
        [size]="size()"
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
export class FastFormTreeSelectFieldComponent {
  readonly control = input<AbstractControl<string> | null | undefined>(undefined);
  readonly options = input<readonly TreeSelectOption[]>([]);
  readonly label = input<string | undefined>(undefined);
  readonly hideLabel = input<boolean>(false);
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

/** Reactive Forms & CVA bound `Cascader`. */
@Component({
  selector: "fast-form-cascader-field",
  imports: [FastFieldFrameComponent, FastCascaderComponent],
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
      <fast-cascader
        [options]="options()"
        [placeholder]="placeholder()"
        [size]="size()"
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
export class FastFormCascaderFieldComponent {
  readonly control = input<AbstractControl<string[]> | null | undefined>(undefined);
  readonly options = input<readonly CascaderOption[]>([]);
  readonly label = input<string | undefined>(undefined);
  readonly hideLabel = input<boolean>(false);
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

/** Reactive Forms & CVA bound `FileUpload`. */
@Component({
  selector: "fast-form-file-upload-field",
  imports: [FastFieldFrameComponent, FastFileUploadComponent],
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
      <fast-file-upload
        [accept]="accept()"
        [multiple]="multiple()"
        [maxSizeBytes]="maxSizeBytes()"
        [maxFiles]="maxFiles()"
        [files]="bound.value()"
        [disabled]="bound.disabled()"
        [invalid]="bound.invalid()"
        [required]="required()"
        [aria-labelledby]="label() ? bound.labelId : undefined"
        [aria-describedby]="describedBy()"
        (filesChange)="bound.write($event); bound.touch()"
        (blurred)="bound.touch()"
      />
    </fast-field-frame>
  `,
})
export class FastFormFileUploadFieldComponent {
  readonly control = input<AbstractControl<File[]> | null | undefined>(undefined);
  readonly accept = input<string | undefined>(undefined);
  readonly multiple = input<boolean>(true);
  readonly maxSizeBytes = input<number | undefined>(undefined);
  readonly maxFiles = input<number | undefined>(undefined);
  readonly label = input<string | undefined>(undefined);
  readonly hideLabel = input<boolean>(false);
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly errorMessage = input<string | undefined>(undefined);
  readonly formatError = input<((msg: string) => string) | undefined>(undefined);
  readonly className = input<string>("");

  protected readonly bound = bindFormControl<File[]>(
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

/** Reactive Forms & CVA bound `TransferList`. */
@Component({
  selector: "fast-form-transfer-list-field",
  imports: [FastFieldFrameComponent, FastTransferListComponent],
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
      <fast-transfer-list
        [items]="items()"
        [searchable]="searchable()"
        [labels]="labels()"
        [value]="bound.value()"
        [disabled]="bound.disabled()"
        [invalid]="bound.invalid()"
        [required]="required()"
        [aria-labelledby]="label() ? bound.labelId : undefined"
        [aria-describedby]="describedBy()"
        (valueChange)="bound.write($event); bound.touch()"
      />
    </fast-field-frame>
  `,
})
export class FastFormTransferListFieldComponent {
  readonly control = input<AbstractControl<string[]> | null | undefined>(undefined);
  readonly items = input<readonly TransferListItem[]>([]);
  readonly searchable = input<boolean>(false);
  readonly labels = input<TransferListLabels>({
    available: "Available",
    selected: "Selected",
    chosen: "Selected",
    moveRight: "Move selected to right",
    moveLeft: "Move selected to left",
    moveAllRight: "Move all to right",
    moveAllLeft: "Move all to left",
    searchPlaceholder: "Filter...",
  });
  readonly label = input<string | undefined>(undefined);
  readonly hideLabel = input<boolean>(false);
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

/** Reactive Forms & CVA bound `MentionsInput`. */
@Component({
  selector: "fast-form-mentions-field",
  imports: [FastFieldFrameComponent, FastMentionsInputComponent],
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
      <fast-mentions-input
        [suggestions]="suggestions()"
        [trigger]="trigger()"
        [placeholder]="placeholder()"
        [rows]="rows()"
        [value]="bound.value()"
        [disabled]="bound.disabled()"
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
export class FastFormMentionsFieldComponent {
  readonly control = input<AbstractControl<string> | null | undefined>(undefined);
  readonly suggestions = input<readonly MentionSuggestion[]>([]);
  readonly trigger = input<string>("@");
  readonly placeholder = input<string | undefined>(undefined);
  readonly rows = input<number>(3);
  readonly label = input<string | undefined>(undefined);
  readonly hideLabel = input<boolean>(false);
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly errorMessage = input<string | undefined>(undefined);
  readonly formatError = input<((msg: string) => string) | undefined>(undefined);
  readonly className = input<string>("");

  protected readonly bound = bindFormControl(this.control, "", this.formatError, this.errorMessage, this.disabled);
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
