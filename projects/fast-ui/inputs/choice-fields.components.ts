import { OverlayModule } from "@angular/cdk/overlay";
import { NgTemplateOutlet } from "@angular/common";
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
  type TemplateRef,
} from "@angular/core";
import {
  ɵIconCheck as Check,
  ɵIconChevronDown as ChevronDown,
  ɵIconSearch as Search,
  ɵIconX as X,
} from "@primecoderin/fast-ui-angular/core";
import { joinPhone, readInternationalPhone, splitPhone } from "./helpers/phone-value";
import { FastIconComponent, FastIdService } from "@primecoderin/fast-ui-angular/core";
import type { FastIconName, FastIconNode } from "@primecoderin/fast-ui-angular/core";
import { FastUiThemeService } from "@primecoderin/fast-ui-angular/core";
import {
  cn,
  firstSignalFormError,
  type SignalFormDisabledReason,
  type SignalFormValidationError,
} from "@primecoderin/fast-ui-angular/core";
import { fieldChoice, fieldControl, fieldInput } from "@primecoderin/fast-ui-angular/core";
import type { FieldOrientation, FieldSize } from "@primecoderin/fast-ui-angular/core";
import { focusSoon, moveFocusInList, restoreFocus } from "@primecoderin/fast-ui-angular/core";
import { DROPDOWN_POSITIONS } from "@primecoderin/fast-ui-angular/core";
import { popup } from "@primecoderin/fast-ui-angular/core";
import { FastCheckboxBoxComponent } from "@primecoderin/fast-ui-angular/core";
import { FastFieldFrameComponent } from "@primecoderin/fast-ui-angular/core";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean | undefined;
}

export interface CheckboxOption {
  value: string;
  label: string;
  description?: string | undefined;
  disabled?: boolean | undefined;
}

export interface RadioOption {
  value: string;
  label: string;
  description?: string | undefined;
  disabled?: boolean | undefined;
}

export interface CardChoiceOption {
  value: string;
  title: string;
  description?: string | undefined;
  badge?: string | undefined;
  icon?: FastIconNode | FastIconName | undefined;
  disabled?: boolean | undefined;
}

export interface PhoneCountry {
  code: string;
  dialCode: string;
  label: string;
  searchText?: string | undefined;
}

export interface PhoneFieldLabels {
  countryCode: string;
  phoneNumber: string;
  noMatches?: string | undefined;
}

/**
 * Accessible custom select dropdown portaled via CDK Overlay with start-edge checkmarks, click-outside & Escape
 * dismissal, disabled-skipping arrow navigation, Home/End, typeahead search, and full ARIA wiring.
 */
@Component({
  selector: "fast-select-field",
  imports: [OverlayModule, NgTemplateOutlet, FastFieldFrameComponent, FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <fast-field-frame
      [label]="label()"
      [hideLabel]="hideLabel()"
      [triggerLabel]="true"
      [hint]="hint()"
      [successMessage]="successMessage()"
      [errorMessage]="resolvedError()"
      [errors]="errors()"
      [invalid]="isInvalid()"
      [required]="required()"
      [disabled]="disabled()"
      [hidden]="hidden()"
      [touched]="touched()"
      [dirty]="dirty()"
      [size]="size()"
      [orientation]="orientation()"
      [labelId]="label() ? labelId : undefined"
      [hintId]="hint() ? hintId : undefined"
      [errorId]="resolvedError() ? errorId : undefined"
      [className]="className()"
    >
      <div class="relative flex w-full items-center">
        <button
          #triggerBtn
          cdkOverlayOrigin
          #origin="cdkOverlayOrigin"
          type="button"
          data-slot="trigger"
          role="combobox"
          [attr.id]="controlId"
          [disabled]="disabled()"
          [attr.aria-label]="label() ? null : (ariaLabel() ?? null)"
          [attr.aria-labelledby]="label() ? labelId : null"
          [attr.aria-describedby]="describedBy()"
          [attr.aria-expanded]="isOpen()"
          [attr.aria-controls]="isOpen() ? listboxId : null"
          [attr.aria-activedescendant]="isOpen() && highlighted() >= 0 ? optionId(highlighted()) : null"
          [attr.aria-invalid]="isInvalid() ? 'true' : null"
          [attr.aria-required]="required() ? 'true' : null"
          aria-haspopup="listbox"
          [attr.data-popup-open]="isOpen() ? '' : null"
          [attr.data-invalid]="isInvalid() ? '' : null"
          [attr.data-disabled]="disabled() ? '' : null"
          (click)="toggle()"
          (blur)="onTriggerBlur()"
          (keydown)="onKeydown($event)"
          [attr.class]="
            cn(
              controlClass(),
              'cursor-pointer justify-between data-popup-open:border-primary-active',
              clearable() && value() && !disabled() && !readonly() && 'pe-12',
              globalSlots()?.trigger,
              slotClasses().trigger
            )
          "
        >
          <span [attr.class]="cn('min-w-0 flex-1 truncate text-start', !selectedOption() && 'text-fg-tertiary')">
            {{ selectedOption()?.label ?? placeholder() ?? "" }}
          </span>
          <fast-icon
            [icon]="chevronDown"
            [className]="cn('size-4 shrink-0 text-fg-tertiary transition-transform', isOpen() && 'rotate-180')"
          />
        </button>
        @if (clearable() && value() && !disabled() && !readonly()) {
          <button
            type="button"
            aria-label="Clear selection"
            (click)="clearValue()"
            class="absolute inset-e-8 inline-flex size-5 cursor-pointer items-center justify-center rounded-full text-fg-tertiary hover:bg-subtle hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
          >
            <fast-icon [icon]="closeIcon" className="size-3" />
          </button>
        }

        <ng-template
          cdkConnectedOverlay
          [cdkConnectedOverlayOrigin]="origin"
          [cdkConnectedOverlayOpen]="isOpen()"
          [cdkConnectedOverlayPositions]="positions"
          [cdkConnectedOverlayMinWidth]="panelMinWidth()"
          [cdkConnectedOverlayViewportMargin]="8"
          [cdkConnectedOverlayPush]="true"
          [cdkConnectedOverlayDisableClose]="true"
          (detach)="onDetach()"
          (overlayOutsideClick)="onOutsideClick($event)"
          (overlayKeydown)="onOverlayKeydown($event)"
        >
          <div
            #listboxEl
            data-slot="popup"
            role="listbox"
            [attr.id]="listboxId"
            [attr.aria-labelledby]="label() ? labelId : null"
            [attr.aria-label]="!label() ? (ariaLabel() ?? 'Options') : null"
            [attr.class]="cn(popup.popup, 'w-full', globalSlots()?.popup, slotClasses().popup)"
            (keydown)="onKeydown($event)"
          >
            @for (opt of options(); track opt.value; let i = $index) {
              <button
                type="button"
                data-slot="option"
                role="option"
                [attr.id]="optionId(i)"
                [attr.aria-selected]="value() === opt.value"
                [attr.aria-disabled]="opt.disabled ? 'true' : null"
                [attr.data-highlighted]="highlighted() === i ? '' : null"
                [attr.data-disabled]="opt.disabled ? '' : null"
                (mouseenter)="!opt.disabled && highlighted.set(i)"
                (click)="choose(opt)"
                [attr.class]="cn(popup.item, 'w-full text-start', globalSlots()?.option, slotClasses().option)"
              >
                <span [attr.class]="popup.indicator">
                  @if (value() === opt.value) {
                    <fast-icon [icon]="checkIcon" className="size-4" />
                  }
                </span>
                @if (optionTemplate()) {
                  <span class="min-w-0 flex-1">
                    <ng-container
                      [ngTemplateOutlet]="optionTemplate()!"
                      [ngTemplateOutletContext]="{ $implicit: opt, selected: value() === opt.value }"
                    />
                  </span>
                } @else {
                  <span class="min-w-0 flex-1 truncate">{{ opt.label }}</span>
                }
              </button>
            }
          </div>
        </ng-template>
      </div>
    </fast-field-frame>
  `,
})
export class FastSelectFieldComponent {
  private readonly theme = inject(FastUiThemeService);
  private readonly ids = inject(FastIdService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly cn = cn;
  protected readonly popup = popup;
  protected readonly chevronDown = ChevronDown;
  protected readonly checkIcon = Check;
  protected readonly closeIcon = X;
  protected readonly positions = DROPDOWN_POSITIONS;
  protected readonly globalSlots = computed(() => this.theme.defaults().slotClasses?.select);

  private readonly uid = this.ids.next("fast-sel");
  protected readonly controlId = this.uid;
  protected readonly labelId = `${this.uid}-lbl`;
  protected readonly listboxId = `${this.uid}-lb`;
  protected readonly errorId = `${this.uid}-err`;
  protected readonly hintId = `${this.uid}-hint`;

  private readonly triggerBtn = viewChild<ElementRef<HTMLButtonElement>>("triggerBtn");
  protected readonly open = signal(false);
  protected readonly highlighted = signal(0);
  protected readonly panelMinWidth = signal(180);
  private typeahead = "";
  private typeaheadTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.typeaheadTimer !== null) {
        clearTimeout(this.typeaheadTimer);
        this.typeaheadTimer = null;
      }
    });
  }

  readonly value = model<string>("");
  readonly options = input<readonly SelectOption[]>([]);
  readonly label = input<string | undefined>(undefined);
  readonly hideLabel = input(false, { transform: booleanAttribute });
  readonly placeholder = input<string | undefined>(undefined);
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly errorMessage = input<string | undefined>(undefined);
  readonly clearable = input(false, { transform: booleanAttribute });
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
  /** Optional custom template for rendering each dropdown option (`let-opt let-selected="selected"`). */
  readonly optionTemplate = input<TemplateRef<{ $implicit: SelectOption; selected: boolean }> | undefined>(undefined);
  /** Optional slot-level Tailwind class overrides (`trigger`, `popup`, `option`). */
  readonly slotClasses = input<Partial<Record<"trigger" | "popup" | "option", string>>>({});
  readonly className = input<string>("");
  readonly blurred = output<void>();
  /** Angular 22 Signal Forms `FormValueControl` touch signal emitted on blur. */
  readonly touch = output<void>();

  protected readonly isOpen = computed(() => this.open() && !this.disabled() && !this.readonly());
  protected readonly resolvedError = computed(
    () => this.errorMessage() ?? (this.invalid() || this.touched() ? firstSignalFormError(this.errors()) : undefined),
  );
  protected readonly isInvalid = computed(() => this.invalid() || Boolean(this.resolvedError()));
  protected readonly controlClass = computed(() => fieldControl({ size: this.size() }));
  protected readonly selectedOption = computed(() => this.options().find((o) => o.value === this.value()));
  protected readonly describedBy = computed(() => {
    const ids: string[] = [];
    if (this.resolvedError()) ids.push(this.errorId);
    if (this.hint()) ids.push(this.hintId);
    return ids.length > 0 ? ids.join(" ") : null;
  });

  protected optionId(index: number): string {
    return `${this.listboxId}-opt-${index}`;
  }

  private openPopup(): void {
    if (this.disabled() || this.readonly()) return;
    const width = this.triggerBtn()?.nativeElement.getBoundingClientRect().width;
    if (width && width > 0) this.panelMinWidth.set(Math.round(width));
    const opts = this.options();
    const selIdx = opts.findIndex((o) => o.value === this.value() && !o.disabled);
    const firstEnabled = opts.findIndex((o) => !o.disabled);
    this.highlighted.set(selIdx !== -1 ? selIdx : firstEnabled);
    this.open.set(true);
  }

  protected toggle(): void {
    if (this.open()) this.close(false);
    else this.openPopup();
  }

  protected close(restore = false): void {
    if (!this.open()) return;
    this.open.set(false);
    this.blurred.emit();
    this.touch.emit();
    if (restore) restoreFocus(this.triggerBtn()?.nativeElement);
  }

  protected onTriggerBlur(): void {
    if (!this.isOpen()) {
      this.blurred.emit();
      this.touch.emit();
    }
  }

  protected onOutsideClick(event: MouseEvent): void {
    if (this.triggerBtn()?.nativeElement.contains(event.target as Node)) return;
    this.close(false);
  }

  protected onOverlayKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape") {
      event.preventDefault();
      this.close(true);
    }
  }

  protected clearValue(): void {
    if (this.disabled() || this.readonly()) return;
    this.value.set("");
    restoreFocus(this.triggerBtn()?.nativeElement);
  }

  protected onDetach(): void {
    if (this.open()) this.open.set(false);
  }

  protected choose(opt: SelectOption): void {
    if (opt.disabled || this.disabled() || this.readonly()) return;
    this.value.set(opt.value);
    this.close(true);
  }

  private moveHighlight(delta: 1 | -1 | "first" | "last"): void {
    const opts = this.options();
    if (opts.length === 0) return;
    if (delta === "first") {
      const idx = opts.findIndex((o) => !o.disabled);
      if (idx !== -1) this.highlighted.set(idx);
      return;
    }
    if (delta === "last") {
      for (let i = opts.length - 1; i >= 0; i--) {
        if (!opts[i]!.disabled) {
          this.highlighted.set(i);
          return;
        }
      }
      return;
    }
    const start = this.highlighted();
    for (let step = 1; step <= opts.length; step++) {
      const idx = (start + step * delta + opts.length) % opts.length;
      if (!opts[idx]!.disabled) {
        this.highlighted.set(idx);
        return;
      }
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (this.disabled() || this.readonly()) return;
    const opts = this.options();
    if (event.key === "Escape") {
      event.preventDefault();
      this.close(true);
      return;
    }
    if (event.key === "Tab" && this.open()) {
      this.close(false);
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!this.open()) this.openPopup();
      else this.moveHighlight(1);
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!this.open()) this.openPopup();
      else this.moveHighlight(-1);
      return;
    }
    if (event.key === "Home" && this.open()) {
      event.preventDefault();
      this.moveHighlight("first");
      return;
    }
    if (event.key === "End" && this.open()) {
      event.preventDefault();
      this.moveHighlight("last");
      return;
    }
    if ((event.key === "Enter" || event.key === " ") && this.open()) {
      event.preventDefault();
      const target = opts[this.highlighted()];
      if (target && !target.disabled) this.choose(target);
      return;
    }
    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      this.typeahead += event.key.toLowerCase();
      if (this.typeaheadTimer) clearTimeout(this.typeaheadTimer);
      this.typeaheadTimer = setTimeout(() => {
        this.typeahead = "";
      }, 500);
      const match = opts.findIndex((o) => !o.disabled && o.label.toLowerCase().startsWith(this.typeahead));
      if (match !== -1) {
        if (!this.open()) this.openPopup();
        this.highlighted.set(match);
      }
    }
  }
}

/** Labelled checkbox field with ARIA invalid/description wiring, indeterminate state, and error display. */
@Component({
  selector: "fast-checkbox-field",
  imports: [FastFieldFrameComponent, FastCheckboxBoxComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <fast-field-frame
      [hint]="hint()"
      [successMessage]="successMessage()"
      [errorMessage]="resolvedError()"
      [errors]="errors()"
      [invalid]="isInvalid()"
      [disabled]="disabled()"
      [hidden]="hidden()"
      [touched]="touched()"
      [dirty]="dirty()"
      [hintId]="hint() ? hintId : undefined"
      [errorId]="resolvedError() ? errorId : undefined"
      [className]="className()"
    >
      <label [attr.data-disabled]="disabled() ? '' : null" [attr.class]="cn(fieldChoice, 'items-start')">
        <input
          type="checkbox"
          class="peer sr-only"
          [attr.name]="name() ?? null"
          [checked]="checked()"
          [indeterminate]="indeterminate()"
          [disabled]="disabled()"
          [attr.aria-invalid]="isInvalid() ? 'true' : null"
          [attr.aria-required]="required() ? 'true' : null"
          [attr.aria-describedby]="describedBy()"
          (change)="onChange($event)"
          (blur)="onBlur()"
        />
        <fast-checkbox-box
          className="mt-0.5 peer-focus-visible:ring-2 peer-focus-visible:ring-focus peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-page"
          [size]="size()"
          [checked]="checked()"
          [indeterminate]="indeterminate()"
          [disabled]="disabled()"
          [invalid]="isInvalid()"
        />
        <span class="flex flex-col">
          <span class="text-body-sm font-normal text-fg-body">
            {{ label() }}
            @if (required()) {
              <span aria-hidden="true" class="ms-0.5 text-error-text">*</span>
            }
          </span>
          @if (description()) {
            <span class="text-caption text-fg-secondary">{{ description() }}</span>
          }
        </span>
      </label>
    </fast-field-frame>
  `,
})
export class FastCheckboxFieldComponent {
  private readonly ids = inject(FastIdService);
  protected readonly cn = cn;
  protected readonly fieldChoice = fieldChoice;
  private readonly uid = this.ids.next("fast-chk");
  protected readonly errorId = `${this.uid}-err`;
  protected readonly hintId = `${this.uid}-hint`;

  readonly checked = model<boolean>(false);
  readonly indeterminate = input(false, { transform: booleanAttribute });
  readonly label = input.required<string>();
  readonly name = input<string | undefined>(undefined);
  readonly size = input<"medium" | "large">("medium");
  readonly description = input<string | undefined>(undefined);
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly errorMessage = input<string | undefined>(undefined);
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
  readonly className = input<string>("");
  readonly blurred = output<void>();
  /** Angular 22 Signal Forms `FormCheckboxControl` touch signal emitted on blur. */
  readonly touch = output<void>();

  protected readonly resolvedError = computed(
    () => this.errorMessage() ?? (this.invalid() || this.touched() ? firstSignalFormError(this.errors()) : undefined),
  );
  protected readonly isInvalid = computed(() => this.invalid() || Boolean(this.resolvedError()));
  protected readonly describedBy = computed(() => {
    const ids: string[] = [];
    if (this.resolvedError()) ids.push(this.errorId);
    if (this.hint()) ids.push(this.hintId);
    return ids.length > 0 ? ids.join(" ") : null;
  });

  protected onBlur(): void {
    this.blurred.emit();
    this.touch.emit();
  }

  protected onChange(event: Event): void {
    if (this.readonly()) {
      (event.target as HTMLInputElement).checked = this.checked();
      return;
    }
    this.checked.set((event.target as HTMLInputElement).checked);
  }
}

/** Labelled multi-select group of checkboxes in a semantic `<fieldset>` storing a `string[]` value. */
@Component({
  selector: "fast-checkbox-group-field",
  imports: [FastCheckboxBoxComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (!hidden()) {
      <fieldset
        #groupEl
        [disabled]="disabled()"
        [attr.aria-invalid]="isInvalid() ? 'true' : null"
        [attr.aria-describedby]="describedBy()"
        (focusout)="onFocusOut($event)"
        [attr.class]="cn('m-0 min-w-0 border-0 p-0', className())"
      >
        @if (label()) {
          <legend [attr.class]="cn('mb-2 text-body-sm font-medium text-fg', isInvalid() && 'text-error-text')">
            {{ label() }}
            @if (required()) {
              <span aria-hidden="true" class="ms-0.5 text-error-text">*</span>
            }
          </legend>
        }
        <div
          role="group"
          [attr.aria-label]="label() ? null : (ariaLabel() ?? null)"
          [attr.class]="effectiveLayout() === 'horizontal' ? 'flex flex-wrap gap-2.5 gap-x-5' : 'flex flex-col gap-2.5'"
        >
          @for (opt of options(); track opt.value) {
            <label
              [attr.data-disabled]="disabled() || opt.disabled ? '' : null"
              [attr.class]="cn(fieldChoice, 'items-start')"
            >
              <input
                type="checkbox"
                class="peer sr-only"
                [attr.name]="name() ?? null"
                [attr.value]="opt.value"
                [checked]="isChecked(opt.value)"
                [disabled]="disabled() || (opt.disabled ?? false)"
                [attr.aria-invalid]="isInvalid() ? 'true' : null"
                (change)="toggleOption(opt, $event)"
              />
              <fast-checkbox-box
                className="mt-0.5 peer-focus-visible:ring-2 peer-focus-visible:ring-focus peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-page"
                [size]="size()"
                [checked]="isChecked(opt.value)"
                [disabled]="disabled() || (opt.disabled ?? false)"
                [invalid]="isInvalid()"
              />
              <span class="flex flex-col">
                <span class="text-body-sm text-fg-body">{{ opt.label }}</span>
                @if (opt.description) {
                  <span class="text-caption text-fg-secondary">{{ opt.description }}</span>
                }
              </span>
            </label>
          }
        </div>
        @if (resolvedError()) {
          <p [attr.id]="errorId" role="alert" class="mt-1 text-caption font-normal text-error-text">
            {{ resolvedError() }}
          </p>
        } @else if (successMessage()) {
          <p [attr.id]="successId" class="mt-1 text-caption font-normal text-success-text">
            {{ successMessage() }}
          </p>
        }
        @if (hint()) {
          <p [attr.id]="hintId" class="mt-1 text-caption font-normal text-fg-secondary">{{ hint() }}</p>
        }
      </fieldset>
    }
  `,
})
export class FastCheckboxGroupFieldComponent {
  private readonly ids = inject(FastIdService);
  protected readonly cn = cn;
  protected readonly fieldChoice = fieldChoice;
  private readonly uid = this.ids.next("fast-cg");
  protected readonly errorId = `${this.uid}-err`;
  protected readonly hintId = `${this.uid}-hint`;
  protected readonly successId = `${this.uid}-ok`;
  private readonly groupEl = viewChild<ElementRef<HTMLFieldSetElement>>("groupEl");

  readonly value = model<string[]>([]);
  readonly options = input<readonly CheckboxOption[]>([]);
  readonly label = input<string | undefined>(undefined);
  readonly name = input<string | undefined>(undefined);
  readonly size = input<"medium" | "large">("medium");
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly errorMessage = input<string | undefined>(undefined);
  readonly orientation = input<"vertical" | "horizontal">("vertical");
  readonly layout = input<"vertical" | "horizontal" | undefined>(undefined);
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

  protected readonly effectiveLayout = computed(() => this.layout() ?? this.orientation());
  protected readonly resolvedError = computed(
    () => this.errorMessage() ?? (this.invalid() || this.touched() ? firstSignalFormError(this.errors()) : undefined),
  );
  protected readonly isInvalid = computed(() => this.invalid() || Boolean(this.resolvedError()));
  protected readonly describedBy = computed(() => {
    const ids: string[] = [];
    if (this.resolvedError()) ids.push(this.errorId);
    else if (this.successMessage()) ids.push(this.successId);
    if (this.hint()) ids.push(this.hintId);
    return ids.length > 0 ? ids.join(" ") : null;
  });

  protected isChecked(val: string): boolean {
    return this.value().includes(val);
  }

  protected toggleOption(opt: CheckboxOption, event?: Event): void {
    if (this.disabled() || this.readonly() || opt.disabled) {
      if (event?.target instanceof HTMLInputElement) {
        event.target.checked = this.isChecked(opt.value);
      }
      return;
    }
    const current = this.value();
    this.value.set(current.includes(opt.value) ? current.filter((v) => v !== opt.value) : [...current, opt.value]);
  }

  protected onFocusOut(event: FocusEvent): void {
    if (!this.groupEl()?.nativeElement.contains(event.relatedTarget as Node | null)) {
      this.blurred.emit();
      this.touch.emit();
    }
  }
}

/** Accessible toggle switch field (`role="switch"`) with exact Figma 36×20 track & 14px white thumb. */
@Component({
  selector: "fast-switch-field",
  imports: [FastFieldFrameComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <fast-field-frame
      [hint]="hint()"
      [successMessage]="successMessage()"
      [errorMessage]="resolvedError()"
      [errors]="errors()"
      [invalid]="isInvalid()"
      [disabled]="disabled()"
      [hidden]="hidden()"
      [touched]="touched()"
      [dirty]="dirty()"
      [hintId]="hint() ? hintId : undefined"
      [errorId]="resolvedError() ? errorId : undefined"
      [className]="className()"
    >
      <div class="flex w-full items-center justify-between gap-3">
        @if (!hideLabel()) {
          <label
            [attr.for]="switchId"
            [attr.data-disabled]="disabled() ? '' : null"
            [attr.class]="
              cn('flex cursor-pointer flex-col data-disabled:cursor-not-allowed data-disabled:text-fg-disabled')
            "
          >
            <span class="text-body-sm font-normal text-fg-body">
              {{ label() }}
              @if (required()) {
                <span aria-hidden="true" class="ms-0.5 text-error-text">*</span>
              }
            </span>
            @if (description()) {
              <span class="text-caption text-fg-secondary">{{ description() }}</span>
            }
          </label>
        }
        <button
          [attr.id]="switchId"
          type="button"
          role="switch"
          [attr.aria-checked]="checked()"
          [attr.aria-label]="hideLabel() ? (ariaLabel() ?? label()) : (ariaLabel() ?? null)"
          [attr.aria-invalid]="isInvalid() ? 'true' : null"
          [attr.aria-required]="required() ? 'true' : null"
          [attr.aria-describedby]="describedBy()"
          [disabled]="disabled()"
          [attr.data-checked]="checked() ? '' : null"
          [attr.data-disabled]="disabled() ? '' : null"
          (click)="toggle()"
          (blur)="onBlur()"
          class="relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-pill border border-transparent bg-line transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-subtle data-checked:bg-primary data-checked:disabled:opacity-50"
        >
          <span
            aria-hidden="true"
            [attr.class]="
              cn(
                'inline-block size-3.5 rounded-full bg-white shadow-sm transition-transform duration-200',
                disabled() && 'bg-fg-disabled shadow-none',
                checked() ? 'translate-x-4.25 rtl:-translate-x-4.25' : 'translate-x-0.75 rtl:-translate-x-0.75'
              )
            "
          ></span>
        </button>
      </div>
    </fast-field-frame>
  `,
})
export class FastSwitchFieldComponent {
  private readonly ids = inject(FastIdService);
  protected readonly cn = cn;
  private readonly uid = this.ids.next("fast-sw");
  protected readonly switchId = this.uid;
  protected readonly errorId = `${this.uid}-err`;
  protected readonly hintId = `${this.uid}-hint`;

  readonly checked = model<boolean>(false);
  readonly label = input.required<string>();
  readonly hideLabel = input(false, { transform: booleanAttribute });
  readonly description = input<string | undefined>(undefined);
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly errorMessage = input<string | undefined>(undefined);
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
  /** Angular 22 Signal Forms `FormCheckboxControl` touch signal emitted on blur. */
  readonly touch = output<void>();

  protected readonly resolvedError = computed(
    () => this.errorMessage() ?? (this.invalid() || this.touched() ? firstSignalFormError(this.errors()) : undefined),
  );
  protected readonly isInvalid = computed(() => this.invalid() || Boolean(this.resolvedError()));
  protected readonly describedBy = computed(() => {
    const ids: string[] = [];
    if (this.resolvedError()) ids.push(this.errorId);
    if (this.hint()) ids.push(this.hintId);
    return ids.length > 0 ? ids.join(" ") : null;
  });

  protected onBlur(): void {
    this.blurred.emit();
    this.touch.emit();
  }

  protected toggle(): void {
    if (!this.disabled() && !this.readonly()) this.checked.set(!this.checked());
  }
}

/** Labelled radio group in a semantic `<fieldset>` with exact Figma 16px 2px-border rings & ARIA wiring. */
@Component({
  selector: "fast-radio-group-field",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (!hidden()) {
      <fieldset
        #groupEl
        [disabled]="disabled()"
        (focusout)="onFocusOut($event)"
        [attr.class]="cn('m-0 min-w-0 border-0 p-0', className())"
      >
        @if (label()) {
          <legend [attr.class]="cn('mb-2 text-body-sm font-medium text-fg', isInvalid() && 'text-error-text')">
            {{ label() }}
            @if (required()) {
              <span aria-hidden="true" class="ms-0.5 text-error-text">*</span>
            }
          </legend>
        }
        <div
          role="radiogroup"
          [attr.aria-label]="label() ? null : (ariaLabel() ?? null)"
          [attr.aria-invalid]="isInvalid() ? 'true' : null"
          [attr.aria-required]="required() ? 'true' : null"
          [attr.aria-describedby]="describedBy()"
          [attr.class]="effectiveLayout() === 'horizontal' ? 'flex flex-wrap gap-2.5 gap-x-5' : 'flex flex-col gap-2.5'"
        >
          @for (opt of options(); track opt.value) {
            <label
              [attr.data-disabled]="disabled() || opt.disabled ? '' : null"
              [attr.class]="cn(fieldChoice, 'items-start')"
            >
              <input
                type="radio"
                class="peer sr-only"
                [attr.name]="name() ?? groupName"
                [attr.value]="opt.value"
                [checked]="value() === opt.value"
                [disabled]="disabled() || (opt.disabled ?? false)"
                (change)="select(opt, $event)"
              />
              <span
                aria-hidden="true"
                [attr.data-checked]="value() === opt.value ? '' : null"
                [attr.data-invalid]="isInvalid() ? '' : null"
                [attr.data-disabled]="disabled() || opt.disabled ? '' : null"
                class="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full border-2 border-line-strong bg-surface transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-focus peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-page hover:border-primary data-checked:border-primary data-disabled:border-line data-disabled:bg-subtle data-invalid:border-error-solid"
              >
                @if (value() === opt.value) {
                  <span
                    [attr.class]="
                      cn('size-2 rounded-full', disabled() || opt.disabled ? 'bg-fg-disabled' : 'bg-primary')
                    "
                  ></span>
                }
              </span>
              <span class="flex flex-col">
                <span class="text-body-sm text-fg-body">{{ opt.label }}</span>
                @if (opt.description) {
                  <span class="text-caption text-fg-secondary">{{ opt.description }}</span>
                }
              </span>
            </label>
          }
        </div>
        @if (resolvedError()) {
          <p [attr.id]="errorId" role="alert" class="mt-1 text-caption font-normal text-error-text">
            {{ resolvedError() }}
          </p>
        } @else if (successMessage()) {
          <p [attr.id]="successId" class="mt-1 text-caption font-normal text-success-text">
            {{ successMessage() }}
          </p>
        }
        @if (hint()) {
          <p [attr.id]="hintId" class="mt-1 text-caption font-normal text-fg-secondary">{{ hint() }}</p>
        }
      </fieldset>
    }
  `,
})
export class FastRadioGroupFieldComponent {
  private readonly ids = inject(FastIdService);
  protected readonly cn = cn;
  protected readonly fieldChoice = fieldChoice;
  private readonly uid = this.ids.next("fast-rg");
  protected readonly groupName = this.uid;
  protected readonly errorId = `${this.uid}-err`;
  protected readonly hintId = `${this.uid}-hint`;
  protected readonly successId = `${this.uid}-ok`;
  private readonly groupEl = viewChild<ElementRef<HTMLFieldSetElement>>("groupEl");

  readonly value = model<string>("");
  readonly options = input<readonly RadioOption[]>([]);
  readonly label = input<string | undefined>(undefined);
  readonly name = input<string | undefined>(undefined);
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly errorMessage = input<string | undefined>(undefined);
  readonly orientation = input<"vertical" | "horizontal">("vertical");
  readonly layout = input<"vertical" | "horizontal" | undefined>(undefined);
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

  protected readonly effectiveLayout = computed(() => this.layout() ?? this.orientation());
  protected readonly resolvedError = computed(
    () => this.errorMessage() ?? (this.invalid() || this.touched() ? firstSignalFormError(this.errors()) : undefined),
  );
  protected readonly isInvalid = computed(() => this.invalid() || Boolean(this.resolvedError()));
  protected readonly describedBy = computed(() => {
    const ids: string[] = [];
    if (this.resolvedError()) ids.push(this.errorId);
    else if (this.successMessage()) ids.push(this.successId);
    if (this.hint()) ids.push(this.hintId);
    return ids.length > 0 ? ids.join(" ") : null;
  });

  protected select(opt: RadioOption, event?: Event): void {
    if (this.disabled() || this.readonly() || opt.disabled) {
      if (event?.target instanceof HTMLInputElement) {
        const currentVal = this.value();
        const inputs = this.groupEl()?.nativeElement.querySelectorAll<HTMLInputElement>('input[type="radio"]');
        inputs?.forEach((inp) => {
          inp.checked = inp.value === currentVal;
        });
      }
      return;
    }
    this.value.set(opt.value);
  }

  protected onFocusOut(event: FocusEvent): void {
    if (!this.groupEl()?.nativeElement.contains(event.relatedTarget as Node | null)) {
      this.blurred.emit();
      this.touch.emit();
    }
  }
}

/**
 * Rich selectable card options with embedded visual radio/checkbox indicators, roving tabindex & RTL arrow-key
 * navigation in single mode, invalid styling, and full ARIA attributes.
 */
@Component({
  selector: "fast-card-choice",
  imports: [FastIconComponent, FastCheckboxBoxComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (!hidden()) {
      <div
        #groupEl
        [attr.role]="multiple() ? 'group' : 'radiogroup'"
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.aria-labelledby]="ariaLabelledBy() ?? null"
        [attr.aria-describedby]="ariaDescribedBy() ?? null"
        [attr.aria-invalid]="invalid() ? 'true' : null"
        [attr.aria-required]="required() ? 'true' : null"
        (keydown)="onKeydown($event)"
        (focusout)="onFocusOut($event)"
        [attr.class]="gridClass()"
      >
        @for (opt of options(); track opt.value; let i = $index) {
          <button
            type="button"
            [attr.role]="multiple() ? 'checkbox' : 'radio'"
            [attr.tabindex]="isTabStop(opt.value, i) ? 0 : -1"
            [attr.aria-checked]="isSelected(opt.value)"
            [disabled]="disabled() || (opt.disabled ?? false)"
            [attr.data-selected]="isSelected(opt.value) ? '' : null"
            [attr.data-invalid]="invalid() ? '' : null"
            (click)="toggle(opt)"
            class="flex cursor-pointer items-start gap-3 rounded-lg border border-line bg-surface p-4 text-start transition-[border-color,background-color,box-shadow] hover:border-line-strong hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-48 data-invalid:border-error-solid data-selected:border-primary data-selected:bg-primary-pale data-selected:ring-1 data-selected:ring-primary"
          >
            @if (multiple()) {
              <fast-checkbox-box
                className="mt-0.5"
                [checked]="isSelected(opt.value)"
                [disabled]="disabled() || (opt.disabled ?? false)"
                [invalid]="invalid()"
              />
            } @else {
              <span
                aria-hidden="true"
                [attr.data-checked]="isSelected(opt.value) ? '' : null"
                class="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full border-2 border-line-strong bg-surface transition-colors data-checked:border-primary"
              >
                @if (isSelected(opt.value)) {
                  <span class="size-2 rounded-full bg-primary"></span>
                }
              </span>
            }
            @if (opt.icon) {
              <span aria-hidden="true" class="mt-0.5 inline-flex shrink-0 text-primary-text">
                <fast-icon [icon]="opt.icon" className="size-4.5" />
              </span>
            }
            <span class="min-w-0 flex-1">
              <span class="flex items-center justify-between gap-2">
                <span class="text-body-sm font-semibold text-fg">{{ opt.title }}</span>
                @if (opt.badge) {
                  <span class="rounded-pill bg-primary-light px-2 py-0.5 text-micro font-semibold text-primary-text">{{
                    opt.badge
                  }}</span>
                }
              </span>
              @if (opt.description) {
                <span class="mt-1 block text-caption text-fg-secondary">{{ opt.description }}</span>
              }
            </span>
          </button>
        }
      </div>
    }
  `,
})
export class FastCardChoiceComponent {
  private readonly theme = inject(FastUiThemeService);
  private readonly groupEl = viewChild<ElementRef<HTMLDivElement>>("groupEl");

  readonly options = input<readonly CardChoiceOption[]>([]);
  readonly value = model<string | string[]>("");
  readonly multiple = input(false, { transform: booleanAttribute });
  readonly columns = input<1 | 2 | 3>(1);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly ariaLabelledBy = input<string | undefined>(undefined, { alias: "aria-labelledby" });
  readonly ariaDescribedBy = input<string | undefined>(undefined, { alias: "aria-describedby" });
  readonly className = input<string>("");
  readonly blurred = output<void>();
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

  protected readonly gridClass = computed(() =>
    cn(
      "grid gap-3",
      this.columns() === 1
        ? "grid-cols-1"
        : this.columns() === 3
          ? "grid-cols-1 sm:grid-cols-3"
          : "grid-cols-1 sm:grid-cols-2",
      this.className(),
    ),
  );

  protected isSelected(val: string): boolean {
    const current = this.value();
    return Array.isArray(current) ? current.includes(val) : current === val;
  }

  protected isTabStop(val: string, index: number): boolean {
    if (this.multiple()) return true;
    const opts = this.options();
    const selIdx = opts.findIndex((o) => !o.disabled && this.isSelected(o.value));
    if (selIdx !== -1) return index === selIdx;
    const first = opts.findIndex((o) => !o.disabled);
    return index === (first === -1 ? 0 : first);
  }

  protected toggle(opt: CardChoiceOption): void {
    if (this.disabled() || this.readonly() || opt.disabled) return;
    if (this.multiple()) {
      const arr = Array.isArray(this.value()) ? (this.value() as string[]) : [];
      this.value.set(arr.includes(opt.value) ? arr.filter((v) => v !== opt.value) : [...arr, opt.value]);
    } else {
      this.value.set(opt.value);
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (this.disabled() || this.readonly() || this.multiple()) return;
    const buttons = Array.from(this.groupEl()?.nativeElement.querySelectorAll<HTMLElement>('[role="radio"]') ?? []);
    const idx = buttons.indexOf(event.target as HTMLElement);
    if (idx === -1) return;
    const forward: 1 | -1 = this.theme.direction() === "rtl" ? -1 : 1;
    let next = -1;
    if (event.key === "ArrowRight") next = moveFocusInList(buttons, idx, forward);
    else if (event.key === "ArrowLeft") next = moveFocusInList(buttons, idx, (forward * -1) as 1 | -1);
    else if (event.key === "ArrowDown") next = moveFocusInList(buttons, idx, 1);
    else if (event.key === "ArrowUp") next = moveFocusInList(buttons, idx, -1);
    else if (event.key === "Home") next = moveFocusInList(buttons, idx, "first");
    else if (event.key === "End") next = moveFocusInList(buttons, idx, "last");
    if (next !== -1) {
      event.preventDefault();
      const target = this.options()[next];
      if (target && !target.disabled) this.value.set(target.value);
    }
  }

  protected onFocusOut(event: FocusEvent): void {
    if (!this.groupEl()?.nativeElement.contains(event.relatedTarget as Node | null)) {
      this.blurred.emit();
      this.touch.emit();
    }
  }
}

/**
 * International E.164 phone field with portaled searchable country selector, preserved `pickedCode` on empty/clear,
 * RTL-safe `dir="ltr"` input order, `maxDigits` enforcement, and international paste splitting.
 */
@Component({
  selector: "fast-phone-field",
  imports: [OverlayModule, FastFieldFrameComponent, FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <fast-field-frame
      [label]="label()"
      [hideLabel]="hideLabel()"
      [hint]="hint()"
      [successMessage]="successMessage()"
      [errorMessage]="resolvedError()"
      [errors]="errors()"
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
      [className]="className()"
    >
      <div
        #boxEl
        cdkOverlayOrigin
        #origin="cdkOverlayOrigin"
        dir="ltr"
        [attr.data-invalid]="isInvalid() ? '' : null"
        [attr.data-disabled]="disabled() ? '' : null"
        [attr.class]="cn(controlClass(), 'gap-0 overflow-hidden p-0')"
        (focusout)="onBoxFocusOut($event)"
      >
        <button
          #countryBtn
          type="button"
          [disabled]="disabled()"
          [attr.aria-label]="
            activeCountry().code +
            ' ' +
            activeCountry().dialCode +
            ' — ' +
            labels().countryCode +
            ': ' +
            activeCountry().label
          "
          [attr.aria-expanded]="countryOpen()"
          aria-haspopup="listbox"
          (click)="toggleCountry()"
          class="inline-flex h-full shrink-0 cursor-pointer items-center gap-1.5 border-e border-line bg-surface px-2.5 text-body-sm font-medium text-fg outline-none hover:bg-subtle focus-visible:bg-primary-light disabled:cursor-not-allowed disabled:bg-subtle disabled:text-fg-secondary"
        >
          <span>{{ activeCountry().code }}</span>
          <span class="text-fg-secondary tabular-nums">{{ activeCountry().dialCode }}</span>
          <fast-icon [icon]="chevronDown" className="size-3.5 text-fg-tertiary" />
        </button>
        <input
          #digitsInput
          [attr.id]="controlId"
          [attr.name]="name() ?? null"
          type="tel"
          inputmode="numeric"
          autocomplete="tel-national"
          [attr.placeholder]="placeholder() ?? null"
          [attr.aria-label]="labels().phoneNumber"
          [attr.aria-invalid]="isInvalid() ? 'true' : null"
          [attr.aria-required]="required() ? 'true' : null"
          [attr.aria-describedby]="describedBy()"
          [disabled]="disabled()"
          [readOnly]="readonly()"
          [value]="parts().digits"
          (input)="onDigitsInput($event)"
          (paste)="onPaste($event)"
          [attr.class]="cn(fieldInput, 'px-3 tabular-nums')"
        />

        <ng-template
          cdkConnectedOverlay
          [cdkConnectedOverlayOrigin]="origin"
          [cdkConnectedOverlayOpen]="countryOpen() && !disabled() && !readonly()"
          [cdkConnectedOverlayPositions]="positions"
          [cdkConnectedOverlayViewportMargin]="8"
          [cdkConnectedOverlayPush]="true"
          [cdkConnectedOverlayDisableClose]="true"
          (detach)="closeCountry(false)"
          (overlayOutsideClick)="onOutsideClick($event)"
          (overlayKeydown)="onOverlayKeydown($event)"
        >
          <div [attr.class]="cn(popup.popup, 'w-72 p-1.5')" role="dialog" [attr.aria-label]="labels().countryCode">
            <div class="mb-1.5 flex items-center gap-1.5 rounded-sm border border-line bg-surface px-2 py-1">
              <fast-icon [icon]="searchIcon" className="size-3.5 text-fg-tertiary" />
              <input
                #searchEl
                type="text"
                [attr.aria-label]="labels().countryCode"
                [value]="countryQuery()"
                (input)="onCountryQueryInput($event)"
                (keydown.escape)="closeCountry(true)"
                class="min-w-0 flex-1 bg-transparent text-caption text-fg outline-none placeholder:text-fg-tertiary"
                placeholder="Search country..."
              />
            </div>
            <div role="listbox" class="max-h-56 overflow-y-auto">
              @if (filteredCountries().length === 0) {
                <div class="px-2 py-1.5 text-body-sm text-fg-secondary">
                  {{ labels().noMatches ?? "No matches" }}
                </div>
              } @else {
                @for (c of filteredCountries(); track c.code) {
                  <button
                    type="button"
                    role="option"
                    [attr.aria-selected]="activeCountry().code === c.code"
                    (click)="pickCountry(c)"
                    [attr.class]="cn(popup.item, 'w-full text-start')"
                  >
                    <span [attr.class]="popup.indicator">
                      @if (activeCountry().code === c.code) {
                        <fast-icon [icon]="checkIcon" className="size-4" />
                      }
                    </span>
                    <span class="min-w-0 flex-1 truncate">{{ c.label }}</span>
                    <span class="shrink-0 text-caption text-fg-secondary tabular-nums">{{ c.dialCode }}</span>
                  </button>
                }
              }
            </div>
          </div>
        </ng-template>
      </div>
    </fast-field-frame>
  `,
})
export class FastPhoneFieldComponent {
  private readonly ids = inject(FastIdService);
  protected readonly cn = cn;
  protected readonly popup = popup;
  protected readonly fieldInput = fieldInput;
  protected readonly chevronDown = ChevronDown;
  protected readonly checkIcon = Check;
  protected readonly searchIcon = Search;
  protected readonly positions = DROPDOWN_POSITIONS;

  private readonly uid = this.ids.next("fast-ph");
  protected readonly controlId = this.uid;
  protected readonly errorId = `${this.uid}-err`;
  protected readonly hintId = `${this.uid}-hint`;

  private readonly boxEl = viewChild<ElementRef<HTMLDivElement>>("boxEl");
  private readonly countryBtn = viewChild<ElementRef<HTMLButtonElement>>("countryBtn");
  private readonly searchEl = viewChild<ElementRef<HTMLInputElement>>("searchEl");
  private readonly digitsInput = viewChild<ElementRef<HTMLInputElement>>("digitsInput");

  protected readonly countryOpen = signal(false);
  protected readonly countryQuery = signal("");
  private readonly pickedCode = signal<string | null>(null);

  protected onCountryQueryInput(event: Event): void {
    this.countryQuery.set((event.target as HTMLInputElement).value);
  }

  readonly value = model<string>("");
  readonly countries = input<readonly PhoneCountry[]>([
    { code: "US", dialCode: "+1", label: "United States" },
    { code: "CA", dialCode: "+1", label: "Canada" },
    { code: "GB", dialCode: "+44", label: "United Kingdom" },
    { code: "IN", dialCode: "+91", label: "India" },
    { code: "IL", dialCode: "+972", label: "Israel" },
    { code: "DE", dialCode: "+49", label: "Germany" },
  ]);
  readonly defaultCountry = input<string>("+1");
  readonly maxDigits = input<number>(13);
  readonly label = input<string | undefined>(undefined);
  readonly hideLabel = input(false, { transform: booleanAttribute });
  readonly name = input<string | undefined>(undefined);
  readonly placeholder = input<string | undefined>(undefined);
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly errorMessage = input<string | undefined>(undefined);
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
  readonly labels = input<PhoneFieldLabels>({
    countryCode: "Country calling code",
    phoneNumber: "Phone number",
    noMatches: "No matches",
  });
  readonly className = input<string>("");
  readonly blurred = output<void>();
  /** Angular 22 Signal Forms `FormValueControl` touch signal emitted on blur. */
  readonly touch = output<void>();

  protected readonly resolvedError = computed(
    () => this.errorMessage() ?? (this.invalid() || this.touched() ? firstSignalFormError(this.errors()) : undefined),
  );
  protected readonly isInvalid = computed(() => this.invalid() || Boolean(this.resolvedError()));
  protected readonly controlClass = computed(() => fieldControl({ size: this.size() }));
  protected readonly dialCodes = computed(() => this.countries().map((c) => c.dialCode));
  protected readonly parts = computed(() => splitPhone(this.value(), this.dialCodes()));

  protected readonly activeCountry = computed<PhoneCountry>(() => {
    const list = this.countries();
    const picked = this.pickedCode();
    if (picked) {
      const byCode = list.find((c) => c.code === picked);
      if (byCode) return byCode;
    }
    const dial = this.parts().dialCode || this.defaultCountry();
    return (
      list.find((c) => c.dialCode === dial) ??
      list.find((c) => c.code === dial) ??
      list[0] ?? { code: "US", dialCode: "+1", label: "United States" }
    );
  });

  protected readonly filteredCountries = computed(() => {
    const q = this.countryQuery().trim().toLowerCase();
    if (!q) return this.countries();
    return this.countries().filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.dialCode.includes(q) ||
        (c.searchText?.toLowerCase().includes(q) ?? false),
    );
  });

  protected readonly describedBy = computed(() => {
    const ids: string[] = [];
    if (this.resolvedError()) ids.push(this.errorId);
    if (this.hint()) ids.push(this.hintId);
    return ids.length > 0 ? ids.join(" ") : null;
  });

  protected toggleCountry(): void {
    if (this.disabled() || this.readonly()) return;
    const next = !this.countryOpen();
    this.countryQuery.set("");
    this.countryOpen.set(next);
    if (next) focusSoon(() => this.searchEl()?.nativeElement);
  }

  protected closeCountry(restore = false): void {
    this.countryOpen.set(false);
    this.countryQuery.set("");
    if (restore) restoreFocus(this.countryBtn()?.nativeElement);
  }

  protected onOutsideClick(event: MouseEvent): void {
    if (this.boxEl()?.nativeElement.contains(event.target as Node)) return;
    this.closeCountry(false);
    this.blurred.emit();
    this.touch.emit();
  }

  protected onOverlayKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape") {
      event.preventDefault();
      this.closeCountry(true);
    }
  }

  protected pickCountry(country: PhoneCountry): void {
    this.pickedCode.set(country.code);
    const digits = this.parts().digits;
    this.value.set(digits ? joinPhone(country.dialCode, digits) : "");
    this.closeCountry(false);
    focusSoon(() => this.digitsInput()?.nativeElement);
  }

  protected onDigitsInput(event: Event): void {
    if (this.readonly()) {
      (event.target as HTMLInputElement).value = this.parts().digits;
      return;
    }
    const inputEl = event.target as HTMLInputElement;
    const digits = inputEl.value.replace(/\D/g, "").slice(0, this.maxDigits());
    if (inputEl.value !== digits) inputEl.value = digits;
    const country = this.activeCountry();
    this.pickedCode.set(country.code);
    this.value.set(digits ? joinPhone(country.dialCode, digits) : "");
  }

  protected onPaste(event: ClipboardEvent): void {
    if (this.disabled() || this.readonly()) {
      event.preventDefault();
      return;
    }
    const pasted = event.clipboardData?.getData("text") ?? "";
    const intl = readInternationalPhone(pasted, this.dialCodes());
    if (intl) {
      event.preventDefault();
      const matched = this.countries().find((c) => c.dialCode === intl.dialCode);
      if (matched) this.pickedCode.set(matched.code);
      const digits = intl.digits.slice(0, this.maxDigits());
      this.value.set(digits ? joinPhone(intl.dialCode, digits) : "");
    }
  }

  protected onBoxFocusOut(event: FocusEvent): void {
    if (this.countryOpen()) return;
    if (!this.boxEl()?.nativeElement.contains(event.relatedTarget as Node | null)) {
      this.blurred.emit();
      this.touch.emit();
    }
  }
}
