import { ChangeDetectionStrategy, Component, DestroyRef, effect, inject, input, signal } from "@angular/core";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, within } from "storybook/test";
import type { RadioOption } from "@primecoderin/fast-ui-angular";
import { FastFormRadioGroupFieldComponent } from "@primecoderin/fast-ui-angular/forms";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";

const DELIVERY_OPTIONS: readonly RadioOption[] = [
  { value: "standard", label: "Standard (3–5 days)" },
  { value: "express", label: "Express (1–2 days)" },
  { value: "next-day", label: "Next day" },
  { value: "pickup", label: "Pick up in store", disabled: true },
];

const BILLING_OPTIONS: readonly RadioOption[] = [
  { value: "standard", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
];

@Component({
  selector: "sb-form-radio-group-host",
  imports: [ReactiveFormsModule, FastFormRadioGroupFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-md flex-col gap-3">
      <fast-form-radio-group-field
        [control]="control"
        [label]="label()"
        [hint]="hint()"
        [options]="options()"
        [orientation]="orientation()"
        [required]="required()"
        [disabled]="disabled()"
      />
      <code class="text-caption text-fg-secondary">value: "{{ currentValue() }}"</code>
    </div>
  `,
})
class FormRadioGroupHostComponent {
  readonly label = input<string | undefined>("Delivery");
  readonly hint = input<string | undefined>(undefined);
  readonly options = input<readonly RadioOption[]>(DELIVERY_OPTIONS);
  readonly orientation = input<"vertical" | "horizontal">("vertical");
  readonly required = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly errorMessage = input<string | undefined>(undefined);

  readonly control = new FormControl("standard", { nonNullable: true });
  protected readonly currentValue = signal(this.control.value);

  constructor() {
    const destroyRef = inject(DestroyRef);
    const sub = this.control.valueChanges.subscribe((next) => this.currentValue.set(next));
    destroyRef.onDestroy(() => sub.unsubscribe());

    effect(() => {
      const err = this.errorMessage();
      if (err) {
        this.control.markAsTouched();
        this.control.setErrors({ story: err });
      } else {
        this.control.setErrors(null);
      }
    });
  }
}

const meta: Meta<FastFormRadioGroupFieldComponent> = {
  title: "Patterns/Form fields/FormRadioGroupField",
  component: FastFormRadioGroupFieldComponent,
  decorators: [
    moduleMetadata({
      imports: [ReactiveFormsModule, FastFormRadioGroupFieldComponent, FormRadioGroupHostComponent],
    }),
  ],
  args: {
    label: "Delivery",
    hint: undefined,
    options: DELIVERY_OPTIONS,
    orientation: "vertical",
    required: false,
    disabled: false,
    errorMessage: undefined,
  },
  argTypes: {
    orientation: { control: "select", options: ["vertical", "horizontal"] },
    errorMessage: {
      control: "text",
      description: "Validation error message applied to the bound Angular `FormControl`.",
    },
  },
  parameters: { controls: { exclude: ["control", "formatError"] } },
  render: (args) => ({
    props: args,
    template: `
      <sb-form-radio-group-host
        [label]="label"
        [hint]="hint"
        [options]="options"
        [orientation]="orientation"
        [required]="required"
        [disabled]="disabled"
        [errorMessage]="errorMessage"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastFormRadioGroupFieldComponent>;

/** The bound `FormControl<string>` stores the chosen option's `value`; arrow keys move between enabled options. */
export const Playground: Story = {};

/** Helper copy displayed beneath the radio group. */
export const WithHint: Story = {
  args: { hint: "Shipping speed can be changed before dispatch.", required: true },
};

/** `orientation="horizontal"` lays the radio options out in a wrapping horizontal row. */
export const Horizontal: Story = {
  args: {
    label: "Billing",
    orientation: "horizontal",
    options: BILLING_OPTIONS,
  },
};

/** The error message describes the radiogroup, announces as an alert, and sets `aria-required="true"`. */
export const Invalid: Story = {
  args: { required: true, errorMessage: "Choose a delivery option" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole("radiogroup");
    await expectFieldError(canvasElement, group, "Choose a delivery option", { required: true });
  },
};

/** Disabled state disables every radio option in the `<fieldset>` so selection cannot change. */
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const express = canvas.getByRole("radio", { name: "Express (1–2 days)" });
    await expect(express).toBeDisabled();
    await expect(express).not.toBeChecked();
    await expect(canvas.getByRole("radio", { name: "Standard (3–5 days)" })).toBeChecked();
  },
};

/** Tab lands on the checked radio option; Arrow keys move and select while skipping disabled options. */
export const Keyboard: Story = {
  ...keyboardFocus('input[type="radio"]:checked'),
};

/** Clicking chooses an option, ArrowUp moves to the preceding option, and disabled options stay unselectable. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nextDay = canvas.getByRole("radio", { name: "Next day" });
    await userEvent.click(nextDay);
    await expect(nextDay).toBeChecked();
    await expect(canvas.getByText('value: "next-day"')).toBeVisible();

    await userEvent.keyboard("{ArrowUp}");
    await expect(canvas.getByRole("radio", { name: "Express (1–2 days)" })).toBeChecked();
    await expect(canvas.getByText('value: "express"')).toBeVisible();

    const pickup = canvas.getByRole("radio", { name: "Pick up in store" });
    await expect(pickup).toBeDisabled();
    await expect(pickup).not.toBeChecked();
  },
};
