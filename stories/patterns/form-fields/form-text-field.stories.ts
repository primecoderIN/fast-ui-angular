import { ChangeDetectionStrategy, Component, computed, DestroyRef, effect, inject, input, signal } from "@angular/core";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, waitFor, within } from "storybook/test";
import type { FieldOrientation, FieldSize } from "@primecoderin/fast-ui-angular";
import { FastFormTextFieldComponent } from "@primecoderin/fast-ui-angular/forms";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";

@Component({
  selector: "sb-form-text-host",
  imports: [ReactiveFormsModule, FastFormTextFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="max-w-md">
      <fast-form-text-field
        [control]="control"
        [label]="label()"
        [hideLabel]="hideLabel()"
        [hint]="hint()"
        [successMessage]="successMessage()"
        [placeholder]="placeholder()"
        [type]="type()"
        [passwordReveal]="passwordReveal()"
        [size]="size()"
        [orientation]="orientation()"
        [required]="required()"
        [readonly]="readonly()"
        [disabled]="disabled()"
      />
    </div>
  `,
})
class FormTextHostComponent {
  readonly label = input<string | undefined>("Project name");
  readonly hideLabel = input<boolean>(false);
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly placeholder = input<string | undefined>("e.g. Website redesign");
  readonly type = input<"text" | "email" | "password" | "url" | "tel" | "search">("text");
  readonly passwordReveal = input<boolean>(false);
  readonly size = input<FieldSize>("medium");
  readonly orientation = input<FieldOrientation>("vertical");
  readonly required = input<boolean>(false);
  readonly readonly = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly errorMessage = input<string | undefined>(undefined);
  readonly initial = input<string>("");

  readonly control = new FormControl("", { nonNullable: true });
  private initialized = false;

  constructor() {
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
  selector: "sb-form-text-sizes",
  imports: [ReactiveFormsModule, FastFormTextFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-md flex-col gap-4">
      <fast-form-text-field label="Small" size="small" placeholder="32px control" [control]="smallControl" />
      <fast-form-text-field label="Medium" size="medium" placeholder="42px control" [control]="mediumControl" />
      <fast-form-text-field label="Large" size="large" placeholder="46px control" [control]="largeControl" />
    </div>
  `,
})
class FormTextSizesComponent {
  readonly smallControl = new FormControl("", { nonNullable: true });
  readonly mediumControl = new FormControl("", { nonNullable: true });
  readonly largeControl = new FormControl("", { nonNullable: true });
}

@Component({
  selector: "sb-form-text-validation",
  imports: [ReactiveFormsModule, FastFormTextFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="max-w-md">
      <fast-form-text-field
        label="Username"
        placeholder="e.g. jane.doe"
        [control]="control"
        [required]="true"
        [formatError]="formatError"
        [successMessage]="successMessage()"
      />
    </div>
  `,
})
class FormTextValidationComponent {
  readonly control = new FormControl("", {
    nonNullable: true,
    validators: [Validators.required, Validators.minLength(3)],
  });
  private readonly tick = signal(0);

  protected readonly formatError = (key: string): string => {
    if (key === "required") return "Username is required";
    if (key === "minlength") return "Username must be at least 3 characters";
    return key;
  };

  protected readonly successMessage = computed(() => {
    this.tick();
    return this.control.valid && this.control.touched && this.control.value.trim().length >= 3
      ? "This username is available"
      : undefined;
  });

  constructor() {
    const destroyRef = inject(DestroyRef);
    const sub = this.control.events.subscribe(() => this.tick.update((n) => n + 1));
    destroyRef.onDestroy(() => sub.unsubscribe());
  }
}

const meta: Meta<FastFormTextFieldComponent> = {
  title: "Patterns/Form fields/FormTextField",
  component: FastFormTextFieldComponent,
  decorators: [
    moduleMetadata({
      imports: [
        ReactiveFormsModule,
        FastFormTextFieldComponent,
        FormTextHostComponent,
        FormTextSizesComponent,
        FormTextValidationComponent,
      ],
    }),
  ],
  args: {
    label: "Project name",
    hideLabel: false,
    hint: undefined,
    successMessage: undefined,
    placeholder: "e.g. Website redesign",
    type: "text",
    passwordReveal: false,
    size: "medium",
    orientation: "vertical",
    required: false,
    readonly: false,
    disabled: false,
    errorMessage: undefined,
  },
  argTypes: {
    type: { control: "select", options: ["text", "email", "password", "url", "tel", "search"] },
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
      <sb-form-text-host
        [label]="label"
        [hideLabel]="hideLabel"
        [hint]="hint"
        [successMessage]="successMessage"
        [placeholder]="placeholder"
        [type]="type"
        [passwordReveal]="passwordReveal"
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
type Story = StoryObj<FastFormTextFieldComponent>;

/** Single-line text field bound to `FormControl<string>` via `[control]` or `ControlValueAccessor` (`formControlName`). */
export const Playground: Story = {};

/** Helper copy shown beneath the input for formatting or visibility context. */
export const WithHint: Story = {
  args: { hint: "Shown to everyone on the team.", required: true },
};

/** The error message describes the input, announces as an alert, and sets `aria-required="true"`. */
export const Invalid: Story = {
  args: { required: true, errorMessage: "Project name is required" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expectFieldError(
      canvasElement,
      canvas.getByRole("textbox", { name: "Project name" }),
      "Project name is required",
      { required: true },
    );
  },
};

/** `successMessage` confirms a valid value in green with a check icon, wired via `aria-describedby`. */
export const WithSuccess: Story = {
  args: { label: "Username", placeholder: "e.g. jane.doe", successMessage: "This username is available" },
};

/** Small is 32px, medium (default) is 42px, and large is 46px for prominent dialog fields. */
export const Sizes: Story = {
  render: () => ({ template: `<sb-form-text-sizes />` }),
};

/** Places the label in a 260px column beside the input for long settings forms. */
export const Horizontal: Story = {
  args: { orientation: "horizontal", hint: "Shown to everyone on the team." },
};

/** `[passwordReveal]="true"` adds an accessible show/hide button to a `type="password"` field. */
export const Password: Story = {
  args: {
    label: "Password",
    type: "password",
    placeholder: undefined,
    passwordReveal: true,
  },
};

/** Read-only text stays focusable and copyable while preventing edits. */
export const ReadOnly: Story = {
  render: () => ({
    template: `
      <sb-form-text-host
        label="Workspace slug"
        [readonly]="true"
        initial="acme-angular"
        hint="Assigned at workspace creation."
      />
    `,
  }),
};

/** Disabled text field blocks focus and edits with dimmed styling. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Focus ring surrounds the entire field box; label, hint, and error message are read together by screen readers. */
export const Keyboard: Story = {
  ...keyboardFocus("input"),
};

/** Typed text updates the bound control; the password reveal toggle switches between hidden and plain text while updating its accessible name. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  args: { ...Password.args },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText("Password");
    await userEvent.type(input, "s3cret");
    await expect(input).toHaveValue("s3cret");
    await expect(input).toHaveAttribute("type", "password");

    await userEvent.click(canvas.getByRole("button", { name: "Show password" }));
    await expect(input).toHaveAttribute("type", "text");

    await userEvent.click(canvas.getByRole("button", { name: "Hide password" }));
    await expect(input).toHaveAttribute("type", "password");
  },
};

/** Exercises Angular `Validators.required` + `Validators.minLength(3)`: blurring empty raises an accessible alert, and entering a valid value switches to the green success confirmation. */
export const ValidationInteractions: Story = {
  tags: ["!autodocs"],
  render: () => ({ template: `<sb-form-text-validation />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("textbox", { name: "Username" });

    await userEvent.click(input);
    await userEvent.tab();
    await expectFieldError(canvasElement, input, "Username is required", { required: true });

    await userEvent.click(input);
    await userEvent.type(input, "jane.doe");
    await waitFor(() => expect(canvas.queryByRole("alert")).not.toBeInTheDocument());
    await waitFor(() => expect(input).toHaveAccessibleDescription("This username is available"));
  },
};
