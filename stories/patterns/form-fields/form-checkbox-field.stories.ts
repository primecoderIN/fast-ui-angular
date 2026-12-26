import { signal } from "@angular/core";
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { FastButtonComponent } from "@primecoderin/fast-ui-angular";
import { FastFormCheckboxFieldComponent } from "@primecoderin/fast-ui-angular/forms";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";

type FormCheckboxStoryArgs = FastFormCheckboxFieldComponent & {
  initial?: boolean;
  error?: string;
};

const createControl = (initial = false, error?: string) => {
  const control = new FormControl(initial, {
    nonNullable: true,
    validators: error ? [() => ({ validation: error })] : [],
  });
  if (error) control.markAsTouched();
  const shown = signal(control.value);
  control.valueChanges.subscribe((next) => shown.set(next));
  return { control, shown };
};

const meta: Meta<FormCheckboxStoryArgs> = {
  title: "Patterns/Form fields/FormCheckboxField",
  component: FastFormCheckboxFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormCheckboxFieldComponent, FastButtonComponent] })],
  args: {
    label: "Send me a daily summary",
    initial: false,
    required: false,
    disabled: false,
  },
  argTypes: {
    error: {
      control: "text",
      description: "Story only: validation error applied to the Angular FormControl.",
    },
    initial: {
      control: "boolean",
      description: "Story only: initial boolean value of the Angular FormControl.",
    },
  },
  parameters: { controls: { exclude: ["control", "formatError"] } },
  render: (args) => {
    const { control, shown } = createControl(args.initial, args.error);
    return {
      props: { ...args, control, shown },
      template: `
        <div class="flex max-w-115 flex-col gap-3">
          <fast-form-checkbox-field
            [control]="control"
            [label]="label ?? 'Send me a daily summary'"
            [description]="description"
            [hint]="hint"
            [required]="required ?? false"
            [disabled]="disabled ?? false"
          />
          <code class="text-caption text-fg-secondary">value: {{ shown() }}</code>
        </div>
      `,
    };
  },
};

export default meta;
type Story = StoryObj<FormCheckboxStoryArgs>;

/** Bound to a boolean `FormControl`. Clicking anywhere on the label toggles the checkbox. */
export const Playground: Story = {};

/** Combines inline `description` text with a frame `hint` below the checkbox. */
export const WithHint: Story = {
  args: {
    description: "Includes open pull requests and failed builds.",
    hint: "Sent at 08:00 to the address on your profile.",
  },
};

/** Validation error from `FormControl` renders as `role="alert"` and wires `aria-invalid` + `aria-describedby`. */
export const Invalid: Story = {
  args: { label: "I accept the terms of service", required: true, error: "Accept the terms to continue" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = canvas.getByRole("checkbox", { name: "I accept the terms of service" });
    await expectFieldError(canvasElement, box, "Accept the terms to continue", { required: true });
  },
};

/**
 * Real Angular `FormGroup` with `Validators.requiredTrue` and `formatError`: submitting with the box unchecked
 * marks all controls touched to announce the error, and checking the box clears it immediately.
 */
export const RequiredRule: Story = {
  render: () => {
    const form = new FormGroup({
      terms: new FormControl(false, { nonNullable: true, validators: [Validators.requiredTrue] }),
    });
    const formatError = () => "Accept the terms to continue";
    const onSubmit = () => {
      form.markAllAsTouched();
    };
    return {
      props: { form, formatError, onSubmit },
      template: `
        <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate class="flex max-w-115 flex-col items-start gap-3">
          <fast-form-checkbox-field
            label="I accept the terms of service"
            [control]="form.controls.terms"
            [required]="true"
            [formatError]="formatError"
          />
          <fast-button type="submit" variant="primary">Continue</fast-button>
        </form>
      `,
    };
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = canvas.getByRole("checkbox", { name: "I accept the terms of service" });
    await userEvent.click(canvas.getByRole("button", { name: "Continue" }));
    await expectFieldError(canvasElement, box, "Accept the terms to continue", { required: true });
    await userEvent.click(box);
    await waitFor(async () => {
      await expect(canvas.queryByRole("alert")).not.toBeInTheDocument();
      await expect(box).not.toHaveAttribute("aria-invalid");
    });
  },
};

/** Disabled checkbox bound to a `FormControl` blocks pointer and keyboard toggles. */
export const Disabled: Story = {
  args: { disabled: true, initial: true },
};

/** Tab focuses the native checkbox input and displays a visible focus ring; Space toggles it. */
export const Keyboard: Story = {
  ...keyboardFocus('input[type="checkbox"]'),
};

/** Clicking the label checks the box and updates `FormControl`; pressing Space unchecks it. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = canvas.getByRole("checkbox", { name: "Send me a daily summary" });
    await userEvent.click(canvas.getByText("Send me a daily summary"));
    await waitFor(async () => {
      await expect(box).toBeChecked();
      await expect(canvas.getByText("value: true")).toBeVisible();
    });
    box.focus();
    await userEvent.keyboard(" ");
    await waitFor(async () => {
      await expect(box).not.toBeChecked();
      await expect(canvas.getByText("value: false")).toBeVisible();
    });
  },
};
