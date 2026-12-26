import { ChangeDetectionStrategy, Component, DestroyRef, effect, inject, input, signal } from "@angular/core";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, within } from "storybook/test";
import { FastFormRatingFieldComponent } from "@primecoderin/fast-ui-angular/forms";
import { expectFieldError } from "../../field";
import { keyboardFocus, readingKeys } from "../../keyboard";

@Component({
  selector: "sb-form-rating-host",
  imports: [ReactiveFormsModule, FastFormRatingFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-md flex-col gap-3">
      <fast-form-rating-field
        [control]="control"
        [label]="label()"
        [hideLabel]="hideLabel()"
        [hint]="hint()"
        [successMessage]="successMessage()"
        [max]="max()"
        [required]="required()"
        [disabled]="disabled()"
      />
      <code class="text-caption text-fg-secondary">value: {{ currentValue() }}</code>
    </div>
  `,
})
class FormRatingHostComponent {
  readonly label = input<string | undefined>("How was the service?");
  readonly hideLabel = input<boolean>(false);
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly max = input<number>(5);
  readonly required = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly errorMessage = input<string | undefined>(undefined);

  readonly control = new FormControl(0, { nonNullable: true });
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

const meta: Meta<FastFormRatingFieldComponent> = {
  title: "Patterns/Form fields/FormRatingField",
  component: FastFormRatingFieldComponent,
  decorators: [
    moduleMetadata({
      imports: [ReactiveFormsModule, FastFormRatingFieldComponent, FormRatingHostComponent],
    }),
  ],
  args: {
    label: "How was the service?",
    hideLabel: false,
    hint: undefined,
    successMessage: undefined,
    max: 5,
    required: false,
    disabled: false,
    errorMessage: undefined,
  },
  parameters: { controls: { exclude: ["control", "formatError"] } },
  argTypes: {
    errorMessage: {
      control: "text",
      description: "Validation error message applied to the bound Angular `FormControl`.",
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <sb-form-rating-host
        [label]="label"
        [hideLabel]="hideLabel"
        [hint]="hint"
        [successMessage]="successMessage"
        [max]="max"
        [required]="required"
        [disabled]="disabled"
        [errorMessage]="errorMessage"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastFormRatingFieldComponent>;

/** Bound to a `FormControl<number>`: clicking or arrowing through the stars stores the selected star count. */
export const Playground: Story = {};

/** Helper copy shown below the star radiogroup. */
export const WithHint: Story = {
  args: { hint: "One star is the lowest.", required: true },
};

/** The error message describes the rating radiogroup and announces as an alert; the label turns red. */
export const Invalid: Story = {
  args: { required: true, errorMessage: "Rate the service" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expectFieldError(
      canvasElement,
      canvas.getByRole("radiogroup", { name: /How was the service/ }),
      "Rate the service",
    );
  },
};

/** Green confirmation message shown once a rating has been recorded. */
export const WithSuccess: Story = {
  args: { successMessage: "Thanks for sharing your feedback" },
};

/** Disabled rating prevents mouse clicks and keyboard focus changes. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Tab enters the star group at the active star (or first star when unrated); reading-order Arrow keys, Home, and End move and select. */
export const Keyboard: Story = {
  ...keyboardFocus('[role="radio"]'),
};

/** Clicking a star updates the bound numeric `FormControl`; reading-order arrow keys step across the scale. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const { next } = readingKeys();
    await userEvent.click(canvas.getByRole("radio", { name: "4 / 5" }));
    await expect(canvas.getByText("value: 4")).toBeVisible();
    await userEvent.keyboard(next);
    await expect(canvas.getByText("value: 5")).toBeVisible();
  },
};
