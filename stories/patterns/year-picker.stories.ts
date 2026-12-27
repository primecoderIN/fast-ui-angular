import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { FastYearPickerComponent } from "@primecoderin/fast-ui-angular";
import { keyboardFocus, readingKeys } from "../keyboard";

@Component({
  selector: "sb-year-picker-interactions-demo",
  imports: [FastYearPickerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col items-start gap-2">
      <fast-year-picker
        [value]="year()"
        (valueChange)="year.set($event)"
        [min]="2022"
        [max]="2035"
        aria-label="Fiscal year"
      />
      <p class="m-0 text-body-sm text-fg-secondary">Selected: {{ year() ?? "none" }}</p>
    </div>
  `,
})
class YearPickerInteractionsDemo {
  readonly year = signal<number | null>(2026);
}

const meta: Meta<FastYearPickerComponent> = {
  title: "Patterns/YearPicker",
  component: FastYearPickerComponent,
  decorators: [moduleMetadata({ imports: [FastYearPickerComponent] })],
  args: {
    value: 2026,
    disabled: false,
    ariaLabel: "Fiscal year",
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <fast-year-picker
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
type Story = StoryObj<FastYearPickerComponent>;

/** A 12-year decade grid with previous/next decade controls for selecting a numeric year. */
export const Playground: Story = {};

/** `min` and `max` restrict selectable years and disable out-of-range decade buttons. */
export const Bounded: Story = {
  args: {
    value: 2026,
    min: 2022,
    max: 2028,
  },
};

/** Disabled state locks all year cells and decade navigation controls. */
export const Disabled: Story = {
  args: {
    value: 2026,
    disabled: true,
  },
};

/** Roving focus lands on the chosen year; arrows step years across rows and decades, and PageUp/PageDown jump decades. */
export const Keyboard: Story = {
  ...keyboardFocus("[data-focus-target]"),
};

/** Verifies pressed state, disabled bounds ignoring clicks, arrow-key stepping, and decade pagination. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [YearPickerInteractionsDemo] })],
  render: () => ({ template: `<sb-year-picker-interactions-demo />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const y2026 = canvas.getByRole("button", { name: "2026" });
    await expect(y2026).toHaveAttribute("aria-pressed", "true");

    const y2020 = canvas.getByRole("button", { name: "2020" });
    await expect(y2020).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(y2020);
    await expect(canvas.getByText("Selected: 2026")).toBeVisible();

    y2026.focus();
    await userEvent.keyboard(readingKeys().next);
    await waitFor(() => expect(canvas.getByRole("button", { name: "2027" })).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText("Selected: 2027")).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "Next decade" }));
    await userEvent.click(canvas.getByRole("button", { name: "2032" }));
    await expect(canvas.getByText("Selected: 2032")).toBeVisible();
  },
};
