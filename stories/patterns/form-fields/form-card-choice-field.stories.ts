import { computed, signal } from "@angular/core";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, waitFor, within } from "storybook/test";
import type { CardChoiceOption } from "@primecoderin/fast-ui-angular";
import { FastFormCardChoiceFieldComponent } from "@primecoderin/fast-ui-angular/forms";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";

const PLAN_OPTIONS: readonly CardChoiceOption[] = [
  { value: "starter", title: "Starter", description: "Up to 5 seats", badge: "$19/mo" },
  { value: "growth", title: "Growth", description: "Unlimited seats", badge: "$49/mo" },
];

const ADDON_OPTIONS: readonly CardChoiceOption[] = [
  { value: "sso", title: "SAML SSO", description: "Enterprise identity provider integration." },
  { value: "audit", title: "Audit logs", description: "90-day immutable security event history." },
  { value: "sla", title: "24/7 SLA", description: "Dedicated support engineer with 1h response." },
];

type FormCardChoiceStoryArgs = FastFormCardChoiceFieldComponent & {
  initial?: string | string[];
  error?: string;
};

const createControl = (initial: string | string[] = "starter", error?: string) => {
  const control = new FormControl<string | string[]>(initial, {
    nonNullable: true,
    validators: error ? [() => ({ validation: error })] : [],
  });
  if (error) control.markAsTouched();
  const shown = signal<string | string[]>(control.value);
  control.valueChanges.subscribe((next) => shown.set(next));
  const formatted = computed(() => JSON.stringify(shown()));
  return { control, formatted };
};

const meta: Meta<FormCardChoiceStoryArgs> = {
  title: "Patterns/Form fields/FormCardChoiceField",
  component: FastFormCardChoiceFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormCardChoiceFieldComponent] })],
  args: {
    label: "Plan",
    columns: 2,
    multiple: false,
    options: PLAN_OPTIONS,
    initial: "starter",
    required: false,
    disabled: false,
  },
  argTypes: {
    columns: { control: "select", options: [1, 2, 3] },
    error: {
      control: "text",
      description: "Story only: validation error applied to the Angular FormControl.",
    },
  },
  parameters: { controls: { exclude: ["control", "formatError"] } },
  render: (args) => {
    const fallback = args.multiple ? ["sso"] : "starter";
    const { control, formatted } = createControl(args.initial ?? fallback, args.error);
    return {
      props: { ...args, control, formatted },
      template: `
        <div class="flex max-w-140 flex-col gap-3">
          <fast-form-card-choice-field
            [control]="control"
            [label]="label"
            [hideLabel]="hideLabel ?? false"
            [hint]="hint"
            [successMessage]="successMessage"
            [options]="options ?? []"
            [multiple]="multiple ?? false"
            [columns]="columns ?? 2"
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
type Story = StoryObj<FormCardChoiceStoryArgs>;

/** Reactive Forms bound single-select card choice rendered as an accessible `radiogroup`. */
export const Playground: Story = {};

/** `multiple` switches cards to checkboxes storing a `string[]` value in `FormControl`. */
export const Multiple: Story = {
  args: {
    label: "Add-ons",
    multiple: true,
    columns: 3,
    options: ADDON_OPTIONS,
    initial: ["sso"],
  },
};

/** Contextual hint below the card grid wired into `aria-describedby`. */
export const WithHint: Story = {
  args: { hint: "You can switch plans at the end of any billing cycle.", required: true },
};

/** `successMessage` displays a green confirmation below the card choices. */
export const WithSuccess: Story = {
  args: { initial: "growth", successMessage: "Includes unlimited seats and priority support" },
};

/** Validation error announces via `role="alert"` and marks the radiogroup and cards invalid. */
export const Invalid: Story = {
  args: { required: true, initial: "", error: "Select a billing plan" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expectFieldError(canvasElement, canvas.getByRole("radiogroup", { name: /Plan/ }), "Select a billing plan");
  },
};

/** Disables all selectable cards while retaining the active selection styling. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Tab focuses the selected radio card; Arrow keys move and select across cards using roving tabindex. */
export const Keyboard: Story = {
  ...keyboardFocus('[role="radio"][aria-checked="true"]'),
};

/** Clicking the Growth card updates the `FormControl` value and moves `aria-checked="true"`. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const growth = canvas.getByRole("radio", { name: /Growth/ });
    await userEvent.click(growth);
    await waitFor(async () => {
      await expect(growth).toHaveAttribute("aria-checked", "true");
      await expect(canvas.getByText('value: "growth"')).toBeVisible();
    });
  },
};
