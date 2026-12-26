import { signal } from "@angular/core";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { FastFormColorFieldComponent } from "@primecoderin/fast-ui-angular/forms";
import { keyboardFocus } from "../../keyboard";
import { findOpenPopup } from "../../popup";

const SWATCHES = ["#ef4444", "#10b981", "#3b82f6", "#6d28d9"] as const;

type FormColorStoryArgs = FastFormColorFieldComponent & {
  initial?: string;
  error?: string;
};

const createControl = (initial = "#6d28d9", error?: string) => {
  const control = new FormControl(initial, {
    nonNullable: true,
    validators: error ? [() => ({ validation: error })] : [],
  });
  if (error) control.markAsTouched();
  const shown = signal(control.value);
  control.valueChanges.subscribe((next) => shown.set(next));
  return { control, shown };
};

const meta: Meta<FormColorStoryArgs> = {
  title: "Patterns/Form fields/FormColorField",
  component: FastFormColorFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormColorFieldComponent] })],
  args: {
    label: "Brand colour",
    swatches: SWATCHES,
    initial: "#6d28d9",
    required: false,
    disabled: false,
  },
  argTypes: {
    error: {
      control: "text",
      description: "Story only: validation error applied to the Angular FormControl.",
    },
    initial: {
      control: "color",
      description: "Story only: initial hex colour of the Angular FormControl.",
    },
  },
  parameters: { controls: { exclude: ["control", "formatError"] } },
  render: (args) => {
    const { control, shown } = createControl(args.initial, args.error);
    return {
      props: { ...args, control, shown },
      template: `
        <div class="flex max-w-60 flex-col gap-3 pb-95">
          <fast-form-color-field
            [control]="control"
            [label]="label"
            [hideLabel]="hideLabel ?? false"
            [hint]="hint"
            [successMessage]="successMessage"
            [swatches]="swatches ?? []"
            [required]="required ?? false"
            [disabled]="disabled ?? false"
          />
          <code class="text-caption text-fg-secondary">value: "{{ shown() }}"</code>
        </div>
      `,
    };
  },
};

export default meta;
type Story = StoryObj<FormColorStoryArgs>;

/** Reactive Forms bound colour picker storing a 6-digit hex string in `FormControl<string>`. */
export const Playground: Story = {};

/** Contextual hint below the colour trigger wired into `aria-describedby`. */
export const WithHint: Story = {
  args: { hint: "Used for primary buttons and links.", required: true },
};

/** `successMessage` shows a green confirmation once the chosen brand colour meets policy checks. */
export const WithSuccess: Story = {
  args: { successMessage: "Passes WCAG AA contrast" },
};

/** Validation error announces via `role="alert"`, marks the trigger `data-invalid`, and describes the button. */
export const Invalid: Story = {
  args: { required: true, initial: "", hint: "Used for buttons and links.", error: "Pick a colour" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Pick a colour");
    const trigger = canvas.getByRole("button", { name: /Brand colour/ });
    await expect(trigger).toHaveAttribute("data-invalid", "");
    await expect(trigger).toHaveAccessibleDescription(/Pick a colour/);
  },
};

/** Disabled state prevents opening the colour picker popover. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Tab focuses the colour trigger button; Enter/Space opens the popover and Escape restores focus. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** Opens the portaled colour picker dialog and picks a swatch, updating the bound `FormControl` hex value. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /Brand colour/ }));
    const panel = await findOpenPopup("dialog", { name: "Choose colour" });
    await userEvent.click(within(panel).getByRole("button", { name: "#10b981" }));
    await waitFor(async () => {
      await expect(canvas.getByText('value: "#10b981"')).toBeVisible();
    });
  },
};
