import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { FastTimeInputComponent } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

@Component({
  selector: "sb-time-input-interactions-demo",
  imports: [FastTimeInputComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="max-w-75 pb-65">
      <fast-time-input
        [value]="value()"
        (valueChange)="value.set($event)"
        [hourCycle]="12"
        [clearable]="true"
        aria-label="Reminder time"
      />
      <p class="m-0 mt-2 text-caption text-fg-secondary">Stored: {{ value() || "(empty)" }}</p>
    </div>
  `,
})
class TimeInputInteractionsDemo {
  readonly value = signal("");
}

const meta: Meta<FastTimeInputComponent> = {
  title: "Patterns/TimeInput",
  component: FastTimeInputComponent,
  decorators: [moduleMetadata({ imports: [FastTimeInputComponent] })],
  args: {
    value: "14:30",
    hourCycle: 24,
    showSeconds: false,
    showSliders: true,
    clearable: true,
    size: "medium",
    disabled: false,
    invalid: false,
    required: false,
    ariaLabel: "Meeting time",
  },
  argTypes: {
    hourCycle: { control: "select", options: [12, 24] },
    size: { control: "select", options: ["small", "medium", "large"] },
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <div class="max-w-75 pb-65">
        <fast-time-input
          [(value)]="value"
          [hourCycle]="hourCycle"
          [showSeconds]="showSeconds"
          [min]="min"
          [max]="max"
          [showSliders]="showSliders"
          [clearable]="clearable"
          [size]="size"
          [disabled]="disabled"
          [invalid]="invalid"
          [required]="required"
          [aria-label]="ariaLabelText"
        />
        <p class="m-0 mt-2 text-caption text-fg-secondary">Stored (24h): {{ value || "(empty)" }}</p>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastTimeInputComponent>;

/** Keyboard-editable 24-hour time spinbutton segments with an optional portaled slider popover. */
export const Playground: Story = {};

/** 12-hour display with an interactive AM/PM spinbutton while still storing canonical 24-hour `"HH:mm"`. */
export const TwelveHour: Story = {
  args: { hourCycle: 12, value: "14:30" },
};

/** Precision mode including a seconds segment (`"HH:mm:ss"`). */
export const WithSeconds: Story = {
  args: { showSeconds: true, value: "09:15:45" },
};

/** Clamped working-hours range (`min` and `max`) keeping typed and slider values within bounds. */
export const Bounded: Story = {
  args: { value: "10:00", min: "09:00", max: "17:00" },
};

/** Invalid state highlights the control border and marks each spinbutton `aria-invalid="true"`. */
export const Invalid: Story = {
  args: { invalid: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("spinbutton", { name: "Hour" })).toHaveAttribute("aria-invalid", "true");
  },
};

/** Disabled state prevents editing segments and opening the time sliders popover. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Tab focuses the hour spinbutton; type digits to auto-advance, use ArrowUp/ArrowDown to step, or press A/P on the period segment. */
export const Keyboard: Story = {
  ...keyboardFocus('[role="spinbutton"]'),
};

/** Verifies 12-hour keyboard entry with auto-advance, AM/PM switching, slider popover open/close, and clearing. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [TimeInputInteractionsDemo] })],
  render: () => ({ template: `<sb-time-input-interactions-demo />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const hour = canvas.getByRole("spinbutton", { name: "Hour" });
    hour.focus();
    await userEvent.keyboard("0345p");
    await expect(canvas.getByText("Stored: 15:45")).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "Open time picker" }));
    const dialog = await screen.findByRole("dialog", { name: "Choose time" });
    await userEvent.click(within(dialog).getByRole("button", { name: "Done" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

    await userEvent.click(canvas.getByRole("button", { name: "Clear time" }));
    await expect(canvas.getByText("Stored: (empty)")).toBeVisible();
  },
};
