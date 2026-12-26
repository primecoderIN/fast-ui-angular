import { signal } from "@angular/core";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { FastFormAutocompleteFieldComponent } from "@primecoderin/fast-ui-angular/forms";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";
import { findOpenPopup } from "../../popup";

const CITIES = ["Amsterdam", "Berlin", "Dublin", "Lisbon", "London"] as const;

type FormAutocompleteStoryArgs = FastFormAutocompleteFieldComponent & {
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

const meta: Meta<FormAutocompleteStoryArgs> = {
  title: "Patterns/Form fields/FormAutocompleteField",
  component: FastFormAutocompleteFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormAutocompleteFieldComponent] })],
  args: {
    label: "City",
    placeholder: "Start typing a city",
    suggestions: CITIES,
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
          <fast-form-autocomplete-field
            [control]="control"
            [label]="label"
            [hideLabel]="hideLabel ?? false"
            [hint]="hint"
            [successMessage]="successMessage"
            [placeholder]="placeholder"
            [suggestions]="suggestions ?? []"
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
type Story = StoryObj<FormAutocompleteStoryArgs>;

/** Reactive Forms bound autocomplete storing either a chosen suggestion or any typed free-text value. */
export const Playground: Story = {};

/** Adds a contextual hint wired into the combobox input's `aria-describedby`. */
export const WithHint: Story = {
  args: { hint: "Pick a suggestion or enter any city name.", required: true },
};

/** `successMessage` displays a green confirmation once the control passes validation. */
export const WithSuccess: Story = {
  args: { initial: "London", successMessage: "Delivery region supported" },
};

/** Validation error from Angular `FormControl` renders as `role="alert"` and marks the input invalid. */
export const Invalid: Story = {
  args: { required: true, error: "Enter a city" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expectFieldError(canvasElement, canvas.getByRole("combobox", { name: "City" }), "Enter a city");
  },
};

/** Small (30px), medium (42px), and large (48px) autocomplete field heights. */
export const Sizes: Story = {
  render: () => ({
    props: {
      sm: new FormControl("Berlin", { nonNullable: true }),
      md: new FormControl("Dublin", { nonNullable: true }),
      lg: new FormControl("London", { nonNullable: true }),
      suggestions: CITIES,
    },
    template: `
      <div class="flex max-w-115 flex-col gap-4 pb-20">
        <fast-form-autocomplete-field label="Small" size="small" [control]="sm" [suggestions]="suggestions" />
        <fast-form-autocomplete-field label="Medium" size="medium" [control]="md" [suggestions]="suggestions" />
        <fast-form-autocomplete-field label="Large" size="large" [control]="lg" [suggestions]="suggestions" />
      </div>
    `,
  }),
};

/** Horizontal orientation aligns the label beside the autocomplete box. */
export const Horizontal: Story = {
  args: { orientation: "horizontal", initial: "Berlin" },
};

/** Disabled state prevents typing and opening the suggestion list. */
export const Disabled: Story = {
  args: { disabled: true, initial: "Berlin" },
};

/** Tab focuses the combobox input; typing filters suggestions, arrows navigate, Enter picks, and Escape closes. */
export const Keyboard: Story = {
  ...keyboardFocus("input"),
};

/** Typing filters suggestions, clicking picks one into `FormControl`, and free-text typing is also stored. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("combobox", { name: "City" });
    await userEvent.type(input, "lo");
    const list = await findOpenPopup("listbox");
    await waitFor(() => expect(within(list).getAllByRole("option")).toHaveLength(1));
    await userEvent.click(within(list).getByRole("option", { name: "London" }));
    await waitFor(async () => {
      await expect(canvas.getByText('value: "London"')).toBeVisible();
      await expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });

    await userEvent.clear(input);
    await userEvent.type(input, "Gotham");
    await waitFor(async () => {
      await expect(canvas.getByText('value: "Gotham"')).toBeVisible();
    });
  },
};
