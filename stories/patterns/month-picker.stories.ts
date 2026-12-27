import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { FastMonthPickerComponent } from "@primecoderin/fast-ui-angular";
import { keyboardFocus, readingKeys } from "../keyboard";

@Component({
  selector: "sb-month-picker-interactions-demo",
  imports: [FastMonthPickerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col items-start gap-2">
      <fast-month-picker
        [value]="month()"
        (valueChange)="month.set($event)"
        min="2026-02"
        max="2027-03"
        aria-label="Report month"
      />
      <p class="m-0 text-body-sm text-fg-secondary">Selected: {{ month() }}</p>
    </div>
  `,
})
class MonthPickerInteractionsDemo {
  readonly month = signal("2026-11");
}

const meta: Meta<FastMonthPickerComponent> = {
  title: "Patterns/MonthPicker",
  component: FastMonthPickerComponent,
  decorators: [moduleMetadata({ imports: [FastMonthPickerComponent] })],
  args: {
    value: "2026-10",
    disabled: false,
    ariaLabel: "Billing month",
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <fast-month-picker
        [(value)]="value"
        [min]="min"
        [max]="max"
        [defaultYear]="defaultYear"
        [disabled]="disabled"
        [aria-label]="ariaLabelText"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastMonthPickerComponent>;

/** A 12-month grid storing ISO `"yyyy-MM"` values with year stepper controls. */
export const Playground: Story = {};

/** Bounds (`min` and `max`) disable months outside the reporting range and dim out-of-range year buttons. */
export const Bounded: Story = {
  args: {
    value: "2026-06",
    min: "2026-03",
    max: "2026-09",
  },
};

/** Disabled picker prevents changing the year or picking any month cell. */
export const Disabled: Story = {
  args: {
    value: "2026-10",
    disabled: true,
  },
};

/** Roving focus lands on the selected month; arrows move across months (wrapping years) and PageUp/PageDown step years. */
export const Keyboard: Story = {
  ...keyboardFocus("[data-focus-target]"),
};

/** Verifies active pressed state, disabled bounds ignoring clicks, and arrow-key wrapping into the next year. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [MonthPickerInteractionsDemo] })],
  render: () => ({ template: `<sb-month-picker-interactions-demo />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nov = canvas.getByRole("button", { name: "Nov 2026" });
    await expect(nov).toHaveAttribute("aria-pressed", "true");

    const jan = canvas.getByRole("button", { name: "Jan 2026" });
    await expect(jan).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(jan);
    await expect(canvas.getByText("Selected: 2026-11")).toBeVisible();

    nov.focus();
    const { next } = readingKeys();
    await userEvent.keyboard(next);
    await waitFor(() => expect(canvas.getByRole("button", { name: "Dec 2026" })).toHaveFocus());
    await userEvent.keyboard(next);
    await waitFor(() => expect(canvas.getByRole("button", { name: "Jan 2027" })).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText("Selected: 2027-01")).toBeVisible();
  },
};
