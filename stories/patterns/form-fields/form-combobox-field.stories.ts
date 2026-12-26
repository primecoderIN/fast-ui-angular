import { signal } from "@angular/core";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import type { ComboboxOption } from "@primecoderin/fast-ui-angular";
import { FastFormComboboxFieldComponent } from "@primecoderin/fast-ui-angular/forms";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";
import { findOpenPopup } from "../../popup";

const FRUITS: readonly ComboboxOption[] = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "grape", label: "Grape" },
];

type FormComboboxStoryArgs = FastFormComboboxFieldComponent & {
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

const meta: Meta<FormComboboxStoryArgs> = {
  title: "Patterns/Form fields/FormComboboxField",
  component: FastFormComboboxFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormComboboxFieldComponent] })],
  args: {
    label: "Fruit",
    placeholder: "Choose a fruit",
    options: FRUITS,
    initial: "",
    size: "medium",
    orientation: "vertical",
    required: false,
    disabled: false,
  },
  argTypes: {
    size: { control: "select", options: ["small", "medium", "large"] },
    orientation: { control: "select", options: ["vertical", "horizontal"] },
    error: {
      control: "text",
      description: "Story only: validation error applied to the Angular FormControl.",
    },
    initial: {
      control: "text",
      description: "Story only: initial value of the Angular FormControl.",
    },
  },
  parameters: { controls: { exclude: ["control", "formatError"] } },
  render: (args) => {
    const { control, shown } = createControl(args.initial, args.error);
    return {
      props: { ...args, control, shown },
      template: `
        <div class="flex max-w-115 flex-col gap-3 pb-60">
          <fast-form-combobox-field
            [control]="control"
            [label]="label"
            [hideLabel]="hideLabel ?? false"
            [hint]="hint"
            [successMessage]="successMessage"
            [placeholder]="placeholder"
            [options]="options ?? []"
            [size]="size ?? 'medium'"
            [orientation]="orientation ?? 'vertical'"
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
type Story = StoryObj<FormComboboxStoryArgs>;

/** Reactive Forms bound searchable combobox storing the selected option's `value` in `FormControl<string>`. */
export const Playground: Story = {};

/** Adds a contextual hint wired into the combobox input's `aria-describedby`. */
export const WithHint: Story = {
  args: { hint: "Type to filter the list.", required: true },
};

/** `successMessage` displays a green confirmation below the combobox. */
export const WithSuccess: Story = {
  args: { initial: "banana", successMessage: "In stock for next-day delivery" },
};

/** Validation error announces via `role="alert"` and links to the combobox input via `aria-describedby`. */
export const Invalid: Story = {
  args: { required: true, error: "Choose a fruit" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expectFieldError(canvasElement, canvas.getByRole("combobox", { name: "Fruit" }), "Choose a fruit");
  },
};

/** Small (30px), medium (42px), and large (48px) combobox heights. */
export const Sizes: Story = {
  render: () => ({
    props: {
      sm: new FormControl("apple", { nonNullable: true }),
      md: new FormControl("banana", { nonNullable: true }),
      lg: new FormControl("grape", { nonNullable: true }),
      options: FRUITS,
    },
    template: `
      <div class="flex max-w-115 flex-col gap-4 pb-20">
        <fast-form-combobox-field label="Small" size="small" [control]="sm" [options]="options" />
        <fast-form-combobox-field label="Medium" size="medium" [control]="md" [options]="options" />
        <fast-form-combobox-field label="Large" size="large" [control]="lg" [options]="options" />
      </div>
    `,
  }),
};

/** Horizontal orientation aligns the label beside the combobox. */
export const Horizontal: Story = {
  args: { orientation: "horizontal", initial: "apple" },
};

/** Disabled state prevents focusing, filtering, and opening the options listbox. */
export const Disabled: Story = {
  args: { disabled: true, initial: "apple" },
};

/** Tab focuses the combobox input; Arrow keys move between filtered options, Enter picks, and Escape closes. */
export const Keyboard: Story = {
  ...keyboardFocus("input"),
};

/** Typing filters the listbox, clicking Banana writes `"banana"` to `FormControl`, and closes the popup. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("combobox", { name: "Fruit" });
    await userEvent.type(input, "an");
    const list = await findOpenPopup("listbox");
    await waitFor(() => expect(within(list).getAllByRole("option")).toHaveLength(1));
    await userEvent.click(within(list).getByRole("option", { name: "Banana" }));
    await waitFor(async () => {
      await expect(input).toHaveValue("Banana");
      await expect(canvas.getByText('value: "banana"')).toBeVisible();
      await expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });
  },
};
