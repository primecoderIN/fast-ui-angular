import { ChangeDetectionStrategy, Component, input, linkedSignal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { FastDateInputComponent, type DateOrder, type FieldSize } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";
import { findOpenPopup } from "../popup";

@Component({
  selector: "sb-date-input-host",
  imports: [FastDateInputComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="max-w-75 pb-85">
      <fast-date-input
        [(value)]="value"
        [order]="order()"
        [min]="min()"
        [max]="max()"
        [clearable]="clearable()"
        [showCalendar]="showCalendar()"
        [size]="size()"
        [disabled]="disabled()"
        [invalid]="invalid()"
        [aria-label]="ariaLabel()"
      />
      <p class="m-0 mt-2 text-caption text-fg-secondary">{{ readoutPrefix() }}: {{ value() || "(empty)" }}</p>
    </div>
  `,
})
class DateInputStoryHostComponent {
  readonly initialValue = input<string>("2026-10-24");
  readonly order = input<DateOrder>("dmy");
  readonly min = input<string | undefined>(undefined);
  readonly max = input<string | undefined>(undefined);
  readonly clearable = input<boolean>(true);
  readonly showCalendar = input<boolean>(true);
  readonly size = input<FieldSize>("medium");
  readonly disabled = input<boolean>(false);
  readonly invalid = input<boolean>(false);
  readonly ariaLabel = input<string>("Invoice date");
  readonly readoutPrefix = input<string>("Value");

  protected readonly value = linkedSignal(() => this.initialValue());
}

const meta: Meta<FastDateInputComponent> = {
  title: "Patterns/DateInput",
  component: FastDateInputComponent,
  decorators: [moduleMetadata({ imports: [FastDateInputComponent, DateInputStoryHostComponent] })],
  args: {
    value: "2026-10-24",
    order: "dmy",
    clearable: true,
    showCalendar: true,
    size: "medium",
    disabled: false,
    invalid: false,
  },
  argTypes: {
    order: { control: "select", options: ["dmy", "mdy", "ymd"] },
    size: { control: "select", options: ["small", "medium", "large"] },
  },
  render: (args) => ({
    props: args,
    template: `
      <sb-date-input-host
        [initialValue]="value"
        [order]="order"
        [min]="min"
        [max]="max"
        [clearable]="clearable"
        [showCalendar]="showCalendar"
        [size]="size"
        [disabled]="disabled"
        [invalid]="invalid"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastDateInputComponent>;

/** Keyboard-editable day, month, and year `spinbutton` segments paired with a portaled calendar popover. */
export const Playground: Story = {};

/** Month-first (`mdy`) and ISO (`ymd`) segment orders with matching separators. */
export const Orders: Story = {
  render: () => ({
    props: { mdy: "2026-10-24", ymd: "2026-10-24" },
    template: `
      <div class="flex max-w-75 flex-col gap-4 pb-80">
        <fast-date-input [(value)]="mdy" order="mdy" aria-label="US date" />
        <fast-date-input [(value)]="ymd" order="ymd" aria-label="ISO date" />
      </div>
    `,
  }),
};

/** Small, medium, and large field sizes aligned with other design-system inputs. */
export const Sizes: Story = {
  render: () => ({
    props: { sm: "2026-10-24", md: "2026-10-24", lg: "2026-10-24" },
    template: `
      <div class="flex max-w-75 flex-col gap-3 pb-70">
        <fast-date-input size="small" [(value)]="sm" aria-label="Small date" />
        <fast-date-input size="medium" [(value)]="md" aria-label="Medium date" />
        <fast-date-input size="large" [(value)]="lg" aria-label="Large date" />
      </div>
    `,
  }),
};

/** Enforces inclusive `min` and `max` bounds across both keyboard entry and the calendar popup. */
export const Bounded: Story = {
  args: { value: "2026-10-15", min: "2026-10-10", max: "2026-10-20" },
};

/** Marks all spinbutton segments invalid (`aria-invalid="true"`) with error border styling. */
export const Invalid: Story = {
  args: { invalid: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("spinbutton", { name: "Day" })).toHaveAttribute("aria-invalid", "true");
  },
};

/** Disabled state prevents keyboard editing and disables the calendar popover button. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Focus highlights the active spinbutton segment; type digits, use ArrowUp/ArrowDown to step, or ArrowLeft/ArrowRight to move segments. */
export const Keyboard: Story = {
  ...keyboardFocus('[role="spinbutton"]'),
};

/** Verifies auto-advancing digit entry, calendar popup selection, and clearing back to empty. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: () => ({
    template: `<sb-date-input-host initialValue="" [clearable]="true" ariaLabel="Due date" readoutPrefix="Stored" />`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const day = canvas.getByRole("spinbutton", { name: "Day" });
    day.focus();
    // Typing 15 -> auto-advances to month, 08 -> auto-advances to year, 2026 completes date.
    await userEvent.keyboard("15082026");
    await expect(canvas.getByText("Stored: 2026-08-15")).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "Open calendar" }));
    const dialog = await findOpenPopup("dialog", { name: "Choose date" });
    await userEvent.click(within(dialog).getByRole("button", { name: /^[A-Za-z]+ 20 August 2026$/ }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(canvas.getByText("Stored: 2026-08-20")).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "Clear date" }));
    await expect(canvas.getByText("Stored: (empty)")).toBeVisible();
  },
};
