import { OverlayModule } from "@angular/cdk/overlay";
import { NgTemplateOutlet } from "@angular/common";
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
  type TemplateRef,
} from "@angular/core";
import {
  ɵIconCheck as Check,
  ɵIconChevronDown as ChevronDown,
  ɵIconChevronRight as ChevronRight,
  ɵIconFile as FileIcon,
  ɵIconUploadCloud as UploadCloud,
  ɵIconX as X,
} from "@primecoderin/fast-ui-angular/core";
import { addFiles, type FileUploadRejection, type FileUploadRejectionReason } from "./helpers/add-files";
import { formatFileSize } from "./helpers/file-size";
import { applyMention, findMention, type ActiveMention } from "./helpers/mention-text";
import { FastIconComponent, FastIdService } from "@primecoderin/fast-ui-angular/core";
import { FastUiThemeService } from "@primecoderin/fast-ui-angular/core";
import { cn, type SignalFormDisabledReason, type SignalFormValidationError } from "@primecoderin/fast-ui-angular/core";
import {
  fieldChip,
  fieldChipRemove,
  fieldChipsBox,
  fieldControl,
  fieldInput,
} from "@primecoderin/fast-ui-angular/core";
import type { FieldSize } from "@primecoderin/fast-ui-angular/core";
import { focusSoon, restoreFocus } from "@primecoderin/fast-ui-angular/core";
import { DROPDOWN_POSITIONS } from "@primecoderin/fast-ui-angular/core";
import { popup } from "@primecoderin/fast-ui-angular/core";
import { FastButtonComponent } from "@primecoderin/fast-ui-angular/core";

export type { FileUploadRejection, FileUploadRejectionReason } from "./helpers/add-files";

export interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean | undefined;
}

export interface MultiSelectLabels {
  empty: string;
  removeItem: string | ((label: string) => string);
  results?: ((count: number) => string) | undefined;
}

export interface TagsInputLabels {
  removeTag: string | ((tag: string) => string);
}

export interface TreeSelectOption {
  value: string;
  label: string;
  disabled?: boolean | undefined;
  children?: readonly TreeSelectOption[] | undefined;
}

export interface CascaderOption {
  value: string;
  label: string;
  disabled?: boolean | undefined;
  children?: readonly CascaderOption[] | undefined;
}

export interface CascaderLabels {
  empty: string;
  choose?: string | undefined;
  column?: ((level: number) => string) | undefined;
}

export interface FileUploadStatus {
  progress?: number | undefined;
  error?: string | undefined;
}

export interface FileUploadLabels {
  dropzone: string;
  browse: string;
  remove: string | ((fileName: string) => string);
}

export interface MentionSuggestion {
  id: string;
  label: string;
  subtitle?: string | undefined;
  description?: string | undefined;
}

/**
 * Filterable single-choice combobox portaled via CDK Overlay with Arrow/Home/End/Enter/Escape keyboard nav,
 * start-edge checkmark indicator, click-outside & blur dismissal, select-on-focus, and live result count.
 */
@Component({
  selector: "fast-combobox",
  imports: [OverlayModule, NgTemplateOutlet, FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (!hidden()) {
      <div class="contents">
        <div
          #boxEl
          cdkOverlayOrigin
          #origin="cdkOverlayOrigin"
          data-slot="trigger"
          [attr.data-invalid]="invalid() ? '' : null"
          [attr.data-disabled]="disabled() ? '' : null"
          [attr.data-popup-open]="isOpen() ? '' : null"
          [attr.class]="
            cn(
              fieldControl({ size: size() }),
              'data-popup-open:border-primary-active',
              globalSlots()?.trigger,
              slotClasses().trigger,
              className()
            )
          "
        >
          <input
            #inputEl
            type="text"
            role="combobox"
            autocomplete="off"
            [attr.id]="id() ?? null"
            [attr.aria-expanded]="isOpen()"
            [attr.aria-controls]="isOpen() ? listboxId : null"
            [attr.aria-activedescendant]="isOpen() && highlighted() >= 0 ? optId(highlighted()) : null"
            [attr.aria-autocomplete]="'list'"
            [attr.aria-invalid]="invalid() ? 'true' : null"
            [attr.aria-required]="required() ? 'true' : null"
            [attr.aria-label]="ariaLabel() ?? null"
            [attr.aria-labelledby]="ariaLabelledBy() ?? null"
            [attr.aria-describedby]="ariaDescribedBy() ?? null"
            [attr.placeholder]="placeholder() ?? null"
            [disabled]="disabled()"
            [readOnly]="readonly()"
            [value]="query() !== null ? query()! : selectedLabel()"
            (focus)="onFocus($event)"
            (input)="onInput($event)"
            (keydown)="onKeydown($event)"
            (blur)="onBlur($event)"
            [attr.class]="fieldInput"
          />
          <button
            type="button"
            tabindex="-1"
            aria-hidden="true"
            [disabled]="disabled() || readonly()"
            (mousedown)="$event.preventDefault()"
            (click)="toggle()"
            class="-me-1 inline-flex w-6 shrink-0 cursor-pointer items-center justify-center self-stretch text-fg-secondary disabled:cursor-not-allowed"
          >
            <fast-icon [icon]="chevronDown" className="size-3.5" />
          </button>
        </div>
        @if (resultsLabel() && isOpen()) {
          <span role="status" class="sr-only">{{ resultsLabel()!(filtered().length) }}</span>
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
          (detach)="close()"
          (overlayOutsideClick)="onOutsideClick($event)"
          (overlayKeydown)="onOverlayKeydown($event)"
        >
          <div
            #popupEl
            data-slot="popup"
            role="listbox"
            [attr.id]="listboxId"
            [attr.aria-label]="ariaLabel() ?? placeholder() ?? 'Options'"
            [attr.class]="cn(popup.popup, 'w-full', globalSlots()?.popup, slotClasses().popup)"
          >
            @if (filtered().length === 0) {
              <div class="px-2 py-1.5 text-body-sm text-fg-secondary">{{ emptyText() }}</div>
            } @else {
              @for (opt of filtered(); track opt.value; let i = $index) {
                <button
                  type="button"
                  data-slot="option"
                  role="option"
                  tabindex="-1"
                  [attr.id]="optId(i)"
                  [attr.aria-selected]="value() === opt.value"
                  [attr.aria-disabled]="opt.disabled ? 'true' : null"
                  [attr.data-highlighted]="highlighted() === i ? '' : null"
                  [attr.data-disabled]="opt.disabled ? '' : null"
                  (mousedown)="$event.preventDefault()"
                  (mouseenter)="!opt.disabled && highlighted.set(i)"
                  (click)="pick(opt)"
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
            }
          </div>
        </ng-template>
      </div>
    }
  `,
})
export class FastComboboxComponent {
  private readonly theme = inject(FastUiThemeService);
  protected readonly cn = cn;
  protected readonly popup = popup;
  protected readonly fieldControl = fieldControl;
  protected readonly fieldInput = fieldInput;
  protected readonly chevronDown = ChevronDown;
  protected readonly checkIcon = Check;
  protected readonly positions = DROPDOWN_POSITIONS;
  protected readonly listboxId = inject(FastIdService).next("fast-cb-lb");
  protected readonly globalSlots = computed(() => this.theme.defaults().slotClasses?.combobox);

  private readonly boxEl = viewChild<ElementRef<HTMLDivElement>>("boxEl");
  private readonly inputEl = viewChild<ElementRef<HTMLInputElement>>("inputEl");
  private readonly popupEl = viewChild<ElementRef<HTMLDivElement>>("popupEl");

  protected readonly open = signal(false);
  protected readonly query = signal<string | null>(null);
  protected readonly highlighted = signal(0);
  protected readonly panelMinWidth = signal(180);

  readonly value = model<string>("");
  readonly options = input<readonly ComboboxOption[]>([]);
  readonly placeholder = input<string | undefined>(undefined);
  readonly emptyText = input<string>("No matches");
  readonly resultsLabel = input<((count: number) => string) | undefined>(undefined);
  readonly size = input<FieldSize>("medium");
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly id = input<string | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly ariaLabelledBy = input<string | undefined>(undefined, { alias: "aria-labelledby" });
  readonly ariaDescribedBy = input<string | undefined>(undefined, { alias: "aria-describedby" });
  /** Optional custom template for rendering each option (`let-opt let-selected="selected"`). */
  readonly optionTemplate = input<TemplateRef<{ $implicit: ComboboxOption; selected: boolean }> | undefined>(undefined);
  /** Optional slot-level Tailwind class overrides (`trigger`, `popup`, `option`). */
  readonly slotClasses = input<Partial<Record<"trigger" | "popup" | "option", string>>>({});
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

  protected readonly isOpen = computed(() => this.open() && !this.disabled() && !this.readonly());
  protected readonly selectedLabel = computed(() => this.options().find((o) => o.value === this.value())?.label ?? "");
  protected readonly filtered = computed(() => {
    const q = (this.query() ?? "").trim().toLowerCase();
    if (!q) return this.options();
    return this.options().filter((o) => o.label.toLowerCase().includes(q));
  });

  protected optId(index: number): string {
    return `${this.listboxId}-o-${index}`;
  }

  private openPopup(): void {
    if (this.disabled() || this.readonly()) return;
    const width = this.boxEl()?.nativeElement.getBoundingClientRect().width;
    if (width && width > 0) this.panelMinWidth.set(Math.round(width));
    const list = this.filtered();
    const sel = list.findIndex((o) => o.value === this.value() && !o.disabled);
    const first = list.findIndex((o) => !o.disabled);
    this.highlighted.set(sel !== -1 ? sel : first);
    this.open.set(true);
  }

  protected toggle(): void {
    if (this.disabled() || this.readonly()) return;
    if (this.open()) this.close();
    else {
      this.openPopup();
      this.inputEl()?.nativeElement.focus();
    }
  }

  protected onFocus(event: FocusEvent): void {
    if (this.disabled() || this.readonly()) return;
    (event.target as HTMLInputElement).select();
    this.openPopup();
  }

  protected onInput(event: Event): void {
    if (this.disabled() || this.readonly()) {
      (event.target as HTMLInputElement).value = this.selectedLabel();
      return;
    }
    this.query.set((event.target as HTMLInputElement).value);
    if (!this.open()) this.openPopup();
    const first = this.filtered().findIndex((o) => !o.disabled);
    this.highlighted.set(first);
  }

  protected onOverlayKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape") {
      event.preventDefault();
      this.close();
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (this.disabled() || this.readonly()) return;
    const list = this.filtered();
    if (event.key === "Escape") {
      event.preventDefault();
      this.close();
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!this.open()) this.openPopup();
      else this.stepHighlight(1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!this.open()) this.openPopup();
      else this.stepHighlight(-1);
    } else if (event.key === "Home" && this.open()) {
      event.preventDefault();
      this.highlighted.set(list.findIndex((o) => !o.disabled));
    } else if (event.key === "End" && this.open()) {
      event.preventDefault();
      for (let i = list.length - 1; i >= 0; i--) {
        if (!list[i]!.disabled) {
          this.highlighted.set(i);
          break;
        }
      }
    } else if (event.key === "Enter" && this.open()) {
      const target = list[this.highlighted()];
      if (target && !target.disabled) {
        event.preventDefault();
        this.pick(target);
      }
    }
  }

  private stepHighlight(delta: 1 | -1): void {
    const list = this.filtered();
    if (list.length === 0) return;
    const start = this.highlighted();
    for (let s = 1; s <= list.length; s++) {
      const idx = (start + s * delta + list.length) % list.length;
      if (!list[idx]!.disabled) {
        this.highlighted.set(idx);
        return;
      }
    }
  }

  protected pick(opt: ComboboxOption): void {
    if (opt.disabled) return;
    this.value.set(opt.value);
    this.close();
  }

  protected close(): void {
    this.open.set(false);
    this.query.set(null);
  }

  protected onBlur(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (this.popupEl()?.nativeElement.contains(next)) return;
    this.close();
    this.blurred.emit();
    this.touch.emit();
  }

  protected onOutsideClick(event: MouseEvent): void {
    const target = event.target as Node;
    if (this.boxEl()?.nativeElement.contains(target)) return;
    const wasOpen = this.open();
    this.close();
    if (wasOpen && document.activeElement !== this.inputEl()?.nativeElement) {
      this.blurred.emit();
      this.touch.emit();
    }
  }
}

/** Free-text input with portaled suggestion popup, Arrow/Enter/Escape navigation, and blur/outside-click dismissal. */
@Component({
  selector: "fast-autocomplete",
  imports: [OverlayModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (!hidden()) {
      <div class="contents">
        <div
          #boxEl
          cdkOverlayOrigin
          #origin="cdkOverlayOrigin"
          [attr.data-invalid]="invalid() ? '' : null"
          [attr.data-disabled]="disabled() ? '' : null"
          [attr.class]="cn(fieldControl({ size: size() }), className())"
        >
          <input
            #inputEl
            type="text"
            role="combobox"
            autocomplete="off"
            [attr.id]="id() ?? null"
            [attr.aria-expanded]="showPopup()"
            [attr.aria-controls]="showPopup() ? listboxId : null"
            [attr.aria-activedescendant]="showPopup() && highlighted() >= 0 ? optId(highlighted()) : null"
            aria-autocomplete="list"
            [attr.aria-invalid]="invalid() ? 'true' : null"
            [attr.aria-required]="required() ? 'true' : null"
            [attr.aria-label]="ariaLabel() ?? null"
            [attr.aria-labelledby]="ariaLabelledBy() ?? null"
            [attr.aria-describedby]="ariaDescribedBy() ?? null"
            [attr.placeholder]="placeholder() ?? null"
            [disabled]="disabled()"
            [readOnly]="readonly()"
            [value]="value()"
            (focus)="openPopup()"
            (input)="onInput($event)"
            (keydown)="onKeydown($event)"
            (blur)="onBlur($event)"
            [attr.class]="fieldInput"
          />
        </div>

        <ng-template
          cdkConnectedOverlay
          [cdkConnectedOverlayOrigin]="origin"
          [cdkConnectedOverlayOpen]="showPopup()"
          [cdkConnectedOverlayPositions]="positions"
          [cdkConnectedOverlayMinWidth]="panelMinWidth()"
          [cdkConnectedOverlayViewportMargin]="8"
          [cdkConnectedOverlayPush]="true"
          [cdkConnectedOverlayDisableClose]="true"
          (detach)="open.set(false)"
          (overlayOutsideClick)="onOutsideClick($event)"
          (overlayKeydown)="onOverlayKeydown($event)"
        >
          <div
            #popupEl
            role="listbox"
            [attr.id]="listboxId"
            [attr.aria-label]="ariaLabel() ?? placeholder() ?? 'Suggestions'"
            [attr.class]="cn(popup.popup, 'w-full')"
          >
            @if (filtered().length === 0 && noMatchesLabel()) {
              <div class="px-2 py-1.5 text-body-sm text-fg-secondary">{{ noMatchesLabel() }}</div>
            } @else {
              @for (item of filtered(); track item; let i = $index) {
                <button
                  type="button"
                  role="option"
                  tabindex="-1"
                  [attr.id]="optId(i)"
                  [attr.aria-selected]="highlighted() === i"
                  [attr.data-highlighted]="highlighted() === i ? '' : null"
                  (mousedown)="$event.preventDefault()"
                  (mouseenter)="highlighted.set(i)"
                  (click)="pick(item)"
                  [attr.class]="cn(popup.item, 'w-full text-start')"
                >
                  {{ item }}
                </button>
              }
            }
          </div>
        </ng-template>
      </div>
    }
  `,
})
export class FastAutocompleteComponent {
  protected readonly cn = cn;
  protected readonly popup = popup;
  protected readonly fieldControl = fieldControl;
  protected readonly fieldInput = fieldInput;
  protected readonly positions = DROPDOWN_POSITIONS;
  protected readonly listboxId = inject(FastIdService).next("fast-ac-lb");

  private readonly boxEl = viewChild<ElementRef<HTMLDivElement>>("boxEl");
  private readonly inputEl = viewChild<ElementRef<HTMLInputElement>>("inputEl");
  private readonly popupEl = viewChild<ElementRef<HTMLDivElement>>("popupEl");
  protected readonly open = signal(false);
  protected readonly highlighted = signal(-1);
  protected readonly panelMinWidth = signal(180);

  readonly value = model<string>("");
  readonly suggestions = input<readonly string[]>([]);
  readonly placeholder = input<string | undefined>(undefined);
  readonly noMatchesLabel = input<string | undefined>(undefined);
  readonly size = input<FieldSize>("medium");
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly id = input<string | undefined>(undefined);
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

  protected readonly filtered = computed(() => {
    const q = this.value().trim().toLowerCase();
    return this.suggestions().filter((s) => !q || s.toLowerCase().includes(q));
  });

  protected readonly showPopup = computed(
    () =>
      this.open() &&
      !this.disabled() &&
      !this.readonly() &&
      (this.filtered().length > 0 || Boolean(this.noMatchesLabel())),
  );

  protected optId(index: number): string {
    return `${this.listboxId}-o-${index}`;
  }

  protected openPopup(): void {
    if (this.disabled() || this.readonly()) return;
    const width = this.boxEl()?.nativeElement.getBoundingClientRect().width;
    if (width && width > 0) this.panelMinWidth.set(Math.round(width));
    this.open.set(true);
  }

  protected onInput(event: Event): void {
    if (this.disabled() || this.readonly()) {
      (event.target as HTMLInputElement).value = this.value();
      return;
    }
    this.value.set((event.target as HTMLInputElement).value);
    this.highlighted.set(0);
    this.openPopup();
  }

  protected onOverlayKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape") {
      event.preventDefault();
      this.open.set(false);
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (this.disabled() || this.readonly()) return;
    const list = this.filtered();
    if (event.key === "Escape") {
      event.preventDefault();
      this.open.set(false);
    } else if (event.key === "ArrowDown" && list.length > 0) {
      event.preventDefault();
      if (!this.open()) this.openPopup();
      this.highlighted.set((this.highlighted() + 1) % list.length);
    } else if (event.key === "ArrowUp" && list.length > 0) {
      event.preventDefault();
      if (!this.open()) this.openPopup();
      this.highlighted.set((this.highlighted() - 1 + list.length) % list.length);
    } else if (event.key === "Enter" && this.open() && this.highlighted() >= 0) {
      const target = list[this.highlighted()];
      if (target !== undefined) {
        event.preventDefault();
        this.pick(target);
      }
    }
  }

  protected pick(item: string): void {
    if (this.disabled() || this.readonly()) return;
    this.value.set(item);
    this.open.set(false);
    this.highlighted.set(-1);
  }

  protected onBlur(event: FocusEvent): void {
    if (this.popupEl()?.nativeElement.contains(event.relatedTarget as Node | null)) return;
    this.open.set(false);
    this.blurred.emit();
    this.touch.emit();
  }

  protected onOutsideClick(event: MouseEvent): void {
    if (this.boxEl()?.nativeElement.contains(event.target as Node)) return;
    const wasOpen = this.open();
    this.open.set(false);
    if (wasOpen && document.activeElement !== this.inputEl()?.nativeElement) {
      this.blurred.emit();
      this.touch.emit();
    }
  }
}

/**
 * Multi-value dropdown portaled via CDK Overlay displaying removable chips, Backspace-to-remove-last-chip,
 * `role="combobox"` + Arrow/Enter/Escape keyboard nav, start-edge checkmarks, and click-outside dismissal.
 */
@Component({
  selector: "fast-multi-select",
  imports: [OverlayModule, NgTemplateOutlet, FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (!hidden()) {
      <div class="contents">
        <div
          #boxEl
          cdkOverlayOrigin
          #origin="cdkOverlayOrigin"
          data-slot="trigger"
          [attr.data-invalid]="invalid() ? '' : null"
          [attr.data-disabled]="disabled() ? '' : null"
          [attr.class]="
            cn(
              fieldControl({ size: size() }),
              fieldChipsBox,
              globalSlots()?.trigger,
              slotClasses().trigger,
              className()
            )
          "
          (click)="focusInput()"
        >
          @for (val of value(); track val) {
            <span [attr.data-disabled]="disabled() ? '' : null" [attr.class]="fieldChip">
              <span class="min-w-0 truncate">{{ labelFor(val) }}</span>
              @if (!readonly()) {
                <button
                  type="button"
                  [disabled]="disabled()"
                  [attr.aria-label]="removeLabelFor(labelFor(val))"
                  (click)="$event.stopPropagation(); remove(val)"
                  [attr.class]="fieldChipRemove"
                >
                  <fast-icon [icon]="closeIcon" className="size-3" />
                </button>
              }
            </span>
          }
          <input
            #inputEl
            type="text"
            role="combobox"
            autocomplete="off"
            [attr.id]="id() ?? null"
            [attr.aria-expanded]="isOpen()"
            [attr.aria-controls]="isOpen() ? listboxId : null"
            [attr.aria-activedescendant]="isOpen() && highlighted() >= 0 ? optId(highlighted()) : null"
            aria-autocomplete="list"
            [attr.aria-invalid]="invalid() ? 'true' : null"
            [attr.aria-required]="required() ? 'true' : null"
            [disabled]="disabled()"
            [readOnly]="readonly()"
            [attr.placeholder]="value().length === 0 ? (placeholder() ?? '') : ''"
            [attr.aria-label]="ariaLabelledBy() ? null : (ariaLabel() ?? placeholder() ?? 'Filter options')"
            [attr.aria-labelledby]="ariaLabelledBy() ?? null"
            [attr.aria-describedby]="ariaDescribedBy() ?? null"
            [value]="query()"
            (focus)="openPopup()"
            (input)="onInput($event)"
            (keydown)="onKeydown($event)"
            (blur)="onBlur($event)"
            [attr.class]="cn(fieldInput, 'min-w-20 flex-1 self-auto')"
          />
        </div>
        @if (labels().results && isOpen()) {
          <span role="status" class="sr-only">{{ labels().results!(filtered().length) }}</span>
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
          (detach)="open.set(false)"
          (overlayOutsideClick)="onOutsideClick($event)"
          (overlayKeydown)="onOverlayKeydown($event)"
        >
          <div
            #popupEl
            data-slot="popup"
            role="listbox"
            aria-multiselectable="true"
            [attr.id]="listboxId"
            [attr.aria-label]="ariaLabel() ?? placeholder() ?? 'Options'"
            [attr.class]="cn(popup.popup, 'w-full', globalSlots()?.popup, slotClasses().popup)"
          >
            @if (filtered().length === 0) {
              <div class="px-2 py-1.5 text-body-sm text-fg-secondary">{{ labels().empty }}</div>
            } @else {
              @for (opt of filtered(); track opt.value; let i = $index) {
                <button
                  type="button"
                  data-slot="option"
                  role="option"
                  tabindex="-1"
                  [attr.id]="optId(i)"
                  [attr.aria-selected]="value().includes(opt.value)"
                  [attr.aria-disabled]="opt.disabled ? 'true' : null"
                  [attr.data-highlighted]="highlighted() === i ? '' : null"
                  [attr.data-disabled]="opt.disabled ? '' : null"
                  (mousedown)="$event.preventDefault()"
                  (mouseenter)="!opt.disabled && highlighted.set(i)"
                  (click)="toggle(opt)"
                  [attr.class]="cn(popup.item, 'w-full text-start', globalSlots()?.option, slotClasses().option)"
                >
                  <span [attr.class]="popup.indicator">
                    @if (value().includes(opt.value)) {
                      <fast-icon [icon]="checkIcon" className="size-4" />
                    }
                  </span>
                  @if (optionTemplate()) {
                    <span class="min-w-0 flex-1">
                      <ng-container
                        [ngTemplateOutlet]="optionTemplate()!"
                        [ngTemplateOutletContext]="{ $implicit: opt, selected: value().includes(opt.value) }"
                      />
                    </span>
                  } @else {
                    <span class="min-w-0 flex-1 truncate">{{ opt.label }}</span>
                  }
                </button>
              }
            }
          </div>
        </ng-template>
      </div>
    }
  `,
})
export class FastMultiSelectComponent {
  private readonly theme = inject(FastUiThemeService);
  protected readonly cn = cn;
  protected readonly popup = popup;
  protected readonly fieldControl = fieldControl;
  protected readonly fieldInput = fieldInput;
  protected readonly fieldChip = fieldChip;
  protected readonly fieldChipRemove = fieldChipRemove;
  protected readonly fieldChipsBox = fieldChipsBox;
  protected readonly closeIcon = X;
  protected readonly checkIcon = Check;
  protected readonly positions = DROPDOWN_POSITIONS;
  protected readonly listboxId = inject(FastIdService).next("fast-ms-lb");
  protected readonly globalSlots = computed(() => this.theme.defaults().slotClasses?.multiSelect);

  private readonly boxEl = viewChild<ElementRef<HTMLDivElement>>("boxEl");
  private readonly inputEl = viewChild<ElementRef<HTMLInputElement>>("inputEl");
  private readonly popupEl = viewChild<ElementRef<HTMLDivElement>>("popupEl");

  protected readonly open = signal(false);
  protected readonly query = signal("");
  protected readonly highlighted = signal(0);
  protected readonly panelMinWidth = signal(180);

  readonly value = model<string[]>([]);
  readonly options = input<readonly ComboboxOption[]>([]);
  readonly placeholder = input<string | undefined>(undefined);
  readonly labels = input<MultiSelectLabels>({ empty: "No matches", removeItem: "Remove" });
  readonly size = input<FieldSize>("medium");
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly id = input<string | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly ariaLabelledBy = input<string | undefined>(undefined, { alias: "aria-labelledby" });
  readonly ariaDescribedBy = input<string | undefined>(undefined, { alias: "aria-describedby" });
  /** Optional custom template for rendering each option (`let-opt let-selected="selected"`). */
  readonly optionTemplate = input<TemplateRef<{ $implicit: ComboboxOption; selected: boolean }> | undefined>(undefined);
  /** Optional slot-level Tailwind class overrides (`trigger`, `popup`, `option`). */
  readonly slotClasses = input<Partial<Record<"trigger" | "popup" | "option", string>>>({});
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

  protected readonly isOpen = computed(() => this.open() && !this.disabled() && !this.readonly());
  protected readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    return this.options().filter((o) => !q || o.label.toLowerCase().includes(q));
  });

  protected optId(index: number): string {
    return `${this.listboxId}-o-${index}`;
  }

  protected labelFor(val: string): string {
    return this.options().find((o) => o.value === val)?.label ?? val;
  }

  protected removeLabelFor(label: string): string {
    const rm = this.labels().removeItem;
    return typeof rm === "function" ? rm(label) : `${rm} ${label}`;
  }

  protected focusInput(): void {
    if (!this.disabled()) this.inputEl()?.nativeElement.focus();
  }

  protected openPopup(): void {
    if (this.disabled() || this.readonly()) return;
    const width = this.boxEl()?.nativeElement.getBoundingClientRect().width;
    if (width && width > 0) this.panelMinWidth.set(Math.round(width));
    this.highlighted.set(this.filtered().findIndex((o) => !o.disabled));
    this.open.set(true);
  }

  protected onInput(event: Event): void {
    if (this.disabled() || this.readonly()) {
      (event.target as HTMLInputElement).value = "";
      return;
    }
    this.query.set((event.target as HTMLInputElement).value);
    if (!this.open()) this.openPopup();
    this.highlighted.set(this.filtered().findIndex((o) => !o.disabled));
  }

  protected onOverlayKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape") {
      event.preventDefault();
      this.open.set(false);
      this.query.set("");
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (this.disabled() || this.readonly()) return;
    const list = this.filtered();
    if (event.key === "Escape") {
      event.preventDefault();
      this.open.set(false);
      this.query.set("");
      return;
    }
    if (event.key === "Backspace" && this.query() === "" && this.value().length > 0) {
      this.value.set(this.value().slice(0, -1));
      return;
    }
    if (event.key === "ArrowDown" && list.length > 0) {
      event.preventDefault();
      if (!this.open()) this.openPopup();
      else this.stepHighlight(1);
    } else if (event.key === "ArrowUp" && list.length > 0) {
      event.preventDefault();
      if (!this.open()) this.openPopup();
      else this.stepHighlight(-1);
    } else if (event.key === "Enter" && this.open()) {
      const target = list[this.highlighted()];
      if (target && !target.disabled) {
        event.preventDefault();
        this.toggle(target);
      }
    }
  }

  private stepHighlight(delta: 1 | -1): void {
    const list = this.filtered();
    const start = this.highlighted();
    for (let s = 1; s <= list.length; s++) {
      const idx = (start + s * delta + list.length) % list.length;
      if (!list[idx]!.disabled) {
        this.highlighted.set(idx);
        return;
      }
    }
  }

  protected toggle(opt: ComboboxOption): void {
    if (opt.disabled || this.disabled() || this.readonly()) return;
    const current = this.value();
    this.value.set(current.includes(opt.value) ? current.filter((v) => v !== opt.value) : [...current, opt.value]);
    this.query.set("");
  }

  protected remove(val: string): void {
    if (this.disabled() || this.readonly()) return;
    this.value.set(this.value().filter((v) => v !== val));
    this.focusInput();
  }

  protected onBlur(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (this.boxEl()?.nativeElement.contains(next) || this.popupEl()?.nativeElement.contains(next)) return;
    this.open.set(false);
    this.query.set("");
    this.blurred.emit();
    this.touch.emit();
  }

  protected onOutsideClick(event: MouseEvent): void {
    if (this.boxEl()?.nativeElement.contains(event.target as Node)) return;
    const wasOpen = this.open();
    this.open.set(false);
    this.query.set("");
    if (wasOpen && document.activeElement !== this.inputEl()?.nativeElement) {
      this.blurred.emit();
      this.touch.emit();
    }
  }
}

/**
 * Free-form chip/tag input with multi-separator paste splitting, CJK IME guard, commit-on-blur,
 * form-friendly empty Enter passthrough, Backspace deletion, and `isValidTag` support.
 */
@Component({
  selector: "fast-tags-input",
  imports: [FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (!hidden()) {
      <div
        #boxEl
        [attr.data-invalid]="invalid() ? '' : null"
        [attr.data-disabled]="disabled() ? '' : null"
        [attr.class]="cn(fieldControl({ size: size() }), fieldChipsBox, className())"
        (click)="focusInput()"
      >
        @for (tag of value(); track tag + $index; let i = $index) {
          <span [attr.data-disabled]="disabled() ? '' : null" [attr.class]="fieldChip">
            <span class="min-w-0 truncate">{{ tag }}</span>
            @if (!readonly()) {
              <button
                type="button"
                [disabled]="disabled()"
                [attr.aria-label]="removeLabelFor(tag)"
                (click)="$event.stopPropagation(); removeAt(i)"
                [attr.class]="fieldChipRemove"
              >
                <fast-icon [icon]="closeIcon" className="size-3" />
              </button>
            }
          </span>
        }
        <input
          #inputEl
          type="text"
          autocomplete="off"
          [attr.id]="id() ?? null"
          [disabled]="disabled()"
          [readOnly]="readonly()"
          [attr.placeholder]="value().length === 0 ? (placeholder() ?? '') : ''"
          [attr.aria-label]="ariaLabelledBy() ? null : (ariaLabel() ?? placeholder() ?? 'Add tags')"
          [attr.aria-labelledby]="ariaLabelledBy() ?? null"
          [attr.aria-describedby]="ariaDescribedBy() ?? null"
          [attr.aria-invalid]="invalid() ? 'true' : null"
          [attr.aria-required]="required() ? 'true' : null"
          [value]="draft()"
          (input)="onDraftInput($event)"
          (keydown)="onKeydown($event)"
          (paste)="onPaste($event)"
          (blur)="onBlur()"
          [attr.class]="cn(fieldInput, 'min-w-20 flex-1 self-auto')"
        />
      </div>
    }
  `,
})
export class FastTagsInputComponent {
  protected readonly cn = cn;
  protected readonly fieldControl = fieldControl;
  protected readonly fieldInput = fieldInput;
  protected readonly fieldChip = fieldChip;
  protected readonly fieldChipRemove = fieldChipRemove;
  protected readonly fieldChipsBox = fieldChipsBox;
  protected readonly closeIcon = X;
  protected readonly draft = signal("");

  protected onDraftInput(event: Event): void {
    if (this.disabled() || this.readonly()) {
      (event.target as HTMLInputElement).value = "";
      return;
    }
    this.draft.set((event.target as HTMLInputElement).value);
  }

  private readonly inputEl = viewChild<ElementRef<HTMLInputElement>>("inputEl");

  readonly value = model<string[]>([]);
  readonly placeholder = input<string | undefined>(undefined);
  readonly maxTags = input<number | undefined>(undefined);
  readonly allowDuplicates = input(false, { transform: booleanAttribute });
  readonly separators = input<readonly string[]>([","]);
  readonly isValidTag = input<((tag: string) => boolean) | undefined>(undefined);
  readonly labels = input<TagsInputLabels>({ removeTag: "Remove" });
  readonly size = input<FieldSize>("medium");
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly id = input<string | undefined>(undefined);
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

  protected removeLabelFor(tag: string): string {
    const rm = this.labels().removeTag;
    return typeof rm === "function" ? rm(tag) : `${rm} ${tag}`;
  }

  protected focusInput(): void {
    if (!this.disabled()) this.inputEl()?.nativeElement.focus();
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (this.disabled() || this.readonly()) return;
    if (event.isComposing || event.keyCode === 229) return;
    if (event.key === "Enter") {
      if (this.draft().trim() !== "") {
        event.preventDefault();
        this.commitMany([this.draft()]);
      }
    } else if (this.separators().includes(event.key)) {
      event.preventDefault();
      this.commitMany([this.draft()]);
    } else if (event.key === "Backspace" && this.draft() === "" && this.value().length > 0) {
      this.value.set(this.value().slice(0, -1));
    }
  }

  protected onPaste(event: ClipboardEvent): void {
    if (this.disabled() || this.readonly()) {
      event.preventDefault();
      return;
    }
    const text = event.clipboardData?.getData("text") ?? "";
    const seps = this.separators();
    if (!seps.some((s) => text.includes(s)) && !text.includes("\n")) return;
    event.preventDefault();
    const pattern = new RegExp(`[${seps.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("")}\\r\\n]+`);
    this.commitMany(text.split(pattern));
  }

  protected onBlur(): void {
    if (!this.disabled() && !this.readonly() && this.draft().trim() !== "") {
      this.commitMany([this.draft()]);
    }
    this.blurred.emit();
    this.touch.emit();
  }

  protected removeAt(index: number): void {
    if (this.disabled() || this.readonly()) return;
    this.value.set(this.value().filter((_, i) => i !== index));
    this.focusInput();
  }

  private commitMany(rawList: string[]): void {
    const next = [...this.value()];
    const max = this.maxTags();
    const validator = this.isValidTag();
    for (const raw of rawList) {
      const text = raw.trim();
      if (!text) continue;
      if (max !== undefined && next.length >= max) break;
      if (validator && !validator(text)) continue;
      if (!this.allowDuplicates() && next.includes(text)) continue;
      next.push(text);
    }
    this.value.set(next);
    this.draft.set("");
  }
}

/**
 * Portaled searchable hierarchical tree selector with keyboard navigation, RTL-flipped chevrons,
 * accessible expand/collapse buttons, click-outside & Escape close, and empty-state display.
 */
@Component({
  selector: "fast-tree-select",
  imports: [OverlayModule, NgTemplateOutlet, FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (!hidden()) {
      <div class="contents">
        <button
          #triggerBtn
          cdkOverlayOrigin
          #origin="cdkOverlayOrigin"
          type="button"
          data-slot="trigger"
          [attr.id]="id() ?? null"
          [disabled]="disabled()"
          [attr.aria-label]="
            ariaLabelledBy() ? null : ariaLabel() ? ariaLabel() + ': ' + (selectedLabel() || placeholder() || '') : null
          "
          [attr.aria-labelledby]="ariaLabelledBy() ? ariaLabelledBy() + ' ' + valueId : null"
          [attr.aria-describedby]="ariaDescribedBy() ?? null"
          [attr.aria-invalid]="invalid() ? 'true' : null"
          [attr.aria-required]="required() ? 'true' : null"
          [attr.aria-expanded]="isOpen()"
          aria-haspopup="listbox"
          [attr.data-popup-open]="isOpen() ? '' : null"
          [attr.data-invalid]="invalid() ? '' : null"
          [attr.data-disabled]="disabled() ? '' : null"
          (click)="toggle()"
          (blur)="onTriggerBlur()"
          [attr.class]="
            cn(
              fieldControl({ size: size() }),
              'cursor-pointer justify-between data-popup-open:border-primary-active',
              slotClasses().trigger,
              className()
            )
          "
        >
          <span
            [attr.id]="valueId"
            [attr.class]="cn('min-w-0 flex-1 truncate text-start', !selectedLabel() && 'text-fg-tertiary')"
          >
            {{ selectedLabel() || placeholder() || "" }}
          </span>
          <fast-icon [icon]="chevronDown" className="size-3.5 shrink-0 text-fg-secondary" />
        </button>

        <ng-template
          cdkConnectedOverlay
          [cdkConnectedOverlayOrigin]="origin"
          [cdkConnectedOverlayOpen]="isOpen()"
          [cdkConnectedOverlayPositions]="positions"
          [cdkConnectedOverlayMinWidth]="panelMinWidth()"
          [cdkConnectedOverlayViewportMargin]="8"
          [cdkConnectedOverlayPush]="true"
          [cdkConnectedOverlayDisableClose]="true"
          (detach)="open.set(false)"
          (overlayOutsideClick)="onOutsideClick($event)"
          (overlayKeydown)="onOverlayKeydown($event)"
        >
          <div
            #popupEl
            data-slot="popup"
            role="dialog"
            [attr.aria-label]="ariaLabel() ?? placeholder() ?? 'Tree options'"
            [attr.class]="cn(popup.popup, 'w-full p-1.5', slotClasses().popup)"
            (keydown)="onPopupKeydown($event)"
          >
            <input
              #searchEl
              type="text"
              role="combobox"
              autocomplete="off"
              [attr.aria-expanded]="true"
              [attr.aria-controls]="listboxId"
              [attr.aria-activedescendant]="
                highlighted() >= 0 && flattened()[highlighted()] ? optId(highlighted()) : null
              "
              [attr.aria-label]="'Filter ' + (ariaLabel() ?? 'options')"
              placeholder="Filter..."
              [value]="query()"
              (input)="onQueryInput($event)"
              class="mb-1.5 w-full rounded-sm border border-line bg-surface px-2 py-1 text-caption text-fg outline-none placeholder:text-fg-tertiary focus:border-primary-active"
            />
            <div
              [attr.id]="listboxId"
              role="listbox"
              [attr.aria-label]="ariaLabel() ?? 'Options'"
              class="max-h-60 overflow-y-auto"
            >
              @if (flattened().length === 0) {
                <div class="px-2 py-1.5 text-body-sm text-fg-secondary">{{ emptyText() }}</div>
              } @else {
                @for (node of flattened(); track node.option.value; let i = $index) {
                  <div class="flex items-center" [style.paddingInlineStart.px]="node.depth * 16">
                    @if (node.hasChildren) {
                      <button
                        type="button"
                        [attr.aria-label]="
                          (isExpanded(node.option.value) ? 'Collapse ' : 'Expand ') + node.option.label
                        "
                        [attr.aria-expanded]="isExpanded(node.option.value)"
                        (click)="toggleExpand(node.option.value)"
                        class="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-fg-tertiary hover:bg-subtle focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
                      >
                        <fast-icon
                          [icon]="isExpanded(node.option.value) ? chevronDown : chevronRight"
                          [className]="cn('size-3.5', !isExpanded(node.option.value) && 'rtl:rotate-180')"
                        />
                      </button>
                    } @else {
                      <span class="inline-block w-6 shrink-0"></span>
                    }
                    <button
                      type="button"
                      data-slot="option"
                      role="option"
                      [attr.id]="optId(i)"
                      [disabled]="node.option.disabled ?? false"
                      [attr.aria-disabled]="node.option.disabled ? 'true' : null"
                      [attr.aria-selected]="value() === node.option.value"
                      [attr.data-highlighted]="highlighted() === i ? '' : null"
                      [attr.data-disabled]="node.option.disabled ? '' : null"
                      (mouseenter)="!node.option.disabled && highlighted.set(i)"
                      (click)="choose(node.option)"
                      [attr.class]="cn(popup.item, 'flex-1 text-start', slotClasses().option)"
                    >
                      <span [attr.class]="popup.indicator">
                        @if (value() === node.option.value) {
                          <fast-icon [icon]="checkIcon" className="size-4" />
                        }
                      </span>
                      @if (optionTemplate()) {
                        <span class="min-w-0 flex-1">
                          <ng-container
                            [ngTemplateOutlet]="optionTemplate()!"
                            [ngTemplateOutletContext]="{
                              $implicit: node.option,
                              selected: value() === node.option.value,
                            }"
                          />
                        </span>
                      } @else {
                        <span class="min-w-0 flex-1 truncate">{{ node.option.label }}</span>
                      }
                    </button>
                  </div>
                }
              }
            </div>
          </div>
        </ng-template>
      </div>
    }
  `,
})
export class FastTreeSelectComponent {
  private readonly ids = inject(FastIdService);
  protected readonly valueId = this.ids.next("fast-ts-val");
  protected readonly listboxId = this.ids.next("fast-ts-lb");
  protected readonly cn = cn;
  protected readonly popup = popup;
  protected readonly fieldControl = fieldControl;
  protected readonly chevronDown = ChevronDown;
  protected readonly chevronRight = ChevronRight;
  protected readonly checkIcon = Check;
  protected readonly positions = DROPDOWN_POSITIONS;

  private readonly triggerBtn = viewChild<ElementRef<HTMLButtonElement>>("triggerBtn");
  private readonly searchEl = viewChild<ElementRef<HTMLInputElement>>("searchEl");

  protected readonly open = signal(false);
  protected readonly expanded = signal<string[]>([]);
  protected readonly query = signal("");
  protected readonly highlighted = signal(0);
  protected readonly panelMinWidth = signal(220);

  protected onQueryInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  readonly value = model<string>("");
  readonly options = input<readonly TreeSelectOption[]>([]);
  readonly placeholder = input<string | undefined>(undefined);
  readonly emptyText = input<string>("No matches");
  readonly size = input<FieldSize>("medium");
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly id = input<string | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly ariaLabelledBy = input<string | undefined>(undefined, { alias: "aria-labelledby" });
  readonly ariaDescribedBy = input<string | undefined>(undefined, { alias: "aria-describedby" });
  /** Optional custom template for rendering each option (`let-opt let-selected="selected"`). */
  readonly optionTemplate = input<TemplateRef<{ $implicit: TreeSelectOption; selected: boolean }> | undefined>(
    undefined,
  );
  /** Optional slot-level Tailwind class overrides (`trigger`, `popup`, `option`). */
  readonly slotClasses = input<Partial<Record<"trigger" | "popup" | "option", string>>>({});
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

  protected readonly isOpen = computed(() => this.open() && !this.disabled() && !this.readonly());

  protected readonly selectedLabel = computed(() => {
    const target = this.value();
    const walk = (nodes: readonly TreeSelectOption[]): string => {
      for (const n of nodes) {
        if (n.value === target) return n.label;
        if (n.children) {
          const found = walk(n.children);
          if (found) return found;
        }
      }
      return "";
    };
    return walk(this.options());
  });

  protected readonly flattened = computed(() => {
    const q = this.query().trim().toLowerCase();
    const exp = this.expanded();
    const out: { option: TreeSelectOption; depth: number; hasChildren: boolean }[] = [];

    const matchesBranch = (node: TreeSelectOption): boolean => {
      if (node.label.toLowerCase().includes(q)) return true;
      return Boolean(node.children?.some(matchesBranch));
    };

    const walk = (nodes: readonly TreeSelectOption[], depth: number) => {
      for (const option of nodes) {
        if (q && !matchesBranch(option)) continue;
        const hasChildren = Boolean(option.children && option.children.length > 0);
        out.push({ option, depth, hasChildren });
        if (hasChildren && (q !== "" || exp.includes(option.value))) {
          walk(option.children!, depth + 1);
        }
      }
    };
    walk(this.options(), 0);
    return out;
  });

  protected isExpanded(val: string): boolean {
    return this.query().trim() !== "" || this.expanded().includes(val);
  }

  protected toggleExpand(val: string): void {
    const cur = this.expanded();
    this.expanded.set(cur.includes(val) ? cur.filter((v) => v !== val) : [...cur, val]);
  }

  protected toggle(): void {
    if (this.open()) this.close(false);
    else {
      const width = this.triggerBtn()?.nativeElement.getBoundingClientRect().width;
      if (width && width > 0) this.panelMinWidth.set(Math.round(width));
      this.query.set("");
      this.highlighted.set(0);
      this.open.set(true);
      focusSoon(() => this.searchEl()?.nativeElement);
    }
  }

  protected close(restore = false): void {
    if (!this.open()) return;
    this.open.set(false);
    this.query.set("");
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

  protected optId(index: number): string {
    return `${this.listboxId}-o-${index}`;
  }

  protected onPopupKeydown(event: KeyboardEvent): void {
    const list = this.flattened();
    if (list.length === 0) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const delta = event.key === "ArrowDown" ? 1 : -1;
      const start = this.highlighted();
      for (let step = 1; step <= list.length; step++) {
        const idx = (start + step * delta + list.length) % list.length;
        if (!list[idx]!.option.disabled) {
          this.highlighted.set(idx);
          return;
        }
      }
    } else if (event.key === "Enter") {
      const target = list[this.highlighted()];
      if (target && !target.option.disabled) {
        event.preventDefault();
        this.choose(target.option);
      }
    }
  }

  protected choose(opt: TreeSelectOption): void {
    if (opt.disabled) return;
    this.value.set(opt.value);
    this.close(true);
  }
}

/**
 * Portaled multi-column cascading selector with full RTL-aware keyboard navigation (ArrowUp/Down/Left/Right,
 * Home/End, Enter, Escape), scrollable columns, proper ARIA dialog/listbox/option roles, and synced active path.
 */
@Component({
  selector: "fast-cascader",
  imports: [OverlayModule, NgTemplateOutlet, FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (!hidden()) {
      <div class="contents">
        <button
          #triggerBtn
          cdkOverlayOrigin
          #origin="cdkOverlayOrigin"
          type="button"
          data-slot="trigger"
          [attr.id]="id() ?? null"
          [disabled]="disabled()"
          [attr.aria-label]="
            ariaLabelledBy() ? null : ariaLabel() ? ariaLabel() + ': ' + (displayPath() || placeholder() || '') : null
          "
          [attr.aria-labelledby]="ariaLabelledBy() ? ariaLabelledBy() + ' ' + valueId : null"
          [attr.aria-describedby]="ariaDescribedBy() ?? null"
          [attr.aria-invalid]="invalid() ? 'true' : null"
          [attr.aria-required]="required() ? 'true' : null"
          [attr.aria-expanded]="isOpen()"
          aria-haspopup="dialog"
          [attr.data-popup-open]="isOpen() ? '' : null"
          [attr.data-invalid]="invalid() ? '' : null"
          [attr.data-disabled]="disabled() ? '' : null"
          (click)="toggle()"
          (blur)="onTriggerBlur()"
          [attr.class]="
            cn(
              fieldControl({ size: size() }),
              'cursor-pointer justify-between data-popup-open:border-primary-active',
              slotClasses().trigger,
              className()
            )
          "
        >
          <span
            [attr.id]="valueId"
            [attr.class]="cn('min-w-0 flex-1 truncate text-start', displayPath() === '' && 'text-fg-tertiary')"
          >
            {{ displayPath() || placeholder() || "" }}
          </span>
          <fast-icon [icon]="chevronDown" className="size-3.5 shrink-0 text-fg-secondary" />
        </button>

        <ng-template
          cdkConnectedOverlay
          [cdkConnectedOverlayOrigin]="origin"
          [cdkConnectedOverlayOpen]="isOpen()"
          [cdkConnectedOverlayPositions]="positions"
          [cdkConnectedOverlayViewportMargin]="8"
          [cdkConnectedOverlayPush]="true"
          [cdkConnectedOverlayDisableClose]="true"
          (detach)="open.set(false)"
          (overlayOutsideClick)="onOutsideClick($event)"
          (overlayKeydown)="onOverlayKeydown($event)"
        >
          <div
            #popupEl
            data-slot="popup"
            role="dialog"
            [attr.aria-label]="labels().choose ?? ariaLabel() ?? 'Choose path'"
            [attr.class]="cn(popup.popup, 'flex divide-x divide-line overflow-hidden p-0', slotClasses().popup)"
            (keydown)="onPanelKeydown($event)"
          >
            @if (options().length === 0) {
              <div class="px-3 py-2 text-body-sm text-fg-secondary">{{ labels().empty }}</div>
            } @else {
              @for (col of columns(); track $index; let level = $index) {
                <div
                  role="listbox"
                  [attr.aria-label]="columnLabel(level)"
                  class="max-h-64 min-w-44 overflow-y-auto p-1.5"
                >
                  @for (opt of col; track opt.value; let rowIdx = $index) {
                    <button
                      type="button"
                      data-slot="option"
                      role="option"
                      [attr.data-level]="level"
                      [attr.data-row]="rowIdx"
                      [disabled]="opt.disabled ?? false"
                      [attr.aria-disabled]="opt.disabled ? 'true' : null"
                      [attr.aria-selected]="effectivePath()[level] === opt.value"
                      [attr.data-highlighted]="effectivePath()[level] === opt.value ? '' : null"
                      [attr.data-disabled]="opt.disabled ? '' : null"
                      (click)="selectAt(level, opt)"
                      [attr.class]="
                        cn(
                          popup.item,
                          'w-full justify-between text-start',
                          effectivePath()[level] === opt.value && 'font-medium',
                          slotClasses().option
                        )
                      "
                    >
                      @if (optionTemplate()) {
                        <span class="min-w-0 flex-1">
                          <ng-container
                            [ngTemplateOutlet]="optionTemplate()!"
                            [ngTemplateOutletContext]="{
                              $implicit: opt,
                              selected: effectivePath()[level] === opt.value,
                            }"
                          />
                        </span>
                      } @else {
                        <span class="truncate">{{ opt.label }}</span>
                      }
                      @if (opt.children && opt.children.length > 0) {
                        <fast-icon [icon]="chevronRight" className="size-3.5 text-fg-tertiary rtl:rotate-180" />
                      }
                    </button>
                  }
                </div>
              }
            }
          </div>
        </ng-template>
      </div>
    }
  `,
})
export class FastCascaderComponent {
  protected readonly valueId = inject(FastIdService).next("fast-cas-val");
  private readonly theme = inject(FastUiThemeService);
  protected readonly cn = cn;
  protected readonly popup = popup;
  protected readonly fieldControl = fieldControl;
  protected readonly chevronDown = ChevronDown;
  protected readonly chevronRight = ChevronRight;
  protected readonly positions = DROPDOWN_POSITIONS;

  private readonly triggerBtn = viewChild<ElementRef<HTMLButtonElement>>("triggerBtn");
  private readonly popupEl = viewChild<ElementRef<HTMLDivElement>>("popupEl");

  protected readonly open = signal(false);
  protected readonly activePath = signal<string[]>([]);

  readonly value = model<string[]>([]);
  readonly options = input<readonly CascaderOption[]>([]);
  readonly placeholder = input<string | undefined>(undefined);
  readonly separator = input<string>(" / ");
  readonly labels = input<CascaderLabels>({ empty: "No options" });
  readonly size = input<FieldSize>("medium");
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly id = input<string | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly ariaLabelledBy = input<string | undefined>(undefined, { alias: "aria-labelledby" });
  readonly ariaDescribedBy = input<string | undefined>(undefined, { alias: "aria-describedby" });
  /** Optional custom template for rendering each option (`let-opt let-selected="selected"`). */
  readonly optionTemplate = input<TemplateRef<{ $implicit: CascaderOption; selected: boolean }> | undefined>(undefined);
  /** Optional slot-level Tailwind class overrides (`trigger`, `popup`, `option`). */
  readonly slotClasses = input<Partial<Record<"trigger" | "popup" | "option", string>>>({});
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

  protected readonly isOpen = computed(() => this.open() && !this.disabled() && !this.readonly());
  protected readonly effectivePath = computed(() => (this.activePath().length > 0 ? this.activePath() : this.value()));

  protected readonly columns = computed<readonly (readonly CascaderOption[])[]>(() => {
    const cols: (readonly CascaderOption[])[] = [this.options()];
    const path = this.effectivePath();
    let current = this.options();
    for (const seg of path) {
      const found = current.find((o) => o.value === seg);
      if (found?.children && found.children.length > 0) {
        cols.push(found.children);
        current = found.children;
      } else {
        break;
      }
    }
    return cols;
  });

  protected readonly displayPath = computed(() => {
    const names: string[] = [];
    let current = this.options();
    for (const seg of this.value()) {
      const found = current.find((o) => o.value === seg);
      if (!found) break;
      names.push(found.label);
      current = found.children ?? [];
    }
    return names.join(this.separator());
  });

  protected columnLabel(level: number): string {
    const fn = this.labels().column;
    return fn ? fn(level + 1) : `Level ${level + 1}`;
  }

  protected toggle(): void {
    if (this.open()) this.close(false);
    else {
      this.activePath.set([...this.value()]);
      this.open.set(true);
      focusSoon(() => this.popupEl()?.nativeElement.querySelector<HTMLElement>('[role="option"]:not(:disabled)'));
    }
  }

  protected close(restore = false): void {
    if (!this.open()) return;
    this.open.set(false);
    this.activePath.set([]);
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

  protected onPanelKeydown(event: KeyboardEvent): void {
    const btn = (event.target as HTMLElement | null)?.closest<HTMLElement>('[role="option"]');
    if (!btn) return;
    const level = Number(btn.dataset["level"] ?? 0);
    const row = Number(btn.dataset["row"] ?? 0);
    const col = this.columns()[level] ?? [];
    const drillInKey = this.theme.direction() === "rtl" ? "ArrowLeft" : "ArrowRight";
    const drillOutKey = this.theme.direction() === "rtl" ? "ArrowRight" : "ArrowLeft";

    const focusCell = (lvl: number, idx: number) => {
      focusSoon(() =>
        this.popupEl()?.nativeElement.querySelector<HTMLElement>(`[data-level="${lvl}"][data-row="${idx}"]`),
      );
    };

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const delta = event.key === "ArrowDown" ? 1 : -1;
      for (let step = 1; step <= col.length; step++) {
        const nextIdx = (row + step * delta + col.length) % col.length;
        if (!col[nextIdx]!.disabled) {
          focusCell(level, nextIdx);
          return;
        }
      }
    } else if (event.key === "Home") {
      event.preventDefault();
      const first = col.findIndex((o) => !o.disabled);
      if (first !== -1) focusCell(level, first);
    } else if (event.key === "End") {
      event.preventDefault();
      for (let i = col.length - 1; i >= 0; i--) {
        if (!col[i]!.disabled) {
          focusCell(level, i);
          return;
        }
      }
    } else if (event.key === drillInKey) {
      const opt = col[row];
      if (opt && !opt.disabled && opt.children && opt.children.length > 0) {
        event.preventDefault();
        this.activePath.set([...this.effectivePath().slice(0, level), opt.value]);
        const firstEnabled = opt.children.findIndex((c) => !c.disabled);
        focusCell(level + 1, firstEnabled === -1 ? 0 : firstEnabled);
      }
    } else if (event.key === drillOutKey && level > 0) {
      event.preventDefault();
      const parentVal = this.effectivePath()[level - 1];
      const parentCol = this.columns()[level - 1] ?? [];
      const parentRow = Math.max(
        0,
        parentCol.findIndex((o) => o.value === parentVal),
      );
      this.activePath.set(this.effectivePath().slice(0, level));
      focusCell(level - 1, parentRow);
    }
  }

  protected selectAt(level: number, opt: CascaderOption): void {
    if (opt.disabled) return;
    const next = [...this.effectivePath().slice(0, level), opt.value];
    this.activePath.set(next);
    if (!opt.children || opt.children.length === 0) {
      this.value.set(next);
      this.close(true);
    }
  }
}

/**
 * Drag-and-drop and click-to-browse file uploader backed by `addFiles` (deduplication + single-file drop clamping),
 * visible focusable Browse button, child-safe `dragleave`, per-file upload progress/error status, and focus restore.
 */
@Component({
  selector: "fast-file-upload",
  imports: [FastIconComponent, FastButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (!hidden()) {
      <div #rootEl [attr.class]="cn('flex flex-col gap-3', className())">
        <div
          role="group"
          [attr.aria-label]="ariaLabel() ?? labels().dropzone"
          [attr.aria-labelledby]="ariaLabelledBy() ?? null"
          [attr.aria-describedby]="ariaDescribedBy() ?? null"
          [attr.aria-invalid]="invalid() ? 'true' : null"
          [attr.data-dragging]="dragging() ? '' : null"
          [attr.data-invalid]="invalid() ? '' : null"
          [attr.data-disabled]="disabled() ? '' : null"
          (dragover)="onDragOver($event)"
          (dragleave)="onDragLeave($event)"
          (drop)="onDrop($event)"
          class="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-line-strong bg-surface p-6 text-center transition-colors data-disabled:cursor-not-allowed data-disabled:bg-subtle data-disabled:opacity-60 data-dragging:border-primary data-dragging:bg-primary-light data-invalid:border-error-solid"
        >
          <input
            #fileInput
            type="file"
            class="hidden"
            [attr.id]="id() ?? null"
            [attr.name]="name() ?? null"
            [attr.accept]="accept() ?? null"
            [multiple]="multiple()"
            [disabled]="disabled() || readonly()"
            (change)="onFileInput($event)"
          />
          <fast-icon [icon]="uploadIcon" className="size-6 text-fg-tertiary" />
          <span class="text-body-sm font-medium text-fg">{{ labels().dropzone }}</span>
          @if (description()) {
            <span class="text-caption text-fg-secondary">{{ description() }}</span>
          }
          <fast-button
            #browseBtn
            variant="secondary"
            size="small"
            [disabled]="disabled() || readonly()"
            (clicked)="openFilePicker()"
          >
            {{ labels().browse }}
          </fast-button>
        </div>

        @if (files().length > 0) {
          <ul class="m-0 flex list-none flex-col gap-1.5 p-0">
            @for (file of files(); track file.name + file.size + file.lastModified + $index; let i = $index) {
              <li class="flex flex-col gap-1.5 rounded-md border border-line bg-surface px-3 py-2 text-body-sm">
                <div class="flex items-center justify-between gap-2">
                  <div class="flex min-w-0 items-center gap-2">
                    <fast-icon [icon]="fileIcon" className="size-4 shrink-0 text-fg-tertiary" />
                    <span class="truncate font-medium text-fg">{{ file.name }}</span>
                    <span class="shrink-0 text-caption text-fg-tertiary tabular-nums">
                      {{ formatFileSize(file.size, locale()) }}
                    </span>
                  </div>
                  @if (!readonly()) {
                    <fast-button
                      variant="subtle"
                      size="small"
                      [iconOnly]="true"
                      [disabled]="disabled()"
                      [aria-label]="removeLabelFor(file.name)"
                      [icon]="closeIcon"
                      (clicked)="removeAt(i)"
                    />
                  }
                </div>
                @if (statusFor(file); as st) {
                  @if (st.progress !== undefined && !st.error) {
                    <div
                      role="progressbar"
                      [attr.aria-valuenow]="st.progress"
                      aria-valuemin="0"
                      aria-valuemax="100"
                      class="h-1.5 w-full overflow-hidden rounded-pill bg-primary-light"
                    >
                      <div
                        class="h-full rounded-pill bg-primary transition-[width]"
                        [style.width.%]="st.progress"
                      ></div>
                    </div>
                  }
                  @if (st.error) {
                    <p role="alert" class="m-0 text-caption text-error-text">{{ st.error }}</p>
                  }
                }
              </li>
            }
          </ul>
        }
      </div>
    }
  `,
})
export class FastFileUploadComponent {
  protected readonly cn = cn;
  protected readonly formatFileSize = formatFileSize;
  protected readonly uploadIcon = UploadCloud;
  protected readonly fileIcon = FileIcon;
  protected readonly closeIcon = X;
  protected readonly dragging = signal(false);

  private readonly rootEl = viewChild<ElementRef<HTMLDivElement>>("rootEl");
  private readonly fileInput = viewChild<ElementRef<HTMLInputElement>>("fileInput");

  readonly files = model<File[]>([]);
  readonly accept = input<string | undefined>(undefined);
  readonly multiple = input(true, { transform: booleanAttribute });
  readonly maxSizeBytes = input<number | undefined>(undefined);
  readonly maxFiles = input<number | undefined>(undefined);
  readonly statuses = input<ReadonlyMap<File, FileUploadStatus> | undefined>(undefined);
  readonly description = input<string | undefined>(undefined);
  readonly locale = input<string | undefined>(undefined);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly id = input<string | undefined>(undefined);
  readonly name = input<string | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly ariaLabelledBy = input<string | undefined>(undefined, { alias: "aria-labelledby" });
  readonly ariaDescribedBy = input<string | undefined>(undefined, { alias: "aria-describedby" });
  readonly labels = input<FileUploadLabels>({
    dropzone: "Drop files here or click to upload",
    browse: "Browse files",
    remove: "Remove",
  });
  readonly className = input<string>("");

  readonly rejected = output<FileUploadRejection[]>();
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
  /** Angular 22 Signal Forms touch signal emitted on file change. */
  readonly touch = output<void>();

  protected statusFor(file: File): FileUploadStatus | undefined {
    return this.statuses()?.get(file);
  }

  protected removeLabelFor(name: string): string {
    const rm = this.labels().remove;
    return typeof rm === "function" ? rm(name) : `${rm} ${name}`;
  }

  protected openFilePicker(): void {
    if (!this.disabled() && !this.readonly()) this.fileInput()?.nativeElement.click();
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    if (!this.disabled() && !this.readonly()) this.dragging.set(true);
  }

  protected onDragLeave(event: DragEvent): void {
    const current = event.currentTarget as HTMLElement | null;
    if (current?.contains(event.relatedTarget as Node | null)) return;
    this.dragging.set(false);
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
    if (this.disabled() || this.readonly()) return;
    this.processFiles(Array.from(event.dataTransfer?.files ?? []));
  }

  protected onFileInput(event: Event): void {
    if (this.disabled() || this.readonly()) return;
    const inputEl = event.target as HTMLInputElement;
    this.processFiles(Array.from(inputEl.files ?? []));
    inputEl.value = "";
  }

  protected removeAt(index: number): void {
    if (this.disabled() || this.readonly()) return;
    this.files.set(this.files().filter((_, i) => i !== index));
    focusSoon(() => {
      const root = this.rootEl()?.nativeElement;
      if (!root) return null;
      const removeBtns = Array.from(root.querySelectorAll<HTMLElement>("ul button"));
      if (removeBtns.length > 0) return removeBtns[Math.min(index, removeBtns.length - 1)]!;
      return root.querySelector<HTMLElement>("button");
    });
  }

  private processFiles(incoming: File[]): void {
    const result = addFiles(this.files(), incoming, {
      accept: this.accept(),
      multiple: this.multiple(),
      maxSize: this.maxSizeBytes(),
      maxFiles: this.maxFiles(),
    });
    this.files.set(result.files);
    if (result.rejected.length > 0) this.rejected.emit(result.rejected);
    this.blurred.emit();
    this.touch.emit();
  }
}

/**
 * Caret-aware multi-line input with portaled `@mention` suggestion popover (never triggers on emails or deletes
 * trailing text), Arrow/Enter/Tab keyboard selection, Escape dismiss tracking, and blur dismissal.
 */
@Component({
  selector: "fast-mentions-input",
  imports: [OverlayModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (!hidden()) {
      <div class="contents">
        <textarea
          #textareaEl
          cdkOverlayOrigin
          #origin="cdkOverlayOrigin"
          role="combobox"
          [attr.aria-expanded]="showPopup()"
          [attr.id]="id() ?? null"
          [attr.rows]="rows()"
          [attr.placeholder]="placeholder() ?? null"
          [attr.aria-label]="ariaLabel() ?? null"
          [attr.aria-labelledby]="ariaLabelledBy() ?? null"
          [attr.aria-describedby]="ariaDescribedBy() ?? null"
          [attr.aria-invalid]="invalid() ? 'true' : null"
          [attr.aria-required]="required() ? 'true' : null"
          aria-autocomplete="list"
          [attr.aria-controls]="showPopup() ? listboxId : null"
          [attr.aria-activedescendant]="showPopup() && highlighted() >= 0 ? optId(highlighted()) : null"
          [attr.data-invalid]="invalid() ? '' : null"
          [attr.data-disabled]="disabled() ? '' : null"
          [disabled]="disabled()"
          [readOnly]="readonly()"
          [value]="value()"
          (input)="onInput($event)"
          (click)="syncMention()"
          (keyup)="onKeyup($event)"
          (keydown)="onKeydown($event)"
          (blur)="onBlur($event)"
          [attr.class]="
            cn(
              fieldControl({ size: size() }),
              'block min-h-19 resize-y py-2.5 placeholder:text-fg-tertiary',
              className()
            )
          "
        ></textarea>

        <ng-template
          cdkConnectedOverlay
          [cdkConnectedOverlayOrigin]="origin"
          [cdkConnectedOverlayOpen]="showPopup()"
          [cdkConnectedOverlayPositions]="positions"
          [cdkConnectedOverlayMinWidth]="panelMinWidth()"
          [cdkConnectedOverlayViewportMargin]="8"
          [cdkConnectedOverlayPush]="true"
          [cdkConnectedOverlayDisableClose]="true"
          (detach)="activeMention.set(null)"
          (overlayOutsideClick)="onOutsideClick($event)"
          (overlayKeydown)="onOverlayKeydown($event)"
        >
          <div
            #popupEl
            role="listbox"
            [attr.id]="listboxId"
            [attr.aria-label]="ariaLabel() ?? 'Mention suggestions'"
            [attr.class]="cn(popup.popup, 'w-full')"
          >
            @for (item of filtered(); track item.id; let i = $index) {
              <button
                type="button"
                role="option"
                tabindex="-1"
                [attr.id]="optId(i)"
                [attr.aria-selected]="highlighted() === i"
                [attr.data-highlighted]="highlighted() === i ? '' : null"
                (mousedown)="$event.preventDefault()"
                (mouseenter)="highlighted.set(i)"
                (click)="insertMention(item)"
                [attr.class]="cn(popup.item, 'w-full flex-col items-start gap-0 text-start')"
              >
                <span class="text-body-sm text-fg">{{ item.label }}</span>
                @if (item.description ?? item.subtitle) {
                  <span class="text-caption text-fg-secondary">{{ item.description ?? item.subtitle }}</span>
                }
              </button>
            }
          </div>
        </ng-template>
      </div>
    }
  `,
})
export class FastMentionsInputComponent {
  protected readonly cn = cn;
  protected readonly popup = popup;
  protected readonly fieldControl = fieldControl;
  protected readonly positions = DROPDOWN_POSITIONS;
  protected readonly listboxId = inject(FastIdService).next("fast-mn-lb");

  private readonly textareaEl = viewChild<ElementRef<HTMLTextAreaElement>>("textareaEl");
  private readonly popupEl = viewChild<ElementRef<HTMLDivElement>>("popupEl");

  protected readonly activeMention = signal<ActiveMention | null>(null);
  protected readonly highlighted = signal(0);
  protected readonly panelMinWidth = signal(220);
  private dismissedStart: number | null = null;

  readonly value = model<string>("");
  readonly suggestions = input<readonly MentionSuggestion[]>([]);
  readonly trigger = input<string>("@");
  readonly maxSuggestions = input<number>(6);
  readonly placeholder = input<string | undefined>(undefined);
  readonly rows = input<number>(4);
  readonly size = input<FieldSize>("medium");
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly id = input<string | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly ariaLabelledBy = input<string | undefined>(undefined, { alias: "aria-labelledby" });
  readonly ariaDescribedBy = input<string | undefined>(undefined, { alias: "aria-describedby" });
  readonly className = input<string>("");

  readonly mentioned = output<MentionSuggestion>();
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

  protected readonly filtered = computed(() => {
    const m = this.activeMention();
    if (!m) return [];
    const q = m.query.toLowerCase();
    return this.suggestions()
      .filter((s) => {
        if (!q) return true;
        const desc = (s.description ?? s.subtitle ?? "").toLowerCase();
        return s.label.toLowerCase().includes(q) || desc.includes(q);
      })
      .slice(0, this.maxSuggestions());
  });

  protected readonly showPopup = computed(
    () => !this.disabled() && !this.readonly() && this.activeMention() !== null && this.filtered().length > 0,
  );

  protected optId(index: number): string {
    return `${this.listboxId}-o-${index}`;
  }

  protected onInput(event: Event): void {
    if (this.disabled() || this.readonly()) {
      (event.target as HTMLTextAreaElement).value = this.value();
      return;
    }
    const el = event.target as HTMLTextAreaElement;
    this.value.set(el.value);
    this.syncMention(el);
  }

  protected onOverlayKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape") {
      event.preventDefault();
      this.dismissedStart = this.activeMention()?.start ?? null;
      this.activeMention.set(null);
    }
  }

  protected onKeyup(event: KeyboardEvent): void {
    if (event.key === "ArrowDown" || event.key === "ArrowUp" || event.key === "Enter" || event.key === "Escape") return;
    this.syncMention();
  }

  protected syncMention(el?: HTMLTextAreaElement): void {
    const target = el ?? this.textareaEl()?.nativeElement;
    if (!target) return;
    const width = target.getBoundingClientRect().width;
    if (width > 0) this.panelMinWidth.set(Math.round(width));
    const caret = target.selectionStart ?? target.value.length;
    const found = findMention(target.value, caret, this.trigger());
    if (!found) {
      this.dismissedStart = null;
      this.activeMention.set(null);
      return;
    }
    if (this.dismissedStart === found.start) {
      this.activeMention.set(null);
      return;
    }
    this.dismissedStart = null;
    this.activeMention.set(found);
    this.highlighted.set(0);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (!this.showPopup()) return;
    const list = this.filtered();
    if (event.key === "Escape") {
      event.preventDefault();
      this.dismissedStart = this.activeMention()?.start ?? null;
      this.activeMention.set(null);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      this.highlighted.set((this.highlighted() + 1) % list.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      this.highlighted.set((this.highlighted() - 1 + list.length) % list.length);
    } else if (event.key === "Enter" || event.key === "Tab") {
      const target = list[this.highlighted()];
      if (target) {
        event.preventDefault();
        this.insertMention(target);
      }
    }
  }

  protected insertMention(item: MentionSuggestion): void {
    if (this.disabled() || this.readonly()) return;
    const el = this.textareaEl()?.nativeElement;
    const mention = this.activeMention();
    if (!mention) return;
    const text = el?.value ?? this.value();
    const caret = el?.selectionStart ?? text.length;
    const applied = applyMention(text, mention, item.label, caret, this.trigger());
    this.value.set(applied.text);
    this.activeMention.set(null);
    this.dismissedStart = null;
    this.mentioned.emit(item);
    focusSoon(() => {
      if (el) {
        el.focus();
        try {
          el.setSelectionRange(applied.caret, applied.caret);
        } catch {
          // Ignore environments without setSelectionRange.
        }
      }
      return null;
    });
  }

  protected onBlur(event: FocusEvent): void {
    if (this.popupEl()?.nativeElement.contains(event.relatedTarget as Node | null)) return;
    this.activeMention.set(null);
    this.blurred.emit();
    this.touch.emit();
  }

  protected onOutsideClick(event: MouseEvent): void {
    if (this.textareaEl()?.nativeElement.contains(event.target as Node)) return;
    this.activeMention.set(null);
  }
}
