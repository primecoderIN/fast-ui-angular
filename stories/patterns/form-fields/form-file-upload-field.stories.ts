import { computed, signal } from "@angular/core";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, fireEvent, userEvent, waitFor, within } from "storybook/test";
import { FastFormFileUploadFieldComponent } from "@primecoderin/fast-ui-angular/forms";
import { keyboardFocus } from "../../keyboard";

type FormFileUploadStoryArgs = FastFormFileUploadFieldComponent & {
  error?: string;
};

const createControl = (error?: string) => {
  const control = new FormControl<File[]>([], {
    nonNullable: true,
    validators: error ? [() => ({ validation: error })] : [],
  });
  if (error) control.markAsTouched();
  const shown = signal<File[]>(control.value);
  control.valueChanges.subscribe((next) => shown.set(next));
  const formatted = computed(() => JSON.stringify(shown().map((file) => file.name)));
  return { control, formatted };
};

const meta: Meta<FormFileUploadStoryArgs> = {
  title: "Patterns/Form fields/FormFileUploadField",
  component: FastFormFileUploadFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormFileUploadFieldComponent] })],
  args: {
    label: "Attachments",
    multiple: true,
    required: false,
    disabled: false,
  },
  argTypes: {
    error: {
      control: "text",
      description: "Story only: validation error applied to the Angular FormControl.",
    },
  },
  parameters: { controls: { exclude: ["control", "formatError"] } },
  render: (args) => {
    const { control, formatted } = createControl(args.error);
    return {
      props: { ...args, control, formatted },
      template: `
        <div class="flex max-w-120 flex-col gap-3">
          <fast-form-file-upload-field
            [control]="control"
            [label]="label"
            [hideLabel]="hideLabel ?? false"
            [hint]="hint"
            [successMessage]="successMessage"
            [accept]="accept"
            [multiple]="multiple ?? true"
            [maxSizeBytes]="maxSizeBytes"
            [maxFiles]="maxFiles"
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
type Story = StoryObj<FormFileUploadStoryArgs>;

/** Reactive Forms bound file upload field syncing `File[]` directly with `FormControl<File[]>`. */
export const Playground: Story = {};

/** Adds file type and size constraints alongside a contextual hint. */
export const WithHint: Story = {
  args: {
    hint: "PDF or images up to 5 MB.",
    accept: ".pdf,image/*",
    maxSizeBytes: 5 * 1024 * 1024,
    required: true,
  },
};

/** `successMessage` displays a green confirmation once attachments pass validation. */
export const WithSuccess: Story = {
  args: { successMessage: "All attachments scanned and ready" },
};

/** Validation error announces via `role="alert"`, highlights the dropzone, and describes the upload group. */
export const Invalid: Story = {
  args: { required: true, hint: "PDF or images.", error: "Attach at least one file" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Attach at least one file");
    const dropzone = canvas.getByRole("group", { name: /Attachments/ });
    await expect(dropzone).toHaveAttribute("data-invalid", "");
    await expect(dropzone).toHaveAccessibleDescription(/Attach at least one file/);
    await expect(dropzone).toHaveAccessibleDescription(/PDF or images\./);
  },
};

/** Disabled state prevents drag-and-drop and disables the Browse files button. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Tab focuses the Browse files button inside the dropzone; Enter or Space opens the native file picker. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** Selecting a file populates `FormControl<File[]>` and clicking Remove clears it and restores focus. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvasElement.querySelector<HTMLInputElement>('input[type="file"]');
    if (!input) throw new Error("No file input");
    await fireEvent.change(input, {
      target: { files: [new File(["hello"], "notes.txt", { type: "text/plain" })] },
    });
    await waitFor(async () => {
      await expect(canvas.getByText('value: ["notes.txt"]')).toBeVisible();
      await expect(canvas.getByText("notes.txt")).toBeVisible();
    });

    await userEvent.click(canvas.getByRole("button", { name: "Remove notes.txt" }));
    await waitFor(async () => {
      await expect(canvas.getByText("value: []")).toBeVisible();
    });
  },
};
