import { ChangeDetectionStrategy, Component, input, linkedSignal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import type { Locale } from "date-fns";
import { he } from "date-fns/locale/he";
import { expect, fireEvent, screen, userEvent, waitFor, within } from "storybook/test";
import {
  FastDateTimePickerComponent,
  type DateTimePickerLabels,
  type FieldSize,
  type PickerKind,
} from "@primecoderin/fast-ui-angular";
import { readingKeys } from "../keyboard";
import { findOpenPopup } from "../popup";

/** Accessible day button name, e.g. "Sunday 15 March 2026", anchored so 5 never matches 15. */
const dayOf = (day: number, month: string) => new RegExp(`^[A-Za-z]+ ${String(day)} ${month} 2026$`);

/** Returns the rendered day button for an ISO `"yyyy-MM-dd"` date inside the open popover. */
const dayButton = (date: string): HTMLElement => {
  const button = document.querySelector<HTMLElement>(`[data-day="${date}"]`);
  if (!button) throw new Error(`No day ${date} in the calendar`);
  return button;
};

/** Drives a native `<input type="range">` time slider via Angular's `(input)` event. */
const slide = async (slider: HTMLElement, nextValue: number): Promise<void> => {
  await fireEvent.input(slider, { target: { value: String(nextValue) } });
};

const HEBREW_LABELS: DateTimePickerLabels = {
  select: "בחר",
  today: "היום",
  now: "עכשיו",
  clear: "נקה",
  done: "בוצע",
  time: "זמן",
  hour: "שעות",
  minute: "דקות",
  second: "שניות",
  previousMonth: "החודש הקודם",
  nextMonth: "החודש הבא",
  previousYear: "השנה הקודמת",
  nextYear: "השנה הבאה",
  chooseMonth: "בחירת חודש ושנה",
  backToCalendar: "חזרה ללוח השנה",
  chooseDate: "בחירת תאריך",
  chooseDateTime: "בחירת תאריך ושעה",
  chooseTime: "בחירת שעה",
};

@Component({
  selector: "sb-date-time-picker-host",
  imports: [FastDateTimePickerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-80 flex-col gap-3 pb-110">
      <fast-date-time-picker
        [(value)]="value"
        [mode]="mode()"
        [showSeconds]="showSeconds()"
        [min]="min()"
        [max]="max()"
        [defaultTime]="defaultTime()"
        [clearable]="clearable()"
        [showNow]="showNow()"
        [display]="display()"
        [placeholder]="placeholder()"
        [labels]="labels()"
        [locale]="locale()"
        [size]="size()"
        [disabled]="disabled()"
        [invalid]="invalid()"
        [aria-label]="ariaLabel()"
      />
      <code class="text-caption text-fg-secondary">value: "{{ value() }}"</code>
    </div>
  `,
})
class DateTimePickerStoryHostComponent {
  readonly initialValue = input<string>("2026-03-10");
  readonly mode = input<PickerKind>("date");
  readonly showSeconds = input<boolean>(false);
  readonly min = input<string | undefined>(undefined);
  readonly max = input<string | undefined>(undefined);
  readonly defaultTime = input<string | undefined>(undefined);
  readonly clearable = input<boolean>(false);
  readonly showNow = input<boolean>(true);
  readonly display = input<"full" | "dayMonth">("full");
  readonly placeholder = input<string | undefined>(undefined);
  readonly labels = input<DateTimePickerLabels | undefined>(undefined);
  readonly locale = input<Locale | undefined>(undefined);
  readonly size = input<FieldSize>("medium");
  readonly disabled = input<boolean>(false);
  readonly invalid = input<boolean>(false);
  readonly ariaLabel = input<string>("Start date");

  protected readonly value = linkedSignal(() => this.initialValue());
}

const meta: Meta<FastDateTimePickerComponent> = {
  title: "Patterns/DateTimePicker",
  component: FastDateTimePickerComponent,
  decorators: [moduleMetadata({ imports: [FastDateTimePickerComponent, DateTimePickerStoryHostComponent] })],
  args: {
    value: "2026-03-10",
    mode: "date",
    showSeconds: false,
    min: undefined,
    max: undefined,
    defaultTime: undefined,
    clearable: false,
    showNow: true,
    display: "full",
    placeholder: undefined,
    size: "medium",
    disabled: false,
    invalid: false,
  },
  argTypes: {
    mode: { control: "select", options: ["date", "datetime", "time"] },
    display: { control: "select", options: ["full", "dayMonth"] },
    size: { control: "select", options: ["small", "medium", "large"] },
    labelsInput: { control: false },
    localeInput: { control: false },
  },
  render: (args) => ({
    props: args,
    template: `
      <sb-date-time-picker-host
        [initialValue]="value"
        [mode]="mode"
        [showSeconds]="showSeconds"
        [min]="min"
        [max]="max"
        [defaultTime]="defaultTime"
        [clearable]="clearable"
        [showNow]="showNow"
        [display]="display"
        [placeholder]="placeholder"
        [size]="size"
        [disabled]="disabled"
        [invalid]="invalid"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastDateTimePickerComponent>;

/**
 * Date picked from a portaled calendar storing an ISO `"yyyy-MM-dd"` string and showing a formatted display value.
 * Offers Today and Done actions in the footer.
 */
export const Playground: Story = {};

/** `mode="datetime"` pairs the compact calendar with hour and minute sliders, storing `"2026-03-10T09:30"`. */
export const DateAndTime: Story = {
  render: () => ({
    template: `<sb-date-time-picker-host mode="datetime" initialValue="2026-03-10T09:30" ariaLabel="Starts at" />`,
  }),
};

/** `mode="time"` shows the 24-hour time sliders alone, storing `"14:05"`. */
export const Time: Story = {
  render: () => ({
    template: `<sb-date-time-picker-host mode="time" initialValue="14:05" ariaLabel="Opens at" />`,
  }),
};

/** `showSeconds` adds a third seconds slider and includes seconds in the stored value (`"14:05:09"`). */
export const WithSeconds: Story = {
  render: () => ({
    template: `<sb-date-time-picker-host mode="time" [showSeconds]="true" initialValue="14:05:09" ariaLabel="Opens at" />`,
  }),
};

/** `min` and `max` disable out-of-range days in the calendar and clamp values within the allowed bounds. */
export const WithBounds: Story = {
  args: { min: "2026-03-05", max: "2026-03-20" },
};

/** `display="dayMonth"` formats dates as `"24 October"` for recurring annual dates where the year is secondary. */
export const DayAndMonth: Story = {
  render: () => ({
    template: `<sb-date-time-picker-host display="dayMonth" initialValue="2026-10-24" ariaLabel="Season starts" />`,
  }),
};

/** `clearable` adds a Clear action inside the popover footer to reset the picker back to empty. */
export const Clearable: Story = {
  args: { clearable: true },
};

/** With an empty value, the trigger button displays `placeholder` (or the localized `select` label). */
export const Empty: Story = {
  args: { value: "", placeholder: "Pick a day" },
};

/** Full i18n and RTL example supplying Hebrew `labels` and `date-fns/locale/he` for localized month/weekday names. */
export const Translated: Story = {
  globals: { direction: "rtl" },
  render: () => ({
    props: { labels: HEBREW_LABELS, locale: he },
    template: `
      <sb-date-time-picker-host
        initialValue="2026-03-10"
        [labels]="labels"
        [locale]="locale"
        ariaLabel="תאריך התחלה"
      />
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "תאריך התחלה: 10/03/2026" }));
    const panel = await findOpenPopup("dialog", { name: "בחירת תאריך" });
    await expect(within(panel).getByRole("grid", { name: /2026/ })).toBeVisible();
    await expect(within(panel).getByRole("button", { name: "היום" })).toBeVisible();
    await expect(within(panel).getByRole("button", { name: "בוצע" })).toBeVisible();
    await expect(within(panel).getByRole("button", { name: "החודש הבא" })).toBeVisible();
  },
};

/** Opens the calendar panel immediately so accessibility checks verify every day cell's accessible name. */
export const OpenPanel: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Start date: 10/03/2026" }));
    const panel = await findOpenPopup("dialog", { name: "Choose date" });
    await expect(within(panel).getByRole("button", { name: dayOf(15, "March") })).toBeVisible();
  },
};

/** Small, medium, and large field trigger sizes matching all other form controls. */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div class="flex max-w-80 flex-col gap-3 pb-90">
        <fast-date-time-picker size="small" value="2026-03-10" aria-label="Start date, small" />
        <fast-date-time-picker size="medium" value="2026-03-10" aria-label="Start date, medium" />
        <fast-date-time-picker size="large" value="2026-03-10" aria-label="Start date, large" />
      </div>
    `,
  }),
};

/** Disabled pickers ignore clicks; invalid pickers highlight their trigger border in the error tone. */
export const States: Story = {
  render: () => ({
    template: `
      <div class="flex max-w-80 flex-col gap-3">
        <fast-date-time-picker [disabled]="true" value="2026-03-10" aria-label="Disabled date" />
        <fast-date-time-picker [invalid]="true" value="" aria-label="Invalid date" />
      </div>
    `,
  }),
};

/**
 * Opening puts focus on the selected day; clicking, arrow navigation, Enter, PageDown, and Escape
 * update the model value and return focus to the trigger button.
 */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("button", { name: "Start date: 10/03/2026" });
    await userEvent.click(field);
    const panel = await findOpenPopup("dialog", { name: "Choose date" });
    await expect(within(panel).getByRole("grid", { name: "March 2026" })).toBeVisible();
    await waitFor(() => expect(dayButton("2026-03-10")).toHaveFocus());

    await userEvent.click(within(panel).getByRole("button", { name: dayOf(15, "March") }));
    await expect(field).toHaveAccessibleName("Start date: 15/03/2026");

    await waitFor(() => expect(dayButton("2026-03-15")).toHaveFocus());
    await userEvent.keyboard(readingKeys().next);
    await waitFor(() => expect(dayButton("2026-03-16")).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText('value: "2026-03-16"')).toBeVisible();

    await userEvent.keyboard("{PageDown}");
    await waitFor(() => expect(dayButton("2026-04-16")).toHaveFocus());
    await expect(within(panel).getByRole("grid", { name: "April 2026" })).toBeVisible();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(field).toHaveFocus());
    await expect(canvas.getByText('value: "2026-03-16"')).toBeVisible();
  },
};

/**
 * Full keyboard flow: Enter opens the calendar on the selected day, End/Home jump across the week,
 * Shift+Tab reaches the month selector, Enter opens months, choosing April focuses April 1, and Escape restores focus.
 */
export const Keyboard: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("button", { name: "Start date: 10/03/2026" });
    field.focus();
    await userEvent.keyboard("{Enter}");
    const panel = await findOpenPopup("dialog", { name: "Choose date" });
    await waitFor(() => expect(dayButton("2026-03-10")).toHaveFocus());

    await userEvent.keyboard("{End}");
    await waitFor(() => expect(dayButton("2026-03-14")).toHaveFocus());
    await userEvent.keyboard("{Home}");
    await waitFor(() => expect(dayButton("2026-03-08")).toHaveFocus());

    await userEvent.tab({ shift: true });
    await userEvent.tab({ shift: true });
    await expect(within(panel).getByRole("button", { name: /March 2026\. Choose month and year/ })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(within(panel).getByRole("button", { name: "March" })).toHaveFocus());
    await userEvent.tab();
    await expect(within(panel).getByRole("button", { name: "April" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(within(panel).getByRole("grid", { name: "April 2026" })).toBeVisible();
    await waitFor(() => expect(dayButton("2026-04-01")).toHaveFocus());

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(field).toHaveFocus());
  },
};

/** Clicking a day outside `min`/`max` leaves the value unchanged; clicking Done dismisses the dialog. */
export const BoundsInteractions: Story = {
  args: { min: "2026-03-05", max: "2026-03-20" },
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /Start date/ }));
    const panel = await findOpenPopup("dialog", { name: "Choose date" });
    const outside = within(panel).getByRole("button", { name: dayOf(4, "March") });
    await expect(outside).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(outside);
    await expect(canvas.getByText('value: "2026-03-10"')).toBeVisible();
    await userEvent.click(within(panel).getByRole("button", { name: "Done" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  },
};

/** Clicking Clear inside a clearable picker resets `value` to `""` and reverts the trigger text to `"Select"`. */
export const ClearInteractions: Story = {
  args: { clearable: true },
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /Start date/ }));
    const panel = await findOpenPopup("dialog", { name: "Choose date" });
    await userEvent.click(within(panel).getByRole("button", { name: "Clear" }));
    await expect(canvas.getByText('value: ""')).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(canvas.getByRole("button", { name: "Start date: Select" })).toBeVisible();
  },
};

/** Time mode focuses the Hour slider on open; dragging Hour and Minute sliders updates the stored `"HH:mm"` value. */
export const TimeInteractions: Story = {
  tags: ["!autodocs"],
  render: () => ({
    template: `<sb-date-time-picker-host mode="time" initialValue="14:05" ariaLabel="Opens at" />`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Opens at: 14:05" }));
    const panel = await findOpenPopup("dialog", { name: "Choose time" });
    const hour = within(panel).getByRole("slider", { name: "Hour" });
    await waitFor(() => expect(hour).toHaveFocus());
    await expect(hour).toHaveValue("14");

    await slide(hour, 9);
    await slide(within(panel).getByRole("slider", { name: "Minute" }), 45);
    await expect(canvas.getByText('value: "09:45"')).toBeVisible();

    await userEvent.click(within(panel).getByRole("button", { name: "Done" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(canvas.getByRole("button", { name: "Opens at: 09:45" })).toBeVisible();
  },
};
