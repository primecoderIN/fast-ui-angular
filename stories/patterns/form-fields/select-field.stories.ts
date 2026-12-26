import { signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test";
import { FastSelectFieldComponent, type SelectOption } from "@primecoderin/fast-ui-angular";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";
import { findOpenPopup } from "../../popup";

const PRIORITY_OPTIONS: readonly SelectOption[] = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent", disabled: true },
];

const meta: Meta<FastSelectFieldComponent> = {
  title: "Patterns/Form fields/SelectField",
  component: FastSelectFieldComponent,
  decorators: [moduleMetadata({ imports: [FastSelectFieldComponent] })],
  args: {
    label: "Priority",
    placeholder: "Choose a priority",
    value: "",
    options: PRIORITY_OPTIONS,
    clearable: false,
    size: "medium",
    orientation: "vertical",
    required: false,
    disabled: false,
    valueChange: fn(),
  },
  argTypes: {
    size: { control: "select", options: ["small", "medium", "large"] },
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
        <div class="flex max-w-115 flex-col gap-3 pb-50">
          <fast-select-field
            [label]="label"
            [hideLabel]="hideLabel ?? false"
            [placeholder]="placeholder"
            [hint]="hint"
            [errorMessage]="errorMessage"
            [successMessage]="successMessage"
            [options]="options ?? []"
            [clearable]="clearable ?? false"
            [size]="size ?? 'medium'"
            [orientation]="orientation ?? 'vertical'"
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
type Story = StoryObj<FastSelectFieldComponent>;

/** `value` holds the chosen option's `value` string; an empty string displays the placeholder. */
export const Playground: Story = {};

/** Adds a contextual hint below the select trigger. */
export const WithHint: Story = {
  args: { hint: "High priority issues notify the on-call engineer.", required: true },
};

/** `clearable` adds an inline clear button when a value is selected so users can reset to empty. */
export const Clearable: Story = {
  args: { clearable: true, value: "medium" },
};

/** `successMessage` displays a green confirmation below the select trigger. */
export const WithSuccess: Story = {
  args: { value: "high", successMessage: "SLA tier matched" },
};

/** `errorMessage` describes the combobox trigger and announces via `role="alert"`. */
export const Invalid: Story = {
  args: { required: true, errorMessage: "Choose a priority" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expectFieldError(canvasElement, canvas.getByRole("combobox", { name: "Priority" }), "Choose a priority", {
      required: true,
    });
  },
};

/** Small (30px), medium (42px), and large (48px) trigger heights. */
export const Sizes: Story = {
  render: () => ({
    props: { options: PRIORITY_OPTIONS },
    template: `
      <div class="flex max-w-115 flex-col gap-4 pb-40">
        <fast-select-field label="Small" size="small" value="low" [options]="options" />
        <fast-select-field label="Medium" size="medium" value="medium" [options]="options" />
        <fast-select-field label="Large" size="large" value="high" [options]="options" />
      </div>
    `,
  }),
};

/** Horizontal orientation aligns the label beside the select trigger. */
export const Horizontal: Story = {
  args: { orientation: "horizontal", value: "medium" },
};

/** Disabled select cannot be opened or modified. */
export const Disabled: Story = {
  args: { disabled: true, value: "medium" },
};

/** Enter, Space, or ArrowDown/ArrowUp open the listbox; arrows navigate, Enter selects, and Escape restores focus. */
export const Keyboard: Story = {
  ...keyboardFocus('[role="combobox"]'),
};

/** Opens the portaled listbox, verifies disabled options, chooses High, and confirms popup dismissal. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  args: { valueChange: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const select = canvas.getByRole("combobox", { name: "Priority" });
    await userEvent.click(select);
    const listbox = await findOpenPopup("listbox");
    await expect(within(listbox).getByRole("option", { name: "Urgent" })).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(within(listbox).getByRole("option", { name: "High" }));
    await waitFor(async () => {
      await expect(select).toHaveTextContent("High");
      await expect(args.valueChange).toHaveBeenLastCalledWith("high");
      await expect(canvas.getByText('value: "high"')).toBeVisible();
      await expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });
  },
};
