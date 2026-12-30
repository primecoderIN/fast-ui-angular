import { OverlayModule } from "@angular/cdk/overlay";
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from "@angular/core";
import { ɵIconMinus as Minus, ɵIconPlus as Plus, ɵIconStar as Star } from "@primecoderin/fast-ui-angular/core";
import { hexToHsv, hsvToHex, parseHex, type Hsv } from "./helpers/color-value";
import { formatEditableNumber, parseLocaleNumber } from "./helpers/parse-locale-number";
import { FastIconComponent, FastIdService } from "@primecoderin/fast-ui-angular/core";
import { FastUiThemeService } from "@primecoderin/fast-ui-angular/core";
import { cn, type SignalFormDisabledReason, type SignalFormValidationError } from "@primecoderin/fast-ui-angular/core";
import { fieldControl, fieldInput } from "@primecoderin/fast-ui-angular/core";
import type { FieldSize } from "@primecoderin/fast-ui-angular/core";
import { focusSoon, moveFocusInList, restoreFocus } from "@primecoderin/fast-ui-angular/core";
import { DROPDOWN_POSITIONS } from "@primecoderin/fast-ui-angular/core";
import { popup } from "@primecoderin/fast-ui-angular/core";

export interface NumberFieldLabels {
  increment: string;
  decrement: string;
}

export interface ColorPickerLabels {
  hue: string;
  hex: string;
  swatches: string;
  choose?: string | undefined;
  area?: string | undefined;
  areaValue?: ((saturation: number, brightness: number) => string) | undefined;
}

/**
 * Numeric input with blur-clamping (allows multi-digit entry freely while typing), `Intl.NumberFormat` display,
 * RTL-safe `dir="ltr"` input, `largeStep` (Shift+Arrow/PageUp/PageDown), `Home`/`End`, and accessible steppers.
 */
@Component({
  selector: "fast-number-field",
  imports: [FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (!hidden()) {
      <div
        [attr.data-invalid]="invalid() ? '' : null"
        [attr.data-disabled]="disabled() ? '' : null"
        [attr.class]="cn(controlClass(), 'gap-0 overflow-hidden p-0', className())"
      >
        <button
          type="button"
          [disabled]="disabled() || readonly() || atMin()"
          [attr.aria-label]="labels().decrement"
          (click)="adjust(-step())"
          class="inline-flex h-full w-9 shrink-0 cursor-pointer items-center justify-center border-e border-line bg-transparent text-fg-secondary transition-colors not-disabled:hover:bg-primary-pale not-disabled:hover:text-primary-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:text-fg-disabled"
        >
          <fast-icon [icon]="minusIcon" className="size-3.5" />
        </button>
        @if (prefix()) {
          <span class="shrink-0 ps-2.5 text-fg-tertiary select-none">{{ prefix() }}</span>
        }
        <input
          #inputEl
          type="text"
          role="spinbutton"
          dir="ltr"
          inputmode="decimal"
          [attr.id]="id() ?? null"
          [attr.name]="name() ?? null"
          [attr.placeholder]="placeholder() ?? null"
          [attr.aria-label]="ariaLabel() ?? null"
          [attr.aria-labelledby]="ariaLabelledBy() ?? null"
          [attr.aria-describedby]="ariaDescribedBy() ?? null"
          [attr.aria-invalid]="invalid() ? 'true' : null"
          [attr.aria-required]="required() ? 'true' : null"
          [attr.aria-valuemin]="min() ?? null"
          [attr.aria-valuemax]="max() ?? null"
          [attr.aria-valuenow]="value() ?? null"
          [disabled]="disabled()"
          [readOnly]="readonly()"
          [value]="shownText()"
          (focus)="onFocus()"
          (input)="onInput($event)"
          (keydown)="onKeydown($event)"
          (blur)="onBlur()"
          [attr.class]="cn(fieldInput, 'px-3 text-center tabular-nums')"
        />
        @if (suffix()) {
          <span class="shrink-0 pe-2.5 text-fg-tertiary select-none">{{ suffix() }}</span>
        }
        <button
          type="button"
          [disabled]="disabled() || readonly() || atMax()"
          [attr.aria-label]="labels().increment"
          (click)="adjust(step())"
          class="inline-flex h-full w-9 shrink-0 cursor-pointer items-center justify-center border-s border-line bg-transparent text-fg-secondary transition-colors not-disabled:hover:bg-primary-pale not-disabled:hover:text-primary-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:text-fg-disabled"
        >
          <fast-icon [icon]="plusIcon" className="size-3.5" />
        </button>
      </div>
    }
  `,
})
export class FastNumberFieldComponent {
  private readonly theme = inject(FastUiThemeService);
  protected readonly cn = cn;
  protected readonly fieldInput = fieldInput;
  protected readonly minusIcon = Minus;
  protected readonly plusIcon = Plus;

  private readonly inputEl = viewChild<ElementRef<HTMLInputElement>>("inputEl");
  private readonly editingText = signal<string | null>(null);

  readonly value = model<number | null>(null);
  readonly min = input<number | undefined>(undefined);
  readonly max = input<number | undefined>(undefined);
  readonly step = input<number>(1);
  readonly largeStep = input<number | undefined>(undefined);
  readonly format = input<Intl.NumberFormatOptions | undefined>(undefined);
  readonly locale = input<string | undefined>(undefined);
  /** Optional text prefix shown inside the control before the input (e.g. `"$"`). */
  readonly prefix = input<string | undefined>(undefined);
  /** Optional text suffix shown inside the control after the input (e.g. `"%"` or `"kg"`). */
  readonly suffix = input<string | undefined>(undefined);
  readonly placeholder = input<string | undefined>(undefined);
  readonly size = input<FieldSize>("medium");
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly id = input<string | undefined>(undefined);
  readonly name = input<string | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly ariaLabelledBy = input<string | undefined>(undefined, { alias: "aria-labelledby" });
  readonly ariaDescribedBy = input<string | undefined>(undefined, { alias: "aria-describedby" });
  readonly labels = input<NumberFieldLabels>({ increment: "Increase", decrement: "Decrease" });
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

  protected readonly controlClass = computed(() => fieldControl({ size: this.size() }));
  protected readonly atMin = computed(() => {
    const v = this.value();
    const mn = this.min();
    return v !== null && mn !== undefined && v <= mn;
  });
  protected readonly atMax = computed(() => {
    const v = this.value();
    const mx = this.max();
    return v !== null && mx !== undefined && v >= mx;
  });

  protected readonly formattedValue = computed(() => {
    const v = this.value();
    if (v === null || !Number.isFinite(v)) return "";
    const opts = this.format();
    if (opts) {
      try {
        return new Intl.NumberFormat(this.locale(), opts).format(v);
      } catch {
        return String(v);
      }
    }
    return String(v);
  });

  protected readonly shownText = computed(() => this.editingText() ?? this.formattedValue());

  protected onFocus(): void {
    if (this.readonly()) return;
    const v = this.value();
    this.editingText.set(v === null ? "" : formatEditableNumber(v, this.locale() ?? this.theme.intlLocale()));
  }

  protected onInput(event: Event): void {
    if (this.disabled() || this.readonly()) {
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
    const parsed = parseLocaleNumber(raw, this.locale() ?? this.theme.intlLocale());
    if (parsed !== null) {
      this.value.set(parsed);
    }
  }

  focus(options?: FocusOptions): void {
    this.inputEl()?.nativeElement.focus(options);
  }

  protected onBlur(): void {
    const raw = this.editingText();
    this.editingText.set(null);
    if (raw !== null && !this.disabled() && !this.readonly()) {
      const trimmed = raw.trim();
      if (trimmed === "" || trimmed === "-" || trimmed === "." || trimmed === ",") {
        this.value.set(null);
      } else {
        const parsed = parseLocaleNumber(raw, this.locale() ?? this.theme.intlLocale());
        if (parsed !== null) this.setClamped(parsed);
      }
    }
    this.blurred.emit();
    this.touch.emit();
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (this.disabled() || this.readonly()) return;
    const big = this.largeStep() ?? this.step() * 10;
    if (event.key === "ArrowUp") {
      event.preventDefault();
      this.adjust(event.shiftKey ? big : this.step());
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      this.adjust(-(event.shiftKey ? big : this.step()));
    } else if (event.key === "PageUp") {
      event.preventDefault();
      this.adjust(big);
    } else if (event.key === "PageDown") {
      event.preventDefault();
      this.adjust(-big);
    } else if (event.key === "Home" && this.min() !== undefined) {
      event.preventDefault();
      this.setClamped(this.min()!);
    } else if (event.key === "End" && this.max() !== undefined) {
      event.preventDefault();
      this.setClamped(this.max()!);
    }
  }

  protected adjust(delta: number): void {
    if (this.disabled() || this.readonly()) return;
    const base = this.value() ?? this.min() ?? 0;
    const raw = base + delta;
    const stepStr = String(delta);
    const decIdx = stepStr.indexOf(".");
    const precision = decIdx === -1 ? 0 : Math.min(10, stepStr.length - decIdx - 1);
    const snapped = precision > 0 ? Number(raw.toFixed(precision)) : raw;
    this.setClamped(snapped);
    if (this.editingText() !== null) {
      const v = this.value();
      this.editingText.set(v === null ? "" : formatEditableNumber(v, this.locale() ?? this.theme.intlLocale()));
    }
  }

  private setClamped(n: number): void {
    let next = n;
    if (this.min() !== undefined) next = Math.max(this.min()!, next);
    if (this.max() !== undefined) next = Math.min(this.max()!, next);
    this.value.set(next);
  }
}

/**
 * Cross-browser single or dual-thumb range slider using pointer-capture track interaction (works identically in
 * Chromium, Firefox, and WebKit + RTL), nearest-thumb track clicks, keyboard `role="slider"` thumbs, and `valueCommitted`.
 */
@Component({
  selector: "fast-slider",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (!hidden()) {
      <div [attr.class]="cn('flex w-full flex-col gap-1.5', className())">
        @if (showValue()) {
          <div class="flex items-center justify-between text-caption text-fg-secondary tabular-nums">
            <span>{{ ariaLabel() ?? "" }}</span>
            <span class="font-semibold text-fg">
              @if (isRange()) {
                {{ rangeValues()[0] }} – {{ rangeValues()[1] }}
              } @else {
                {{ singleValue() }}
              }
            </span>
          </div>
        }
        <div
          #trackEl
          [attr.data-disabled]="disabled() ? '' : null"
          [attr.data-invalid]="invalid() ? '' : null"
          (pointerdown)="onTrackPointerDown($event)"
          (pointermove)="onTrackPointerMove($event)"
          (pointerup)="onTrackPointerUp($event)"
          (pointercancel)="onTrackPointerCancel($event)"
          class="group/slider relative flex h-6 w-full cursor-pointer touch-none items-center select-none data-disabled:cursor-not-allowed data-disabled:opacity-55"
        >
          <div class="relative h-1.5 w-full rounded-pill bg-line group-data-disabled/slider:bg-subtle">
            <div
              [attr.class]="
                cn(
                  'absolute inset-y-0 rounded-pill group-data-disabled/slider:bg-fg-disabled',
                  invalid() ? 'bg-error-solid' : 'bg-primary'
                )
              "
              [style.inset-inline-start.%]="isRange() ? percentOf(rangeValues()[0]) : 0"
              [style.width.%]="
                isRange()
                  ? Math.max(0, percentOf(rangeValues()[1]) - percentOf(rangeValues()[0]))
                  : percentOf(singleValue())
              "
            ></div>

            @if (showTicks() && ticks().length > 0) {
              @for (tick of ticks(); track tick) {
                <span
                  aria-hidden="true"
                  [style.inset-inline-start.%]="percentOf(tick)"
                  class="pointer-events-none absolute top-1/2 size-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-fg-tertiary/60 rtl:translate-x-1/2"
                ></span>
              }
            }

            @if (isRange()) {
              <div
                role="slider"
                [attr.tabindex]="disabled() ? -1 : 0"
                [attr.aria-label]="thumbLabels()?.[0] ?? (ariaLabel() ?? 'Range') + ' start'"
                [attr.aria-describedby]="ariaDescribedBy() ?? null"
                [attr.aria-valuemin]="min()"
                [attr.aria-valuemax]="rangeValues()[1]"
                [attr.aria-valuenow]="rangeValues()[0]"
                [attr.aria-valuetext]="valueTextFor(rangeValues()[0])"
                [attr.aria-invalid]="invalid() ? 'true' : null"
                [attr.aria-required]="required() ? 'true' : null"
                [attr.aria-disabled]="disabled() ? 'true' : null"
                [style.inset-inline-start.%]="percentOf(rangeValues()[0])"
                (keydown)="onThumbKeydown(0, $event)"
                (blur)="onThumbBlur()"
                [attr.class]="thumbClass()"
              ></div>
              <div
                role="slider"
                [attr.tabindex]="disabled() ? -1 : 0"
                [attr.aria-label]="thumbLabels()?.[1] ?? (ariaLabel() ?? 'Range') + ' end'"
                [attr.aria-describedby]="ariaDescribedBy() ?? null"
                [attr.aria-valuemin]="rangeValues()[0]"
                [attr.aria-valuemax]="max()"
                [attr.aria-valuenow]="rangeValues()[1]"
                [attr.aria-valuetext]="valueTextFor(rangeValues()[1])"
                [attr.aria-invalid]="invalid() ? 'true' : null"
                [attr.aria-required]="required() ? 'true' : null"
                [attr.aria-disabled]="disabled() ? 'true' : null"
                [style.inset-inline-start.%]="percentOf(rangeValues()[1])"
                (keydown)="onThumbKeydown(1, $event)"
                (blur)="onThumbBlur()"
                [attr.class]="thumbClass()"
              ></div>
            } @else {
              <div
                role="slider"
                [attr.tabindex]="disabled() ? -1 : 0"
                [attr.aria-label]="ariaLabel() ?? null"
                [attr.aria-labelledby]="ariaLabelledBy() ?? null"
                [attr.aria-describedby]="ariaDescribedBy() ?? null"
                [attr.aria-valuemin]="min()"
                [attr.aria-valuemax]="max()"
                [attr.aria-valuenow]="singleValue()"
                [attr.aria-valuetext]="valueTextFor(singleValue())"
                [attr.aria-invalid]="invalid() ? 'true' : null"
                [attr.aria-required]="required() ? 'true' : null"
                [attr.aria-disabled]="disabled() ? 'true' : null"
                [style.inset-inline-start.%]="percentOf(singleValue())"
                (keydown)="onThumbKeydown(0, $event)"
                (blur)="onThumbBlur()"
                [attr.class]="thumbClass()"
              ></div>
            }
          </div>
        </div>
      </div>
    }
  `,
})
export class FastSliderComponent {
  private readonly theme = inject(FastUiThemeService);
  protected readonly cn = cn;
  protected readonly Math = Math;
  private readonly trackEl = viewChild<ElementRef<HTMLDivElement>>("trackEl");

  readonly value = model<number | readonly number[]>(0);
  readonly min = input<number>(0);
  readonly max = input<number>(100);
  readonly step = input<number>(1);
  readonly largeStep = input<number | undefined>(undefined);
  readonly minStepsBetweenValues = input<number>(0);
  readonly range = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly showValue = input(false, { transform: booleanAttribute });
  /** Renders subtle step tick marks along the slider track (capped to 25 marks). */
  readonly showTicks = input(false, { transform: booleanAttribute });
  readonly thumbLabels = input<readonly [string, string] | undefined>(undefined);
  readonly getValueText = input<((val: number) => string) | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly ariaLabelledBy = input<string | undefined>(undefined, { alias: "aria-labelledby" });
  readonly ariaDescribedBy = input<string | undefined>(undefined, { alias: "aria-describedby" });
  readonly className = input<string>("");

  readonly valueCommitted = output<number | readonly number[]>();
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

  protected readonly ticks = computed<readonly number[]>(() => {
    if (!this.showTicks()) return [];
    const mn = this.min();
    const mx = this.max();
    const st = Math.max(1e-6, this.step());
    const count = Math.floor((mx - mn) / st);
    if (count <= 0 || count > 24) return [];
    const out: number[] = [];
    for (let i = 0; i <= count; i++) out.push(mn + i * st);
    return out;
  });

  protected onThumbBlur(): void {
    this.blurred.emit();
    this.touch.emit();
  }

  private activeThumb: { index: 0 | 1; pointerId: number } | null = null;

  protected readonly isRange = computed(() => this.range() || Array.isArray(this.value()));
  protected readonly singleValue = computed(() =>
    Array.isArray(this.value()) ? ((this.value() as readonly number[])[0] ?? this.min()) : (this.value() as number),
  );
  protected readonly rangeValues = computed<[number, number]>(() => {
    const v = this.value();
    if (Array.isArray(v)) return [v[0] ?? this.min(), v[1] ?? this.max()];
    return [this.min(), typeof v === "number" ? v : this.max()];
  });

  protected readonly thumbClass = computed(() =>
    cn(
      "absolute top-1/2 box-border block size-4.5 -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-full border-2 bg-surface shadow-sm transition-[box-shadow,scale] duration-150 ease-standard outline-none group-data-disabled/slider:cursor-not-allowed group-data-disabled/slider:border-fg-disabled group-data-disabled/slider:bg-subtle focus-visible:ring-3 focus-visible:ring-focus/40 active:scale-110 active:cursor-grabbing rtl:translate-x-1/2",
      this.invalid() ? "border-error-solid" : "border-primary",
    ),
  );

  protected valueTextFor(v: number): string | null {
    const fn = this.getValueText();
    return fn ? fn(v) : null;
  }

  protected percentOf(val: number): number {
    const span = this.max() - this.min();
    if (span <= 0) return 0;
    return Math.min(100, Math.max(0, ((val - this.min()) / span) * 100));
  }

  private snapValue(raw: number): number {
    const mn = this.min();
    const mx = this.max();
    const st = Math.max(1e-6, this.step());
    const clamped = Math.min(mx, Math.max(mn, raw));
    const snapped = mn + Math.round((clamped - mn) / st) * st;
    return Math.min(mx, Math.max(mn, Math.round(snapped * 1e6) / 1e6));
  }

  private valueFromClientX(clientX: number): number {
    const rect = this.trackEl()?.nativeElement.getBoundingClientRect();
    if (!rect || rect.width <= 0) return this.min();
    let ratio = (clientX - rect.left) / rect.width;
    if (this.theme.direction() === "rtl") ratio = 1 - ratio;
    ratio = Math.min(1, Math.max(0, ratio));
    return this.snapValue(this.min() + ratio * (this.max() - this.min()));
  }

  private updateThumb(index: 0 | 1, nextVal: number): void {
    const gap = this.minStepsBetweenValues() * this.step();
    if (!this.isRange()) {
      this.value.set(this.snapValue(nextVal));
      return;
    }
    const [a, b] = this.rangeValues();
    if (index === 0) {
      this.value.set([this.snapValue(Math.min(nextVal, b - gap)), b]);
    } else {
      this.value.set([a, this.snapValue(Math.max(nextVal, a + gap))]);
    }
  }

  protected onTrackPointerDown(event: PointerEvent): void {
    if (this.disabled() || this.readonly() || event.button !== 0) return;
    const track = this.trackEl()?.nativeElement;
    if (!track) return;
    track.setPointerCapture?.(event.pointerId);
    const val = this.valueFromClientX(event.clientX);
    let idx: 0 | 1 = 0;
    if (this.isRange()) {
      const [a, b] = this.rangeValues();
      const distA = Math.abs(val - a);
      const distB = Math.abs(val - b);
      idx = distB < distA || (distB === distA && val > b) ? 1 : 0;
    }
    this.activeThumb = { index: idx, pointerId: event.pointerId };
    this.updateThumb(idx, val);
    const thumbs = track.querySelectorAll<HTMLElement>('[role="slider"]');
    thumbs[idx]?.focus();
  }

  protected onTrackPointerMove(event: PointerEvent): void {
    if (!this.activeThumb || event.pointerId !== this.activeThumb.pointerId) return;
    this.updateThumb(this.activeThumb.index, this.valueFromClientX(event.clientX));
  }

  protected onTrackPointerUp(event: PointerEvent): void {
    if (!this.activeThumb || event.pointerId !== this.activeThumb.pointerId) return;
    this.activeThumb = null;
    this.valueCommitted.emit(this.value());
  }

  protected onTrackPointerCancel(event: PointerEvent): void {
    if (!this.activeThumb || event.pointerId !== this.activeThumb.pointerId) return;
    this.activeThumb = null;
  }

  protected onThumbKeydown(index: 0 | 1, event: KeyboardEvent): void {
    if (this.disabled() || this.readonly()) return;
    const st = this.step();
    const big = this.largeStep() ?? st * 10;
    const forward = this.theme.direction() === "rtl" ? -1 : 1;
    const cur = this.isRange() ? this.rangeValues()[index] : this.singleValue();
    let next: number | null = null;

    if (event.key === "ArrowRight") next = cur + st * forward;
    else if (event.key === "ArrowLeft") next = cur - st * forward;
    else if (event.key === "ArrowUp") next = cur + st;
    else if (event.key === "ArrowDown") next = cur - st;
    else if (event.key === "PageUp") next = cur + big;
    else if (event.key === "PageDown") next = cur - big;
    else if (event.key === "Home") next = this.min();
    else if (event.key === "End") next = this.max();

    if (next === null) return;
    event.preventDefault();
    this.updateThumb(index, next);
    this.valueCommitted.emit(this.value());
  }
}

/**
 * Accessible star rating control: renders `<span role="img">` in `readOnly` mode, roving-tabindex RTL arrow-key
 * radiogroup when interactive, hover preview, and clean `clearable` reset.
 */
@Component({
  selector: "fast-rating",
  imports: [FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (!hidden()) {
      @if (readonly()) {
        <span
          role="img"
          [attr.aria-label]="ariaLabel() ? ariaLabel() + ': ' + labelFor(value()) : labelFor(value())"
          [attr.class]="cn('inline-flex items-center gap-0.5', className())"
        >
          @for (star of stars(); track star) {
            <span
              aria-hidden="true"
              [attr.class]="
                cn(
                  'inline-flex items-center justify-center',
                  star <= value() ? 'text-warning-solid [&_svg]:fill-warning-solid' : 'text-line-strong'
                )
              "
            >
              <fast-icon [icon]="starIcon" [className]="iconSize()" />
            </span>
          }
        </span>
      } @else {
        <div
          #groupEl
          role="radiogroup"
          [attr.aria-label]="ariaLabel() ?? null"
          [attr.aria-labelledby]="ariaLabelledBy() ?? null"
          [attr.aria-describedby]="ariaDescribedBy() ?? null"
          [attr.aria-invalid]="invalid() ? 'true' : null"
          [attr.aria-required]="required() ? 'true' : null"
          (mouseleave)="hovered.set(0)"
          (keydown)="onKeydown($event)"
          (focusout)="onFocusOut($event)"
          [attr.class]="
            cn(
              'inline-flex items-center',
              size() === 'large' && 'gap-0.5',
              disabled() && 'cursor-not-allowed opacity-48',
              className()
            )
          "
        >
          @for (star of stars(); track star; let i = $index) {
            <button
              type="button"
              role="radio"
              [attr.tabindex]="isTabStop(star, i) ? 0 : -1"
              [attr.aria-checked]="value() === star"
              [attr.aria-label]="labelFor(star)"
              [disabled]="disabled()"
              (mouseenter)="!disabled() && hovered.set(star)"
              (click)="select(star)"
              [attr.class]="
                cn(
                  'inline-flex cursor-pointer items-center justify-center rounded-sm transition-colors focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none disabled:cursor-not-allowed',
                  size() === 'large' ? 'size-6.5' : 'size-6',
                  star <= shown() ? 'text-warning-solid [&_svg]:fill-warning-solid' : 'text-line-strong'
                )
              "
            >
              <fast-icon [icon]="starIcon" [className]="iconSize()" />
            </button>
          }
        </div>
      }
    }
  `,
})
export class FastRatingComponent {
  private readonly theme = inject(FastUiThemeService);
  protected readonly cn = cn;
  protected readonly starIcon = Star;
  protected readonly hovered = signal(0);
  private readonly groupEl = viewChild<ElementRef<HTMLDivElement>>("groupEl");

  readonly value = model<number>(0);
  readonly max = input<number>(5);
  /** Renders as read-only `<span role="img">`. */
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly clearable = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly size = input<"small" | "medium" | "large">("medium");
  readonly getValueLabel = input<((star: number, max: number) => string) | undefined>(undefined);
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

  protected readonly stars = computed(() => {
    const raw = this.max();
    const count = Number.isFinite(raw) ? Math.max(1, Math.min(50, Math.trunc(raw))) : 5;
    return Array.from({ length: count }, (_, i) => i + 1);
  });
  protected readonly shown = computed(() => this.hovered() || this.value());
  protected readonly iconSize = computed(() =>
    this.size() === "small" ? "size-4" : this.size() === "large" ? "size-6.5" : "size-5",
  );

  protected labelFor(star: number): string {
    const fn = this.getValueLabel();
    return fn ? fn(star, this.max()) : `${star} / ${this.max()}`;
  }

  protected isTabStop(star: number, index: number): boolean {
    const cur = this.value();
    return cur >= 1 && cur <= this.max() ? star === cur : index === 0;
  }

  protected select(star: number): void {
    if (this.disabled() || this.readonly()) return;
    if (this.clearable() && this.value() === star) {
      this.value.set(0);
      this.hovered.set(0);
    } else {
      this.value.set(star);
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (this.disabled() || this.readonly()) return;
    const buttons = Array.from(this.groupEl()?.nativeElement.querySelectorAll<HTMLElement>('[role="radio"]') ?? []);
    const idx = buttons.indexOf(event.target as HTMLElement);
    if (idx === -1) return;
    const forward: 1 | -1 = this.theme.direction() === "rtl" ? -1 : 1;
    let next = -1;
    if (event.key === "ArrowRight") next = moveFocusInList(buttons, idx, forward);
    else if (event.key === "ArrowLeft") next = moveFocusInList(buttons, idx, (forward * -1) as 1 | -1);
    else if (event.key === "ArrowUp") next = moveFocusInList(buttons, idx, 1);
    else if (event.key === "ArrowDown") next = moveFocusInList(buttons, idx, -1);
    else if (event.key === "Home") next = moveFocusInList(buttons, idx, "first");
    else if (event.key === "End") next = moveFocusInList(buttons, idx, "last");
    if (next !== -1) {
      event.preventDefault();
      this.value.set(next + 1);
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
 * RTL-safe (`dir="ltr"`) one-time passcode input with digit-only or alphanumeric filtering, visual group separators,
 * ArrowLeft/ArrowRight/Home/End, Backspace clearing, SMS `one-time-code` autocomplete, and whole-code copy/cut/paste.
 */
@Component({
  selector: "fast-otp-input",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (!hidden()) {
      <div
        #groupEl
        dir="ltr"
        role="group"
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.aria-describedby]="ariaDescribedBy() ?? null"
        (focusout)="onFocusOut($event)"
        [attr.class]="cn('inline-flex items-center gap-2', className())"
      >
        @for (slot of slots(); track slot) {
          @if (groupSize() && slot > 0 && slot % groupSize()! === 0) {
            <span aria-hidden="true" class="mx-0.5 text-fg-tertiary select-none">{{ groupSeparator() }}</span>
          }
          <input
            [attr.type]="masked() ? 'password' : 'text'"
            [attr.inputmode]="integerOnly() ? 'numeric' : 'text'"
            [attr.pattern]="integerOnly() ? '[0-9]*' : null"
            [attr.autocomplete]="slot === 0 ? 'one-time-code' : 'off'"
            [disabled]="disabled()"
            [readOnly]="readonly()"
            [attr.aria-label]="digitLabel(slot)"
            [attr.aria-invalid]="invalid() ? 'true' : null"
            [attr.aria-required]="required() ? 'true' : null"
            [attr.data-invalid]="invalid() ? '' : null"
            [value]="charAt(slot)"
            (focus)="onSlotFocus($event)"
            (input)="onSlotInput(slot, $event)"
            (keydown)="onSlotKeydown(slot, $event)"
            (paste)="onSlotPaste(slot, $event)"
            (copy)="onCopy($event)"
            (cut)="onCut($event)"
            class="size-12 rounded-lg border border-line-strong bg-surface text-center font-mono text-h3 font-semibold text-fg transition-colors outline-none hover:border-primary focus:border-primary-active focus:ring-1 focus:ring-primary-active disabled:cursor-not-allowed disabled:bg-subtle disabled:opacity-48 data-invalid:border-error-solid data-invalid:focus:ring-error-solid"
          />
        }
      </div>
    }
  `,
})
export class FastOtpInputComponent {
  protected readonly cn = cn;
  private readonly groupEl = viewChild<ElementRef<HTMLDivElement>>("groupEl");

  readonly value = model<string>("");
  readonly length = input<number>(6);
  readonly masked = input(false, { transform: booleanAttribute });
  /** Restrict slots to ASCII digits (`true`, default) or allow alphanumeric characters (`false`). */
  readonly integerOnly = input(true, { transform: booleanAttribute });
  /** Optional visual group chunk size (e.g. `3` renders a separator between digits 3 and 4). */
  readonly groupSize = input<number | undefined>(undefined);
  /** Decorative separator displayed between groups when `groupSize` is set. */
  readonly groupSeparator = input<string>("–");
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly getDigitLabel = input<((index: number, length: number) => string) | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly ariaDescribedBy = input<string | undefined>(undefined, { alias: "aria-describedby" });
  readonly className = input<string>("");

  readonly completed = output<string>();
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

  protected readonly slots = computed(() => Array.from({ length: Math.max(1, this.length()) }, (_, i) => i));

  protected digitLabel(slot: number): string {
    const fn = this.getDigitLabel();
    return fn ? fn(slot + 1, this.length()) : `${this.ariaLabel() ?? "Digit"} ${slot + 1}`;
  }

  protected charAt(index: number): string {
    const ch = this.value()[index] ?? "";
    return ch === " " ? "" : ch;
  }

  private filterChars(raw: string): string {
    return this.integerOnly() ? raw.replace(/\D/g, "") : raw.replace(/[^a-zA-Z0-9]/g, "");
  }

  private inputs(): HTMLInputElement[] {
    return Array.from(this.groupEl()?.nativeElement.querySelectorAll<HTMLInputElement>("input") ?? []);
  }

  private writeDigits(digits: string[]): void {
    const cleaned = this.filterChars(digits.join(""));
    this.value.set(cleaned);
    if (cleaned.length === this.length()) this.completed.emit(cleaned);
  }

  focus(options?: FocusOptions): void {
    this.inputs()[0]?.focus(options);
  }

  protected onSlotFocus(event: FocusEvent): void {
    (event.target as HTMLInputElement).select();
  }

  protected onSlotInput(index: number, event: Event): void {
    if (this.readonly() || this.disabled()) return;
    const inputEl = event.target as HTMLInputElement;
    const prevChar = this.charAt(index);
    let validChars = this.filterChars(inputEl.value);
    // When typing a single replacement char at the end of an already-filled slot (e.g. "12"), keep the newly typed char.
    if (validChars.length === 2 && prevChar && validChars.startsWith(prevChar)) {
      validChars = validChars.slice(1);
    }
    const len = this.length();
    const chars = Array.from({ length: len }, (_, i) => this.charAt(i));
    if (validChars.length === 0) {
      chars[index] = "";
      inputEl.value = "";
      this.writeDigits(chars);
      return;
    }
    let pos = index;
    for (const d of validChars) {
      if (pos >= len) break;
      chars[pos] = d;
      pos += 1;
    }
    inputEl.value = chars[index] ?? "";
    this.writeDigits(chars);
    const nextIdx = Math.min(len - 1, pos);
    this.inputs()[nextIdx]?.focus();
  }

  protected onSlotKeydown(index: number, event: KeyboardEvent): void {
    const list = this.inputs();
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      list[Math.max(0, index - 1)]?.focus();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      list[Math.min(list.length - 1, index + 1)]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      list[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      list[list.length - 1]?.focus();
    } else if ((event.key === "Backspace" || event.key === "Delete") && !this.readonly() && !this.disabled()) {
      event.preventDefault();
      const len = this.length();
      const chars = Array.from({ length: len }, (_, i) => this.charAt(i));
      if (this.charAt(index)) {
        chars[index] = "";
        this.writeDigits(chars);
      } else if (event.key === "Backspace" && index > 0) {
        chars[index - 1] = "";
        this.writeDigits(chars);
        list[index - 1]?.focus();
      }
    }
  }

  protected onSlotPaste(index: number, event: ClipboardEvent): void {
    if (this.readonly() || this.disabled()) {
      event.preventDefault();
      return;
    }
    const digits = this.filterChars(event.clipboardData?.getData("text") ?? "");
    if (!digits) {
      event.preventDefault();
      return;
    }
    event.preventDefault();
    const len = this.length();
    const chars = Array.from({ length: len }, (_, i) => this.value()[i] ?? " ");
    let pos = index;
    for (const d of digits) {
      if (pos >= len) break;
      chars[pos] = d;
      pos += 1;
    }
    this.writeDigits(chars);
    this.inputs()[Math.min(len - 1, pos)]?.focus();
  }

  protected onCopy(event: ClipboardEvent): void {
    const clean = this.filterChars(this.value());
    if (!clean) return;
    event.preventDefault();
    event.clipboardData?.setData("text/plain", clean);
  }

  protected onCut(event: ClipboardEvent): void {
    if (this.readonly() || this.disabled()) {
      event.preventDefault();
      return;
    }
    this.onCopy(event);
    this.value.set("");
    this.inputs()[0]?.focus();
  }

  protected onFocusOut(event: FocusEvent): void {
    if (!this.groupEl()?.nativeElement.contains(event.relatedTarget as Node | null)) {
      this.blurred.emit();
      this.touch.emit();
    }
  }
}

/**
 * Full 1:1 colour picker with a portaled CDK Overlay popover trigger, interactive 2D saturation/brightness board
 * (pointer capture + 2D keyboard slider), RTL-safe `dir="ltr"` hue slider, blur-reverting hex input, and swatches.
 */
@Component({
  selector: "fast-color-picker",
  imports: [OverlayModule],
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
          [attr.id]="id() ?? null"
          [disabled]="disabled()"
          [attr.aria-label]="ariaLabelledBy() ? null : computedAriaLabel()"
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
              className()
            )
          "
        >
          <span class="inline-flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden="true"
              class="size-5 shrink-0 rounded-check border border-line shadow-sm"
              [style.backgroundColor]="validHex() ?? 'transparent'"
            ></span>
            <span
              [attr.id]="valueId"
              [attr.class]="cn('truncate font-mono', !validHex() && 'font-sans text-fg-tertiary')"
            >
              @if (validHex()) {
                <bdi dir="ltr">{{ validHex() }}</bdi>
              } @else {
                {{ placeholder() ?? labels().choose ?? "Select colour" }}
              }
            </span>
          </span>
        </button>

        <ng-template
          cdkConnectedOverlay
          [cdkConnectedOverlayOrigin]="origin"
          [cdkConnectedOverlayOpen]="isOpen()"
          [cdkConnectedOverlayPositions]="positions"
          [cdkConnectedOverlayViewportMargin]="8"
          [cdkConnectedOverlayPush]="true"
          [cdkConnectedOverlayDisableClose]="true"
          (detach)="onDetach()"
          (overlayOutsideClick)="onOutsideClick($event)"
          (overlayKeydown)="onOverlayKeydown($event)"
        >
          <div
            #panelEl
            role="dialog"
            [attr.aria-label]="labels().choose ?? ariaLabel() ?? 'Colour picker'"
            [attr.class]="cn(popup.popup, 'flex w-64 flex-col gap-3 p-3')"
          >
            <!-- 2D Saturation / Brightness board -->
            <div
              #boardEl
              role="slider"
              tabindex="0"
              dir="ltr"
              [attr.aria-label]="labels().area ?? 'Saturation and brightness'"
              [attr.aria-valuemin]="0"
              [attr.aria-valuemax]="100"
              [attr.aria-valuenow]="Math.round(hsv().s)"
              [attr.aria-valuetext]="areaValueText()"
              [style.backgroundColor]="pureHueHex()"
              (pointerdown)="onBoardPointerDown($event)"
              (pointermove)="onBoardPointerMove($event)"
              (pointerup)="onBoardPointerUp($event)"
              (pointercancel)="onBoardPointerUp($event)"
              (keydown)="onBoardKeydown($event)"
              class="relative h-36 w-full cursor-crosshair touch-none overflow-hidden rounded-md border border-line select-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
            >
              <div class="pointer-events-none absolute inset-0 bg-linear-to-r from-white to-transparent"></div>
              <div class="pointer-events-none absolute inset-0 bg-linear-to-t from-black to-transparent"></div>
              <span
                aria-hidden="true"
                [style.left.%]="hsv().s"
                [style.top.%]="100 - hsv().v"
                [style.backgroundColor]="safeHex()"
                class="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-md ring-1 ring-black/30"
              ></span>
            </div>

            <!-- Hue slider (always LTR to match rainbow gradient) -->
            <div class="flex flex-col gap-1">
              <div class="flex items-center justify-between text-micro font-medium text-fg-secondary">
                <span>{{ labels().hue }}</span>
                <span dir="ltr" class="tabular-nums">{{ Math.round(hsv().h) }}°</span>
              </div>
              <input
                type="range"
                dir="ltr"
                min="0"
                max="360"
                step="1"
                [disabled]="disabled()"
                [attr.aria-label]="labels().hue"
                [value]="Math.round(hsv().h)"
                (input)="onHueInput($event)"
                class="h-3 w-full cursor-pointer appearance-none rounded-pill outline-none focus-visible:ring-2 focus-visible:ring-focus [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-primary [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:shadow-sm"
                style="background: linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00);"
              />
            </div>

            <!-- Hex input with blur-revert validation -->
            <div class="flex items-center gap-2">
              <span
                aria-hidden="true"
                class="size-8 shrink-0 rounded-md border border-line shadow-sm"
                [style.backgroundColor]="safeHex()"
              ></span>
              <input
                type="text"
                dir="ltr"
                [disabled]="disabled()"
                [attr.aria-label]="labels().hex"
                [attr.aria-invalid]="hexInvalid() ? 'true' : null"
                [attr.data-invalid]="hexInvalid() ? '' : null"
                [value]="hexDraft()"
                (input)="onHexInput($event)"
                (blur)="onHexBlur()"
                [attr.class]="cn(fieldControl({ size: 'small' }), 'font-mono')"
              />
            </div>

            <!-- Deduplicated Swatches -->
            @if (uniqueSwatches().length > 0) {
              <div role="group" [attr.aria-label]="labels().swatches" class="flex flex-wrap gap-1.5">
                @for (swatch of uniqueSwatches(); track swatch) {
                  <button
                    type="button"
                    [disabled]="disabled()"
                    [attr.aria-label]="swatch"
                    [attr.aria-pressed]="validHex()?.toLowerCase() === swatch.toLowerCase()"
                    (click)="pickSwatch(swatch)"
                    [attr.class]="
                      cn(
                        'size-6 cursor-pointer rounded-sm border border-line transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none',
                        validHex()?.toLowerCase() === swatch.toLowerCase() &&
                          'ring-2 ring-primary ring-offset-1 ring-offset-surface'
                      )
                    "
                    [style.backgroundColor]="swatch"
                  ></button>
                }
              </div>
            }
          </div>
        </ng-template>
      </div>
    }
  `,
})
export class FastColorPickerComponent {
  protected readonly valueId = inject(FastIdService).next("fast-cp-val");
  protected readonly cn = cn;
  protected readonly popup = popup;
  protected readonly fieldControl = fieldControl;
  protected readonly positions = DROPDOWN_POSITIONS;
  protected readonly Math = Math;

  private readonly triggerBtn = viewChild<ElementRef<HTMLButtonElement>>("triggerBtn");
  private readonly boardEl = viewChild<ElementRef<HTMLDivElement>>("boardEl");
  protected readonly open = signal(false);

  readonly value = model<string>("");
  readonly swatches = input<readonly string[]>(["#00c5c1", "#4f46e5", "#059669", "#e11d48", "#f59e0b", "#111827"]);
  readonly placeholder = input<string | undefined>(undefined);
  readonly size = input<FieldSize>("medium");
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly id = input<string | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly ariaLabelledBy = input<string | undefined>(undefined, { alias: "aria-labelledby" });
  readonly ariaDescribedBy = input<string | undefined>(undefined, { alias: "aria-describedby" });
  readonly labels = input<ColorPickerLabels>({
    hue: "Hue",
    hex: "Hex colour",
    swatches: "Colour swatches",
    choose: "Choose colour",
    area: "Saturation and brightness",
  });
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
  protected readonly validHex = computed(() => parseHex(this.value()));
  protected readonly safeHex = computed(() => this.validHex() ?? "#00c5c1");

  /** Preserves hue even when saturation/brightness drops to 0 (white/black/grey). */
  protected readonly hsv = signal<Hsv>({ h: 179, s: 100, v: 77 });
  protected readonly hexDraft = signal<string>("");
  protected readonly hexInvalid = signal<boolean>(false);
  private draggingBoardId: number | null = null;

  protected readonly pureHueHex = computed(() => hsvToHex({ h: this.hsv().h, s: 100, v: 100 }));
  protected readonly uniqueSwatches = computed(() => {
    const seen = new Set<string>();
    const out: string[] = [];
    for (const s of this.swatches()) {
      const parsed = parseHex(s);
      if (parsed && !seen.has(parsed.toLowerCase())) {
        seen.add(parsed.toLowerCase());
        out.push(parsed);
      }
    }
    return out;
  });

  protected readonly computedAriaLabel = computed(
    () =>
      `${this.ariaLabel() ?? this.labels().choose ?? "Choose colour"}: ${this.validHex() ?? this.placeholder() ?? ""}`,
  );

  protected readonly areaValueText = computed(() => {
    const { s, v } = this.hsv();
    const fn = this.labels().areaValue;
    return fn ? fn(Math.round(s), Math.round(v)) : `Saturation ${Math.round(s)}%, brightness ${Math.round(v)}%`;
  });

  constructor() {
    effect(() => {
      const hex = this.validHex();
      if (hex) {
        const next = hexToHsv(hex);
        if (next) {
          const cur = untracked(() => this.hsv());
          const h = next.s === 0 || (cur.h === 360 && next.h === 0) ? cur.h : next.h;
          if (cur.h !== h || cur.s !== next.s || cur.v !== next.v) {
            this.hsv.set({ h, s: next.s, v: next.v });
          }
        }
        this.hexDraft.set(hex);
        this.hexInvalid.set(false);
      } else {
        this.hexDraft.set("");
        this.hexInvalid.set(false);
      }
    });
  }

  protected onHueInput(event: Event): void {
    this.updateHsv({ h: (event.target as HTMLInputElement).valueAsNumber });
  }

  protected toggle(): void {
    if (this.disabled() || this.readonly()) return;
    const next = !this.open();
    this.open.set(next);
    if (next) focusSoon(() => this.boardEl()?.nativeElement);
    else {
      this.blurred.emit();
      this.touch.emit();
    }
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

  protected onDetach(): void {
    if (this.open()) this.open.set(false);
  }

  protected onOverlayKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape") {
      event.preventDefault();
      this.close(true);
    }
  }

  protected updateHsv(partial: Partial<Hsv>): void {
    const next: Hsv = {
      h: Math.min(360, Math.max(0, partial.h ?? this.hsv().h)),
      s: Math.min(100, Math.max(0, partial.s ?? this.hsv().s)),
      v: Math.min(100, Math.max(0, partial.v ?? this.hsv().v)),
    };
    this.hsv.set(next);
    const hex = hsvToHex(next);
    this.hexDraft.set(hex);
    this.hexInvalid.set(false);
    this.value.set(hex);
  }

  private pickBoardPoint(clientX: number, clientY: number): void {
    const rect = this.boardEl()?.nativeElement.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    const s = Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100));
    const v = Math.min(100, Math.max(0, (1 - (clientY - rect.top) / rect.height) * 100));
    this.updateHsv({ s, v });
  }

  protected onBoardPointerDown(event: PointerEvent): void {
    if (this.disabled() || event.button !== 0) return;
    const el = this.boardEl()?.nativeElement;
    if (!el) return;
    el.setPointerCapture?.(event.pointerId);
    el.focus();
    this.draggingBoardId = event.pointerId;
    this.pickBoardPoint(event.clientX, event.clientY);
  }

  protected onBoardPointerMove(event: PointerEvent): void {
    if (this.draggingBoardId !== event.pointerId) return;
    this.pickBoardPoint(event.clientX, event.clientY);
  }

  protected onBoardPointerUp(event: PointerEvent): void {
    if (this.draggingBoardId !== event.pointerId) return;
    this.draggingBoardId = null;
  }

  protected onBoardKeydown(event: KeyboardEvent): void {
    if (this.disabled()) return;
    const step = event.shiftKey ? 10 : 1;
    const { s, v } = this.hsv();
    if (event.key === "ArrowRight") {
      event.preventDefault();
      this.updateHsv({ s: s + step });
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      this.updateHsv({ s: s - step });
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      this.updateHsv({ v: v + step });
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      this.updateHsv({ v: v - step });
    }
  }

  protected onHexInput(event: Event): void {
    const raw = (event.target as HTMLInputElement).value;
    this.hexDraft.set(raw);
    const trimmed = raw.trim();
    if (trimmed === "") {
      this.hexInvalid.set(false);
      return;
    }
    // Only commit complete 6-digit hex while typing so 3-digit prefixes like `#ff0` don't hijack typing `#ff00aa`.
    if (/^#?[0-9a-fA-F]{6}$/.test(trimmed)) {
      const parsed = parseHex(trimmed);
      if (parsed) {
        this.hexInvalid.set(false);
        this.value.set(parsed);
        return;
      }
    }
    this.hexInvalid.set(true);
  }

  protected onHexBlur(): void {
    const trimmed = this.hexDraft().trim();
    if (trimmed === "") {
      this.hexInvalid.set(false);
      this.value.set("");
      return;
    }
    const parsed = parseHex(trimmed);
    if (parsed) {
      this.hexInvalid.set(false);
      this.hexDraft.set(parsed);
      this.value.set(parsed);
    } else {
      this.hexInvalid.set(false);
      this.hexDraft.set(this.validHex() ?? "");
    }
  }

  protected pickSwatch(swatch: string): void {
    if (this.disabled()) return;
    this.value.set(swatch);
  }
}
