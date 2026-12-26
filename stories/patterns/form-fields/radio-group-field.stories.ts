import { signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { FastRadioGroupFieldComponent, type RadioOption } from "@primecoderin/fast-ui-angular";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";

const DELIVERY_OPTIONS: readonly RadioOption[] = [
  { value: "standard", label: "Standard (3–5 days)" },
  { value: "express", label: "Express (1–2 days)" },
  { value: "next-day", label: "Next day" },
  { value: "pickup", label: "Pick up in store", disabled: true },
];

const PLAN_OPTIONS: readonly RadioOption[] = [
  { value: "monthly", label: "Monthly billing", description: "Pay month to month and cancel anytime." },
  { value: "annual", label: "Annual billing", description: "Save 20% with a single yearly invoice." },
];

const meta: Meta<FastRadioGroupFieldComponent> = {
  title: "Patterns/Form fields/RadioGroupField",
  component: FastRadioGroupFieldComponent,
  decorators: [moduleMetadata({ imports: [FastRadioGroupFieldComponent] })],
  args: {
    label: "Delivery",
    value: "standard",
    options: DELIVERY_OPTIONS,
    orientation: "vertical",
    required: false,
    disabled: false,
    valueChange: fn(),
  },
  argTypes: {
    orientation: { control: "select", options: ["vertical", "horizontal"] },
  },
  render: (args) => {
    const current = signal(args.value ?? "");
    return {
      props: {
        ...args,
        current,
        onValueChange: (next: string) => {
          current.set(next);
          args.valueChange?.(next);
        },
      },
      template: `
        <div class="flex max-w-115 flex-col gap-3">
          <fast-radio-group-field
            [label]="label"
            [hint]="hint"
            [errorMessage]="errorMessage"
            [options]="options ?? []"
            [orientation]="orientation ?? 'vertical'"
            [layout]="layout"
            [required]="required ?? false"
            [disabled]="disabled ?? false"
            [invalid]="invalid ?? false"
            [value]="current()"
            (valueChange)="onValueChange($event)"
          />
          <code class="text-caption text-fg-secondary">value: "{{ current() }}"</code>
        </div>
      `,
    };
  },
};

export default meta;
type Story = StoryObj<FastRadioGroupFieldComponent>;

/** Controlled radio group storing the selected option's `value` in Angular signal state. */
export const Playground: Story = {};

/** `layout="horizontal"` (or `orientation="horizontal"`) arranges radio options in a wrapping row. */
export const Row: Story = {
  args: { layout: "horizontal" },
};

/** Contextual hint below the radio group wired into the radiogroup's `aria-describedby`. */
export const WithHint: Story = {
  args: { hint: "Express orders placed before 14:00 ship the same day." },
};

/** Each option can include secondary `description` text beneath its label. */
export const WithDescriptions: Story = {
  args: { label: "Billing cycle", value: "annual", options: PLAN_OPTIONS },
};

/** `errorMessage` describes the `role="radiogroup"` and announces via `role="alert"`. */
export const Invalid: Story = {
  args: { value: "", required: true, errorMessage: "Choose a delivery option" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole("radiogroup");
    await expectFieldError(canvasElement, group, "Choose a delivery option", { required: true });
  },
};

/** Disables every option in the radio group while preserving the selected indicator. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Tab enters the group at the checked radio option; Arrow keys move and select simultaneously. */
export const Keyboard: Story = {
  ...keyboardFocus('input[type="radio"]:checked'),
};

/** Clicking an enabled option updates the value and `valueChange`; disabled options cannot be selected. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  args: { valueChange: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const nextDay = canvas.getByRole("radio", { name: "Next day" });
    await userEvent.click(nextDay);
    await waitFor(async () => {
      await expect(nextDay).toBeChecked();
      await expect(args.valueChange).toHaveBeenLastCalledWith("next-day");
      await expect(canvas.getByText('value: "next-day"')).toBeVisible();
    });

    const pickup = canvas.getByRole("radio", { name: "Pick up in store" });
    await expect(pickup).toBeDisabled();
    await userEvent.click(pickup);
    await expect(pickup).not.toBeChecked();
    await expect(canvas.getByText('value: "next-day"')).toBeVisible();
  },
};
