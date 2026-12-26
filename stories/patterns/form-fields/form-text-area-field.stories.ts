import { ChangeDetectionStrategy, Component, DestroyRef, effect, inject, input, signal } from "@angular/core";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, within } from "storybook/test";
import type { FieldOrientation, FieldSize } from "@primecoderin/fast-ui-angular";
import { FastFormTextAreaFieldComponent } from "@primecoderin/fast-ui-angular/forms";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";

@Component({
  selector: "sb-form-text-area-host",
  imports: [ReactiveFormsModule, FastFormTextAreaFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-md flex-col gap-3">
      <fast-form-text-area-field
        [control]="control"
        [label]="label()"
        [hideLabel]="hideLabel()"
        [hint]="hint()"
        [successMessage]="successMessage()"
        [placeholder]="placeholder()"
        [rows]="rows()"
        [maxLength]="maxLength()"
        [showCount]="showCount()"
        [size]="size()"
        [orientation]="orientation()"
        [required]="required()"
        [readonly]="readonly()"
        [disabled]="disabled()"
      />
      <code class="text-caption text-fg-secondary">length: {{ currentValue().length }}</code>
    </div>
  `,
})
class FormTextAreaHostComponent {
  readonly label = input<string | undefined>("Notes");
  readonly hideLabel = input<boolean>(false);
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly placeholder = input<string | undefined>("Anything the team should know…");
  readonly rows = input<number>(4);
  readonly maxLength = input<number | undefined>(undefined);
  readonly showCount = input<boolean>(false);
  readonly size = input<FieldSize>("medium");
  readonly orientation = input<FieldOrientation>("vertical");
  readonly required = input<boolean>(false);
  readonly readonly = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly errorMessage = input<string | undefined>(undefined);
  readonly initial = input<string>("");

  readonly control = new FormControl("", { nonNullable: true });
  protected readonly currentValue = signal(this.control.value);
  private initialized = false;

  constructor() {
    const destroyRef = inject(DestroyRef);
    const sub = this.control.valueChanges.subscribe((next) => this.currentValue.set(next));
    destroyRef.onDestroy(() => sub.unsubscribe());

    effect(() => {
      const init = this.initial();
      if (!this.initialized) {
        this.initialized = true;
        if (init !== "") this.control.setValue(init);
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

@Component({
  selector: "sb-form-text-area-sizes",
  imports: [ReactiveFormsModule, FastFormTextAreaFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-md flex-col gap-4">
      <fast-form-text-area-field label="Small" size="small" [rows]="2" [control]="smallControl" />
      <fast-form-text-area-field label="Medium" size="medium" [rows]="3" [control]="mediumControl" />
      <fast-form-text-area-field label="Large" size="large" [rows]="4" [control]="largeControl" />
    </div>
  `,
})
class FormTextAreaSizesComponent {
  readonly smallControl = new FormControl("Compact summary", { nonNullable: true });
  readonly mediumControl = new FormControl("Standard multi-line notes", { nonNullable: true });
  readonly largeControl = new FormControl("Detailed release notes", { nonNullable: true });
}

const meta: Meta<FastFormTextAreaFieldComponent> = {
  title: "Patterns/Form fields/FormTextAreaField",
  component: FastFormTextAreaFieldComponent,
  decorators: [
    moduleMetadata({
      imports: [
        ReactiveFormsModule,
        FastFormTextAreaFieldComponent,
        FormTextAreaHostComponent,
        FormTextAreaSizesComponent,
      ],
    }),
  ],
  args: {
    label: "Notes",
    hideLabel: false,
    hint: undefined,
    successMessage: undefined,
    placeholder: "Anything the team should know…",
    rows: 4,
    maxLength: undefined,
    showCount: false,
    size: "medium",
    orientation: "vertical",
    required: false,
    readonly: false,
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
      <sb-form-text-area-host
        [label]="label"
        [hideLabel]="hideLabel"
        [hint]="hint"
        [successMessage]="successMessage"
        [placeholder]="placeholder"
        [rows]="rows"
        [maxLength]="maxLength"
        [showCount]="showCount"
        [size]="size"
        [orientation]="orientation"
        [required]="required"
        [readonly]="readonly"
        [disabled]="disabled"
        [errorMessage]="errorMessage"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastFormTextAreaFieldComponent>;

/** Multi-line textarea bound to `FormControl<string>` with full ARIA wiring and optional live character count. */
export const Playground: Story = {};

/** Adds helper copy and a live `maxLength` character counter beneath the textarea. */
export const WithHint: Story = {
  args: { hint: "Up to 500 characters.", maxLength: 500, showCount: true },
};

/** The error message describes the textarea, announces as an alert, and sets `aria-required="true"`. */
export const Invalid: Story = {
  args: { required: true, errorMessage: "Notes are required" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expectFieldError(canvasElement, canvas.getByRole("textbox", { name: "Notes" }), "Notes are required", {
      required: true,
    });
  },
};

/** Green confirmation message displayed once multi-line input passes validation. */
export const WithSuccess: Story = {
  args: { successMessage: "Summary saved to draft" },
};

/** Small, medium (default), and large text area padding and typography scales. */
export const Sizes: Story = {
  render: () => ({ template: `<sb-form-text-area-sizes />` }),
};

/** Places the label in a side column beside the textarea for long horizontal forms. */
export const Horizontal: Story = {
  args: { orientation: "horizontal", hint: "Shared on the project overview page." },
};

/** Read-only text stays focusable and selectable for copying while blocking edits. */
export const ReadOnly: Story = {
  render: () => ({
    template: `
      <sb-form-text-area-host
        label="Audit note"
        [readonly]="true"
        initial="Approved by security review on 2026-04-10."
        hint="Read-only record."
      />
    `,
  }),
};

/** Disabled textarea blocks focus and input while displaying its dimmed state. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** The label, hint, and error message are linked to the textarea so screen readers announce them together. */
export const Keyboard: Story = {
  ...keyboardFocus("textarea"),
};

/** Pressing Enter inserts a newline rather than submitting the form, updating the bound `FormControl` live. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  args: { maxLength: 200, showCount: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const notes = canvas.getByLabelText("Notes");
    await userEvent.type(notes, "Line one{Enter}Line two");
    await expect(notes).toHaveValue("Line one\nLine two");
    await expect(canvas.getByText("17 / 200")).toBeVisible();
  },
};
