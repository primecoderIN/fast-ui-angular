import { ChangeDetectionStrategy, Component, computed, DestroyRef, effect, inject, input, signal } from "@angular/core";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, within } from "storybook/test";
import type { FieldOrientation, FieldSize, NumberFieldLabels } from "@primecoderin/fast-ui-angular";
import { FastFormNumberFieldComponent } from "@primecoderin/fast-ui-angular/forms";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";

const QUANTITY_LABELS: NumberFieldLabels = {
  increment: "Increase quantity",
  decrement: "Decrease quantity",
};

@Component({
  selector: "sb-form-number-host",
  imports: [ReactiveFormsModule, FastFormNumberFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-xs flex-col gap-3">
      <fast-form-number-field
        [control]="control"
        [label]="label()"
        [hideLabel]="hideLabel()"
        [hint]="hint()"
        [successMessage]="successMessage()"
        [min]="min()"
        [max]="max()"
        [step]="step()"
        [labels]="labels()"
        [size]="size()"
        [orientation]="orientation()"
        [required]="required()"
        [disabled]="disabled()"
      />
      <code class="text-caption text-fg-secondary">value: {{ valueText() }}</code>
    </div>
  `,
})
class FormNumberHostComponent {
  readonly label = input<string | undefined>("Quantity");
  readonly hideLabel = input<boolean>(false);
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly min = input<number | undefined>(0);
  readonly max = input<number | undefined>(10);
  readonly step = input<number>(1);
  readonly labels = input<NumberFieldLabels>(QUANTITY_LABELS);
  readonly size = input<FieldSize>("medium");
  readonly orientation = input<FieldOrientation>("vertical");
  readonly required = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly errorMessage = input<string | undefined>(undefined);

  readonly control = new FormControl<number | null>(2);
  private readonly currentValue = signal<number | null>(this.control.value);
  protected readonly valueText = computed(() => JSON.stringify(this.currentValue()));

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

@Component({
  selector: "sb-form-number-sizes",
  imports: [ReactiveFormsModule, FastFormNumberFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-xs flex-col gap-4">
      <fast-form-number-field label="Small" size="small" [min]="0" [max]="10" [control]="smallControl" />
      <fast-form-number-field label="Medium" size="medium" [min]="0" [max]="10" [control]="mediumControl" />
      <fast-form-number-field label="Large" size="large" [min]="0" [max]="10" [control]="largeControl" />
    </div>
  `,
})
class FormNumberSizesComponent {
  readonly smallControl = new FormControl<number | null>(2);
  readonly mediumControl = new FormControl<number | null>(5);
  readonly largeControl = new FormControl<number | null>(8);
}

const meta: Meta<FastFormNumberFieldComponent> = {
  title: "Patterns/Form fields/FormNumberField",
  component: FastFormNumberFieldComponent,
  decorators: [
    moduleMetadata({
      imports: [ReactiveFormsModule, FastFormNumberFieldComponent, FormNumberHostComponent, FormNumberSizesComponent],
    }),
  ],
  args: {
    label: "Quantity",
    hideLabel: false,
    hint: undefined,
    successMessage: undefined,
    min: 0,
    max: 10,
    step: 1,
    labels: QUANTITY_LABELS,
    size: "medium",
    orientation: "vertical",
    required: false,
    disabled: false,
    errorMessage: undefined,
  },
  argTypes: {
    size: { control: "select", options: ["small", "medium", "large"] },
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
      <sb-form-number-host
        [label]="label"
        [hideLabel]="hideLabel"
        [hint]="hint"
        [successMessage]="successMessage"
        [min]="min"
        [max]="max"
        [step]="step"
        [labels]="labels"
        [size]="size"
        [orientation]="orientation"
        [required]="required"
        [disabled]="disabled"
        [errorMessage]="errorMessage"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastFormNumberFieldComponent>;

/** Bound to a `FormControl<number | null>`: steppers clamp between `min` and `max`, and clearing stores `null`. */
export const Playground: Story = {};

/** Helper copy clarifying valid bounds beneath the numeric stepper. */
export const WithHint: Story = {
  args: { hint: "Between 0 and 10.", required: true },
};

/** The error message describes the spinbutton and is announced as an alert; label and border turn red. */
export const Invalid: Story = {
  args: { required: true, errorMessage: "Enter a quantity" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expectFieldError(canvasElement, canvas.getByRole("spinbutton", { name: "Quantity" }), "Enter a quantity");
  },
};

/** Green confirmation message displayed once the numeric value passes validation. */
export const WithSuccess: Story = {
  args: { successMessage: "Seats available for immediate provisioning" },
};

/** Small (32px), medium (42px, default), and large (46px) number fields. */
export const Sizes: Story = {
  render: () => ({ template: `<sb-form-number-sizes />` }),
};

/** Places the label in a side column beside the stepper for long horizontal forms. */
export const Horizontal: Story = {
  args: { orientation: "horizontal", hint: "Between 0 and 10." },
};

/** Disabled state greys out both stepper buttons and the numeric input. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** ArrowUp/ArrowDown step by `step`, Shift+Arrow or PageUp/PageDown step by a larger increment, and Home/End jump to `min`/`max`. */
export const Keyboard: Story = {
  ...keyboardFocus("input"),
};

/** Clicking the stepper buttons updates the bound `FormControl`; clearing the input stores `null`. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Increase quantity" }));
    await expect(canvas.getByText("value: 3")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Decrease quantity" }));
    await expect(canvas.getByText("value: 2")).toBeVisible();
    await userEvent.clear(canvas.getByRole("spinbutton", { name: "Quantity" }));
    await expect(canvas.getByText("value: null")).toBeVisible();
  },
};
