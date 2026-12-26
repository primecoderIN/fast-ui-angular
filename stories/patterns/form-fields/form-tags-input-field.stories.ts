import { ChangeDetectionStrategy, Component, computed, DestroyRef, effect, inject, input, signal } from "@angular/core";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, within } from "storybook/test";
import type { FieldOrientation, FieldSize } from "@primecoderin/fast-ui-angular";
import { FastFormTagsInputFieldComponent } from "@primecoderin/fast-ui-angular/forms";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";

@Component({
  selector: "sb-form-tags-input-host",
  imports: [ReactiveFormsModule, FastFormTagsInputFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-md flex-col gap-3">
      <fast-form-tags-input-field
        [control]="control"
        [label]="label()"
        [hideLabel]="hideLabel()"
        [hint]="hint()"
        [successMessage]="successMessage()"
        [placeholder]="placeholder()"
        [maxTags]="maxTags()"
        [size]="size()"
        [orientation]="orientation()"
        [required]="required()"
        [disabled]="disabled()"
      />
      <code class="text-caption text-fg-secondary">value: {{ valueText() }}</code>
    </div>
  `,
})
class FormTagsInputHostComponent {
  readonly label = input<string | undefined>("Keywords");
  readonly hideLabel = input<boolean>(false);
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly placeholder = input<string | undefined>("Type a keyword and press Enter");
  readonly maxTags = input<number | undefined>(undefined);
  readonly size = input<FieldSize>("medium");
  readonly orientation = input<FieldOrientation>("vertical");
  readonly required = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly errorMessage = input<string | undefined>(undefined);

  readonly control = new FormControl<string[]>([], { nonNullable: true });
  private readonly currentValue = signal<string[]>(this.control.value);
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
  selector: "sb-form-tags-input-sizes",
  imports: [ReactiveFormsModule, FastFormTagsInputFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-md flex-col gap-4">
      <fast-form-tags-input-field label="Small" size="small" [control]="smallControl" />
      <fast-form-tags-input-field label="Medium" size="medium" [control]="mediumControl" />
      <fast-form-tags-input-field label="Large" size="large" [control]="largeControl" />
    </div>
  `,
})
class FormTagsInputSizesComponent {
  readonly smallControl = new FormControl<string[]>(["angular"], { nonNullable: true });
  readonly mediumControl = new FormControl<string[]>(["tokens", "a11y"], { nonNullable: true });
  readonly largeControl = new FormControl<string[]>(["design-system"], { nonNullable: true });
}

const meta: Meta<FastFormTagsInputFieldComponent> = {
  title: "Patterns/Form fields/FormTagsInputField",
  component: FastFormTagsInputFieldComponent,
  decorators: [
    moduleMetadata({
      imports: [
        ReactiveFormsModule,
        FastFormTagsInputFieldComponent,
        FormTagsInputHostComponent,
        FormTagsInputSizesComponent,
      ],
    }),
  ],
  args: {
    label: "Keywords",
    hideLabel: false,
    hint: undefined,
    successMessage: undefined,
    placeholder: "Type a keyword and press Enter",
    maxTags: undefined,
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
      <sb-form-tags-input-host
        [label]="label"
        [hideLabel]="hideLabel"
        [hint]="hint"
        [successMessage]="successMessage"
        [placeholder]="placeholder"
        [maxTags]="maxTags"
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
type Story = StoryObj<FastFormTagsInputFieldComponent>;

/** Bound to a `FormControl<string[]>`: Enter or comma commits a tag chip, and Backspace removes the last tag. */
export const Playground: Story = {};

/** Helper copy explaining how to commit multiple keywords. */
export const WithHint: Story = {
  args: { hint: "Press Enter or type a comma after each one." },
};

/** Caps the total number of tags accepted by the field via `maxTags`. */
export const WithMaxTags: Story = {
  args: { maxTags: 3, hint: "Add up to 3 tags." },
};

/** The error message describes the input alongside the hint and announces as an alert. */
export const Invalid: Story = {
  args: { required: true, hint: "At least one.", errorMessage: "Add at least one keyword" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("textbox", { name: "Keywords" });
    await expectFieldError(canvasElement, input, "Add at least one keyword");
    await expect(input).toHaveAccessibleDescription("Add at least one keyword At least one.");
  },
};

/** Green confirmation copy displayed when keywords pass validation. */
export const WithSuccess: Story = {
  args: { successMessage: "Tags indexed for search" },
};

/** Small (32px), medium (42px, default), and large (46px) tags inputs. */
export const Sizes: Story = {
  render: () => ({ template: `<sb-form-tags-input-sizes />` }),
};

/** Places the label in a side column beside the tags input box. */
export const Horizontal: Story = {
  args: { orientation: "horizontal", hint: "Press Enter or comma after each keyword." },
};

/** Disabled state prevents adding, editing, or removing tags. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Type and press Enter or comma to add a tag; press Backspace on an empty draft to remove the previous chip. */
export const Keyboard: Story = {
  ...keyboardFocus("input"),
};

/** Committing tags via Enter and comma populates the `FormControl<string[]>` in order; clicking a chip remove button removes that tag. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("textbox", { name: "Keywords" });
    await userEvent.type(input, "tokens{Enter}radius,");
    await expect(canvas.getByText('value: ["tokens","radius"]')).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Remove tokens" }));
    await expect(canvas.getByText('value: ["radius"]')).toBeVisible();
  },
};
