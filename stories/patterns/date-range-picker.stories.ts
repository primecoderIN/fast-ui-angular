import { ChangeDetectionStrategy, Component, input, linkedSignal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { FastDateRangePickerComponent, type DateRangeValue, type FieldSize } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";
import { findOpenPopup } from "../popup";

/** Accessible day button name, e.g. "Tuesday 20 October 2026", anchored so 5 never matches 25. */
const dayOf = (day: number, month = "October") => new RegExp(`^[A-Za-z]+ ${String(day)} ${month} 2026$`);

@Component({
  selector: "sb-date-range-picker-host",
  imports: [FastDateRangePickerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-90 flex-col gap-3 pb-95">
      <fast-date-range-picker
        [(value)]="value"
        [min]="min()"
        [max]="max()"
        [placeholder]="placeholder()"
        [size]="size()"
        [disabled]="disabled()"
        [invalid]="invalid()"
        aria-label="Stay"
      />
      <code class="text-caption text-fg-secondary">value: {{ formattedValue() }}</code>
    </div>
  `,
})
class DateRangePickerStoryHostComponent {
  readonly initialValue = input<DateRangeValue>({ start: "", end: "" });
  readonly min = input<string | undefined>(undefined);
  readonly max = input<string | undefined>(undefined);
  readonly placeholder = input<string | undefined>(undefined);
  readonly size = input<FieldSize>("medium");
  readonly disabled = input<boolean>(false);
  readonly invalid = input<boolean>(false);

  protected readonly value = linkedSignal<DateRangeValue>(() => ({ ...this.initialValue() }));

  protected formattedValue(): string {
    return JSON.stringify(this.value());
  }
}

const meta: Meta<FastDateRangePickerComponent> = {
  title: "Patterns/DateRangePicker",
  component: FastDateRangePickerComponent,
  decorators: [moduleMetadata({ imports: [FastDateRangePickerComponent, DateRangePickerStoryHostComponent] })],
  args: {
    value: { start: "", end: "" },
    min: undefined,
    max: undefined,
    placeholder: undefined,
    size: "medium",
    disabled: false,
    invalid: false,
  },
  argTypes: {
    size: { control: "select", options: ["small", "medium", "large"] },
    localeInput: { control: false },
  },
  render: (args) => ({
    props: args,
    template: `
      <sb-date-range-picker-host
        [initialValue]="value"
        [min]="min"
        [max]="max"
        [placeholder]="placeholder"
        [size]="size"
        [disabled]="disabled"
        [invalid]="invalid"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastDateRangePickerComponent>;

/** Trigger button paired with a portaled range calendar storing `{ start, end }` ISO dates. */
export const Playground: Story = {};

/** Pre-populated range formatted in LTR `<bdi>` text inside the trigger button. */
export const WithRange: Story = {
  args: { value: { start: "2026-10-05", end: "2026-10-12" } },
};

/** Inclusive `min` and `max` bounds prevent picking dates outside the allowed window. */
export const Bounded: Story = {
  args: { value: { start: "2026-10-10", end: "2026-10-18" }, min: "2026-10-05", max: "2026-10-25" },
};

/** Small, medium, and large trigger sizes matching the rest of the form field library. */
export const Sizes: Story = {
  render: () => ({
    props: { range: { start: "2026-10-05", end: "2026-10-12" } as DateRangeValue },
    template: `
      <div class="flex max-w-90 flex-col gap-3 pb-80">
        <fast-date-range-picker size="small" [value]="range" aria-label="Small range" />
        <fast-date-range-picker size="medium" [value]="range" aria-label="Medium range" />
        <fast-date-range-picker size="large" [value]="range" aria-label="Large range" />
      </div>
    `,
  }),
};

/** Marks the range trigger invalid with error border styling. */
export const Invalid: Story = {
  args: { invalid: true },
};

/** Disabled state prevents opening the range calendar popover. */
export const Disabled: Story = {
  args: { disabled: true, value: { start: "2026-10-05", end: "2026-10-12" } },
};

/** Enter or Space opens the range calendar with focus on the active day; arrow keys navigate across days and Escape closes. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** First click sets `start` (keeping the dialog open), second click sets `end` and closes the popover cleanly. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  args: { value: { start: "2026-10-05", end: "2026-10-12" } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /^Stay:/ }));
    const panel = await findOpenPopup("dialog", { name: "Choose dates" });

    await userEvent.click(within(panel).getByRole("button", { name: dayOf(20) }));
    await expect(canvas.getByText('value: {"start":"2026-10-20","end":""}')).toBeVisible();
    await expect(screen.getByRole("dialog", { name: "Choose dates" })).toBeVisible();

    await userEvent.click(within(panel).getByRole("button", { name: dayOf(25) }));
    await expect(canvas.getByText('value: {"start":"2026-10-20","end":"2026-10-25"}')).toBeVisible();
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(canvas.getByRole("button", { name: /^Stay:/ })).toHaveTextContent("–");
  },
};
