import { computed, signal } from "@angular/core";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import type { DateRangeValue } from "@primecoderin/fast-ui-angular";
import { FastFormDateRangeFieldComponent } from "@primecoderin/fast-ui-angular/pickers-forms";
import { keyboardFocus } from "../../keyboard";
import { findOpenPopup } from "../../popup";

/** Matches the full accessible day button label (e.g. "Tuesday 20 October 2026") so 5 never matches 25. */
const dayOf = (day: number, month = "October") => new RegExp(`^[A-Za-z]+ ${String(day)} ${month} 2026$`);

type FormDateRangeStoryArgs = FastFormDateRangeFieldComponent & {
  initial?: DateRangeValue;
  error?: string;
};

const createControl = (initial: DateRangeValue = { start: "2026-10-05", end: "2026-10-12" }, error?: string) => {
  const control = new FormControl<DateRangeValue>(
    { ...initial },
    {
      nonNullable: true,
      validators: error ? [() => ({ validation: error })] : [],
    },
  );
  if (error) control.markAsTouched();
  const shown = signal<DateRangeValue>(control.value);
  control.valueChanges.subscribe((next) => shown.set(next));
  const formatted = computed(() => JSON.stringify(shown()));
  return { control, formatted };
};

const meta: Meta<FormDateRangeStoryArgs> = {
  title: "Patterns/Form fields/FormDateRangeField",
  component: FastFormDateRangeFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormDateRangeFieldComponent] })],
  args: {
    label: "Stay",
    initial: { start: "2026-10-05", end: "2026-10-12" },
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
        <div class="flex max-w-90 flex-col gap-3 pb-95">
          <fast-form-date-range-field
            [control]="control"
            [label]="label"
            [hideLabel]="hideLabel ?? false"
            [hint]="hint"
            [successMessage]="successMessage"
            [placeholder]="placeholder"
            [min]="min"
            [max]="max"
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
type Story = StoryObj<FormDateRangeStoryArgs>;

/** Reactive Forms bound date range picker storing `{ start, end }` ISO dates in `FormControl<DateRangeValue>`. */
export const Playground: Story = {};

/** Contextual hint below the range trigger wired into `aria-describedby`. */
export const WithHint: Story = {
  args: { hint: "Check-in and check-out.", required: true },
};

/** `successMessage` displays a green confirmation below the date range trigger. */
export const WithSuccess: Story = {
  args: { successMessage: "Dates available at standard rate" },
};

/** `min` and `max` disable days outside the allowed booking window. */
export const WithBounds: Story = {
  args: { min: "2026-10-01", max: "2026-10-31", hint: "October stays only." },
};

/** Validation error announces via `role="alert"`, marks the trigger `data-invalid`, and describes the trigger. */
export const Invalid: Story = {
  args: {
    required: true,
    initial: { start: "", end: "" },
    hint: "Check-in and check-out.",
    error: "Pick both days",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Pick both days");
    const trigger = canvas.getByRole("button", { name: /Stay/ });
    await expect(trigger).toHaveAttribute("data-invalid", "");
    await expect(trigger).toHaveAccessibleDescription(/Pick both days/);
  },
};

/** Small (30px), medium (42px), and large (48px) date range picker trigger heights. */
export const Sizes: Story = {
  render: () => ({
    props: {
      sm: new FormControl<DateRangeValue>({ start: "2026-10-05", end: "2026-10-12" }, { nonNullable: true }),
      md: new FormControl<DateRangeValue>({ start: "2026-10-05", end: "2026-10-12" }, { nonNullable: true }),
      lg: new FormControl<DateRangeValue>({ start: "2026-10-05", end: "2026-10-12" }, { nonNullable: true }),
    },
    template: `
      <div class="flex max-w-90 flex-col gap-4 pb-20">
        <fast-form-date-range-field label="Small" size="small" [control]="sm" />
        <fast-form-date-range-field label="Medium" size="medium" [control]="md" />
        <fast-form-date-range-field label="Large" size="large" [control]="lg" />
      </div>
    `,
  }),
};

/** Horizontal orientation aligns the label beside the date range trigger. */
export const Horizontal: Story = {
  args: { orientation: "horizontal" },
};

/** Disabled state prevents opening the range calendar dialog. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Tab focuses the trigger button; Enter/Space opens the calendar grid and Escape closes restoring focus. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** Opens the calendar dialog, selects start and end dates, stores `{ start, end }`, and closes the dialog. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /Stay/ }));
    const panel = await findOpenPopup("dialog", { name: "Choose dates" });
    await userEvent.click(within(panel).getByRole("button", { name: dayOf(20) }));
    await waitFor(() => expect(canvas.getByText('value: {"start":"2026-10-20","end":""}')).toBeVisible());
    await userEvent.click(within(panel).getByRole("button", { name: dayOf(25) }));
    await waitFor(async () => {
      await expect(canvas.getByText('value: {"start":"2026-10-20","end":"2026-10-25"}')).toBeVisible();
      await expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  },
};
