import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, within } from "storybook/test";
import { FastNumberFieldComponent } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

@Component({
  selector: "sb-number-field-interactions-demo",
  imports: [FastNumberFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-60 flex-col gap-3">
      <fast-number-field
        [value]="value()"
        (valueChange)="value.set($event)"
        [min]="0"
        [max]="10"
        [step]="1"
        aria-label="Quantity"
        [labels]="{ increment: 'Increase quantity', decrement: 'Decrease quantity' }"
      />
      <code class="text-caption text-fg-secondary">value: {{ value() === null ? "null" : value() }}</code>
    </div>
  `,
})
class NumberFieldInteractionsDemo {
  readonly value = signal<number | null>(2);
}

const meta: Meta<FastNumberFieldComponent> = {
  title: "Patterns/NumberField",
  component: FastNumberFieldComponent,
  decorators: [moduleMetadata({ imports: [FastNumberFieldComponent] })],
  args: {
    value: 2,
    step: 1,
    size: "medium",
    disabled: false,
    readonly: false,
    invalid: false,
    required: false,
    ariaLabel: "Quantity",
    labels: { increment: "Increase quantity", decrement: "Decrease quantity" },
  },
  argTypes: {
    size: { control: "select", options: ["small", "medium", "large"] },
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <div class="flex max-w-60 flex-col gap-3">
        <fast-number-field
          [(value)]="value"
          [min]="min"
          [max]="max"
          [step]="step"
          [largeStep]="largeStep"
          [format]="format"
          [locale]="locale"
          [placeholder]="placeholder"
          [size]="size"
          [disabled]="disabled"
          [readonly]="readonly"
          [invalid]="invalid"
          [required]="required"
          [aria-label]="ariaLabelText"
          [labels]="labels"
        />
        <code class="text-caption text-fg-secondary">value: {{ value === null ? "null" : value }}</code>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastNumberFieldComponent>;

/** Numeric spinbutton with increment/decrement steppers and blur-time range clamping. */
export const Playground: Story = {};

/** `min` and `max` bound the number; out-of-range typed values snap back on blur and the end button disables. */
export const Bounded: Story = {
  args: { min: 0, max: 10, value: 10 },
};

/** `format` renders the number with `Intl.NumberFormat` while unfocused and raw digits while editing. */
export const Currency: Story = {
  args: {
    value: 1234.5,
    step: 0.5,
    format: { style: "currency", currency: "USD" },
    ariaLabel: "Price",
    labels: { increment: "Increase price", decrement: "Decrease price" },
  },
};

/** Null value displaying a placeholder until the user types or steps. */
export const Empty: Story = {
  args: { value: null, placeholder: "0" },
};

/** Small, medium, and large sizes matching adjacent text fields. */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div class="flex max-w-60 flex-col gap-3">
        <fast-number-field size="small" [value]="2" aria-label="Small quantity" />
        <fast-number-field size="medium" [value]="4" aria-label="Medium quantity" />
        <fast-number-field size="large" [value]="8" aria-label="Large quantity" />
      </div>
    `,
  }),
};

/** Invalid state sets `aria-invalid="true"` and renders the error border token. */
export const Invalid: Story = {
  args: { invalid: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("spinbutton", { name: "Quantity" })).toHaveAttribute("aria-invalid", "true");
  },
};

/** Disabled state dims the control and disables the input and both stepper buttons. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** `readonly`: the number can be focused and copied, while typing, arrow keys, and stepper buttons cannot mutate it. */
export const ReadOnly: Story = {
  args: { readonly: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("spinbutton", { name: "Quantity" });
    await expect(input).toHaveAttribute("readonly");
    await expect(canvas.getByRole("button", { name: "Increase quantity" })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Decrease quantity" })).toBeDisabled();
    input.focus();
    await userEvent.keyboard("{ArrowUp}");
    await expect(input).toHaveValue("2");
  },
};

/** Negative values retain `dir="ltr"` so the leading minus sign renders cleanly in right-to-left locales as well. */
export const Negative: Story = {
  args: {
    value: -5,
    ariaLabel: "Temperature change",
    labels: { increment: "Warmer", decrement: "Colder" },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("spinbutton", { name: "Temperature change" });
    await expect(input).toHaveValue("-5");
    await expect(input).toHaveAttribute("dir", "ltr");
  },
};

/** Tab moves to the spinbutton; ArrowUp/ArrowDown step, Shift+Arrow or PageUp/PageDown take a large step, Home/End jump to min/max. */
export const Keyboard: Story = {
  ...keyboardFocus("input"),
};

/** Buttons and arrow keys step the value, clearing reports `null`, and values past `max` clamp on blur. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [NumberFieldInteractionsDemo] })],
  render: () => ({ template: `<sb-number-field-interactions-demo />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("spinbutton", { name: "Quantity" });

    await userEvent.click(canvas.getByRole("button", { name: "Increase quantity" }));
    await expect(canvas.getByText("value: 3")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Decrease quantity" }));
    await expect(canvas.getByText("value: 2")).toBeVisible();

    input.focus();
    await userEvent.keyboard("{ArrowUp}{ArrowUp}");
    await expect(canvas.getByText("value: 4")).toBeVisible();

    await userEvent.clear(input);
    await expect(canvas.getByText("value: null")).toBeVisible();
    await userEvent.type(input, "7");
    await expect(canvas.getByText("value: 7")).toBeVisible();

    await userEvent.clear(input);
    await userEvent.type(input, "99");
    await userEvent.tab();
    await expect(canvas.getByText("value: 10")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Increase quantity" })).toBeDisabled();
  },
};
