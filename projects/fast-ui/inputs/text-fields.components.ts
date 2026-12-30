import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  ElementRef,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from "@angular/core";
import {
  ɵIconCircleCheck as CircleCheck,
  ɵIconEye as Eye,
  ɵIconEyeOff as EyeOff,
  ɵIconPencil as Pencil,
  ɵIconSearch as Search,
  ɵIconX as X,
} from "@primecoderin/fast-ui-angular/core";
import { applyMask, caretAfterSlots, countSlotsBefore, maskPlaceholder } from "./helpers/mask-engine";
import { FastIconComponent } from "@primecoderin/fast-ui-angular/core";
import type { FastIconName, FastIconNode } from "@primecoderin/fast-ui-angular/core";
import {
  cn,
  FastIdService,
  firstSignalFormError,
  type SignalFormDisabledReason,
  type SignalFormValidationError,
} from "@primecoderin/fast-ui-angular/core";
import { fieldControl, fieldInput } from "@primecoderin/fast-ui-angular/core";
import type { FieldOrientation, FieldSize } from "@primecoderin/fast-ui-angular/core";
import { focusSoon, restoreFocus } from "@primecoderin/fast-ui-angular/core";
import { FastButtonComponent } from "@primecoderin/fast-ui-angular/core";
import { FastFieldFrameComponent } from "@primecoderin/fast-ui-angular/core";

/** Single-line text input with full ARIA description wiring, validation state, icons, prefix/suffix, and password reveal. */
@Component({
  selector: "fast-text-field",
  imports: [FastFieldFrameComponent, FastIconComponent, FastButtonComponent],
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
        [attr.data-success]="successMessage() && !isInvalid() ? '' : null"
        [attr.data-disabled]="disabled() ? '' : null"
        [attr.class]="controlClass()"
      >
        @if (leadingIcon()) {
          <fast-icon [icon]="leadingIcon()" className="size-4 text-fg-tertiary" />
        }
        @if (prefix()) {
          <span class="shrink-0 text-fg-tertiary select-none">{{ prefix() }}</span>
        }
        <input
          #inputEl
          [attr.id]="controlId"
          [attr.name]="name() ?? null"
          [attr.type]="effectiveType()"
          [attr.placeholder]="placeholder() ?? null"
          [attr.maxlength]="maxLength() ?? null"
          [attr.autocomplete]="autoComplete() ?? null"
          [attr.inputmode]="inputMode() ?? null"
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
        @if (suffix()) {
          <span class="shrink-0 text-fg-tertiary select-none">{{ suffix() }}</span>
        }
        @if (successMessage() && !isInvalid()) {
          <span class="inline-flex shrink-0 text-success-solid" aria-hidden="true">
            <fast-icon [icon]="checkCircleIcon" className="size-3.5" />
          </span>
        }
        @if (passwordReveal() && type() === "password") {
          <fast-button
            variant="subtle"
            size="small"
            [iconOnly]="true"
            className="-me-1.5"
            [disabled]="disabled()"
            [attr.aria-pressed]="revealed()"
            [aria-label]="revealed() ? hidePasswordLabel() : showPasswordLabel()"
            [icon]="revealed() ? eyeOffIcon : eyeIcon"
            (mousedown)="$event.preventDefault()"
            (clicked)="revealed.set(!revealed())"
          />
        } @else if (trailingIcon()) {
          <fast-icon [icon]="trailingIcon()" className="size-4 text-fg-tertiary" />
        }
      </div>
    </fast-field-frame>
  `,
})
export class FastTextFieldComponent {
  private readonly ids = inject(FastIdService);
  protected readonly fieldInput = fieldInput;
  protected readonly checkCircleIcon = CircleCheck;
  protected readonly eyeIcon = Eye;
  protected readonly eyeOffIcon = EyeOff;
  private readonly uid = this.ids.next("fast-tf");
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
  readonly type = input<"text" | "email" | "password" | "url" | "tel" | "search">("text");
  readonly passwordReveal = input(false, { transform: booleanAttribute });
  readonly showPasswordLabel = input<string>("Show password");
  readonly hidePasswordLabel = input<string>("Hide password");
  readonly acceptInput = input<((next: string) => boolean) | undefined>(undefined);
  readonly autoComplete = input<string | undefined>(undefined);
  readonly inputMode = input<string | undefined>(undefined);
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
  readonly leadingIcon = input<FastIconNode | FastIconName | null | undefined>(null);
  readonly trailingIcon = input<FastIconNode | FastIconName | null | undefined>(null);
  readonly prefix = input<string | undefined>(undefined);
  readonly suffix = input<string | undefined>(undefined);
  readonly maxLength = input<number | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  readonly blurred = output<FocusEvent>();
  /** Angular 22 Signal Forms `FormValueControl` touch signal emitted on blur. */
  readonly touch = output<void>();

  protected readonly resolvedError = computed(
    () => this.errorMessage() ?? (this.invalid() || this.touched() ? firstSignalFormError(this.errors()) : undefined),
  );
  protected readonly isInvalid = computed(() => this.invalid() || Boolean(this.resolvedError()));
  protected readonly effectiveType = computed(() =>
    this.type() === "password" && this.passwordReveal() && this.revealed() ? "text" : this.type(),
  );
  protected readonly controlClass = computed(() => fieldControl({ size: this.size() }));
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

  protected onBlur(event: FocusEvent): void {
    this.blurred.emit(event);
    this.touch.emit();
  }

  protected onInput(event: Event): void {
    const el = event.target as HTMLInputElement;
    const filter = this.acceptInput();
    if (filter && !filter(el.value)) {
      const prev = this.value();
      const pos = Math.max(
        0,
        Math.min(prev.length, (el.selectionStart ?? prev.length) - (el.value.length - prev.length)),
      );
      el.value = prev;
      try {
        el.setSelectionRange(pos, pos);
      } catch {
        // Ignore inputs where selectionRange is unsupported.
      }
      return;
    }
    this.value.set(el.value);
  }
}

const RESIZE_CLS: Record<"none" | "vertical" | "horizontal" | "both", string> = {
  none: "resize-none",
  vertical: "resize-y",
  horizontal: "resize-x",
  both: "resize",
};

/** Multi-line textarea field with ARIA description wiring, resize control, and optional character counter. */
@Component({
  selector: "fast-text-area-field",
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
        [attr.data-success]="successMessage() && !isInvalid() ? '' : null"
        [attr.data-disabled]="disabled() ? '' : null"
        [attr.class]="cn(controlClass(), 'items-stretch py-2.5')"
      >
        <textarea
          #textareaEl
          [attr.id]="controlId"
          [attr.name]="name() ?? null"
          [attr.rows]="rows()"
          [attr.placeholder]="placeholder() ?? null"
          [attr.maxlength]="maxLength() ?? null"
          [attr.autocomplete]="autoComplete() ?? null"
          [attr.aria-label]="ariaLabel() ?? null"
          [attr.aria-invalid]="isInvalid() ? 'true' : null"
          [attr.aria-required]="required() ? 'true' : null"
          [attr.aria-describedby]="describedBy()"
          [disabled]="disabled()"
          [readOnly]="readonly()"
          [value]="value()"
          (input)="onInput($event)"
          (blur)="onBlur($event)"
          [attr.class]="cn(fieldInput, 'min-h-19', resizeClass())"
        ></textarea>
      </div>
      @if (showCount() && maxLength()) {
        <div class="mt-1 text-end text-micro text-fg-tertiary tabular-nums">
          {{ value().length }} / {{ maxLength() }}
        </div>
      }
    </fast-field-frame>
  `,
})
export class FastTextAreaFieldComponent {
  private readonly ids = inject(FastIdService);
  protected readonly cn = cn;
  protected readonly fieldInput = fieldInput;
  private readonly uid = this.ids.next("fast-ta");
  protected readonly controlId = this.uid;
  protected readonly errorId = `${this.uid}-err`;
  protected readonly hintId = `${this.uid}-hint`;
  protected readonly successId = `${this.uid}-ok`;

  private readonly textareaEl = viewChild<ElementRef<HTMLTextAreaElement>>("textareaEl");

  readonly value = model<string>("");
  readonly label = input<string | undefined>(undefined);
  readonly hideLabel = input(false, { transform: booleanAttribute });
  readonly name = input<string | undefined>(undefined);
  readonly hint = input<string | undefined>(undefined);
  readonly errorMessage = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly placeholder = input<string | undefined>(undefined);
  readonly rows = input<number>(4);
  readonly resize = input<"none" | "vertical" | "horizontal" | "both">("vertical");
  readonly maxLength = input<number | undefined>(undefined);
  readonly showCount = input(false, { transform: booleanAttribute });
  readonly autoComplete = input<string | undefined>(undefined);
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
  protected readonly resizeClass = computed(() => RESIZE_CLS[this.resize()]);
  protected readonly describedBy = computed(() => {
    const ids: string[] = [];
    if (this.resolvedError()) ids.push(this.errorId);
    else if (this.successMessage()) ids.push(this.successId);
    if (this.hint()) ids.push(this.hintId);
    return ids.length > 0 ? ids.join(" ") : null;
  });

  focus(options?: FocusOptions): void {
    this.textareaEl()?.nativeElement.focus(options);
  }

  protected onBlur(event: FocusEvent): void {
    this.blurred.emit(event);
    this.touch.emit();
  }

  protected onInput(event: Event): void {
    this.value.set((event.target as HTMLTextAreaElement).value);
  }
}

/**
 * Pattern-formatted text field (`9` digit, `a` letter, `*` alphanumeric) backed by `applyMask`,
 * preserving mid-string caret position via `countSlotsBefore`/`caretAfterSlots` and emitting `completed`.
 */
@Component({
  selector: "fast-masked-text-field",
  imports: [FastFieldFrameComponent, FastIconComponent],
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
        [attr.data-success]="successMessage() && !isInvalid() ? '' : null"
        [attr.data-disabled]="disabled() ? '' : null"
        [attr.class]="controlClass()"
      >
        <input
          #inputEl
          [attr.id]="controlId"
          [attr.name]="name() ?? null"
          type="text"
          [attr.placeholder]="placeholder() ?? computedPlaceholder()"
          [attr.aria-label]="ariaLabel() ?? null"
          [attr.aria-invalid]="isInvalid() ? 'true' : null"
          [attr.aria-required]="required() ? 'true' : null"
          [attr.aria-describedby]="describedBy()"
          [disabled]="disabled()"
          [readOnly]="readonly()"
          [value]="displayValue()"
          (keydown)="onKeydown($event)"
          (input)="onInput($event)"
          (blur)="onBlur($event)"
          [attr.class]="fieldInput"
        />
        @if (successMessage() && !isInvalid()) {
          <span class="inline-flex shrink-0 text-success-solid" aria-hidden="true">
            <fast-icon [icon]="checkCircleIcon" className="size-3.5" />
          </span>
        }
      </div>
    </fast-field-frame>
  `,
})
export class FastMaskedTextFieldComponent {
  private readonly ids = inject(FastIdService);
  protected readonly cn = cn;
  protected readonly fieldInput = fieldInput;
  protected readonly checkCircleIcon = CircleCheck;
  private readonly uid = this.ids.next("fast-mask");
  protected readonly controlId = this.uid;
  protected readonly errorId = `${this.uid}-err`;
  protected readonly hintId = `${this.uid}-hint`;
  protected readonly successId = `${this.uid}-ok`;

  private readonly inputEl = viewChild<ElementRef<HTMLInputElement>>("inputEl");

  readonly value = model<string>("");
  readonly mask = input.required<string>();
  readonly placeholderChar = input<string>("_");
  readonly valueMode = input<"masked" | "unmasked">("masked");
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

  readonly blurred = output<FocusEvent>();
  /** Angular 22 Signal Forms `FormValueControl` touch signal emitted on blur. */
  readonly touch = output<void>();
  readonly completed = output<string>();

  protected readonly resolvedError = computed(
    () => this.errorMessage() ?? (this.invalid() || this.touched() ? firstSignalFormError(this.errors()) : undefined),
  );
  protected readonly isInvalid = computed(() => this.invalid() || Boolean(this.resolvedError()));
  protected readonly controlClass = computed(() => fieldControl({ size: this.size() }));
  protected readonly computedPlaceholder = computed(() => maskPlaceholder(this.mask(), this.placeholderChar()));
  protected readonly displayValue = computed(() => applyMask(this.value(), this.mask()).masked);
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

  protected onBlur(event: FocusEvent): void {
    this.blurred.emit(event);
    this.touch.emit();
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key !== "Backspace" || this.disabled() || this.readonly()) return;
    const inputEl = event.target as HTMLInputElement;
    const start = inputEl.selectionStart ?? 0;
    const end = inputEl.selectionEnd ?? start;
    if (start !== end || start <= 0) return;
    const pattern = this.mask();
    const curDisplay = inputEl.value;
    const slotsBefore = countSlotsBefore(curDisplay, start, pattern);
    const slotsBeforePrev = countSlotsBefore(curDisplay, start - 1, pattern);
    // When caret sits immediately after a literal separator (e.g. `12-|`), skip over the literal and delete the preceding slot character.
    if (slotsBefore === slotsBeforePrev && slotsBefore > 0) {
      event.preventDefault();
      const unmasked = applyMask(curDisplay, pattern).unmasked;
      const nextUnmasked = unmasked.slice(0, slotsBefore - 1) + unmasked.slice(slotsBefore);
      const result = applyMask(nextUnmasked, pattern);
      inputEl.value = result.masked;
      const nextCaret = caretAfterSlots(result.masked, slotsBefore - 1, pattern);
      try {
        inputEl.setSelectionRange(nextCaret, nextCaret);
      } catch {
        // Ignore environments where selectionRange is unsupported.
      }
      const nextVal = this.valueMode() === "unmasked" ? result.unmasked : result.masked;
      this.value.set(nextVal);
    }
  }

  protected onInput(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const raw = inputEl.value;
    const pattern = this.mask();
    const caret = inputEl.selectionStart ?? raw.length;
    const slotsBefore = countSlotsBefore(raw, caret, pattern);
    const wasComplete = applyMask(this.value(), pattern).complete;
    const result = applyMask(raw, pattern);
    inputEl.value = result.masked;
    const nextCaret = caretAfterSlots(result.masked, slotsBefore, pattern);
    try {
      inputEl.setSelectionRange(nextCaret, nextCaret);
    } catch {
      // Ignore environments where selectionRange is unsupported.
    }
    const nextVal = this.valueMode() === "unmasked" ? result.unmasked : result.masked;
    this.value.set(nextVal);
    if (result.complete && !wasComplete) {
      this.completed.emit(nextVal);
    }
  }
}

/** Search input with leading magnifying glass icon, hidden native cancel button, and focus-restoring clear button. */
@Component({
  selector: "fast-search-input",
  imports: [FastIconComponent, FastButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (!hidden()) {
      <div
        [attr.data-disabled]="disabled() ? '' : null"
        [attr.data-invalid]="invalid() ? '' : null"
        [attr.class]="cn(controlClass(), className())"
      >
        <fast-icon [icon]="searchIcon" className="size-4 text-fg-tertiary" />
        <input
          #inputEl
          type="search"
          [attr.placeholder]="placeholder() ?? null"
          [attr.aria-label]="ariaLabel() ?? null"
          [attr.aria-invalid]="invalid() ? 'true' : null"
          [attr.aria-required]="required() ? 'true' : null"
          [disabled]="disabled()"
          [readOnly]="readonly()"
          [value]="value()"
          (input)="onInput($event)"
          (blur)="onBlur($event)"
          (keydown)="onKeydown($event)"
          [attr.class]="cn(fieldInput, '[&::-webkit-search-cancel-button]:appearance-none')"
        />
        @if (value().length > 0 && !disabled() && !readonly()) {
          <fast-button
            variant="subtle"
            size="small"
            [iconOnly]="true"
            className="-me-1.5"
            [aria-label]="clearLabel()"
            [icon]="closeIcon"
            (clicked)="clear()"
          />
        }
      </div>
    }
  `,
})
export class FastSearchInputComponent {
  protected readonly cn = cn;
  protected readonly fieldInput = fieldInput;
  protected readonly searchIcon = Search;
  protected readonly closeIcon = X;

  private readonly inputEl = viewChild<ElementRef<HTMLInputElement>>("inputEl");

  readonly value = model<string>("");
  readonly placeholder = input<string | undefined>(undefined);
  readonly clearLabel = input<string>("Clear search");
  readonly size = input<FieldSize>("medium");
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  readonly submitted = output<string>();
  readonly blurred = output<FocusEvent>();
  /** Angular 22 Signal Forms `hidden` state. */
  readonly hidden = input(false, { transform: booleanAttribute });
  /** Angular 22 Signal Forms `touched` state. */
  readonly touched = input(false, { transform: booleanAttribute });
  /** Angular 22 Signal Forms `dirty` state. */
  readonly dirty = input(false, { transform: booleanAttribute });
  /** Angular 22 Signal Forms validation errors. */
  readonly errors = input<readonly SignalFormValidationError[]>([]);
  /** Angular 22 Signal Forms disabled reasons. */
  readonly disabledReasons = input<readonly SignalFormDisabledReason[]>([]);
  /** Angular 22 Signal Forms `FormValueControl` touch signal emitted on blur. */
  readonly touch = output<void>();

  protected readonly controlClass = computed(() => fieldControl({ size: this.size() }));

  focus(options?: FocusOptions): void {
    this.inputEl()?.nativeElement.focus(options);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.isComposing || event.keyCode === 229) return;
    if (event.key === "Enter") this.submitted.emit(this.value());
  }

  protected onBlur(event: FocusEvent): void {
    this.blurred.emit(event);
    this.touch.emit();
  }

  protected onInput(event: Event): void {
    this.value.set((event.target as HTMLInputElement).value);
  }

  protected clear(): void {
    this.value.set("");
    focusSoon(() => this.inputEl()?.nativeElement);
  }
}

const EDITABLE_SIZE: Record<"small" | "medium" | "large", string> = {
  small: "text-caption",
  medium: "text-body",
  large: "text-h4 font-semibold",
};

/**
 * Seamless inline click-to-edit text confirming on Enter (Ctrl/Cmd+Enter for multiline) or blur,
 * cancelling on Escape, auto-focusing & selecting on open, and restoring focus on exit.
 */
@Component({
  selector: "fast-editable-text",
  imports: [FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (editing()) {
      @if (multiline()) {
        <textarea
          #editorEl
          rows="3"
          [attr.maxlength]="maxLength() ?? null"
          [attr.aria-label]="inputLabel() ?? editLabel()"
          [value]="draft()"
          (input)="onDraftInput($event)"
          (blur)="commit(false)"
          (keydown)="onKeydown($event)"
          [attr.class]="cn(fieldControl({ size: 'small' }), 'min-h-18 py-1.5', sizeClass(), className())"
        ></textarea>
      } @else {
        <input
          #editorEl
          type="text"
          [attr.maxlength]="maxLength() ?? null"
          [attr.aria-label]="inputLabel() ?? editLabel()"
          [value]="draft()"
          (input)="onDraftInput($event)"
          (blur)="commit(false)"
          (keydown)="onKeydown($event)"
          [attr.class]="cn(fieldControl({ size: size() === 'large' ? 'medium' : 'small' }), sizeClass(), className())"
        />
      }
    } @else {
      <button
        #displayBtn
        type="button"
        [disabled]="disabled()"
        [attr.aria-label]="(value() || placeholder()) + ' — ' + editLabel()"
        (click)="startEdit()"
        [attr.class]="
          cn(
            'group inline-flex max-w-full cursor-pointer items-center gap-1.5 rounded-sm border border-transparent px-1.5 py-0.5 text-start text-fg transition-colors not-disabled:hover:border-line not-disabled:hover:bg-subtle focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-48',
            sizeClass(),
            !value() && 'text-fg-tertiary',
            className()
          )
        "
      >
        <span class="truncate">{{ value() || placeholder() }}</span>
        @if (!disabled()) {
          <fast-icon
            [icon]="pencilIcon"
            className="size-3.5 shrink-0 text-fg-tertiary opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
          />
        }
      </button>
    }
  `,
})
export class FastEditableTextComponent {
  protected readonly cn = cn;
  protected readonly fieldControl = fieldControl;
  protected readonly pencilIcon = Pencil;
  protected readonly editing = signal(false);
  protected readonly draft = signal("");
  private cancelled = false;

  private readonly editorEl = viewChild<ElementRef<HTMLInputElement | HTMLTextAreaElement>>("editorEl");
  private readonly displayBtn = viewChild<ElementRef<HTMLButtonElement>>("displayBtn");

  readonly value = model<string>("");
  readonly placeholder = input<string>("Click to edit");
  readonly multiline = input(false, { transform: booleanAttribute });
  readonly size = input<"small" | "medium" | "large">("medium");
  readonly allowEmpty = input(false, { transform: booleanAttribute });
  readonly maxLength = input<number | undefined>(undefined);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly editLabel = input<string>("Edit value");
  readonly inputLabel = input<string | undefined>(undefined);
  readonly className = input<string>("");

  protected readonly sizeClass = computed(() => EDITABLE_SIZE[this.size()]);

  protected onDraftInput(event: Event): void {
    this.draft.set((event.target as HTMLInputElement | HTMLTextAreaElement).value);
  }

  protected startEdit(): void {
    if (this.disabled()) return;
    this.cancelled = false;
    this.draft.set(this.value());
    this.editing.set(true);
    focusSoon(() => {
      const el = this.editorEl()?.nativeElement;
      if (el) {
        el.focus();
        el.select();
        return el;
      }
      return null;
    });
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.isComposing || event.keyCode === 229) return;
    if (event.key === "Escape") {
      event.preventDefault();
      this.cancel();
    } else if (event.key === "Enter" && (!this.multiline() || event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      this.commit(true);
    }
  }

  protected commit(restore: boolean): void {
    if (!this.editing() || this.cancelled) return;
    const trimmed = this.draft().trim();
    if (trimmed !== "" || this.allowEmpty()) {
      this.value.set(this.draft());
    }
    this.editing.set(false);
    if (restore) focusSoon(() => this.displayBtn()?.nativeElement);
  }

  protected cancel(): void {
    this.cancelled = true;
    this.editing.set(false);
    focusSoon(() => this.displayBtn()?.nativeElement);
  }
}

/**
 * Attribute directive applying Fast UI's design-token input styling directly to native
 * `<input fastInput>` and `<textarea fastInput>` elements with zero wrapper DOM — ideal
 * for Angular Signal Forms `[formField]`, Reactive Forms `formControlName`, or lightweight forms.
 */
@Directive({
  selector: "input[fastInput], textarea[fastInput]",
  host: {
    "[class]": "hostClass()",
    "[attr.aria-invalid]": "invalid() ? 'true' : null",
    "[attr.data-invalid]": "invalid() ? '' : null",
    "[attr.data-success]": "success() && !invalid() ? '' : null",
    "[attr.data-size]": "size()",
  },
})
export class FastInputDirective {
  private readonly elementRef = inject(ElementRef<HTMLInputElement | HTMLTextAreaElement>);
  private readonly isTextArea = this.elementRef.nativeElement.tagName?.toLowerCase() === "textarea";

  /** Visual height and typography scale (`small`, `medium`, `large`). */
  readonly size = input<FieldSize>("medium");
  /** Marks the native control invalid (`aria-invalid="true"` and error border/ring). */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** Marks the native control valid with subtle success border/ring when not invalid. */
  readonly success = input(false, { transform: booleanAttribute });
  /** Extra utility classes merged last via `cn()`. */
  readonly className = input<string>("");

  protected readonly hostClass = computed(() =>
    cn(
      "box-border block w-full min-w-0 appearance-none border border-line bg-surface text-start font-normal text-fg outline-none",
      "transition-[border-color,box-shadow] duration-150 ease-standard placeholder:text-fg-tertiary",
      "focus:border-primary-active focus:ring-3 focus:ring-primary/12",
      "read-only:bg-subtle disabled:cursor-not-allowed disabled:bg-subtle disabled:text-fg-secondary",
      "data-success:border-success-solid data-success:ring-3 data-success:ring-success-solid/10 data-success:focus:border-success-solid data-success:focus:ring-success-solid/20",
      "data-invalid:border-error-solid data-invalid:ring-3 data-invalid:ring-error-solid/8 data-invalid:focus:border-error-solid data-invalid:focus:ring-error-solid/20",
      this.size() === "small"
        ? "min-h-8 rounded-md px-3 text-caption"
        : this.size() === "large"
          ? "min-h-11.5 rounded-tile px-3 text-body-sm"
          : "min-h-10.5 rounded-md px-3 text-body-sm",
      this.isTextArea && "min-h-24 resize-y py-2",
      this.className(),
    ),
  );
}
