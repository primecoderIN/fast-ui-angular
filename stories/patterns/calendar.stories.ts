import { ChangeDetectionStrategy, Component, input, linkedSignal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import type { Locale } from "date-fns";
import { enGB } from "date-fns/locale/en-GB";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { FastCalendarComponent, type DateRangeValue } from "@primecoderin/fast-ui-angular";
import { readingKeys } from "../keyboard";

/** Accessible day button name, e.g. "Saturday 24 October 2026", anchored so 5 never matches 25. */
const dayOf = (day: number, month = "October") => new RegExp(`^[A-Za-z]+ ${String(day)} ${month} 2026$`);

@Component({
  selector: "sb-calendar-host",
  imports: [FastCalendarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col gap-3">
      <div class="w-fit rounded-lg border border-line bg-surface p-2">
        <fast-calendar
          [mode]="mode()"
          [(value)]="value"
          [min]="min()"
          [max]="max()"
          [defaultMonth]="defaultMonth()"
          [locale]="locale()"
          [compact]="compact()"
          aria-label="Calendar"
        />
      </div>
      <code class="text-caption text-fg-secondary">value: {{ formattedValue() }}</code>
    </div>
  `,
})
class CalendarStoryHostComponent {
  readonly mode = input<"single" | "range">("single");
  readonly initialValue = input<string | DateRangeValue | null>(null);
  readonly min = input<string | undefined>(undefined);
  readonly max = input<string | undefined>(undefined);
  readonly defaultMonth = input<string | undefined>("2026-10");
  readonly locale = input<Locale | undefined>(undefined);
  readonly compact = input<boolean>(false);

  protected readonly value = linkedSignal<string | DateRangeValue | null>(() => {
    const initial = this.initialValue();
    if (initial !== null) return initial;
    return this.mode() === "range" ? { start: "", end: "" } : "";
  });

  protected formattedValue(): string {
    return JSON.stringify(this.value());
  }
}

const meta: Meta<FastCalendarComponent> = {
  title: "Patterns/Calendar",
  component: FastCalendarComponent,
  decorators: [moduleMetadata({ imports: [FastCalendarComponent, CalendarStoryHostComponent] })],
  args: {
    mode: "single",
    value: "",
    defaultMonth: "2026-10",
    compact: false,
    min: undefined,
    max: undefined,
  },
  argTypes: {
    mode: { control: "select", options: ["single", "range"] },
    localeInput: { control: false },
    labelsInput: { control: false },
  },
  render: (args) => ({
    props: args,
    template: `
      <sb-calendar-host
        [mode]="mode"
        [initialValue]="value"
        [min]="min"
        [max]="max"
        [defaultMonth]="defaultMonth"
        [compact]="compact"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastCalendarComponent>;

/** Clicking any day selects an ISO `"yyyy-MM-dd"` date and marks its grid cell `aria-selected="true"`. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: dayOf(24) }));
    await expect(canvas.getByText('value: "2026-10-24"')).toBeVisible();
    await expect(canvas.getByRole("button", { name: dayOf(24) }).closest("td")).toHaveAttribute(
      "aria-selected",
      "true",
    );
  },
};

/** Opens directly on the month containing the controlled `value`. */
export const WithValue: Story = {
  args: { value: "2026-10-24" },
};

/** `compact` tightens row height to 24px for dense popovers and embedded sidebars. */
export const Compact: Story = {
  args: { value: "2026-10-24", compact: true },
};

/** `mode="range"`: first click sets `start`, second sets `end`, days in between get `data-in-range`, and a third click begins a new range. */
export const Range: Story = {
  args: { mode: "range", value: { start: "", end: "" } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: dayOf(5) }));
    await expect(canvas.getByText('value: {"start":"2026-10-05","end":""}')).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: dayOf(12) }));
    await expect(canvas.getByText('value: {"start":"2026-10-05","end":"2026-10-12"}')).toBeVisible();
    await expect(canvas.getByRole("button", { name: dayOf(8) })).toHaveAttribute("data-in-range", "");
    await expect(canvas.getByRole("button", { name: dayOf(13) })).not.toHaveAttribute("data-in-range");

    await userEvent.click(canvas.getByRole("button", { name: dayOf(20) }));
    await expect(canvas.getByText('value: {"start":"2026-10-20","end":""}')).toBeVisible();
  },
};

/** Days outside `min` and `max` carry `aria-disabled="true"` and ignore clicks. */
export const Bounded: Story = {
  args: { min: "2026-10-10", max: "2026-10-20" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const early = canvas.getByRole("button", { name: dayOf(5) });
    await expect(early).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(early);
    await expect(canvas.getByText('value: ""')).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: dayOf(15) }));
    await expect(canvas.getByText('value: "2026-10-15"')).toBeVisible();
  },
};

/** Arrow keys move between days (mirrored in RTL), ArrowDown/Up move by week, and PageUp/PageDown switch months. */
export const Keyboard: Story = {
  args: { value: "2026-10-24" },
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    canvas.getByRole("button", { name: dayOf(24) }).focus();
    await userEvent.keyboard(readingKeys().next);
    await waitFor(() => expect(canvas.getByRole("button", { name: dayOf(25) })).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(canvas.getByRole("button", { name: dayOf(1, "November") })).toHaveFocus());
    await expect(canvas.getByRole("grid", { name: "November 2026" })).toBeVisible();
    await userEvent.keyboard("{PageUp}");
    await waitFor(() => expect(canvas.getByRole("grid", { name: "October 2026" })).toBeVisible());
  },
};

/** Header arrows step months, and clicking the month title switches to the 12-month picker for fast year jumps. */
export const Navigation: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Next month" }));
    await expect(canvas.getByRole("grid", { name: "November 2026" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: /November 2026\. Choose month and year/ }));
    await userEvent.click(canvas.getByRole("button", { name: "Next year" }));
    await userEvent.click(canvas.getByRole("button", { name: "March" }));
    await expect(canvas.getByRole("grid", { name: "March 2027" })).toBeVisible();
  },
};

/** Opening the month view focuses the current month; choosing a month focuses its first day, and returning restores day focus. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /October 2026\. Choose month and year/ }));
    await waitFor(() => expect(canvas.getByRole("button", { name: "October" })).toHaveFocus());
    await userEvent.click(canvas.getByRole("button", { name: "March" }));
    await expect(canvas.getByRole("grid", { name: "March 2026" })).toBeVisible();
    await waitFor(() => expect(canvas.getByRole("button", { name: dayOf(1, "March") })).toHaveFocus());

    await userEvent.keyboard(readingKeys().next);
    await waitFor(() => expect(canvas.getByRole("button", { name: dayOf(2, "March") })).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText('value: "2026-03-02"')).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: /March 2026\. Choose month and year/ }));
    await waitFor(() => expect(canvas.getByRole("button", { name: "March" })).toHaveFocus());
    await userEvent.click(canvas.getByRole("button", { name: "2026. Back to the calendar" }));
    await waitFor(() => expect(canvas.getByRole("button", { name: dayOf(2, "March") })).toHaveFocus());
  },
};

/** Passing a Monday-first `locale` (`enGB`) starts columns on Monday and maps Home/End to Monday and Sunday. */
export const WeekFromMonday: Story = {
  render: () => ({
    props: { locale: enGB },
    template: `<sb-calendar-host initialValue="2026-10-24" [locale]="locale" defaultMonth="2026-10" />`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const headers = canvas.getAllByRole("columnheader");
    await expect(headers[0]).toHaveAttribute("abbr", "Monday");
    canvas.getByRole("button", { name: dayOf(24) }).focus();
    await userEvent.keyboard("{Home}");
    await waitFor(() => expect(canvas.getByRole("button", { name: dayOf(19) })).toHaveFocus());
    await userEvent.keyboard("{End}");
    await waitFor(() => expect(canvas.getByRole("button", { name: dayOf(25) })).toHaveFocus());
  },
};

/** Without a value or `defaultMonth`, the calendar opens on today's month and marks today with `aria-current="date"`. */
export const ThisMonth: Story = {
  tags: ["!autodocs"],
  render: () => ({
    template: `<div class="w-fit rounded-lg border border-line bg-surface p-2"><fast-calendar aria-label="Calendar" /></div>`,
  }),
  play: async ({ canvasElement }) => {
    const today = canvasElement.querySelector("[data-today]");
    await expect(today).not.toBeNull();
    await expect(today).toHaveAttribute("aria-current", "date");
    await expect(today).toHaveAttribute("tabindex", "0");
  },
};

/** Invalid calendar dates like `"2026-02-31"` are ignored cleanly while keeping a valid keyboard tab stop. */
export const UnreadableValue: Story = {
  args: { value: "2026-02-31" },
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("grid", { name: "October 2026" })).toBeVisible();
    await expect(canvasElement.querySelectorAll('[data-day][tabindex="0"]')).toHaveLength(1);
    await expect(canvasElement.querySelector("[data-selected]")).toBeNull();
  },
};

/** Invalid range endpoints are ignored cleanly without highlighting any cells. */
export const UnreadableRange: Story = {
  args: { mode: "range", value: { start: "2026-13-01", end: "" } },
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("grid", { name: "October 2026" })).toBeVisible();
    await expect(canvasElement.querySelector("[data-selected]")).toBeNull();
    await expect(canvasElement.querySelector("[data-in-range]")).toBeNull();
  },
};
