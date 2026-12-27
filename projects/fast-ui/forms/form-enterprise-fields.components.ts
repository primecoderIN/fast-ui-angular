import { booleanAttribute, ChangeDetectionStrategy, Component, input } from "@angular/core";
import type { AbstractControl } from "@angular/forms";
import type { FieldOrientation, FieldSize } from "@primecoderin/fast-ui-angular/core";
import {
  DEFAULT_PASSWORD_RULES,
  ENGLISH_PASSWORD_LABELS,
  FastCurrencyFieldComponent,
  FastPasswordFieldComponent,
  type PasswordFieldLabels,
  type PasswordRule,
} from "@primecoderin/fast-ui-angular/inputs";
import { bindFormControl } from "./form-control-bridge";

/** Reactive Forms & CVA bound `PasswordField` with live strength meter and policy checklist. */
@Component({
  selector: "fast-form-password-field",
  imports: [FastPasswordFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <fast-password-field
      [label]="label()"
      [hideLabel]="hideLabel()"
      [hint]="hint()"
      [successMessage]="successMessage()"
      [placeholder]="placeholder()"
      [autoComplete]="autoComplete()"
      [rules]="rules()"
      [showStrength]="showStrength()"
      [showRules]="showRules()"
      [labels]="labels()"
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
export class FastFormPasswordFieldComponent {
  readonly control = input<AbstractControl<string> | null | undefined>(undefined);
  readonly label = input<string | undefined>(undefined);
  readonly hideLabel = input(false, { transform: booleanAttribute });
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly placeholder = input<string | undefined>(undefined);
  readonly autoComplete = input<string>("new-password");
  readonly rules = input<readonly PasswordRule[]>(DEFAULT_PASSWORD_RULES);
  readonly showStrength = input(true, { transform: booleanAttribute });
  readonly showRules = input(true, { transform: booleanAttribute });
  readonly labels = input<PasswordFieldLabels>(ENGLISH_PASSWORD_LABELS);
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

/** Reactive Forms & CVA bound `CurrencyField` with `Intl.NumberFormat` currency display. */
@Component({
  selector: "fast-form-currency-field",
  imports: [FastCurrencyFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <fast-currency-field
      [currency]="currency()"
      [locale]="locale()"
      [precision]="precision()"
      [min]="min()"
      [max]="max()"
      [allowNegative]="allowNegative()"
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
export class FastFormCurrencyFieldComponent {
  readonly control = input<AbstractControl<number | null> | null | undefined>(undefined);
  readonly currency = input<string>("USD");
  readonly locale = input<string | undefined>(undefined);
  readonly precision = input<number>(2);
  readonly min = input<number | undefined>(undefined);
  readonly max = input<number | undefined>(undefined);
  readonly allowNegative = input(false, { transform: booleanAttribute });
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

  protected readonly bound = bindFormControl<number | null>(
    this.control,
    null,
    this.formatError,
    this.errorMessage,
    this.disabled,
  );
}
