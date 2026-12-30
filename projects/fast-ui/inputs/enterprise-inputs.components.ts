import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from "@angular/core";
import {
  ɵIconCheck as Check,
  ɵIconCircle as Circle,
  ɵIconEye as Eye,
  ɵIconEyeOff as EyeOff,
} from "@primecoderin/fast-ui-angular/core";
import { FastIconComponent, FastIdService } from "@primecoderin/fast-ui-angular/core";
import { FastUiThemeService } from "@primecoderin/fast-ui-angular/core";
import {
  cn,
  firstSignalFormError,
  type SignalFormDisabledReason,
  type SignalFormValidationError,
} from "@primecoderin/fast-ui-angular/core";
import { fieldControl, fieldInput } from "@primecoderin/fast-ui-angular/core";
import type { FieldOrientation, FieldSize } from "@primecoderin/fast-ui-angular/core";
import { FastButtonComponent } from "@primecoderin/fast-ui-angular/core";
import { FastFieldFrameComponent } from "@primecoderin/fast-ui-angular/core";
import { formatEditableNumber, parseLocaleNumber } from "./helpers/parse-locale-number";

export type PasswordStrengthLevel = "empty" | "weak" | "fair" | "good" | "strong";

export interface PasswordRule {
  id: string;
  label: string;
  test: (value: string) => boolean;
}

export interface PasswordFieldLabels {
  showPassword: string;
  hidePassword: string;
  strengthLevels: Record<Exclude<PasswordStrengthLevel, "empty">, string>;
}

export const ENGLISH_PASSWORD_LABELS: PasswordFieldLabels = {
  showPassword: "Show password",
  hidePassword: "Hide password",
  strengthLevels: {
    weak: "Weak",
    fair: "Fair",
    good: "Good",
    strong: "Strong",
  },
};

export const DEFAULT_PASSWORD_RULES: readonly PasswordRule[] = [
  { id: "length", label: "At least 8 characters", test: (v) => v.length >= 8 },
  { id: "upper", label: "One uppercase letter", test: (v) => /[A-Z]/.test(v) },
  { id: "number", label: "One number", test: (v) => /\d/.test(v) },
  { id: "symbol", label: "One symbol", test: (v) => /[^A-Za-z0-9]/.test(v) },
];

export interface PasswordStrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  level: PasswordStrengthLevel;
  results: readonly { id: string; label: string; passed: boolean }[];
}

/** Pure password policy evaluator computing a 0–4 strength score and per-rule checklist state. */
export function evaluatePasswordStrength(
  value: string,
  rules: readonly PasswordRule[] = DEFAULT_PASSWORD_RULES,
): PasswordStrengthResult {
  const results = rules.map((r) => ({ id: r.id, label: r.label, passed: r.test(value) }));
  if (!value) return { score: 0, level: "empty", results };
  const passedCount = results.filter((r) => r.passed).length;
  const ratio = rules.length > 0 ? passedCount / rules.length : 0;
  const score: 0 | 1 | 2 | 3 | 4 = ratio >= 1 ? 4 : ratio >= 0.75 ? 3 : ratio >= 0.5 ? 2 : 1;
  const level: PasswordStrengthLevel = score === 4 ? "strong" : score === 3 ? "good" : score === 2 ? "fair" : "weak";
  return { score, level, results };
}

const STRENGTH_BAR_TONE: Record<Exclude<PasswordStrengthLevel, "empty">, string> = {
  weak: "bg-error-solid",
  fair: "bg-warning-solid",
  good: "bg-info-solid",
  strong: "bg-success-solid",
};

const STRENGTH_TEXT_TONE: Record<Exclude<PasswordStrengthLevel, "empty">, string> = {
  weak: "text-error-text",
  fair: "text-warning-text",
  good: "text-info-text",
  strong: "text-success-text",
};

/**
 * Password field with visibility reveal toggle, live 4-segment strength meter, customizable policy checklist,
 * full ARIA wiring, and Angular 22 Signal Forms `FormValueControl` compatibility.
 */
@Component({
  selector: "fast-password-field",
  imports: [FastFieldFrameComponent, FastButtonComponent, FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <fast-field-frame
      [label]="label()"
      [hideLabel]="hideLabel()"
      [hint]="hint()"
      [errorMessage]="resolvedError()"
      [errors]="errors()"
      [successMessage]="successMessage()"
      [invalid]="isInvalid()"
      [required]="required()"
      [disabled]="disabled()"
      [hidden]="hidden()"
      [touched]="touched()"
      [dirty]="dirty()"
      [size]="size()"
      [orientation]="orientation()"
      [controlId]="controlId"
      [hintId]="hint() ? hintId : undefined"
      [errorId]="resolvedError() ? errorId : undefined"
      [successId]="!resolvedError() && successMessage() ? successId : undefined"
      [className]="className()"
    >
      <div
        [attr.data-invalid]="isInvalid() ? '' : null"
        [attr.data-disabled]="disabled() ? '' : null"
        [attr.class]="controlClass()"
      >
        <input
          #inputEl
          [attr.id]="controlId"
          [attr.name]="name() ?? null"
          [attr.type]="revealed() ? 'text' : 'password'"
          [attr.placeholder]="placeholder() ?? null"
          [attr.autocomplete]="autoComplete()"
          [attr.aria-label]="ariaLabel() ?? null"
          [attr.aria-invalid]="isInvalid() ? 'true' : null"
          [attr.aria-required]="required() ? 'true' : null"
          [attr.aria-describedby]="describedBy()"
          [disabled]="disabled()"
          [readOnly]="readonly()"
          [value]="value()"
          (input)="onInput($event)"
          (blur)="onBlur($event)"
          [attr.class]="fieldInput"
        />
        <fast-button
          variant="subtle"
          size="small"
          [iconOnly]="true"
          className="-me-1.5"
          [disabled]="disabled()"
          [attr.aria-pressed]="revealed()"
          [aria-label]="revealed() ? labels().hidePassword : labels().showPassword"
          [icon]="revealed() ? eyeOffIcon : eyeIcon"
          (mousedown)="$event.preventDefault()"
          (clicked)="revealed.set(!revealed())"
        />
      </div>

      @if (showStrength()) {
        <div class="mt-2 flex flex-col gap-1.5">
          <div class="flex items-center gap-1.5" aria-hidden="true">
            @for (seg of segments; track seg) {
              <span
                [attr.class]="
                  cn(
                    'h-1.5 flex-1 rounded-pill transition-colors duration-150',
                    strength().score >= seg && strength().level !== 'empty'
                      ? barTone(strength().level)
                      : 'bg-line-subtle'
                  )
                "
              ></span>
            }
          </div>
          @if (strength().level !== "empty") {
            <span aria-live="polite" [attr.class]="cn('text-micro font-medium', textTone(strength().level))">
              {{ levelLabel(strength().level) }}
            </span>
          }
        </div>
      }

      @if (showRules() && strength().results.length > 0) {
        <ul class="m-0 mt-2 flex list-none flex-col gap-1 p-0">
          @for (rule of strength().results; track rule.id) {
            <li
              [attr.class]="
                cn(
                  'flex items-center gap-1.5 text-caption transition-colors',
                  rule.passed ? 'text-success-text' : 'text-fg-tertiary'
                )
              "
            >
              <fast-icon [icon]="rule.passed ? checkIcon : circleIcon" className="size-3.5 shrink-0" />
              <span>{{ rule.label }}</span>
            </li>
          }
        </ul>
      }
    </fast-field-frame>
  `,
})
export class FastPasswordFieldComponent {
  private readonly ids = inject(FastIdService);
  protected readonly cn = cn;
  protected readonly fieldInput = fieldInput;
  protected readonly eyeIcon = Eye;
  protected readonly eyeOffIcon = EyeOff;
  protected readonly checkIcon = Check;
  protected readonly circleIcon = Circle;
  protected readonly segments = [1, 2, 3, 4] as const;

  private readonly uid = this.ids.next("fast-pwd");
  protected readonly controlId = this.uid;
  protected readonly errorId = `${this.uid}-err`;
  protected readonly hintId = `${this.uid}-hint`;
  protected readonly successId = `${this.uid}-ok`;
  protected readonly revealed = signal(false);

  private readonly inputEl = viewChild<ElementRef<HTMLInputElement>>("inputEl");

  readonly value = model<string>("");
  readonly label = input<string | undefined>(undefined);
  readonly hideLabel = input(false, { transform: booleanAttribute });
  readonly name = input<string | undefined>(undefined);
  readonly hint = input<string | undefined>(undefined);
  readonly errorMessage = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly placeholder = input<string | undefined>(undefined);
  readonly autoComplete = input<string>("new-password");
  readonly rules = input<readonly PasswordRule[]>(DEFAULT_PASSWORD_RULES);
  readonly showStrength = input(true, { transform: booleanAttribute });
  readonly showRules = input(true, { transform: booleanAttribute });
  readonly labels = input<PasswordFieldLabels>(ENGLISH_PASSWORD_LABELS);
  readonly size = input<FieldSize>("medium");
  readonly orientation = input<FieldOrientation>("vertical");
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  /** Angular 22 Signal Forms `hidden` state. */
  readonly hidden = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  readonly dirty = input(false, { transform: booleanAttribute });
  /** Angular 22 Signal Forms validation errors (displayed automatically when `errorMessage` is unset). */
  readonly errors = input<readonly SignalFormValidationError[]>([]);
  /** Angular 22 Signal Forms disabled reasons. */
  readonly disabledReasons = input<readonly SignalFormDisabledReason[]>([]);
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  readonly blurred = output<FocusEvent>();
  /** Angular 22 Signal Forms `FormValueControl` touch signal emitted on blur. */
  readonly touch = output<void>();

  protected readonly resolvedError = computed(
    () => this.errorMessage() ?? (this.invalid() || this.touched() ? firstSignalFormError(this.errors()) : undefined),
  );
  protected readonly isInvalid = computed(() => this.invalid() || Boolean(this.resolvedError()));
  protected readonly controlClass = computed(() => fieldControl({ size: this.size() }));
  protected readonly strength = computed(() => evaluatePasswordStrength(this.value(), this.rules()));

  protected readonly describedBy = computed(() => {
    const ids: string[] = [];
    if (this.resolvedError()) ids.push(this.errorId);
    else if (this.successMessage()) ids.push(this.successId);
    if (this.hint()) ids.push(this.hintId);
    return ids.length > 0 ? ids.join(" ") : null;
  });

  focus(options?: FocusOptions): void {
    this.inputEl()?.nativeElement.focus(options);
  }

  protected barTone(level: PasswordStrengthLevel): string {
    return level === "empty" ? "" : STRENGTH_BAR_TONE[level];
  }

  protected textTone(level: PasswordStrengthLevel): string {
    return level === "empty" ? "" : STRENGTH_TEXT_TONE[level];
  }

  protected levelLabel(level: PasswordStrengthLevel): string {
    if (level === "empty") return "";
    return this.labels().strengthLevels?.[level] ?? ENGLISH_PASSWORD_LABELS.strengthLevels[level];
  }

  protected onInput(event: Event): void {
    this.value.set((event.target as HTMLInputElement).value);
  }

  protected onBlur(event: FocusEvent): void {
    this.blurred.emit(event);
    this.touch.emit();
  }
}

/**
 * `Intl.NumberFormat`-backed currency & money input displaying locale-formatted currency on blur,
 * raw numeric editing on focus, RTL-safe `dir="ltr"` input, optional min/max clamping, and Signal Forms support.
 */
@Component({
  selector: "fast-currency-field",
  imports: [FastFieldFrameComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <fast-field-frame
      [label]="label()"
      [hideLabel]="hideLabel()"
      [hint]="hint()"
      [errorMessage]="resolvedError()"
      [errors]="errors()"
      [successMessage]="successMessage()"
      [invalid]="isInvalid()"
      [required]="required()"
      [disabled]="disabled()"
      [hidden]="hidden()"
      [touched]="touched()"
      [dirty]="dirty()"
      [size]="size()"
      [orientation]="orientation()"
      [controlId]="controlId"
      [hintId]="hint() ? hintId : undefined"
      [errorId]="resolvedError() ? errorId : undefined"
      [successId]="!resolvedError() && successMessage() ? successId : undefined"
      [className]="className()"
    >
      <div
        [attr.data-invalid]="isInvalid() ? '' : null"
        [attr.data-disabled]="disabled() ? '' : null"
        [attr.class]="controlClass()"
      >
        <span aria-hidden="true" class="shrink-0 font-medium text-fg-tertiary select-none">{{ currencySymbol() }}</span>
        <input
          #inputEl
          type="text"
          dir="ltr"
          inputmode="decimal"
          [attr.id]="controlId"
          [attr.name]="name() ?? null"
          [attr.placeholder]="placeholder() ?? null"
          [attr.aria-label]="ariaLabel() ?? null"
          [attr.aria-invalid]="isInvalid() ? 'true' : null"
          [attr.aria-required]="required() ? 'true' : null"
          [attr.aria-describedby]="describedBy()"
          [disabled]="disabled()"
          [readOnly]="readonly()"
          [value]="shownText()"
          (focus)="onFocus()"
          (input)="onInput($event)"
          (blur)="onBlur()"
          [attr.class]="cn(fieldInput, 'tabular-nums')"
        />
        <span aria-hidden="true" class="shrink-0 text-micro font-semibold text-fg-tertiary select-none">
          {{ currency() }}
        </span>
      </div>
    </fast-field-frame>
  `,
})
export class FastCurrencyFieldComponent {
  private readonly theme = inject(FastUiThemeService);
  private readonly ids = inject(FastIdService);
  protected readonly cn = cn;
  protected readonly fieldInput = fieldInput;

  private readonly uid = this.ids.next("fast-cur");
  protected readonly controlId = this.uid;
  protected readonly errorId = `${this.uid}-err`;
  protected readonly hintId = `${this.uid}-hint`;
  protected readonly successId = `${this.uid}-ok`;

  private readonly inputEl = viewChild<ElementRef<HTMLInputElement>>("inputEl");
  private readonly editingText = signal<string | null>(null);

  readonly value = model<number | null>(null);
  /** ISO 4217 currency code (e.g. `"USD"`, `"EUR"`, `"INR"`, `"GBP"`). */
  readonly currency = input<string>("USD");
  readonly locale = input<string | undefined>(undefined);
  readonly precision = input<number>(2);
  readonly min = input<number | undefined>(undefined);
  readonly max = input<number | undefined>(undefined);
  readonly allowNegative = input(false, { transform: booleanAttribute });
  readonly label = input<string | undefined>(undefined);
  readonly hideLabel = input(false, { transform: booleanAttribute });
  readonly name = input<string | undefined>(undefined);
  readonly hint = input<string | undefined>(undefined);
  readonly errorMessage = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly placeholder = input<string | undefined>(undefined);
  readonly size = input<FieldSize>("medium");
  readonly orientation = input<FieldOrientation>("vertical");
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  /** Angular 22 Signal Forms `hidden` state. */
  readonly hidden = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  readonly dirty = input(false, { transform: booleanAttribute });
  /** Angular 22 Signal Forms validation errors (displayed automatically when `errorMessage` is unset). */
  readonly errors = input<readonly SignalFormValidationError[]>([]);
  /** Angular 22 Signal Forms disabled reasons. */
  readonly disabledReasons = input<readonly SignalFormDisabledReason[]>([]);
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  readonly blurred = output<void>();
  /** Angular 22 Signal Forms `FormValueControl` touch signal emitted on blur. */
  readonly touch = output<void>();

  protected readonly resolvedLocale = computed(() => this.locale() ?? this.theme.intlLocale() ?? "en-US");
  protected readonly resolvedError = computed(
    () => this.errorMessage() ?? (this.invalid() || this.touched() ? firstSignalFormError(this.errors()) : undefined),
  );
  protected readonly isInvalid = computed(() => this.invalid() || Boolean(this.resolvedError()));
  protected readonly controlClass = computed(() => fieldControl({ size: this.size() }));

  protected readonly currencySymbol = computed(() => {
    try {
      const parts = new Intl.NumberFormat(this.resolvedLocale(), {
        style: "currency",
        currency: this.currency(),
      }).formatToParts(0);
      return parts.find((p) => p.type === "currency")?.value ?? this.currency();
    } catch {
      return this.currency();
    }
  });

  protected readonly formattedAmount = computed(() => {
    const v = this.value();
    if (v === null || !Number.isFinite(v)) return "";
    const digits = Math.max(0, Math.min(6, Math.trunc(this.precision())));
    try {
      return new Intl.NumberFormat(this.resolvedLocale(), {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      }).format(v);
    } catch {
      return v.toFixed(digits);
    }
  });

  protected readonly shownText = computed(() => this.editingText() ?? this.formattedAmount());

  protected readonly describedBy = computed(() => {
    const ids: string[] = [];
    if (this.resolvedError()) ids.push(this.errorId);
    else if (this.successMessage()) ids.push(this.successId);
    if (this.hint()) ids.push(this.hintId);
    return ids.length > 0 ? ids.join(" ") : null;
  });

  focus(options?: FocusOptions): void {
    this.inputEl()?.nativeElement.focus(options);
  }

  protected onFocus(): void {
    if (this.readonly()) return;
    const v = this.value();
    const digits = Math.max(0, Math.min(6, Math.trunc(this.precision())));
    this.editingText.set(v === null ? "" : formatEditableNumber(v, this.resolvedLocale(), digits));
  }

  protected onInput(event: Event): void {
    if (this.readonly() || this.disabled()) {
      (event.target as HTMLInputElement).value = this.shownText();
      return;
    }
    const raw = (event.target as HTMLInputElement).value;
    this.editingText.set(raw);
    const trimmed = raw.trim();
    if (trimmed === "" || trimmed === "-" || trimmed === "." || trimmed === ",") {
      this.value.set(null);
      return;
    }
    const parsed = parseLocaleNumber(raw, this.resolvedLocale());
    if (parsed !== null) {
      if (!this.allowNegative() && parsed < 0) return;
      this.value.set(this.round(parsed));
    }
  }

  protected onBlur(): void {
    const raw = this.editingText();
    this.editingText.set(null);
    if (raw !== null && !this.readonly() && !this.disabled()) {
      const trimmed = raw.trim();
      if (trimmed === "" || trimmed === "-" || trimmed === "." || trimmed === ",") {
        this.value.set(null);
      } else {
        const parsed = parseLocaleNumber(raw, this.resolvedLocale());
        if (parsed !== null) this.setClamped(parsed);
      }
    }
    this.blurred.emit();
    this.touch.emit();
  }

  private round(n: number): number {
    const factor = 10 ** Math.max(0, Math.min(6, Math.trunc(this.precision())));
    return Math.round(n * factor) / factor;
  }

  private setClamped(n: number): void {
    let next = this.allowNegative() ? n : Math.max(0, n);
    if (this.min() !== undefined) next = Math.max(this.min()!, next);
    if (this.max() !== undefined) next = Math.min(this.max()!, next);
    this.value.set(this.round(next));
  }
}
