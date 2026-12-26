import { ChangeDetectionStrategy, Component, computed, DestroyRef, effect, inject, input, signal } from "@angular/core";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, within } from "storybook/test";
import { FastFormSliderFieldComponent } from "@primecoderin/fast-ui-angular/forms";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";

@Component({
  selector: "sb-form-slider-host",
  imports: [ReactiveFormsModule, FastFormSliderFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-md flex-col gap-3">
      <fast-form-slider-field
        [control]="control"
        [label]="label()"
        [hideLabel]="hideLabel()"
        [hint]="hint()"
        [successMessage]="successMessage()"
        [min]="min()"
        [max]="max()"
        [step]="step()"
        [range]="range()"
        [showValue]="showValue()"
        [required]="required()"
        [disabled]="disabled()"
      />
      <code class="text-caption text-fg-secondary">value: {{ valueText() }}</code>
    </div>
  `,
})
class FormSliderHostComponent {
  readonly label = input<string | undefined>("Volume");
  readonly hideLabel = input<boolean>(false);
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly min = input<number>(0);
  readonly max = input<number>(100);
  readonly step = input<number>(1);
  readonly range = input<boolean>(false);
  readonly showValue = input<boolean>(true);
  readonly required = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly errorMessage = input<string | undefined>(undefined);
  readonly initial = input<number | readonly number[]>(40);

  readonly control = new FormControl<number | readonly number[]>(40, { nonNullable: true });
  private readonly currentValue = signal<number | readonly number[]>(this.control.value);
  protected readonly valueText = computed(() => JSON.stringify(this.currentValue()));
  private initialized = false;

  constructor() {
    const destroyRef = inject(DestroyRef);
    const sub = this.control.valueChanges.subscribe((next) => this.currentValue.set(next));
    destroyRef.onDestroy(() => sub.unsubscribe());

    effect(() => {
      const init = this.initial();
      if (!this.initialized) {
        this.initialized = true;
        if (JSON.stringify(this.control.value) !== JSON.stringify(init)) {
          this.control.setValue(init);
        }
      }
    });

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

const meta: Meta<FastFormSliderFieldComponent> = {
  title: "Patterns/Form fields/FormSliderField",
  component: FastFormSliderFieldComponent,
  decorators: [
    moduleMetadata({
      imports: [ReactiveFormsModule, FastFormSliderFieldComponent, FormSliderHostComponent],
    }),
  ],
  args: {
    label: "Volume",
    hideLabel: false,
    hint: undefined,
    successMessage: undefined,
    min: 0,
    max: 100,
    step: 1,
    range: false,
    showValue: true,
    required: false,
    disabled: false,
    errorMessage: undefined,
  },
  argTypes: {
    errorMessage: {
      control: "text",
      description: "Validation error message applied to the bound Angular `FormControl`.",
    },
  },
  parameters: { controls: { exclude: ["control", "formatError"] } },
  render: (args) => ({
    props: args,
    template: `
      <sb-form-slider-host
        [label]="label"
        [hideLabel]="hideLabel"
        [hint]="hint"
        [successMessage]="successMessage"
        [min]="min"
        [max]="max"
        [step]="step"
        [range]="range"
        [showValue]="showValue"
        [required]="required"
        [disabled]="disabled"
        [errorMessage]="errorMessage"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastFormSliderFieldComponent>;

/** Bound to a numeric `FormControl`: pointer drag and keyboard stepping keep the value in sync. */
export const Playground: Story = {};

/** Helper copy shown beneath the slider track. */
export const WithHint: Story = {
  args: { hint: "From 0 to 100." },
};

/** Enabling `[range]="true"` with a tuple value renders dual start and end thumbs. */
export const Range: Story = {
  render: () => ({
    props: { initial: [20, 60] as readonly number[] },
    template: `
      <sb-form-slider-host
        label="Price"
        [range]="true"
        [initial]="initial"
        hint="Drag either handle to adjust the budget window."
      />
    `,
  }),
};

/** The error message describes the slider thumb, announces as an alert, and colours the track and thumb red. */
export const Invalid: Story = {
  args: { hint: "From 0 to 100.", errorMessage: "Volume is too loud" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const thumb = canvas.getByRole("slider", { name: "Volume" });
    await expectFieldError(canvasElement, thumb, "Volume is too loud");
    await expect(thumb).toHaveAccessibleDescription("Volume is too loud From 0 to 100.");
  },
};

/** Green confirmation message shown when the chosen threshold is within target limits. */
export const WithSuccess: Story = {
  args: { successMessage: "Within safe audio limits" },
};

/** Disabled state removes thumbs from the tab order and ignores pointer dragging. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Arrow keys step by `step`, PageUp/PageDown step by a larger increment, and Home/End jump to `min`/`max`. */
export const Keyboard: Story = {
  ...keyboardFocus('[role="slider"]'),
};

/** Pressing ArrowUp steps the slider upward and Home jumps to `min`, syncing the bound `FormControl`. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const thumb = canvas.getByRole("slider", { name: "Volume" });
    thumb.focus();
    await userEvent.keyboard("{ArrowUp}{ArrowUp}{ArrowUp}");
    await expect(canvas.getByText("value: 43")).toBeVisible();
    await userEvent.keyboard("{Home}");
    await expect(canvas.getByText("value: 0")).toBeVisible();
  },
};
