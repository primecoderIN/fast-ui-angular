import { signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { FastCheckboxFieldComponent } from "@primecoderin/fast-ui-angular";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";

const meta: Meta<FastCheckboxFieldComponent> = {
  title: "Patterns/Form fields/CheckboxField",
  component: FastCheckboxFieldComponent,
  decorators: [moduleMetadata({ imports: [FastCheckboxFieldComponent] })],
  args: {
    label: "Send me a daily summary",
    checked: false,
    indeterminate: false,
    size: "medium",
    required: false,
    disabled: false,
    checkedChange: fn(),
  },
  argTypes: {
    size: { control: "select", options: ["medium", "large"] },
  },
  render: (args) => {
    const current = signal(args.checked ?? false);
    return {
      props: {
        ...args,
        current,
        onCheckedChange: (next: boolean) => {
          current.set(next);
          args.checkedChange?.(next);
        },
      },
      template: `
        <div class="flex max-w-115 flex-col gap-3">
          <fast-checkbox-field
            [label]="label ?? 'Send me a daily summary'"
            [description]="description"
            [hint]="hint"
            [errorMessage]="errorMessage"
            [successMessage]="successMessage"
            [size]="size ?? 'medium'"
            [indeterminate]="indeterminate ?? false"
            [required]="required ?? false"
            [disabled]="disabled ?? false"
            [invalid]="invalid ?? false"
            [checked]="current()"
            (checkedChange)="onCheckedChange($event)"
          />
          <code class="text-caption text-fg-secondary">checked: {{ current() }}</code>
        </div>
      `,
    };
  },
};

export default meta;
type Story = StoryObj<FastCheckboxFieldComponent>;

/** Controlled checkbox field storing a boolean value in Angular signal state. */
export const Playground: Story = {};

/** Supports both inline `description` text under the label and a frame `hint` below the checkbox. */
export const WithHint: Story = {
  args: {
    description: "Includes open pull requests and deployment alerts.",
    hint: "Sent at 08:00 to the address on your profile.",
  },
};

/** `indeterminate` renders a mixed-state dash, commonly used for parent "select all" checkboxes. */
export const Indeterminate: Story = {
  args: { label: "Select all team members", indeterminate: true, checked: false },
};

/** Medium (17px) and large (20px) checkbox indicator sizes. */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div class="flex flex-col gap-3">
        <fast-checkbox-field label="Medium checkbox (default)" size="medium" [checked]="true" />
        <fast-checkbox-field label="Large checkbox" size="large" [checked]="true" />
      </div>
    `,
  }),
};

/** `errorMessage` wires `aria-invalid`, `aria-describedby`, and `role="alert"` onto the checkbox field. */
export const Invalid: Story = {
  args: { label: "I accept the terms of service", required: true, errorMessage: "Accept the terms to continue" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = canvas.getByRole("checkbox", { name: "I accept the terms of service" });
    await expectFieldError(canvasElement, box, "Accept the terms to continue", { required: true });
  },
};

/** Disabled checkbox reflects its checked state while blocking pointer and keyboard toggles. */
export const Disabled: Story = {
  args: { disabled: true, checked: true },
};

/** Tab focuses the native checkbox input and renders a visible focus ring; Space toggles its checked state. */
export const Keyboard: Story = {
  ...keyboardFocus('input[type="checkbox"]'),
};

/** Clicking the label checks the box and pressing Space unchecks it; each toggle emits `checkedChange`. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  args: { checkedChange: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const box = canvas.getByRole("checkbox", { name: "Send me a daily summary" });
    await userEvent.click(canvas.getByText("Send me a daily summary"));
    await waitFor(async () => {
      await expect(box).toBeChecked();
      await expect(args.checkedChange).toHaveBeenLastCalledWith(true);
    });
    box.focus();
    await userEvent.keyboard(" ");
    await waitFor(async () => {
      await expect(box).not.toBeChecked();
      await expect(args.checkedChange).toHaveBeenLastCalledWith(false);
    });
  },
};
