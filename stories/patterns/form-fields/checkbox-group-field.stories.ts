import { computed, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { FastCheckboxGroupFieldComponent, type CheckboxOption } from "@primecoderin/fast-ui-angular";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";

const CHANNELS: readonly CheckboxOption[] = [
  { value: "email", label: "Email alerts", description: "Invoices, receipts and security notices." },
  { value: "sms", label: "SMS alerts", description: "Urgent payout updates only." },
  { value: "webhook", label: "Webhook events" },
  { value: "fax", label: "Fax", disabled: true },
];

const DAYS: readonly CheckboxOption[] = [
  { value: "mon", label: "Mon" },
  { value: "tue", label: "Tue" },
  { value: "wed", label: "Wed" },
  { value: "thu", label: "Thu" },
  { value: "fri", label: "Fri" },
];

const meta: Meta<FastCheckboxGroupFieldComponent> = {
  title: "Patterns/Form fields/CheckboxGroupField",
  component: FastCheckboxGroupFieldComponent,
  decorators: [moduleMetadata({ imports: [FastCheckboxGroupFieldComponent] })],
  args: {
    label: "Notifications",
    options: CHANNELS,
    value: ["email"],
    orientation: "vertical",
    size: "medium",
    required: false,
    disabled: false,
    valueChange: fn(),
  },
  argTypes: {
    orientation: { control: "select", options: ["vertical", "horizontal"] },
    size: { control: "select", options: ["medium", "large"] },
  },
  render: (args) => {
    const current = signal<string[]>([...(args.value ?? [])]);
    const formatted = computed(() => JSON.stringify(current()));
    return {
      props: {
        ...args,
        current,
        formatted,
        onValueChange: (next: string[]) => {
          current.set(next);
          args.valueChange?.(next);
        },
      },
      template: `
        <div class="flex max-w-115 flex-col gap-3">
          <fast-checkbox-group-field
            [label]="label"
            [hint]="hint"
            [errorMessage]="errorMessage"
            [options]="options ?? []"
            [orientation]="orientation ?? 'vertical'"
            [layout]="layout"
            [size]="size ?? 'medium'"
            [required]="required ?? false"
            [disabled]="disabled ?? false"
            [invalid]="invalid ?? false"
            [value]="current()"
            (valueChange)="onValueChange($event)"
          />
          <code class="text-caption text-fg-secondary">value: {{ formatted() }}</code>
        </div>
      `,
    };
  },
};

export default meta;
type Story = StoryObj<FastCheckboxGroupFieldComponent>;

/** Controlled checkbox group storing an array of checked option `value`s inside a semantic `<fieldset>`. */
export const Playground: Story = {};

/** Horizontal wrapping row of options via `orientation="horizontal"` or `layout="horizontal"`. */
export const InARow: Story = {
  args: {
    label: "Days",
    orientation: "horizontal",
    options: DAYS,
    value: ["mon", "wed"],
  },
};

/** Contextual hint below the checkbox group wired into the fieldset's `aria-describedby`. */
export const WithHint: Story = {
  args: { hint: "You can change these preferences anytime." },
};

/** Medium (default) and large checkbox group indicator sizes. */
export const Sizes: Story = {
  render: () => ({
    props: { days: DAYS.slice(0, 3) },
    template: `
      <div class="flex max-w-115 flex-col gap-5">
        <fast-checkbox-group-field label="Medium" size="medium" orientation="horizontal" [options]="days" [value]="['mon']" />
        <fast-checkbox-group-field label="Large" size="large" orientation="horizontal" [options]="days" [value]="['mon', 'tue']" />
      </div>
    `,
  }),
};

/** Validation message announces via `role="alert"` and marks the fieldset and options invalid. */
export const Invalid: Story = {
  args: {
    required: true,
    value: [],
    errorMessage: "Select at least one notification channel",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole("group", { name: /Notifications/ });
    await expectFieldError(canvasElement, group, "Select at least one notification channel");
  },
};

/** Disables every checkbox in the group. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Tab moves between checkboxes in the fieldset; Space toggles the focused box. */
export const Keyboard: Story = {
  ...keyboardFocus('input[type="checkbox"]'),
};

/** Verifies toggling options updates the selected array and ignores disabled options. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  args: { valueChange: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const email = canvas.getByRole("checkbox", { name: /Email alerts/ });
    const sms = canvas.getByRole("checkbox", { name: /SMS alerts/ });
    const fax = canvas.getByRole("checkbox", { name: /Fax/ });

    await expect(email).toBeChecked();
    await expect(sms).not.toBeChecked();
    await userEvent.click(sms);
    await waitFor(async () => {
      await expect(sms).toBeChecked();
      await expect(args.valueChange).toHaveBeenLastCalledWith(["email", "sms"]);
      await expect(canvas.getByText('value: ["email","sms"]')).toBeVisible();
    });

    await expect(fax).toBeDisabled();
    await userEvent.click(fax);
    await expect(fax).not.toBeChecked();
  },
};
