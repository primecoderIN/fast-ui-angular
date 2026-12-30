import { OverlayModule } from "@angular/cdk/overlay";
import { isPlatformBrowser } from "@angular/common";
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
  PLATFORM_ID,
  signal,
  viewChild,
} from "@angular/core";
import type { Locale } from "date-fns";
import { enUS } from "date-fns/locale/en-US";
import {
  ɵIconCalendarDays as CalendarDays,
  ɵIconChevronLeft as ChevronLeft,
  ɵIconChevronRight as ChevronRight,
  ɵIconClock as Clock,
  ɵIconX as X,
} from "@primecoderin/fast-ui-angular/core";
import {
  DATE_ORDER_SEGMENTS,
  DATE_ORDER_SEPARATOR,
  daysInMonth,
  formatDateSegmentText,
  formatDateValue,
  parseDateValue,
  parsePastedDate,
  stepDateSegment,
  typeDateDigit,
  type DateOrder,
  type DateSegmentKey,
  type DateSegments,
} from "./helpers/date-segments";
import { decadeStartOf, decadeYears, isYearAllowed } from "./helpers/decade";
import {
  ENGLISH_PICKER_LABELS,
  type DateTimePickerLabels,
  type SignalFormDisabledReason,
  type SignalFormValidationError,
} from "@primecoderin/fast-ui-angular/core";
import {
  clampPickerParts,
  clockOf,
  currentParts,
  dayLabel,
  formatPickerValue,
  isDayAllowed,
  joinPickerValue,
  monthNames,
  monthOf,
  monthTitle,
  monthWeeks,
  nearestAllowedDay,
  readBounds,
  readPickerValue,
  roundTime,
  shiftDay,
  shiftDayByMonths,
  shiftMonth,
  timeOf,
  timeOrNow,
  weekdayNames,
  weekEdge,
  yearOf,
  type PickerKind,
  type PickerParts,
} from "./helpers/picker-values";
import {
  formatTimeSegmentText,
  formatTimeValue,
  parsePastedTime,
  parseTimeValue,
  stepTimeSegment,
  to12Hour,
  to24Hour,
  typeTimeDigit,
  type TimeHourCycle,
  type TimeSegmentKey,
  type TimeSegments,
} from "./helpers/time-segments";
import { FastIconComponent, FastIdService } from "@primecoderin/fast-ui-angular/core";
import type { FastIconName, FastIconNode } from "@primecoderin/fast-ui-angular/core";
import { FastUiThemeService } from "@primecoderin/fast-ui-angular/core";
import { cn } from "@primecoderin/fast-ui-angular/core";
import { fieldControl } from "@primecoderin/fast-ui-angular/core";
import type { FieldSize } from "@primecoderin/fast-ui-angular/core";
import { focusSoon, restoreFocus } from "@primecoderin/fast-ui-angular/core";
import { DROPDOWN_POSITIONS, POPOVER_END_POSITIONS } from "@primecoderin/fast-ui-angular/core";
import { popup } from "@primecoderin/fast-ui-angular/core";
import { FastButtonComponent } from "@primecoderin/fast-ui-angular/core";

export { ENGLISH_PICKER_LABELS, type DateTimePickerLabels } from "@primecoderin/fast-ui-angular/core";
export type { PickerKind } from "./helpers/picker-values";
export type { DateOrder } from "./helpers/date-segments";
export type { TimeHourCycle } from "./helpers/time-segments";

/** The texts a calendar shows and announces — same keys as `DateTimePickerLabels`. */
export type CalendarLabels = Pick<
  DateTimePickerLabels,
  "previousMonth" | "nextMonth" | "previousYear" | "nextYear" | "chooseMonth" | "backToCalendar"
>;

/** A range of ISO `"yyyy-MM-dd"` days (`end` is `""` while only `start` has been picked). */
export interface DateRangeValue {
  start: string;
  end: string;
}

/** The texts of `DateRangePicker` and its calendar. */
export interface DateRangePickerLabels extends CalendarLabels {
  select: string;
  chooseRange: string;
}

/** Texts announced and shown by `DateInput` and its calendar popover. */
export interface DateInputLabels {
  day: string;
  month: string;
  year: string;
  dayPlaceholder: string;
  monthPlaceholder: string;
  yearPlaceholder: string;
  empty: string;
  openCalendar: string;
  chooseDate: string;
  clear: string;
  calendar?: CalendarLabels | undefined;
}

/** Texts announced and shown by `TimeInput` and its time-sliders popover. */
export interface TimeInputLabels {
  hour: string;
  minute: string;
  second: string;
  period: string;
  am: string;
  pm: string;
  hourPlaceholder: string;
  minutePlaceholder: string;
  secondPlaceholder: string;
  empty: string;
  openSliders: string;
  chooseTime: string;
  done: string;
  clear: string;
  sliders?: DateTimePickerLabels | undefined;
}

/** Accessible names for the year navigation buttons of `MonthPicker`. */
export interface MonthPickerLabels {
  previousYear: string;
  nextYear: string;
}

/** Accessible names for the decade navigation buttons of `YearPicker`. */
export interface YearPickerLabels {
  previousDecade: string;
  nextDecade: string;
}

export const ENGLISH_CALENDAR_LABELS: CalendarLabels = ENGLISH_PICKER_LABELS;

export const ENGLISH_RANGE_LABELS: DateRangePickerLabels = {
  ...ENGLISH_PICKER_LABELS,
  select: "Select dates",
  chooseRange: "Choose dates",
};

export const ENGLISH_DATE_INPUT_LABELS: DateInputLabels = {
  day: "Day",
  month: "Month",
  year: "Year",
  dayPlaceholder: "dd",
  monthPlaceholder: "mm",
  yearPlaceholder: "yyyy",
  empty: "Empty",
  openCalendar: "Open calendar",
  chooseDate: "Choose date",
  clear: "Clear date",
  calendar: ENGLISH_PICKER_LABELS,
};

export const ENGLISH_TIME_INPUT_LABELS: TimeInputLabels = {
  hour: "Hour",
  minute: "Minute",
  second: "Second",
  period: "Period",
  am: "AM",
  pm: "PM",
  hourPlaceholder: "hh",
  minutePlaceholder: "mm",
  secondPlaceholder: "ss",
  empty: "Empty",
  openSliders: "Open time picker",
  chooseTime: "Choose time",
  done: "Done",
  clear: "Clear time",
  sliders: ENGLISH_PICKER_LABELS,
};

export const ENGLISH_MONTH_PICKER_LABELS: MonthPickerLabels = {
  previousYear: "Previous year",
  nextYear: "Next year",
};

export const ENGLISH_YEAR_PICKER_LABELS: YearPickerLabels = {
  previousDecade: "Previous decade",
  nextDecade: "Next decade",
};

const DAY_BUTTON_BASE = /* @__PURE__ */ cn(
  "flex w-full cursor-pointer items-center justify-center rounded-check border border-transparent text-body-sm font-normal text-fg transition-colors outline-none",
  "hover:border-primary hover:bg-primary-light focus-visible:ring-2 focus-visible:ring-focus",
  "aria-disabled:cursor-not-allowed aria-disabled:opacity-25 aria-disabled:hover:border-transparent aria-disabled:hover:bg-transparent",
  "data-today:font-semibold data-today:text-primary-text",
  "data-in-range:rounded-none data-in-range:bg-primary-light data-in-range:text-primary-text",
  "data-selected:bg-primary data-selected:font-normal data-selected:text-on-primary data-selected:hover:border-primary data-selected:hover:bg-primary",
);

const SEGMENT_CLS = /* @__PURE__ */ cn(
  "inline-flex cursor-text items-center justify-center rounded-check px-1 py-0.5 text-center font-medium tabular-nums outline-none select-none",
  "focus:bg-primary focus:text-on-primary",
  "data-empty:font-normal data-empty:text-fg-secondary data-empty:focus:text-on-primary",
  "aria-disabled:cursor-not-allowed aria-disabled:text-fg-disabled",
);

const TIME_SLIDER_CLS = /* @__PURE__ */ cn(
  "h-2.5 w-full cursor-pointer appearance-none rounded-pill bg-muted opacity-70 transition-opacity outline-none",
  "hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-40",
  "[&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-3.75 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-check [&::-webkit-slider-thumb]:bg-primary",
  "[&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-3.75 [&::-moz-range-thumb]:rounded-check [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-primary",
);

const dayOrEmpty = (text: string): string => readPickerValue(text, "date")?.day ?? "";
const pad2 = (n: number): string => String(n).padStart(2, "0");
const formatYear4 = (year: number): string => String(Math.max(1, Math.min(9999, year))).padStart(4, "0");
const MONTH_PATTERN = /^(\d{4})-(0[1-9]|1[0-2])/;
const readMonth = (text: string | undefined): string => {
  if (!text) return "";
  const match = MONTH_PATTERN.exec(text);
  return match ? `${match[1]}-${match[2]}` : "";
};

/** Internal time sliders shared by `FastDateTimePickerComponent` and `FastTimeInputComponent`. */
@Component({
  selector: "fast-time-sliders",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div class="px-3 pt-2 pb-1">
      <div class="flex items-center justify-between py-1 text-body-sm text-fg">
        <span>{{ labels().time }}</span>
        <span dir="ltr" class="font-medium tabular-nums">
          {{ withSeconds() ? time() : time().slice(0, 5) }}
        </span>
      </div>
      <label class="grid grid-cols-[3.5rem_minmax(0,1fr)] items-center gap-3 py-1.5 text-body-sm text-fg">
        <span>{{ labels().hour }}</span>
        <input
          type="range"
          min="0"
          max="23"
          step="1"
          [value]="clock().hour"
          [disabled]="disabled()"
          [attr.aria-label]="labels().hour"
          [attr.data-initial-focus]="focusFirst() ? '' : null"
          [attr.class]="sliderCls"
          (input)="onHour($event)"
        />
      </label>
      <label class="grid grid-cols-[3.5rem_minmax(0,1fr)] items-center gap-3 py-1.5 text-body-sm text-fg">
        <span>{{ labels().minute }}</span>
        <input
          type="range"
          min="0"
          max="59"
          step="1"
          [value]="clock().minute"
          [disabled]="disabled()"
          [attr.aria-label]="labels().minute"
          [attr.class]="sliderCls"
          (input)="onMinute($event)"
        />
      </label>
      @if (withSeconds()) {
        <label class="grid grid-cols-[3.5rem_minmax(0,1fr)] items-center gap-3 py-1.5 text-body-sm text-fg">
          <span>{{ labels().second }}</span>
          <input
            type="range"
            min="0"
            max="59"
            step="1"
            [value]="clock().second"
            [disabled]="disabled()"
            [attr.aria-label]="labels().second"
            [attr.class]="sliderCls"
            (input)="onSecond($event)"
          />
        </label>
      }
    </div>
  `,
})
class FastTimeSlidersComponent {
  protected readonly sliderCls = TIME_SLIDER_CLS;

  readonly time = input.required<string>();
  readonly withSeconds = input(false, { transform: booleanAttribute });
  readonly labels = input<DateTimePickerLabels>(ENGLISH_PICKER_LABELS);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly focusFirst = input(false, { transform: booleanAttribute });
  readonly timeChange = output<string>();

  protected readonly clock = computed(() => clockOf(this.time()));

  protected onHour(event: Event): void {
    const next = (event.target as HTMLInputElement).valueAsNumber;
    const { minute, second } = this.clock();
    this.timeChange.emit(timeOf(next, minute, second));
  }

  protected onMinute(event: Event): void {
    const next = (event.target as HTMLInputElement).valueAsNumber;
    const { hour, second } = this.clock();
    this.timeChange.emit(timeOf(hour, next, second));
  }

  protected onSecond(event: Event): void {
    const next = (event.target as HTMLInputElement).valueAsNumber;
    const { hour, minute } = this.clock();
    this.timeChange.emit(timeOf(hour, minute, next));
  }
}

/**
 * Accessible month calendar grid supporting single date (`"yyyy-MM-dd"`) and range (`{ start, end }`) selection,
 * month/year drill-down, locale-aware weeks, and full RTL-aware keyboard grid navigation.
 */
@Component({
  selector: "fast-calendar",
  imports: [FastButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div
      role="group"
      [attr.aria-label]="ariaLabel() ?? null"
      [attr.class]="cn('w-64 text-body-sm text-fg', className())"
    >
      @if (effectiveMonth(); as month) {
        <div class="flex h-10 items-center justify-between px-2">
          <fast-button
            variant="subtle"
            size="small"
            className="text-fg [&_svg]:rtl:rotate-180"
            [aria-label]="view() === 'days' ? labels().previousMonth : labels().previousYear"
            [icon]="chevronLeft"
            (clicked)="stepMonth(view() === 'days' ? -1 : -12)"
          />
          <button
            type="button"
            [attr.aria-label]="
              view() === 'days'
                ? currentMonthTitle() + '. ' + labels().chooseMonth
                : currentYear() + '. ' + labels().backToCalendar
            "
            class="cursor-pointer rounded-sm px-2 py-1 text-body-lg font-semibold text-fg outline-none hover:bg-subtle focus-visible:ring-2 focus-visible:ring-focus"
            (click)="toggleView()"
          >
            {{ view() === "days" ? currentMonthTitle() : currentYear() }}
          </button>
          <fast-button
            variant="subtle"
            size="small"
            className="text-fg [&_svg]:rtl:rotate-180"
            [aria-label]="view() === 'days' ? labels().nextMonth : labels().nextYear"
            [icon]="chevronRight"
            (clicked)="stepMonth(view() === 'days' ? 1 : 12)"
          />
        </div>

        @if (view() === "days") {
          <table
            #gridEl
            role="grid"
            [attr.aria-label]="currentMonthTitle()"
            class="mx-1 mb-2 w-[calc(100%-0.5rem)] border-collapse"
            (keydown)="onGridKeyDown($event)"
          >
            <thead>
              <tr>
                @for (name of weekdays(); track name.long) {
                  <th
                    scope="col"
                    [attr.abbr]="name.long"
                    [attr.class]="
                      cn('h-8 text-center text-body-sm font-normal text-fg', compact() && 'tracking-[0.1rem]')
                    "
                  >
                    {{ name.narrow }}
                  </th>
                }
              </tr>
            </thead>
            <tbody>
              @for (week of weeks(); track week[0]?.day ?? $index) {
                <tr>
                  @for (cell of week; track cell.day) {
                    @if (!cell.inMonth) {
                      <td aria-hidden="true" class="p-0"></td>
                    } @else {
                      <td [attr.aria-selected]="cell.chosen || cell.between" class="p-0 text-center">
                        <button
                          type="button"
                          [attr.aria-label]="cell.label"
                          [attr.aria-disabled]="!cell.allowed ? 'true' : null"
                          [attr.tabindex]="cell.isTarget ? 0 : -1"
                          [attr.data-day]="cell.day"
                          [attr.data-selected]="cell.chosen ? '' : null"
                          [attr.data-in-range]="cell.between ? '' : null"
                          [attr.data-today]="cell.isToday ? '' : null"
                          [attr.aria-current]="cell.isToday ? 'date' : null"
                          [attr.data-focus-target]="cell.isTarget ? '' : null"
                          [attr.data-initial-focus]="cell.isTarget ? '' : null"
                          [attr.class]="cn(dayBtnCls, compact() ? 'h-6' : 'h-8')"
                          (click)="pick(cell.day)"
                        >
                          {{ cell.date }}
                        </button>
                      </td>
                    }
                  }
                </tr>
              }
            </tbody>
          </table>
        } @else {
          <div #monthListEl class="grid grid-cols-3 gap-1 px-3 pt-1 pb-3">
            @for (m of monthCells(); track m.month) {
              <button
                type="button"
                [attr.aria-label]="m.long"
                [attr.data-selected]="m.selected ? '' : null"
                [attr.data-today]="m.isToday ? '' : null"
                [attr.aria-current]="m.isToday ? 'date' : null"
                [attr.data-focus-target]="m.isCurrentView ? '' : null"
                [attr.class]="cn(dayBtnCls, 'h-9')"
                (click)="chooseMonth(m.month)"
              >
                {{ m.short }}
              </button>
            }
          </div>
        }
      }
    </div>
  `,
})
export class FastCalendarComponent {
  private readonly theme = inject(FastUiThemeService);
  private readonly platformId = inject(PLATFORM_ID);

  protected readonly cn = cn;
  protected readonly dayBtnCls = DAY_BUTTON_BASE;
  protected readonly chevronLeft = ChevronLeft;
  protected readonly chevronRight = ChevronRight;

  private readonly gridEl = viewChild<ElementRef<HTMLTableElement>>("gridEl");
  private readonly monthListEl = viewChild<ElementRef<HTMLDivElement>>("monthListEl");

  readonly mode = input<"single" | "range">("single");
  readonly value = model<string | DateRangeValue | null>(null);
  readonly min = input<string | undefined>(undefined);
  readonly max = input<string | undefined>(undefined);
  readonly labelsInput = input<CalendarLabels | undefined>(undefined, { alias: "labels" });
  readonly localeInput = input<Locale | undefined>(undefined, { alias: "locale" });
  protected readonly labels = computed<CalendarLabels>(() => ({
    ...ENGLISH_CALENDAR_LABELS,
    ...this.theme.labels().picker,
    ...this.labelsInput(),
  }));
  protected readonly locale = computed<Locale>(() => this.localeInput() ?? this.theme.locale() ?? enUS);
  readonly defaultMonth = input<string | undefined>(undefined);
  readonly compact = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  protected readonly view = signal<"days" | "months">("days");
  private readonly movedMonth = signal<string | null>(null);
  private readonly movedDay = signal<string | null>(null);

  private readonly today = computed(() => (isPlatformBrowser(this.platformId) ? (currentParts().day ?? null) : null));
  private readonly bounds = computed(() => readBounds(this.min(), this.max(), "date"));

  private readonly range = computed<DateRangeValue | null>(() => {
    if (this.mode() !== "range") return null;
    const val = this.value();
    if (!val || typeof val !== "object") return { start: "", end: "" };
    return { start: dayOrEmpty(val.start), end: dayOrEmpty(val.end) };
  });

  private readonly single = computed<string>(() => {
    if (this.mode() === "range") return "";
    const val = this.value();
    return typeof val === "string" ? dayOrEmpty(val) : "";
  });

  private readonly anchor = computed<string | null>(() => {
    const picked = this.range() ? this.range()!.start : this.single();
    const def = this.defaultMonth();
    const defDay = def ? dayOrEmpty(`${def.slice(0, 7)}-01`) : "";
    const startDay = picked || defDay || this.today() || "2026-01-01";
    return nearestAllowedDay(startDay, this.bounds());
  });

  protected readonly effectiveMonth = computed<string | null>(() => {
    const moved = this.movedMonth();
    if (moved !== null) return moved;
    const anc = this.anchor();
    return anc ? monthOf(anc) : null;
  });

  private readonly focusDay = computed<string>(() => this.movedDay() ?? this.anchor() ?? "2026-01-01");

  private readonly focusTarget = computed<string>(() => {
    const month = this.effectiveMonth() ?? "2026-01";
    const fd = this.focusDay();
    return monthOf(fd) === month ? fd : `${month}-01`;
  });

  protected readonly currentMonthTitle = computed(() => monthTitle(this.effectiveMonth() ?? "2026-01", this.locale()));
  protected readonly currentYear = computed(() => yearOf(this.effectiveMonth() ?? "2026-01"));
  protected readonly weekdays = computed(() => weekdayNames(this.locale()));

  protected readonly weeks = computed(() => {
    const month = this.effectiveMonth() ?? "2026-01";
    const loc = this.locale();
    const bounds = this.bounds();
    const r = this.range();
    const s = this.single();
    const td = this.today();
    const target = this.focusTarget();

    return monthWeeks(month, loc).map((week) =>
      week.map((cell) => {
        const chosen = r ? cell.day === r.start || (r.end !== "" && cell.day === r.end) : cell.day === s;
        const between = r !== null && r.start !== "" && r.end !== "" && cell.day > r.start && cell.day < r.end;
        return {
          ...cell,
          chosen,
          between,
          allowed: isDayAllowed(cell.day, bounds),
          isToday: td !== null && cell.day === td,
          isTarget: cell.day === target,
          label: dayLabel(cell.day, loc),
        };
      }),
    );
  });

  protected readonly monthCells = computed(() => {
    const month = this.effectiveMonth() ?? "2026-01";
    const yr = yearOf(month);
    const td = this.today();
    const fd = this.focusDay();
    return monthNames(this.locale()).map((name, index) => {
      const key = shiftMonth(`${yr}-01`, index);
      return {
        month: key,
        short: name.short,
        long: name.long,
        selected: monthOf(fd) === key,
        isToday: td !== null && monthOf(td) === key,
        isCurrentView: key === month,
      };
    });
  });

  protected stepMonth(by: number): void {
    const cur = this.effectiveMonth() ?? "2026-01";
    this.movedMonth.set(shiftMonth(cur, by));
  }

  protected toggleView(): void {
    const next = this.view() === "days" ? "months" : "days";
    this.view.set(next);
    focusSoon(() => {
      const container = next === "days" ? this.gridEl()?.nativeElement : this.monthListEl()?.nativeElement;
      return container?.querySelector<HTMLElement>("[data-focus-target]");
    });
  }

  protected chooseMonth(month: string): void {
    this.movedMonth.set(month);
    this.movedDay.set(`${month}-01`);
    this.view.set("days");
    focusSoon(() => this.gridEl()?.nativeElement.querySelector<HTMLElement>("[data-focus-target]"));
  }

  protected pick(day: string): void {
    this.movedDay.set(day);
    if (!isDayAllowed(day, this.bounds())) return;
    if (this.mode() === "range") {
      const r = this.range() ?? { start: "", end: "" };
      if (r.start === "" || r.end !== "" || day < r.start) {
        this.value.set({ start: day, end: "" });
      } else {
        this.value.set({ start: r.start, end: day });
      }
    } else {
      this.value.set(day);
    }
  }

  protected onGridKeyDown(event: KeyboardEvent): void {
    const day = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-day]")?.dataset["day"];
    if (day === undefined) return;
    const forward = this.theme.direction() === "rtl" ? -1 : 1;
    const jump = event.shiftKey ? 12 : 1;
    const loc = this.locale();
    const moves: Record<string, string> = {
      ArrowRight: shiftDay(day, forward),
      ArrowLeft: shiftDay(day, -forward),
      ArrowDown: shiftDay(day, 7),
      ArrowUp: shiftDay(day, -7),
      Home: weekEdge(day, "start", loc),
      End: weekEdge(day, "end", loc),
      PageDown: shiftDayByMonths(day, jump),
      PageUp: shiftDayByMonths(day, -jump),
    };
    const next = Object.hasOwn(moves, event.key) ? moves[event.key] : undefined;
    if (next === undefined) return;
    event.preventDefault();
    this.movedDay.set(next);
    this.movedMonth.set(monthOf(next));
    focusSoon(() => this.gridEl()?.nativeElement.querySelector<HTMLElement>("[data-focus-target]"));
  }
}

/** Named quick-select date range preset displayed beside the range calendar (e.g. `"Last 7 days"`). */
export interface DateRangePreset {
  label: string;
  range: DateRangeValue;
}

/** Popover trigger + `FastCalendarComponent` for choosing a `{ start, end }` date range, portaled via CDK Overlay. */
@Component({
  selector: "fast-date-range-picker",
  imports: [OverlayModule, FastCalendarComponent, FastIconComponent],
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
          [attr.aria-haspopup]="'dialog'"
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
          <span
            [attr.id]="valueId"
            [attr.class]="cn('min-w-0 flex-1 truncate text-start', !displayText() && 'text-fg-tertiary')"
          >
            @if (!displayText()) {
              {{ shownText() }}
            } @else {
              <bdi dir="ltr">{{ displayText() }}</bdi>
            }
          </span>
          <span class="flex shrink-0 text-fg-tertiary [&_svg]:size-4" aria-hidden="true">
            <fast-icon [icon]="icon() ?? calendarIcon" className="size-4" />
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
          (detach)="open.set(false)"
          (overlayOutsideClick)="onOutsideClick($event)"
          (overlayKeydown)="onOverlayKeydown($event)"
        >
          <div
            #popupEl
            role="dialog"
            [attr.aria-label]="labels().chooseRange"
            [attr.class]="cn(popup.popup, 'flex flex-col overflow-x-hidden p-0 sm:flex-row')"
          >
            @if (presets().length > 0) {
              <div
                class="flex shrink-0 flex-wrap gap-1 border-b border-line p-2 sm:w-40 sm:flex-col sm:border-e sm:border-b-0"
              >
                @for (preset of presets(); track preset.label) {
                  <button
                    type="button"
                    (click)="applyPreset(preset)"
                    [attr.class]="cn(popup.item, 'w-auto text-start text-caption sm:w-full')"
                  >
                    {{ preset.label }}
                  </button>
                }
              </div>
            }
            <fast-calendar
              mode="range"
              [value]="value()"
              [min]="min()"
              [max]="max()"
              [labels]="labels()"
              [locale]="locale()"
              (valueChange)="onRangeChange($event)"
            />
          </div>
        </ng-template>
      </div>
    }
  `,
})
export class FastDateRangePickerComponent {
  private readonly theme = inject(FastUiThemeService);
  protected readonly cn = cn;
  protected readonly popup = popup;
  protected readonly fieldControl = fieldControl;
  protected readonly calendarIcon = CalendarDays;
  protected readonly positions = DROPDOWN_POSITIONS;
  protected readonly valueId = inject(FastIdService).next("fast-drp-val");

  private readonly triggerBtn = viewChild<ElementRef<HTMLButtonElement>>("triggerBtn");
  private readonly popupEl = viewChild<ElementRef<HTMLDivElement>>("popupEl");
  protected readonly open = signal(false);

  readonly value = model<DateRangeValue>({ start: "", end: "" });
  readonly min = input<string | undefined>(undefined);
  readonly max = input<string | undefined>(undefined);
  /** Optional quick-select presets shown alongside the calendar (e.g. `"Last 7 days"`). */
  readonly presets = input<readonly DateRangePreset[]>([]);
  readonly placeholder = input<string | undefined>(undefined);
  readonly labels = input<DateRangePickerLabels>(ENGLISH_RANGE_LABELS);
  readonly localeInput = input<Locale | undefined>(undefined, { alias: "locale" });
  protected readonly locale = computed<Locale>(() => this.localeInput() ?? this.theme.locale() ?? enUS);
  readonly size = input<FieldSize>("medium");
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly icon = input<FastIconNode | FastIconName | undefined>(undefined);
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

  protected readonly isOpen = computed(() => this.open() && !this.disabled() && !this.readonly());

  protected readonly displayText = computed(() => {
    const v = this.value();
    const loc = this.locale();
    const start = formatPickerValue(v?.start ?? "", "date", { withSeconds: false, dayMonth: false, locale: loc });
    if (start === "") return "";
    const end = formatPickerValue(v?.end ?? "", "date", { withSeconds: false, dayMonth: false, locale: loc });
    return `${start} – ${end === "" ? "…" : end}`;
  });

  protected readonly shownText = computed(() => this.displayText() || this.placeholder() || this.labels().select);

  protected readonly computedAriaLabel = computed(
    () => `${this.ariaLabel() ?? this.labels().chooseRange}: ${this.shownText()}`,
  );

  protected toggle(): void {
    if (this.disabled() || this.readonly()) return;
    const next = !this.open();
    this.open.set(next);
    if (next) {
      focusSoon(() => this.popupEl()?.nativeElement.querySelector<HTMLElement>("[data-focus-target]"));
    } else {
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

  protected applyPreset(preset: DateRangePreset): void {
    if (this.disabled() || this.readonly()) return;
    this.value.set({ start: preset.range.start, end: preset.range.end });
    this.close(true);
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

  protected onRangeChange(next: string | DateRangeValue | null): void {
    if (next && typeof next === "object") {
      this.value.set(next);
      if (next.end !== "") this.close(true);
    }
  }
}

/**
 * Date, datetime, and time picker with portaled calendar + month/year drill-down, hour/minute/second sliders,
 * and Today/Now, Clear, and Done controls.
 */
@Component({
  selector: "fast-date-time-picker",
  imports: [OverlayModule, FastButtonComponent, FastCalendarComponent, FastIconComponent, FastTimeSlidersComponent],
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
          [attr.aria-haspopup]="'dialog'"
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
          <span
            [attr.id]="valueId"
            [attr.class]="cn('min-w-0 flex-1 truncate text-start', !formattedText() && 'text-fg-tertiary')"
          >
            @if (!formattedText()) {
              {{ shownText() }}
            } @else {
              <bdi dir="ltr">{{ formattedText() }}</bdi>
            }
          </span>
          <span class="flex shrink-0 text-fg-tertiary [&_svg]:size-4" aria-hidden="true">
            <fast-icon [icon]="icon() ?? (mode() === 'time' ? clockIcon : calendarIcon)" className="size-4" />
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
          (detach)="open.set(false)"
          (overlayOutsideClick)="onOutsideClick($event)"
          (overlayKeydown)="onOverlayKeydown($event)"
        >
          <div
            #popupEl
            role="dialog"
            [attr.aria-label]="panelLabel()"
            [attr.class]="cn(popup.popup, 'overflow-x-hidden p-0')"
          >
            <div class="w-64 text-body-sm text-fg">
              @if (mode() !== "time") {
                <fast-calendar
                  mode="single"
                  [compact]="true"
                  [value]="parts()?.day ?? ''"
                  [min]="bounds().min?.day ?? undefined"
                  [max]="bounds().max?.day ?? undefined"
                  [labels]="labels()"
                  [locale]="locale()"
                  (valueChange)="onDayPick($event)"
                />
              }
              @if (mode() !== "date") {
                <fast-time-sliders
                  [time]="parts()?.time ?? fallbackTime()"
                  [withSeconds]="withSeconds()"
                  [labels]="labels()"
                  [disabled]="mode() === 'datetime' && parts() === null"
                  [focusFirst]="mode() === 'time'"
                  (timeChange)="onTimeSlide($event)"
                />
              }
              <div class="flex items-center justify-between gap-2 px-3 pt-2 pb-3">
                <span class="flex items-center gap-2">
                  @if (showNow()) {
                    <fast-button
                      variant="primary"
                      size="small"
                      className="shadow-none"
                      [disabled]="!isNowAllowed()"
                      (clicked)="pickNow()"
                    >
                      {{ mode() === "date" ? labels().today : labels().now }}
                    </fast-button>
                  }
                  @if (clearable()) {
                    <fast-button
                      variant="primary"
                      size="small"
                      className="shadow-none"
                      [disabled]="parts() === null"
                      (clicked)="value.set('')"
                    >
                      {{ labels().clear }}
                    </fast-button>
                  }
                </span>
                <fast-button
                  variant="primary"
                  size="small"
                  className="shadow-none"
                  [disabled]="parts() === null && mode() !== 'time'"
                  (clicked)="finish()"
                >
                  {{ labels().done }}
                </fast-button>
              </div>
            </div>
          </div>
        </ng-template>
      </div>
    }
  `,
})
export class FastDateTimePickerComponent {
  private readonly theme = inject(FastUiThemeService);
  private readonly platformId = inject(PLATFORM_ID);

  protected readonly cn = cn;
  protected readonly popup = popup;
  protected readonly fieldControl = fieldControl;
  protected readonly calendarIcon = CalendarDays;
  protected readonly clockIcon = Clock;
  protected readonly positions = DROPDOWN_POSITIONS;
  protected readonly valueId = inject(FastIdService).next("fast-dtp-val");

  private readonly triggerBtn = viewChild<ElementRef<HTMLButtonElement>>("triggerBtn");
  private readonly popupEl = viewChild<ElementRef<HTMLDivElement>>("popupEl");
  protected readonly open = signal(false);
  private readonly openedFallback = signal<string>("09:00:00");

  readonly value = model<string>("");
  readonly mode = input<PickerKind>("date");
  readonly showSeconds = input(false, { transform: booleanAttribute });
  readonly min = input<string | undefined>(undefined);
  readonly max = input<string | undefined>(undefined);
  readonly defaultTime = input<string | undefined>(undefined);
  readonly clearable = input(false, { transform: booleanAttribute });
  readonly showNow = input(true, { transform: booleanAttribute });
  readonly display = input<"full" | "dayMonth">("full");
  readonly placeholder = input<string | undefined>(undefined);
  readonly labelsInput = input<DateTimePickerLabels | undefined>(undefined, { alias: "labels" });
  readonly localeInput = input<Locale | undefined>(undefined, { alias: "locale" });
  protected readonly labels = computed<DateTimePickerLabels>(() => ({
    ...ENGLISH_PICKER_LABELS,
    ...this.theme.labels().picker,
    ...this.labelsInput(),
  }));
  protected readonly locale = computed<Locale>(() => this.localeInput() ?? this.theme.locale() ?? enUS);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly size = input<FieldSize>("medium");
  readonly icon = input<FastIconNode | FastIconName | undefined>(undefined);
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

  protected readonly isOpen = computed(() => this.open() && !this.disabled() && !this.readonly());
  protected readonly withSeconds = computed(() => this.showSeconds() && this.mode() !== "date");
  protected readonly bounds = computed(() => readBounds(this.min(), this.max(), this.mode()));
  protected readonly parts = computed(() => readPickerValue(this.value(), this.mode()));
  protected readonly fallbackTime = computed(() => roundTime(this.openedFallback(), this.withSeconds()));

  protected readonly formattedText = computed(() =>
    formatPickerValue(this.value(), this.mode(), {
      withSeconds: this.withSeconds(),
      dayMonth: this.display() === "dayMonth",
      locale: this.locale(),
    }),
  );

  protected readonly shownText = computed(() => this.formattedText() || this.placeholder() || this.labels().select);

  protected readonly panelLabel = computed(() => {
    const l = this.labels();
    return this.mode() === "date" ? l.chooseDate : this.mode() === "time" ? l.chooseTime : l.chooseDateTime;
  });

  protected readonly computedAriaLabel = computed(
    () => `${this.ariaLabel() ?? this.panelLabel()}: ${this.shownText()}`,
  );

  protected readonly isNowAllowed = computed(() => {
    if (this.mode() === "time") return true;
    const today = isPlatformBrowser(this.platformId) ? (currentParts().day ?? "") : "";
    return today === "" ? true : isDayAllowed(today, this.bounds());
  });

  protected toggle(): void {
    if (this.disabled() || this.readonly()) return;
    const next = !this.open();
    if (next) {
      this.openedFallback.set(roundTime(timeOrNow(this.defaultTime()), this.withSeconds()));
    }
    this.open.set(next);
    if (next) {
      focusSoon(() => this.popupEl()?.nativeElement.querySelector<HTMLElement>("[data-initial-focus]"));
    } else {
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

  protected onOverlayKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape") {
      event.preventDefault();
      this.close(true);
    }
  }

  private send(next: PickerParts): void {
    const clamped = clampPickerParts(next, this.mode(), this.bounds());
    this.value.set(joinPickerValue(clamped, this.mode(), this.withSeconds()));
  }

  protected onDayPick(next: string | DateRangeValue | null): void {
    if (typeof next !== "string" || !next) return;
    if (!isDayAllowed(next, this.bounds())) return;
    this.send({ day: next, time: this.mode() === "date" ? null : (this.parts()?.time ?? this.fallbackTime()) });
  }

  protected onTimeSlide(time: string): void {
    if (this.mode() === "time") {
      this.send({ day: null, time });
    } else {
      const day = this.parts()?.day;
      if (day) this.send({ day, time });
    }
  }

  protected pickNow(): void {
    const now = currentParts();
    const time = roundTime(now.time ?? "00:00:00", this.withSeconds());
    const kind = this.mode();
    this.send(
      kind === "date" ? { day: now.day, time: null } : kind === "time" ? { day: null, time } : { day: now.day, time },
    );
    this.close(true);
  }

  protected finish(): void {
    if (this.mode() === "time" && this.parts() === null) {
      this.send({ day: null, time: this.fallbackTime() });
    }
    this.close(true);
  }
}

/**
 * Keyboard-editable date input split into day, month, and year `role="spinbutton"` segments with digit buffering,
 * auto-advance, paste parsing, min/max bounds, and an optional portaled `FastCalendarComponent`.
 */
@Component({
  selector: "fast-date-input",
  imports: [OverlayModule, FastButtonComponent, FastCalendarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (!hidden()) {
      <div
        #containerEl
        cdkOverlayOrigin
        #origin="cdkOverlayOrigin"
        [attr.id]="id() ?? null"
        role="group"
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.aria-labelledby]="ariaLabelledBy() ?? null"
        [attr.aria-describedby]="ariaDescribedBy() ?? null"
        [attr.data-invalid]="invalid() ? '' : null"
        [attr.data-disabled]="disabled() ? '' : null"
        [attr.class]="cn(fieldControl({ size: size() }), 'justify-between gap-1', className())"
      >
        <bdi dir="ltr" class="inline-flex min-w-0 flex-1 items-center gap-0.5 text-fg">
          @for (seg of segmentEntries(); track seg.key; let i = $index; let last = $last) {
            <span class="inline-flex items-center">
              <span
                role="spinbutton"
                [attr.tabindex]="disabled() ? -1 : 0"
                [attr.aria-label]="seg.label"
                [attr.aria-valuemin]="seg.min"
                [attr.aria-valuemax]="seg.max"
                [attr.aria-valuenow]="seg.val"
                [attr.aria-valuetext]="seg.val === null ? labels().empty : seg.text"
                [attr.aria-disabled]="disabled() ? 'true' : null"
                [attr.aria-invalid]="invalid() ? 'true' : null"
                [attr.aria-required]="required() ? 'true' : null"
                [attr.data-segment]="seg.key"
                [attr.data-empty]="seg.val === null ? '' : null"
                [attr.class]="cn(segmentCls, seg.key === 'year' ? 'min-w-11' : 'min-w-6.5')"
                (focus)="onSegmentFocus(seg.key)"
                (blur)="onSegmentBlur($event)"
                (paste)="onPaste($event)"
                (keydown)="onSegmentKeyDown(seg.key, i, $event)"
              >
                {{ seg.text }}
              </span>
              @if (!last) {
                <span aria-hidden="true" class="px-0.5 text-fg-tertiary select-none">{{ separator() }}</span>
              }
            </span>
          }
        </bdi>

        <span class="inline-flex shrink-0 items-center gap-0.5">
          @if (clearable() && hasAnyPart() && !disabled() && !readonly()) {
            <fast-button
              variant="icon"
              size="small"
              [aria-label]="labels().clear"
              [icon]="closeIcon"
              (clicked)="clear()"
            />
          }
          @if (showCalendar()) {
            <fast-button
              #calTrigger
              variant="icon"
              size="small"
              className="-me-1"
              [disabled]="disabled() || readonly()"
              [attr.aria-expanded]="isOpen()"
              aria-haspopup="dialog"
              [aria-label]="labels().openCalendar"
              [icon]="calendarIcon"
              (clicked)="toggleCalendar()"
            />
          }
        </span>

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
          <div #popupEl role="dialog" [attr.aria-label]="labels().chooseDate" [attr.class]="cn(popup.popup, 'p-1')">
            <fast-calendar
              mode="single"
              [value]="value()"
              [min]="min()"
              [max]="max()"
              [locale]="locale()"
              [labels]="labels().calendar ?? defaultCalendarLabels"
              (valueChange)="onCalSelect($event)"
            />
          </div>
        </ng-template>
      </div>
    }
  `,
})
export class FastDateInputComponent {
  protected readonly cn = cn;
  protected readonly popup = popup;
  protected readonly fieldControl = fieldControl;
  protected readonly segmentCls = SEGMENT_CLS;
  protected readonly calendarIcon = CalendarDays;
  protected readonly closeIcon = X;
  protected readonly positions = POPOVER_END_POSITIONS;
  protected readonly defaultCalendarLabels = ENGLISH_PICKER_LABELS;

  private readonly containerEl = viewChild<ElementRef<HTMLDivElement>>("containerEl");
  private readonly popupEl = viewChild<ElementRef<HTMLDivElement>>("popupEl");

  readonly value = model<string>("");
  readonly order = input<DateOrder>("dmy");
  readonly min = input<string | undefined>(undefined);
  readonly max = input<string | undefined>(undefined);
  readonly showCalendar = input(true, { transform: booleanAttribute });
  readonly clearable = input(false, { transform: booleanAttribute });
  readonly labels = input<DateInputLabels>(ENGLISH_DATE_INPUT_LABELS);
  readonly localeInput = input<Locale | undefined>(undefined, { alias: "locale" });
  private readonly themeForLocale = inject(FastUiThemeService);
  protected readonly locale = computed<Locale>(() => this.localeInput() ?? this.themeForLocale.locale() ?? enUS);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly size = input<FieldSize>("medium");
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

  protected readonly open = signal(false);
  protected readonly isOpen = computed(() => this.open() && !this.disabled() && !this.readonly());

  private readonly draft = signal<DateSegments>({ day: null, month: null, year: null });
  private lastSynced = "";
  private buffer: { segment: DateSegmentKey | null; text: string } = { segment: null, text: "" };

  private readonly bounds = computed(() => readBounds(this.min(), this.max(), "date"));
  protected readonly segments = computed(() => DATE_ORDER_SEGMENTS[this.order()]);
  protected readonly separator = computed(() => DATE_ORDER_SEPARATOR[this.order()]);
  protected readonly hasAnyPart = computed(() => {
    const d = this.draft();
    return d.day !== null || d.month !== null || d.year !== null;
  });

  protected readonly segmentEntries = computed(() => {
    const d = this.draft();
    const l = this.labels();
    const placeholders = { day: l.dayPlaceholder, month: l.monthPlaceholder, year: l.yearPlaceholder };
    return this.segments().map((key) => {
      const val = d[key];
      const range =
        key === "day"
          ? { min: 1, max: daysInMonth(d.year, d.month) }
          : key === "month"
            ? { min: 1, max: 12 }
            : { min: 1, max: 9999 };
      return {
        key,
        val,
        min: range.min,
        max: range.max,
        label: key === "day" ? l.day : key === "month" ? l.month : l.year,
        text: formatDateSegmentText(d, key, placeholders),
      };
    });
  });

  constructor() {
    effect(() => {
      const v = this.value();
      if (v !== this.lastSynced) {
        this.lastSynced = v;
        this.draft.set(parseDateValue(v));
      }
    });
  }

  private commitDraft(next: DateSegments): void {
    this.draft.set(next);
    const formatted = formatDateValue(next);
    if (formatted !== "" && !isDayAllowed(formatted, this.bounds())) return;
    if (formatted !== this.lastSynced) {
      this.lastSynced = formatted;
      this.value.set(formatted);
    }
  }

  private focusSegment(index: number): void {
    const key = this.segments()[index];
    if (!key) return;
    this.buffer = { segment: key, text: "" };
    this.containerEl()?.nativeElement.querySelector<HTMLElement>(`[data-segment="${key}"]`)?.focus();
  }

  protected onSegmentFocus(segment: DateSegmentKey): void {
    this.buffer = { segment, text: "" };
  }

  protected onSegmentBlur(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (this.containerEl()?.nativeElement.contains(next) || this.isOpen()) return;
    this.buffer = { segment: null, text: "" };
    const formatted = formatDateValue(this.draft());
    if (formatted !== "" && !isDayAllowed(formatted, this.bounds())) {
      const clamped = nearestAllowedDay(formatted, this.bounds());
      this.draft.set(parseDateValue(clamped));
      this.lastSynced = clamped;
      this.value.set(clamped);
    }
    this.blurred.emit();
    this.touch.emit();
  }

  protected onSegmentKeyDown(segment: DateSegmentKey, index: number, event: KeyboardEvent): void {
    if (this.disabled()) return;
    const segs = this.segments();

    if (event.key === "ArrowRight" || event.key === "/" || event.key === "-" || event.key === ".") {
      if (index < segs.length - 1) {
        event.preventDefault();
        this.focusSegment(index + 1);
      }
      return;
    }

    if (event.key === "ArrowLeft") {
      if (index > 0) {
        event.preventDefault();
        this.focusSegment(index - 1);
      }
      return;
    }

    if (this.readonly()) return;

    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      this.buffer = { segment, text: "" };
      const todayStr = currentParts().day ?? "2026-01-01";
      const fallback = {
        year: Number(todayStr.slice(0, 4)),
        month: Number(todayStr.slice(5, 7)),
        day: Number(todayStr.slice(8, 10)),
      };
      this.commitDraft(stepDateSegment(this.draft(), segment, event.key === "ArrowUp" ? 1 : -1, fallback));
      return;
    }

    if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      this.buffer = { segment, text: "" };
      const d = this.draft();
      const isEnd = event.key === "End";
      const next: DateSegments =
        segment === "day"
          ? { ...d, day: isEnd ? daysInMonth(d.year, d.month) : 1 }
          : segment === "month"
            ? { ...d, month: isEnd ? 12 : 1 }
            : { ...d, year: isEnd ? 9999 : 1900 };
      this.commitDraft(next);
      return;
    }

    if (event.key === "Backspace" || event.key === "Delete") {
      event.preventDefault();
      this.buffer = { segment, text: "" };
      const cur = this.draft();
      this.commitDraft({ ...cur, [segment]: null });
      if (event.key === "Backspace" && cur[segment] === null && index > 0) {
        this.focusSegment(index - 1);
      }
      return;
    }

    if (event.key.length === 1 && event.key >= "0" && event.key <= "9" && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      const activeBuffer = this.buffer.segment === segment ? this.buffer.text : "";
      const result = typeDateDigit(this.draft(), segment, Number(event.key), activeBuffer);
      this.buffer = { segment, text: result.nextBuffer };
      this.commitDraft(result.parts);
      if (result.advance && index < segs.length - 1) {
        this.focusSegment(index + 1);
      }
    }
  }

  protected onPaste(event: ClipboardEvent): void {
    if (this.disabled() || this.readonly()) {
      event.preventDefault();
      return;
    }
    const text = event.clipboardData?.getData("text") ?? "";
    const parsed = parsePastedDate(text, this.order());
    if (!parsed) return;
    event.preventDefault();
    if (!isDayAllowed(parsed, this.bounds())) return;
    this.draft.set(parseDateValue(parsed));
    this.lastSynced = parsed;
    this.value.set(parsed);
  }

  protected clear(): void {
    if (this.disabled() || this.readonly()) return;
    this.draft.set({ day: null, month: null, year: null });
    this.lastSynced = "";
    this.value.set("");
    this.focusSegment(0);
  }

  protected toggleCalendar(): void {
    if (this.disabled() || this.readonly()) return;
    const next = !this.open();
    this.open.set(next);
    if (next) {
      focusSoon(() => this.popupEl()?.nativeElement.querySelector<HTMLElement>("[data-focus-target]"));
    } else {
      this.blurred.emit();
      this.touch.emit();
    }
  }

  protected onOutsideClick(event: MouseEvent): void {
    if (this.containerEl()?.nativeElement.contains(event.target as Node)) return;
    this.open.set(false);
    this.blurred.emit();
    this.touch.emit();
  }

  protected onOverlayKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape") {
      event.preventDefault();
      this.open.set(false);
      this.blurred.emit();
      this.touch.emit();
      this.focusSegment(0);
    }
  }

  protected onCalSelect(next: string | DateRangeValue | null): void {
    if (typeof next !== "string") return;
    this.draft.set(parseDateValue(next));
    this.lastSynced = next;
    this.value.set(next);
    this.open.set(false);
    this.focusSegment(0);
  }
}

/**
 * Keyboard-editable time input in 24-hour (`24`) or 12-hour (`12`, with AM/PM) format with optional seconds,
 * min/max bounds, paste parsing, and an optional portaled `TimeSliders` popover.
 */
@Component({
  selector: "fast-time-input",
  imports: [OverlayModule, FastButtonComponent, FastTimeSlidersComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (!hidden()) {
      <div
        #containerEl
        cdkOverlayOrigin
        #origin="cdkOverlayOrigin"
        [attr.id]="id() ?? null"
        role="group"
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.aria-labelledby]="ariaLabelledBy() ?? null"
        [attr.aria-describedby]="ariaDescribedBy() ?? null"
        [attr.data-invalid]="invalid() ? '' : null"
        [attr.data-disabled]="disabled() ? '' : null"
        [attr.class]="cn(fieldControl({ size: size() }), 'justify-between gap-1', className())"
      >
        <bdi dir="ltr" class="inline-flex min-w-0 flex-1 items-center gap-0.5 text-fg">
          @for (seg of segmentEntries(); track seg.key; let i = $index) {
            <span class="inline-flex items-center">
              <span
                role="spinbutton"
                [attr.tabindex]="disabled() ? -1 : 0"
                [attr.aria-label]="seg.label"
                [attr.aria-valuemin]="seg.min"
                [attr.aria-valuemax]="seg.max"
                [attr.aria-valuenow]="seg.now"
                [attr.aria-valuetext]="seg.valueText"
                [attr.aria-disabled]="disabled() ? 'true' : null"
                [attr.aria-invalid]="invalid() ? 'true' : null"
                [attr.aria-required]="required() ? 'true' : null"
                [attr.data-segment]="seg.key"
                [attr.data-empty]="seg.empty ? '' : null"
                [attr.class]="cn(segmentCls, seg.key === 'period' ? 'ms-1 min-w-8 uppercase' : 'min-w-6.5')"
                (focus)="onSegmentFocus(seg.key)"
                (blur)="onSegmentBlur($event)"
                (paste)="onPaste($event)"
                (keydown)="onSegmentKeyDown(seg.key, i, $event)"
                (click)="seg.key === 'period' && togglePeriod()"
              >
                {{ seg.display }}
              </span>
              @if (seg.showColon) {
                <span aria-hidden="true" class="px-0.5 text-fg-tertiary select-none">:</span>
              }
            </span>
          }
        </bdi>

        <span class="inline-flex shrink-0 items-center gap-0.5">
          @if (clearable() && hasAnyPart() && !disabled() && !readonly()) {
            <fast-button
              variant="icon"
              size="small"
              [aria-label]="labels().clear"
              [icon]="closeIcon"
              (clicked)="clear()"
            />
          }
          @if (showSliders()) {
            <fast-button
              variant="icon"
              size="small"
              className="-me-1"
              [disabled]="disabled() || readonly()"
              [attr.aria-expanded]="isOpen()"
              aria-haspopup="dialog"
              [aria-label]="labels().openSliders"
              [icon]="clockIcon"
              (clicked)="toggleSliders()"
            />
          }
        </span>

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
            role="dialog"
            [attr.aria-label]="labels().chooseTime"
            [attr.class]="cn(popup.popup, 'w-64 p-0')"
          >
            <fast-time-sliders
              [time]="sliderTime()"
              [withSeconds]="showSeconds()"
              [labels]="labels().sliders ?? defaultSliderLabels"
              [disabled]="disabled()"
              [focusFirst]="true"
              (timeChange)="onSliderChange($event)"
            />
            <div class="flex justify-end border-t border-line px-3 py-2">
              <fast-button variant="primary" size="small" (clicked)="closeSliders(true)">
                {{ labels().done }}
              </fast-button>
            </div>
          </div>
        </ng-template>
      </div>
    }
  `,
})
export class FastTimeInputComponent {
  protected readonly cn = cn;
  protected readonly popup = popup;
  protected readonly fieldControl = fieldControl;
  protected readonly segmentCls = SEGMENT_CLS;
  protected readonly clockIcon = Clock;
  protected readonly closeIcon = X;
  protected readonly positions = POPOVER_END_POSITIONS;
  protected readonly defaultSliderLabels = ENGLISH_PICKER_LABELS;

  private readonly containerEl = viewChild<ElementRef<HTMLDivElement>>("containerEl");
  private readonly popupEl = viewChild<ElementRef<HTMLDivElement>>("popupEl");

  readonly value = model<string>("");
  readonly hourCycle = input<TimeHourCycle>(24);
  readonly showSeconds = input(false, { transform: booleanAttribute });
  readonly min = input<string | undefined>(undefined);
  readonly max = input<string | undefined>(undefined);
  readonly showSliders = input(true, { transform: booleanAttribute });
  readonly clearable = input(false, { transform: booleanAttribute });
  readonly labels = input<TimeInputLabels>(ENGLISH_TIME_INPUT_LABELS);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly size = input<FieldSize>("medium");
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

  protected readonly open = signal(false);
  protected readonly isOpen = computed(() => this.open() && !this.disabled() && !this.readonly());

  private readonly draft = signal<TimeSegments>({ hour: null, minute: null, second: null, period: "am" });
  private lastSynced = "";
  private buffer: { segment: TimeSegmentKey | null; text: string } = { segment: null, text: "" };

  private readonly bounds = computed(() => readBounds(this.min(), this.max(), "time"));
  protected readonly segments = computed<readonly TimeSegmentKey[]>(() => [
    "hour",
    "minute",
    ...(this.showSeconds() ? (["second"] as const) : []),
    ...(this.hourCycle() === 12 ? (["period"] as const) : []),
  ]);

  protected readonly hasAnyPart = computed(() => {
    const d = this.draft();
    return d.hour !== null || d.minute !== null || (this.showSeconds() && d.second !== null);
  });

  protected readonly sliderTime = computed(() =>
    roundTime(
      readPickerValue(this.value(), "time")?.time ?? (this.isOpen() ? timeOrNow(undefined) : "00:00:00"),
      this.showSeconds(),
    ),
  );

  protected readonly segmentEntries = computed(() => {
    const d = this.draft();
    const cycle = this.hourCycle();
    const l = this.labels();
    const segs = this.segments();
    return segs.map((key, index) => {
      const next = segs[index + 1];
      const showColon = next === "minute" || next === "second";
      const display = formatTimeSegmentText(d, key, cycle, l);
      if (key === "period") {
        return {
          key,
          label: l.period,
          min: 0,
          max: 1,
          now: d.period === "am" ? 0 : 1,
          valueText: d.period === "am" ? l.am : l.pm,
          empty: false,
          display,
          showColon,
        };
      }
      if (key === "hour") {
        const hourDisplay = d.hour === null ? null : cycle === 12 ? to12Hour(d.hour).hour12 : d.hour;
        return {
          key,
          label: l.hour,
          min: cycle === 12 ? 1 : 0,
          max: cycle === 12 ? 12 : 23,
          now: hourDisplay,
          valueText: d.hour === null ? l.empty : display,
          empty: d.hour === null,
          display,
          showColon,
        };
      }
      if (key === "minute") {
        return {
          key,
          label: l.minute,
          min: 0,
          max: 59,
          now: d.minute,
          valueText: d.minute === null ? l.empty : display,
          empty: d.minute === null,
          display,
          showColon,
        };
      }
      return {
        key,
        label: l.second,
        min: 0,
        max: 59,
        now: d.second,
        valueText: d.second === null ? l.empty : display,
        empty: d.second === null,
        display,
        showColon,
      };
    });
  });

  constructor() {
    effect(() => {
      const v = this.value();
      if (v !== this.lastSynced) {
        this.lastSynced = v;
        this.draft.set(parseTimeValue(v));
      }
    });
  }

  private clampFormatted(formatted: string): string {
    if (formatted === "") return "";
    const parsed = readPickerValue(formatted, "time");
    if (!parsed) return "";
    const clamped = clampPickerParts(parsed, "time", this.bounds());
    if (!clamped.time) return "";
    return this.showSeconds() ? clamped.time : clamped.time.slice(0, 5);
  }

  private commitDraft(next: TimeSegments, deferClamp = false): void {
    const raw = formatTimeValue(next, this.showSeconds());
    if (deferClamp) {
      this.draft.set(next);
      const clamped = this.clampFormatted(raw);
      if (clamped === raw && clamped !== this.lastSynced) {
        this.lastSynced = clamped;
        this.value.set(clamped);
      }
      return;
    }
    const clamped = this.clampFormatted(raw);
    const resolved = clamped !== "" && clamped !== raw ? parseTimeValue(clamped) : next;
    this.draft.set(resolved);
    if (clamped !== this.lastSynced) {
      this.lastSynced = clamped;
      this.value.set(clamped);
    }
  }

  private focusSegment(index: number): void {
    const key = this.segments()[index];
    if (!key) return;
    this.buffer = { segment: key, text: "" };
    this.containerEl()?.nativeElement.querySelector<HTMLElement>(`[data-segment="${key}"]`)?.focus();
  }

  protected onSegmentFocus(segment: TimeSegmentKey): void {
    this.buffer = { segment, text: "" };
  }

  protected onSegmentBlur(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (this.containerEl()?.nativeElement.contains(next) || this.isOpen()) return;
    this.buffer = { segment: null, text: "" };
    this.commitDraft(this.draft(), false);
    this.blurred.emit();
    this.touch.emit();
  }

  protected togglePeriod(): void {
    if (this.disabled() || this.readonly()) return;
    this.commitDraft(stepTimeSegment(this.draft(), "period", 1, this.hourCycle()));
  }

  protected onSegmentKeyDown(segment: TimeSegmentKey, index: number, event: KeyboardEvent): void {
    if (this.disabled()) return;
    const segs = this.segments();
    const cycle = this.hourCycle();

    if (event.key === "ArrowRight" || event.key === ":") {
      if (index < segs.length - 1) {
        event.preventDefault();
        this.focusSegment(index + 1);
      }
      return;
    }

    if (event.key === "ArrowLeft") {
      if (index > 0) {
        event.preventDefault();
        this.focusSegment(index - 1);
      }
      return;
    }

    if (this.readonly()) return;

    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      this.buffer = { segment, text: "" };
      this.commitDraft(stepTimeSegment(this.draft(), segment, event.key === "ArrowUp" ? 1 : -1, cycle));
      return;
    }

    if (segment === "period") {
      const lower = event.key.toLowerCase();
      if (lower === "a" || lower === "p") {
        event.preventDefault();
        const nextPeriod = lower === "a" ? "am" : "pm";
        const cur = this.draft();
        const nextHour = cur.hour === null ? null : to24Hour(to12Hour(cur.hour).hour12, nextPeriod);
        this.commitDraft({ ...cur, period: nextPeriod, hour: nextHour });
      } else if (event.key === " ") {
        event.preventDefault();
        this.commitDraft(stepTimeSegment(this.draft(), "period", 1, cycle));
      }
      return;
    }

    if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      this.buffer = { segment, text: "" };
      const cur = this.draft();
      const isEnd = event.key === "End";
      const next: TimeSegments =
        segment === "hour"
          ? cycle === 12
            ? { ...cur, hour: to24Hour(isEnd ? 12 : 1, cur.period) }
            : { ...cur, hour: isEnd ? 23 : 0, period: isEnd ? "pm" : "am" }
          : { ...cur, [segment]: isEnd ? 59 : 0 };
      this.commitDraft(next);
      return;
    }

    if (event.key === "Backspace" || event.key === "Delete") {
      event.preventDefault();
      this.buffer = { segment, text: "" };
      const cur = this.draft();
      this.commitDraft({ ...cur, [segment]: null });
      if (event.key === "Backspace" && cur[segment] === null && index > 0) {
        this.focusSegment(index - 1);
      }
      return;
    }

    if (event.key.length === 1 && event.key >= "0" && event.key <= "9" && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      const activeBuffer = this.buffer.segment === segment ? this.buffer.text : "";
      const result = typeTimeDigit(this.draft(), segment, Number(event.key), activeBuffer, cycle);
      this.buffer = { segment, text: result.nextBuffer };
      this.commitDraft(result.parts, !result.advance && result.nextBuffer !== "");
      if (result.advance && index < segs.length - 1) {
        this.focusSegment(index + 1);
      }
    }
  }

  protected onPaste(event: ClipboardEvent): void {
    if (this.disabled() || this.readonly()) {
      event.preventDefault();
      return;
    }
    const text = event.clipboardData?.getData("text") ?? "";
    const parsed = parsePastedTime(text, this.showSeconds());
    if (!parsed) return;
    event.preventDefault();
    const clamped = this.clampFormatted(parsed);
    this.draft.set(parseTimeValue(clamped));
    this.lastSynced = clamped;
    this.value.set(clamped);
  }

  protected clear(): void {
    if (this.disabled() || this.readonly()) return;
    this.draft.set({ hour: null, minute: null, second: null, period: "am" });
    this.lastSynced = "";
    this.value.set("");
    this.focusSegment(0);
  }

  protected toggleSliders(): void {
    if (this.disabled() || this.readonly()) return;
    const next = !this.open();
    this.open.set(next);
    if (next) {
      focusSoon(() => this.popupEl()?.nativeElement.querySelector<HTMLElement>("[data-initial-focus]"));
    } else {
      this.blurred.emit();
      this.touch.emit();
    }
  }

  protected closeSliders(restore = false): void {
    if (!this.open()) return;
    this.open.set(false);
    this.blurred.emit();
    this.touch.emit();
    if (restore) this.focusSegment(0);
  }

  protected onOutsideClick(event: MouseEvent): void {
    if (this.containerEl()?.nativeElement.contains(event.target as Node)) return;
    this.closeSliders(false);
  }

  protected onOverlayKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape") {
      event.preventDefault();
      this.closeSliders(true);
    }
  }

  protected onSliderChange(nextTime: string): void {
    const clamped = this.clampFormatted(this.showSeconds() ? nextTime : nextTime.slice(0, 5));
    this.draft.set(parseTimeValue(clamped));
    this.lastSynced = clamped;
    this.value.set(clamped);
  }
}

const MONTH_BTN_CLS = /* @__PURE__ */ cn(
  "flex h-9 w-full cursor-pointer items-center justify-center rounded-check border border-transparent text-body-sm font-normal text-fg transition-colors outline-none",
  "hover:border-primary hover:bg-primary-light focus-visible:ring-2 focus-visible:ring-focus",
  "aria-disabled:cursor-not-allowed aria-disabled:opacity-25 aria-disabled:hover:border-transparent aria-disabled:hover:bg-transparent",
  "data-current:font-semibold data-current:text-primary-text",
  "data-selected:bg-primary data-selected:font-medium data-selected:text-on-primary data-selected:hover:border-primary data-selected:hover:bg-primary",
);

/**
 * 12-month grid selector storing `"yyyy-MM"` with year navigation, locale month names, min/max bounds,
 * and full RTL-aware roving-tabindex keyboard navigation.
 */
@Component({
  selector: "fast-month-picker",
  imports: [FastButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (!hidden()) {
      <div
        #rootEl
        role="group"
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.aria-invalid]="invalid() ? 'true' : null"
        [attr.aria-required]="required() ? 'true' : null"
        [attr.data-invalid]="invalid() ? '' : null"
        (focusout)="onFocusOut($event)"
        [attr.class]="
          cn(
            'w-64 rounded-lg border bg-surface p-2 text-body-sm text-fg',
            invalid() ? 'border-error-solid' : 'border-line',
            className()
          )
        "
      >
        <div class="mb-2 flex h-9 items-center justify-between px-1">
          <fast-button
            variant="subtle"
            size="small"
            className="text-fg [&_svg]:rtl:rotate-180"
            [disabled]="disabled() || !canGoPrev()"
            [aria-label]="labels().previousYear"
            [icon]="chevronLeft"
            (clicked)="stepYear(-1)"
          />
          <span class="text-body font-semibold text-fg tabular-nums">{{ formattedYear() }}</span>
          <fast-button
            variant="subtle"
            size="small"
            className="text-fg [&_svg]:rtl:rotate-180"
            [disabled]="disabled() || !canGoNext()"
            [aria-label]="labels().nextYear"
            [icon]="chevronRight"
            (clicked)="stepYear(1)"
          />
        </div>
        <div #gridEl class="grid grid-cols-3 gap-1.5">
          @for (cell of cells(); track cell.key; let i = $index) {
            <button
              type="button"
              [attr.data-month-index]="i"
              [attr.tabindex]="cell.isTarget ? 0 : -1"
              [attr.aria-pressed]="cell.isSelected"
              [attr.aria-disabled]="disabled() || !cell.allowed ? 'true' : null"
              [attr.data-selected]="cell.isSelected ? '' : null"
              [attr.data-current]="cell.isCurrent ? '' : null"
              [attr.data-focus-target]="cell.isTarget ? '' : null"
              [attr.class]="btnCls"
              (keydown)="onKeyDown(i, $event)"
              (click)="pick(i, cell.key, cell.allowed)"
            >
              {{ cell.short }}
              <span class="sr-only"> {{ formattedYear() }}</span>
            </button>
          }
        </div>
      </div>
    }
  `,
})
export class FastMonthPickerComponent {
  private readonly theme = inject(FastUiThemeService);
  private readonly platformId = inject(PLATFORM_ID);

  protected readonly cn = cn;
  protected readonly btnCls = MONTH_BTN_CLS;
  protected readonly chevronLeft = ChevronLeft;
  protected readonly chevronRight = ChevronRight;
  private readonly rootEl = viewChild<ElementRef<HTMLDivElement>>("rootEl");
  private readonly gridEl = viewChild<ElementRef<HTMLDivElement>>("gridEl");

  readonly value = model<string>("");
  readonly min = input<string | undefined>(undefined);
  readonly max = input<string | undefined>(undefined);
  readonly defaultYear = input<number | undefined>(undefined);
  readonly localeInput = input<Locale | undefined>(undefined, { alias: "locale" });
  protected readonly locale = computed<Locale>(() => this.localeInput() ?? this.theme.locale() ?? enUS);
  readonly labels = input<MonthPickerLabels>(ENGLISH_MONTH_PICKER_LABELS);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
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

  private readonly movedYear = signal<number | null>(null);
  private readonly movedIndex = signal<number | null>(null);

  private readonly currentMonth = computed(() =>
    isPlatformBrowser(this.platformId) ? (currentParts().day ?? "2026-01-01").slice(0, 7) : null,
  );
  private readonly selected = computed(() => readMonth(this.value()));
  private readonly minMonth = computed(() => readMonth(this.min()));
  private readonly maxMonth = computed(() => readMonth(this.max()));

  protected readonly viewYear = computed(() => {
    const moved = this.movedYear();
    if (moved !== null) return moved;
    const sel = this.selected();
    if (sel !== "") return Number(sel.slice(0, 4));
    const def = this.defaultYear();
    if (def !== undefined && Number.isFinite(def)) return Math.trunc(def);
    const cur = this.currentMonth();
    return cur !== null ? Number(cur.slice(0, 4)) : 2026;
  });

  protected readonly formattedYear = computed(() => formatYear4(this.viewYear()));

  private readonly focusIndex = computed(() => {
    const moved = this.movedIndex();
    if (moved !== null) return moved;
    const yr = this.viewYear();
    const sel = this.selected();
    if (sel !== "" && Number(sel.slice(0, 4)) === yr) return Number(sel.slice(5, 7)) - 1;
    const cur = this.currentMonth();
    if (cur !== null && Number(cur.slice(0, 4)) === yr) return Number(cur.slice(5, 7)) - 1;
    return 0;
  });

  protected readonly canGoPrev = computed(() => {
    const minM = this.minMonth();
    return minM === "" || this.viewYear() - 1 >= Number(minM.slice(0, 4));
  });

  protected readonly canGoNext = computed(() => {
    const maxM = this.maxMonth();
    return maxM === "" || this.viewYear() + 1 <= Number(maxM.slice(0, 4));
  });

  protected readonly cells = computed(() => {
    const yr = this.viewYear();
    const sel = this.selected();
    const cur = this.currentMonth();
    const minM = this.minMonth();
    const maxM = this.maxMonth();
    const target = this.focusIndex();

    return monthNames(this.locale()).map((name, index) => {
      const key = `${formatYear4(yr)}-${pad2(index + 1)}`;
      const allowed = (minM === "" || key >= minM) && (maxM === "" || key <= maxM);
      return {
        key,
        short: name.short,
        allowed,
        isSelected: key === sel,
        isCurrent: cur !== null && key === cur,
        isTarget: index === target,
      };
    });
  });

  protected stepYear(delta: number): void {
    this.movedYear.set(Math.max(1, Math.min(9999, this.viewYear() + delta)));
  }

  protected pick(index: number, key: string, allowed: boolean): void {
    this.movedIndex.set(index);
    if (this.disabled() || this.readonly() || !allowed) return;
    this.value.set(key);
  }

  protected onFocusOut(event: FocusEvent): void {
    if (!this.rootEl()?.nativeElement.contains(event.relatedTarget as Node | null)) {
      this.blurred.emit();
      this.touch.emit();
    }
  }

  protected onKeyDown(index: number, event: KeyboardEvent): void {
    const forward = this.theme.direction() === "rtl" ? -1 : 1;
    let deltaMonths: number | null = null;
    if (event.key === "ArrowRight") deltaMonths = forward;
    else if (event.key === "ArrowLeft") deltaMonths = -forward;
    else if (event.key === "ArrowDown") deltaMonths = 3;
    else if (event.key === "ArrowUp") deltaMonths = -3;
    else if (event.key === "PageDown") deltaMonths = 12;
    else if (event.key === "PageUp") deltaMonths = -12;
    else if (event.key === "Home") {
      event.preventDefault();
      this.moveFocus(this.viewYear(), 0);
      return;
    } else if (event.key === "End") {
      event.preventDefault();
      this.moveFocus(this.viewYear(), 11);
      return;
    }
    if (deltaMonths === null) return;
    event.preventDefault();
    const total = this.viewYear() * 12 + index + deltaMonths;
    const nextYear = Math.max(1, Math.min(9999, Math.floor(total / 12)));
    const nextIndex = ((total % 12) + 12) % 12;
    this.moveFocus(nextYear, nextIndex);
  }

  private moveFocus(nextYear: number, nextIndex: number): void {
    this.movedYear.set(nextYear);
    this.movedIndex.set(nextIndex);
    focusSoon(() => this.gridEl()?.nativeElement.querySelector<HTMLElement>("[data-focus-target]"));
  }
}

const YEAR_BTN_CLS = /* @__PURE__ */ cn(
  "flex h-9 w-full cursor-pointer items-center justify-center rounded-check border border-transparent text-body-sm font-normal text-fg tabular-nums transition-colors outline-none",
  "hover:border-primary hover:bg-primary-light focus-visible:ring-2 focus-visible:ring-focus",
  "aria-disabled:cursor-not-allowed aria-disabled:opacity-25 aria-disabled:hover:border-transparent aria-disabled:hover:bg-transparent",
  "data-outside:text-fg-secondary",
  "data-current:font-semibold data-current:text-primary-text",
  "data-selected:bg-primary data-selected:font-medium data-selected:text-on-primary data-selected:hover:border-primary data-selected:hover:bg-primary",
);

/**
 * 12-year decade grid selector with decade navigation, min/max bounds, outside-decade styling,
 * and full RTL-aware roving-tabindex keyboard navigation.
 */
@Component({
  selector: "fast-year-picker",
  imports: [FastButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (!hidden()) {
      <div
        #rootEl
        role="group"
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.aria-invalid]="invalid() ? 'true' : null"
        [attr.aria-required]="required() ? 'true' : null"
        [attr.data-invalid]="invalid() ? '' : null"
        (focusout)="onFocusOut($event)"
        [attr.class]="
          cn(
            'w-64 rounded-lg border bg-surface p-2 text-body-sm text-fg',
            invalid() ? 'border-error-solid' : 'border-line',
            className()
          )
        "
      >
        <div class="mb-2 flex h-9 items-center justify-between px-1">
          <fast-button
            variant="subtle"
            size="small"
            className="text-fg [&_svg]:rtl:rotate-180"
            [disabled]="disabled() || !canGoPrev()"
            [aria-label]="labels().previousDecade"
            [icon]="chevronLeft"
            (clicked)="stepDecade(-10)"
          />
          <span dir="ltr" class="text-body font-semibold text-fg tabular-nums">
            {{ decadeStart() }} – {{ decadeStart() + 9 }}
          </span>
          <fast-button
            variant="subtle"
            size="small"
            className="text-fg [&_svg]:rtl:rotate-180"
            [disabled]="disabled() || !canGoNext()"
            [aria-label]="labels().nextDecade"
            [icon]="chevronRight"
            (clicked)="stepDecade(10)"
          />
        </div>
        <div #gridEl class="grid grid-cols-3 gap-1.5">
          @for (cell of cells(); track cell.year) {
            <button
              type="button"
              [attr.data-year]="cell.year"
              [attr.tabindex]="cell.isTarget ? 0 : -1"
              [attr.aria-pressed]="cell.isSelected"
              [attr.aria-disabled]="disabled() || !cell.allowed ? 'true' : null"
              [attr.data-outside]="!cell.inDecade ? '' : null"
              [attr.data-selected]="cell.isSelected ? '' : null"
              [attr.data-current]="cell.isCurrent ? '' : null"
              [attr.data-focus-target]="cell.isTarget ? '' : null"
              [attr.class]="btnCls"
              (keydown)="onKeyDown(cell.year, $event)"
              (click)="pick(cell.year, cell.inDecade, cell.allowed)"
            >
              {{ cell.year }}
            </button>
          }
        </div>
      </div>
    }
  `,
})
export class FastYearPickerComponent {
  private readonly theme = inject(FastUiThemeService);
  private readonly platformId = inject(PLATFORM_ID);

  protected readonly cn = cn;
  protected readonly btnCls = YEAR_BTN_CLS;
  protected readonly chevronLeft = ChevronLeft;
  protected readonly chevronRight = ChevronRight;
  private readonly rootEl = viewChild<ElementRef<HTMLDivElement>>("rootEl");
  private readonly gridEl = viewChild<ElementRef<HTMLDivElement>>("gridEl");

  readonly value = model<number | null>(null);
  readonly min = input<number | undefined>(undefined);
  readonly max = input<number | undefined>(undefined);
  readonly defaultYear = input<number | undefined>(undefined);
  readonly labels = input<YearPickerLabels>(ENGLISH_YEAR_PICKER_LABELS);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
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

  private readonly movedDecade = signal<number | null>(null);
  private readonly movedYear = signal<number | null>(null);

  private readonly currentYear = computed(() =>
    isPlatformBrowser(this.platformId) ? Number((currentParts().day ?? "2026-01-01").slice(0, 4)) : null,
  );

  private readonly initialYear = computed(() => {
    const v = this.value();
    if (v !== null && Number.isFinite(v)) return Math.trunc(v);
    const def = this.defaultYear();
    if (def !== undefined && Number.isFinite(def)) return Math.trunc(def);
    return this.currentYear() ?? 2026;
  });

  protected readonly decadeStart = computed(() => this.movedDecade() ?? decadeStartOf(this.initialYear()));

  private readonly effectiveFocusYear = computed(() => {
    const start = this.decadeStart();
    const fy = this.movedYear() ?? this.initialYear();
    return fy >= start - 1 && fy <= start + 10 ? fy : start;
  });

  protected readonly canGoPrev = computed(() => {
    const m = this.min();
    return m === undefined || !Number.isFinite(m) || this.decadeStart() - 1 >= Math.trunc(m);
  });

  protected readonly canGoNext = computed(() => {
    const m = this.max();
    return m === undefined || !Number.isFinite(m) || this.decadeStart() + 10 <= Math.trunc(m);
  });

  protected readonly cells = computed(() => {
    const start = this.decadeStart();
    const val = this.value();
    const cur = this.currentYear();
    const target = this.effectiveFocusYear();
    const mn = this.min();
    const mx = this.max();

    return decadeYears(start).map((cell) => ({
      ...cell,
      allowed: cell.year >= 1 && isYearAllowed(cell.year, mn, mx),
      isSelected: val !== null && Number.isFinite(val) && Math.trunc(val) === cell.year,
      isCurrent: cur !== null && cell.year === cur,
      isTarget: cell.year === target,
    }));
  });

  protected stepDecade(delta: number): void {
    const next = Math.max(10, Math.min(9990, this.decadeStart() + delta));
    this.movedDecade.set(next);
    this.movedYear.set(next);
  }

  protected pick(year: number, inDecade: boolean, allowed: boolean): void {
    this.movedYear.set(year);
    if (!inDecade) this.movedDecade.set(decadeStartOf(year));
    if (this.disabled() || this.readonly() || !allowed) return;
    this.value.set(year);
  }

  protected onFocusOut(event: FocusEvent): void {
    if (!this.rootEl()?.nativeElement.contains(event.relatedTarget as Node | null)) {
      this.blurred.emit();
      this.touch.emit();
    }
  }

  protected onKeyDown(year: number, event: KeyboardEvent): void {
    const forward = this.theme.direction() === "rtl" ? -1 : 1;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      this.moveFocus(year + forward);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      this.moveFocus(year - forward);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      this.moveFocus(year + 3);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      this.moveFocus(year - 3);
    } else if (event.key === "PageDown") {
      event.preventDefault();
      this.moveFocus(year + 10);
    } else if (event.key === "PageUp") {
      event.preventDefault();
      this.moveFocus(year - 10);
    } else if (event.key === "Home") {
      event.preventDefault();
      this.moveFocus(this.decadeStart());
    } else if (event.key === "End") {
      event.preventDefault();
      this.moveFocus(this.decadeStart() + 9);
    }
  }

  private moveFocus(nextYear: number): void {
    const clamped = Math.max(1, Math.min(9999, nextYear));
    const start = this.decadeStart();
    this.movedYear.set(clamped);
    if (clamped < start || clamped > start + 9) {
      this.movedDecade.set(decadeStartOf(clamped));
    }
    focusSoon(() => this.gridEl()?.nativeElement.querySelector<HTMLElement>("[data-focus-target]"));
  }
}
