import { signal } from "@angular/core";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { FastFormDateInputFieldComponent } from "@primecoderin/fast-ui-angular/pickers-forms";
import { keyboardFocus } from "../../keyboard";

type FormDateInputStoryArgs = FastFormDateInputFieldComponent & {
  initial?: string;
  error?: string;
};

const createControl = (initial = "2026-10-24", error?: string) => {
  const control = new FormControl(initial, {
    nonNullable: true,
    validators: error ? [() => ({ validation: error })] : [],
  });
  if (error) control.markAsTouched();
  const shown = signal(control.value);
  control.valueChanges.subscribe((next) => shown.set(next));
  return { control, shown };
};

const meta: Meta<FormDateInputStoryArgs> = {
  title: "Patterns/Form fields/FormDateInputField",
  component: FastFormDateInputFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormDateInputFieldComponent] })],
  args: {
    label: "Invoice date",
    order: "dmy",
    showCalendar: true,
    clearable: true,
    initial: "2026-10-24",
    size: "medium",
    orientation: "vertical",
    required: false,
    disabled: false,
  },
  argTypes: {
    order: { control: "select", options: ["dmy", "mdy", "ymd"] },
    size: { control: "select", options: ["small", "medium", "large"] },
    orientation: { control: "select", options: ["vertical", "horizontal"] },
    error: {
      control: "text",
      description: "Story only: validation error applied to the Angular FormControl.",
    },
    initial: {
      control: "text",
      description: "Story only: initial ISO date (`yyyy-MM-dd`) of the Angular FormControl.",
    },
  },
  parameters: { controls: { exclude: ["control", "formatError"] } },
  render: (args) => {
    const { control, shown } = createControl(args.initial, args.error);
    return {
      props: { ...args, control, shown },
      template: `
        <div class="flex max-w-75 flex-col gap-3 pb-85">
          <fast-form-date-input-field
            [control]="control"
            [label]="label"
            [hideLabel]="hideLabel ?? false"
            [hint]="hint"
            [successMessage]="successMessage"
            [order]="order ?? 'dmy'"
            [min]="min"
            [max]="max"
            [showCalendar]="showCalendar ?? true"
            [clearable]="clearable ?? true"
            [size]="size ?? 'medium'"
            [orientation]="orientation ?? 'vertical'"
            [required]="required ?? false"
            [disabled]="disabled ?? false"
          />
          <code class="text-caption text-fg-secondary">value: {{ shown() || "(empty)" }}</code>
        </div>
      `,
    };
  },
};

export default meta;
type Story = StoryObj<FormDateInputStoryArgs>;

/** Reactive Forms bound segmented date input storing an ISO `"yyyy-MM-dd"` string in `FormControl`. */
export const Playground: Story = {};

/** Supports day-first (`dmy`), month-first (`mdy`), and ISO (`ymd`) segment orders while storing ISO dates. */
export const DateOrders: Story = {
  render: () => ({
    props: {
      dmy: new FormControl("2026-10-24", { nonNullable: true }),
      mdy: new FormControl("2026-10-24", { nonNullable: true }),
      ymd: new FormControl("2026-10-24", { nonNullable: true }),
    },
    template: `
      <div class="flex max-w-75 flex-col gap-4 pb-20">
        <fast-form-date-input-field label="Day / Month / Year (dmy)" order="dmy" [control]="dmy" />
        <fast-form-date-input-field label="Month / Day / Year (mdy)" order="mdy" [control]="mdy" />
        <fast-form-date-input-field label="Year - Month - Day (ymd)" order="ymd" [control]="ymd" />
      </div>
    `,
  }),
};

/** Contextual hint wired into the segmented group's `aria-describedby`. */
export const WithHint: Story = {
  args: { hint: "Type digits or use the calendar popover.", required: true },
};

/** `successMessage` shows a green confirmation below the date segments. */
export const WithSuccess: Story = {
  args: { successMessage: "Within the active fiscal quarter" },
};

/** Validation error renders as `role="alert"`, marks spinbuttons invalid, and describes the date group. */
export const Invalid: Story = {
  args: { required: true, initial: "", error: "Enter a valid invoice date" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Enter a valid invoice date");
    const group = canvas.getByRole("group", { name: /Invoice date/ });
    await expect(group).toHaveAccessibleDescription(/Enter a valid invoice date/);
    const day = canvas.getByRole("spinbutton", { name: "Day" });
    await expect(day).toHaveAttribute("aria-invalid", "true");
    await expect(day).toHaveAttribute("aria-required", "true");
  },
};

/** Small (30px), medium (42px), and large (48px) segmented date input heights. */
export const Sizes: Story = {
  render: () => ({
    props: {
      sm: new FormControl("2026-10-24", { nonNullable: true }),
      md: new FormControl("2026-10-24", { nonNullable: true }),
      lg: new FormControl("2026-10-24", { nonNullable: true }),
    },
    template: `
      <div class="flex max-w-75 flex-col gap-4 pb-20">
        <fast-form-date-input-field label="Small" size="small" [control]="sm" />
        <fast-form-date-input-field label="Medium" size="medium" [control]="md" />
        <fast-form-date-input-field label="Large" size="large" [control]="lg" />
      </div>
    `,
  }),
};

/** Horizontal orientation aligns the label beside the date segments. */
export const Horizontal: Story = {
  args: { orientation: "horizontal" },
};

/** Disabled state disables all spinbutton segments and the calendar trigger button. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Tab focuses the first date spinbutton; ArrowUp/ArrowDown step values and ArrowLeft/ArrowRight move segments. */
export const Keyboard: Story = {
  ...keyboardFocus('[role="spinbutton"]'),
};

/** Pressing ArrowUp on the Day segment increments the bound `FormControl` ISO date string. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const day = canvas.getByRole("spinbutton", { name: "Day" });
    day.focus();
    await userEvent.keyboard("{ArrowUp}");
    await waitFor(async () => {
      await expect(canvas.getByText("value: 2026-10-25")).toBeVisible();
    });
  },
};
