import { signal } from "@angular/core";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { FastFormMaskedFieldComponent } from "@primecoderin/fast-ui-angular/forms";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";

type FormMaskedStoryArgs = FastFormMaskedFieldComponent & {
  initial?: string;
  error?: string;
};

const createControl = (initial = "", error?: string) => {
  const control = new FormControl(initial, {
    nonNullable: true,
    validators: error ? [() => ({ validation: error })] : [],
  });
  if (error) control.markAsTouched();
  const shown = signal(control.value);
  control.valueChanges.subscribe((next) => shown.set(next));
  return { control, shown };
};

const meta: Meta<FormMaskedStoryArgs> = {
  title: "Patterns/Form fields/FormMaskedField",
  component: FastFormMaskedFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormMaskedFieldComponent] })],
  args: {
    label: "Postal code",
    mask: "99999-9999",
    valueMode: "masked",
    initial: "",
    size: "medium",
    orientation: "vertical",
    required: false,
    disabled: false,
    readonly: false,
  },
  argTypes: {
    valueMode: { control: "select", options: ["masked", "unmasked"] },
    size: { control: "select", options: ["small", "medium", "large"] },
    orientation: { control: "select", options: ["vertical", "horizontal"] },
    initial: {
      control: "text",
      description: "Story only: initial string stored in the Angular FormControl.",
    },
    error: {
      control: "text",
      description: "Story only: validation error applied to the Angular FormControl.",
    },
  },
  parameters: { controls: { exclude: ["control", "formatError"] } },
  render: (args) => {
    const { control, shown } = createControl(args.initial, args.error);
    return {
      props: { ...args, control, shown },
      template: `
        <div class="flex max-w-95 flex-col gap-3">
          <fast-form-masked-field
            [control]="control"
            [mask]="mask ?? '99999-9999'"
            [valueMode]="valueMode ?? 'masked'"
            [label]="label"
            [hideLabel]="hideLabel ?? false"
            [hint]="hint"
            [successMessage]="successMessage"
            [placeholder]="placeholder"
            [size]="size ?? 'medium'"
            [orientation]="orientation ?? 'vertical'"
            [required]="required ?? false"
            [disabled]="disabled ?? false"
            [readonly]="readonly ?? false"
          />
          <code class="text-caption text-fg-secondary">value: {{ shown() || "(empty)" }}</code>
        </div>
      `,
    };
  },
};

export default meta;
type Story = StoryObj<FormMaskedStoryArgs>;

/** Reactive Forms bound masked input formatting keystrokes against `9` (digit), `a` (letter), and `*` (alphanumeric). */
export const Playground: Story = {};

/** `valueMode="unmasked"` displays formatted separators while writing raw unmasked characters to `FormControl`. */
export const UnmaskedValue: Story = {
  args: {
    label: "Tax ID",
    mask: "99-9999999",
    valueMode: "unmasked",
    initial: "123456789",
    hint: "Stored without the hyphen separator.",
  },
};

/** Contextual hint below the masked input wired into `aria-describedby`. */
export const WithHint: Story = {
  args: { hint: "Enter a 9-digit ZIP+4 postal code.", required: true },
};

/** `successMessage` displays a green confirmation with an inline check icon. */
export const WithSuccess: Story = {
  args: { initial: "94107-1234", successMessage: "Postal code verified" },
};

/** Validation error announces via `role="alert"` and wires `aria-invalid`, `aria-required`, and `aria-describedby`. */
export const Invalid: Story = {
  args: { required: true, error: "Enter a valid postal code" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expectFieldError(
      canvasElement,
      canvas.getByRole("textbox", { name: "Postal code" }),
      "Enter a valid postal code",
      { required: true },
    );
  },
};

/** Small (30px), medium (42px), and large (48px) masked input heights. */
export const Sizes: Story = {
  render: () => ({
    props: {
      sm: new FormControl("94107-1234", { nonNullable: true }),
      md: new FormControl("94107-1234", { nonNullable: true }),
      lg: new FormControl("94107-1234", { nonNullable: true }),
    },
    template: `
      <div class="flex max-w-95 flex-col gap-4">
        <fast-form-masked-field label="Small" size="small" mask="99999-9999" [control]="sm" />
        <fast-form-masked-field label="Medium" size="medium" mask="99999-9999" [control]="md" />
        <fast-form-masked-field label="Large" size="large" mask="99999-9999" [control]="lg" />
      </div>
    `,
  }),
};

/** Horizontal orientation aligns the label beside the masked input box. */
export const Horizontal: Story = {
  args: { orientation: "horizontal", initial: "94107-1234" },
};

/** Disabled masked input cannot be focused or edited. */
export const Disabled: Story = {
  args: { disabled: true, initial: "94107-1234" },
};

/** `readonly` keeps the masked value focusable and copyable without allowing edits. */
export const ReadOnly: Story = {
  args: { readonly: true, initial: "94107-1234" },
};

/** Tab focuses the masked input and renders the focus ring around the full field container. */
export const Keyboard: Story = {
  ...keyboardFocus("input"),
};

/** Typing raw digits automatically inserts the mask literal and updates the bound `FormControl`. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("textbox", { name: "Postal code" });
    await userEvent.type(input, "941071234");
    await waitFor(async () => {
      await expect(input).toHaveValue("94107-1234");
      await expect(canvas.getByText("value: 94107-1234")).toBeVisible();
    });
  },
};
