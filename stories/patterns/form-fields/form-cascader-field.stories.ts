import { computed, signal } from "@angular/core";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import type { CascaderOption } from "@primecoderin/fast-ui-angular";
import { FastFormCascaderFieldComponent } from "@primecoderin/fast-ui-angular/forms";
import { keyboardFocus } from "../../keyboard";
import { findOpenPopup } from "../../popup";

const LOCATIONS: readonly CascaderOption[] = [
  {
    value: "europe",
    label: "Europe",
    children: [{ value: "france", label: "France", children: [{ value: "paris", label: "Paris" }] }],
  },
  {
    value: "asia",
    label: "Asia",
    children: [{ value: "japan", label: "Japan", children: [{ value: "tokyo", label: "Tokyo" }] }],
  },
];

type FormCascaderStoryArgs = FastFormCascaderFieldComponent & {
  initial?: string[];
  error?: string;
};

const createControl = (initial: string[] = [], error?: string) => {
  const control = new FormControl<string[]>([...initial], {
    nonNullable: true,
    validators: error ? [() => ({ validation: error })] : [],
  });
  if (error) control.markAsTouched();
  const shown = signal<string[]>(control.value);
  control.valueChanges.subscribe((next) => shown.set(next));
  const formatted = computed(() => JSON.stringify(shown()));
  return { control, formatted };
};

const meta: Meta<FormCascaderStoryArgs> = {
  title: "Patterns/Form fields/FormCascaderField",
  component: FastFormCascaderFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormCascaderFieldComponent] })],
  args: {
    label: "Location",
    placeholder: "Choose a location",
    options: LOCATIONS,
    initial: [],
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
  },
  parameters: { controls: { exclude: ["control", "formatError"] } },
  render: (args) => {
    const { control, formatted } = createControl(args.initial, args.error);
    return {
      props: { ...args, control, formatted },
      template: `
        <div class="flex max-w-90 flex-col gap-3 pb-80">
          <fast-form-cascader-field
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
          <code class="text-caption text-fg-secondary">value: {{ formatted() }}</code>
        </div>
      `,
    };
  },
};

export default meta;
type Story = StoryObj<FormCascaderStoryArgs>;

/** Reactive Forms bound multi-level cascader storing the chosen path array in `FormControl`. */
export const Playground: Story = {};

/** Contextual hint below the cascader button wired into `aria-describedby`. */
export const WithHint: Story = {
  args: { hint: "Select region, country, and city.", required: true },
};

/** `successMessage` shows a green confirmation below the cascader trigger. */
export const WithSuccess: Story = {
  args: { initial: ["europe", "france", "paris"], successMessage: "Warehouse coverage verified" },
};

/** Validation error renders as `role="alert"`, marks the trigger `data-invalid`, and describes the trigger button. */
export const Invalid: Story = {
  args: { required: true, hint: "Down to the city.", error: "Choose a location" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Choose a location");
    const trigger = canvas.getByRole("button", { name: /Location/ });
    await expect(trigger).toHaveAttribute("data-invalid", "");
    await expect(trigger).toHaveAccessibleDescription(/Choose a location/);
  },
};

/** Small (30px), medium (42px), and large (48px) cascader trigger heights. */
export const Sizes: Story = {
  render: () => ({
    props: {
      sm: new FormControl<string[]>(["europe", "france", "paris"], { nonNullable: true }),
      md: new FormControl<string[]>(["asia", "japan", "tokyo"], { nonNullable: true }),
      lg: new FormControl<string[]>([], { nonNullable: true }),
      options: LOCATIONS,
    },
    template: `
      <div class="flex max-w-90 flex-col gap-4 pb-20">
        <fast-form-cascader-field label="Small" size="small" [control]="sm" [options]="options" />
        <fast-form-cascader-field label="Medium" size="medium" [control]="md" [options]="options" />
        <fast-form-cascader-field label="Large" size="large" placeholder="Choose a location" [control]="lg" [options]="options" />
      </div>
    `,
  }),
};

/** Horizontal orientation aligns the label beside the cascader trigger. */
export const Horizontal: Story = {
  args: { orientation: "horizontal", initial: ["europe", "france", "paris"] },
};

/** Disabled cascader prevents opening the column popup. */
export const Disabled: Story = {
  args: { disabled: true, initial: ["europe", "france", "paris"] },
};

/** Tab focuses the trigger button; Enter/Space opens columns, arrows drill across levels, and Escape restores focus. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** Drilling through Asia → Japan → Tokyo stores the full path array and closes the portaled dialog. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /Location/ }));
    const panel = await findOpenPopup("dialog", { name: "Choose path" });
    await userEvent.click(within(panel).getByRole("option", { name: "Asia" }));
    await userEvent.click(await within(panel).findByRole("option", { name: "Japan" }));
    await userEvent.click(await within(panel).findByRole("option", { name: "Tokyo" }));
    await waitFor(async () => {
      await expect(canvas.getByText('value: ["asia","japan","tokyo"]')).toBeVisible();
      await expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  },
};
