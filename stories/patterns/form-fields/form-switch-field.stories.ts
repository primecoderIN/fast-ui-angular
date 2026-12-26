import { ChangeDetectionStrategy, Component, DestroyRef, effect, inject, input, signal } from "@angular/core";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, within } from "storybook/test";
import { FastFormSwitchFieldComponent } from "@primecoderin/fast-ui-angular/forms";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";

@Component({
  selector: "sb-form-switch-host",
  imports: [ReactiveFormsModule, FastFormSwitchFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-sm flex-col gap-3">
      <fast-form-switch-field
        [control]="control"
        [label]="label()"
        [description]="description()"
        [hint]="hint()"
        [disabled]="disabled()"
      />
      <code class="text-caption text-fg-secondary">value: {{ currentValue() }}</code>
    </div>
  `,
})
class FormSwitchHostComponent {
  readonly label = input.required<string>();
  readonly description = input<string | undefined>(undefined);
  readonly hint = input<string | undefined>(undefined);
  readonly disabled = input<boolean>(false);
  readonly errorMessage = input<string | undefined>(undefined);

  readonly control = new FormControl(true, { nonNullable: true });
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

const meta: Meta<FastFormSwitchFieldComponent> = {
  title: "Patterns/Form fields/FormSwitchField",
  component: FastFormSwitchFieldComponent,
  decorators: [
    moduleMetadata({
      imports: [ReactiveFormsModule, FastFormSwitchFieldComponent, FormSwitchHostComponent],
    }),
  ],
  args: {
    label: "Email notifications",
    description: undefined,
    hint: undefined,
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
      <sb-form-switch-host
        [label]="label"
        [description]="description"
        [hint]="hint"
        [disabled]="disabled"
        [errorMessage]="errorMessage"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastFormSwitchFieldComponent>;

/** A settings row bound to `FormControl<boolean>`: the label sits at the start and the switch at the end, mirroring in RTL. */
export const Playground: Story = {};

/** Adds supporting description copy beneath the label and optional helper text below the row. */
export const WithDescription: Story = {
  args: {
    description: "Receive deployment summaries and incident digests.",
    hint: "You can unsubscribe from individual alerts at any time.",
  },
};

/** The validation message describes the switch and announces as an alert with `aria-invalid="true"`. */
export const Invalid: Story = {
  args: { errorMessage: "Accept notifications to continue" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expectFieldError(
      canvasElement,
      canvas.getByRole("switch", { name: "Email notifications" }),
      "Accept notifications to continue",
    );
  },
};

/** Disabled switch prevents mouse and keyboard toggling while keeping its current state visible. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Tab focuses the switch and Space or Enter toggles it; clicking the label toggles it as well. */
export const Keyboard: Story = {
  ...keyboardFocus('[role="switch"]'),
};

/** Starts enabled (`true`); a click toggles it off (`false`) and Space toggles it back on (`true`). */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole("switch", { name: "Email notifications" });
    await expect(toggle).toBeChecked();
    await expect(canvas.getByText("value: true")).toBeVisible();

    await userEvent.click(toggle);
    await expect(toggle).not.toBeChecked();
    await expect(canvas.getByText("value: false")).toBeVisible();

    await userEvent.keyboard(" ");
    await expect(toggle).toBeChecked();
    await expect(canvas.getByText("value: true")).toBeVisible();
  },
};
