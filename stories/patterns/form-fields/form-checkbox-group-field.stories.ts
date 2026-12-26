import { computed, signal } from "@angular/core";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, waitFor, within } from "storybook/test";
import type { CheckboxOption } from "@primecoderin/fast-ui-angular";
import { FastFormCheckboxGroupFieldComponent } from "@primecoderin/fast-ui-angular/forms";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";

const CHANNEL_OPTIONS: readonly CheckboxOption[] = [
  { value: "email", label: "Email" },
  { value: "sms", label: "SMS" },
  { value: "push", label: "Push" },
];

type FormCheckboxGroupStoryArgs = FastFormCheckboxGroupFieldComponent & {
  initial?: string[];
  error?: string;
};

const createControl = (initial: string[] = ["email"], error?: string) => {
  const control = new FormControl<string[]>([...initial], {
    nonNullable: true,
    validators: error ? [() => ({ validation: error })] : [],
  });
  if (error) control.markAsTouched();
  const shown = signal<string[]>(control.value);
  control.valueChanges.subscribe((next) => shown.set(next));
  const formatted = computed(() => JSON.stringify(shown()));
  return { control, formatted };
};

const meta: Meta<FormCheckboxGroupStoryArgs> = {
  title: "Patterns/Form fields/FormCheckboxGroupField",
  component: FastFormCheckboxGroupFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormCheckboxGroupFieldComponent] })],
  args: {
    label: "Notifications",
    options: CHANNEL_OPTIONS,
    initial: ["email"],
    orientation: "vertical",
    required: false,
    disabled: false,
  },
  argTypes: {
    orientation: { control: "select", options: ["vertical", "horizontal"] },
    error: {
      control: "text",
      description: "Story only: validation error applied to the Angular FormControl.",
    },
  },
  parameters: { controls: { exclude: ["control", "formatError"] } },
  render: (args) => {
    const { control, formatted } = createControl(args.initial, args.error);
    return {
      props: { ...args, control, formatted },
      template: `
        <div class="flex max-w-115 flex-col gap-3">
          <fast-form-checkbox-group-field
            [control]="control"
            [label]="label"
            [hint]="hint"
            [options]="options ?? []"
            [orientation]="orientation ?? 'vertical'"
            [required]="required ?? false"
            [disabled]="disabled ?? false"
          />
          <code class="text-caption text-fg-secondary">value: {{ formatted() }}</code>
        </div>
      `,
    };
  },
};

export default meta;
type Story = StoryObj<FormCheckboxGroupStoryArgs>;

/** Reactive Forms bound checkbox group syncing an array of checked option values with `FormControl<string[]>`. */
export const Playground: Story = {};

/** `orientation="horizontal"` wraps the checkboxes into a compact inline row. */
export const Horizontal: Story = {
  args: { orientation: "horizontal" },
};

/** Contextual hint below the checkbox group wired into the fieldset's `aria-describedby`. */
export const WithHint: Story = {
  args: { hint: "Choose every channel that should receive deployment alerts.", required: true },
};

/** Validation error announces via `role="alert"` and links to the `<fieldset>` via `aria-describedby`. */
export const Invalid: Story = {
  args: { required: true, initial: [], error: "Choose at least one channel" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole("group", { name: /Notifications/ });
    await expectFieldError(canvasElement, group, "Choose at least one channel");
  },
};

/** Disabled state disables every checkbox in the group. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Tab moves between checkboxes in the fieldset; Space toggles the focused box. */
export const Keyboard: Story = {
  ...keyboardFocus('input[type="checkbox"]'),
};

/** Toggling checkboxes adds and removes entries from the bound `FormControl<string[]>` array. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("checkbox", { name: "SMS" }));
    await waitFor(async () => {
      await expect(canvas.getByText('value: ["email","sms"]')).toBeVisible();
    });
    await userEvent.click(canvas.getByRole("checkbox", { name: "Email" }));
    await waitFor(async () => {
      await expect(canvas.getByText('value: ["sms"]')).toBeVisible();
    });
  },
};
