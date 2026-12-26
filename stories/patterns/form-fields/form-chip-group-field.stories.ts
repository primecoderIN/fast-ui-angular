import { computed, signal } from "@angular/core";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, waitFor, within } from "storybook/test";
import type { ChipGroupItem } from "@primecoderin/fast-ui-angular";
import { FastFormChipGroupFieldComponent } from "@primecoderin/fast-ui-angular/forms";
import { keyboardFocus } from "../../keyboard";

const TOPIC_ITEMS: readonly ChipGroupItem[] = [
  { value: "design", label: "Design" },
  { value: "engineering", label: "Engineering" },
  { value: "product", label: "Product" },
];

type FormChipGroupStoryArgs = FastFormChipGroupFieldComponent & {
  initial?: string[];
  error?: string;
};

const createControl = (initial: string[] = ["design"], error?: string) => {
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

const meta: Meta<FormChipGroupStoryArgs> = {
  title: "Patterns/Form fields/FormChipGroupField",
  component: FastFormChipGroupFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormChipGroupFieldComponent] })],
  args: {
    label: "Topics",
    multiple: true,
    size: "medium",
    items: TOPIC_ITEMS,
    initial: ["design"],
    required: false,
    disabled: false,
  },
  argTypes: {
    size: { control: "select", options: ["small", "medium"] },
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
        <div class="flex max-w-115 flex-col gap-3">
          <fast-form-chip-group-field
            [control]="control"
            [label]="label"
            [hideLabel]="hideLabel ?? false"
            [hint]="hint"
            [successMessage]="successMessage"
            [items]="items ?? []"
            [multiple]="multiple ?? true"
            [size]="size ?? 'medium'"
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
type Story = StoryObj<FormChipGroupStoryArgs>;

/** Reactive Forms bound multi-select chip group storing active chip values in `FormControl<string[]>`. */
export const Playground: Story = {};

/** `multiple: false` restricts selection to at most one active chip at a time. */
export const SingleChoice: Story = {
  args: { label: "Primary track", multiple: false, initial: ["engineering"] },
};

/** Contextual hint below the chip group. */
export const WithHint: Story = {
  args: { hint: "Pick up to three topics for your digest.", required: true },
};

/** `successMessage` shows a green confirmation below the selected chips. */
export const WithSuccess: Story = {
  args: { successMessage: "Topics saved to your profile" },
};

/** Small and medium chip densities inside form fields. */
export const Sizes: Story = {
  render: () => ({
    props: {
      sm: new FormControl<string[]>(["design"], { nonNullable: true }),
      md: new FormControl<string[]>(["design", "product"], { nonNullable: true }),
      items: TOPIC_ITEMS,
    },
    template: `
      <div class="flex max-w-115 flex-col gap-5">
        <fast-form-chip-group-field label="Small chips" size="small" [control]="sm" [items]="items" />
        <fast-form-chip-group-field label="Medium chips" size="medium" [control]="md" [items]="items" />
      </div>
    `,
  }),
};

/** Validation error from `FormControl` renders as `role="alert"` and highlights the field frame invalid. */
export const Invalid: Story = {
  args: { required: true, initial: [], error: "Pick at least one topic" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Pick at least one topic");
  },
};

/** Disabled state disables all chips while preserving the selected state. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Tab focuses a chip button; ArrowLeft/ArrowRight move between chips and Space/Enter toggle selection. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** Clicking chips toggles their `aria-pressed` state and updates the bound `FormControl<string[]>` array. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const product = canvas.getByRole("button", { name: "Product" });
    await userEvent.click(product);
    await waitFor(async () => {
      await expect(product).toHaveAttribute("aria-pressed", "true");
      await expect(canvas.getByText('value: ["design","product"]')).toBeVisible();
    });
    await userEvent.click(canvas.getByRole("button", { name: "Design" }));
    await waitFor(async () => {
      await expect(canvas.getByText('value: ["product"]')).toBeVisible();
    });
  },
};
