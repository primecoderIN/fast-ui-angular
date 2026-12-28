import { booleanAttribute, ChangeDetectionStrategy, Component, computed, input } from "@angular/core";
import type { AbstractControl } from "@angular/forms";
import { FastFieldFrameComponent, type FieldOrientation, type FieldSize } from "@primecoderin/fast-ui-angular/core";
import { bindFormControl, buildDescribedBy } from "@primecoderin/fast-ui-angular/forms";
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
  readonly showCalendar = input(true, { transform: booleanAttribute });
  readonly clearable = input(false, { transform: booleanAttribute });
  readonly label = input<string | undefined>(undefined);
  readonly hideLabel = input(false, { transform: booleanAttribute });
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
  readonly showSeconds = input(false, { transform: booleanAttribute });
  readonly min = input<string | undefined>(undefined);
  readonly max = input<string | undefined>(undefined);
  readonly showSliders = input(true, { transform: booleanAttribute });
  readonly clearable = input(false, { transform: booleanAttribute });
  readonly label = input<string | undefined>(undefined);
  readonly hideLabel = input(false, { transform: booleanAttribute });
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
  readonly showSeconds = input(false, { transform: booleanAttribute });
  readonly min = input<string | undefined>(undefined);
  readonly max = input<string | undefined>(undefined);
  readonly defaultTime = input<string | undefined>(undefined);
  readonly clearable = input(false, { transform: booleanAttribute });
  readonly showNow = input(true, { transform: booleanAttribute });
  readonly display = input<"full" | "dayMonth">("full");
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
