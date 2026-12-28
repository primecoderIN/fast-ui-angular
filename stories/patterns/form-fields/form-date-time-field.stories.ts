import { signal } from "@angular/core";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, fireEvent, screen, userEvent, waitFor, within } from "storybook/test";
import { FastFormDateTimeFieldComponent } from "@primecoderin/fast-ui-angular/pickers-forms";
import { keyboardFocus, readingKeys } from "../../keyboard";
import { findOpenPopup } from "../../popup";

/** Matches the full accessible day button label (e.g. "Sunday 15 March 2026") so 5 never matches 15. */
const dayOf = (day: number, month: string) => new RegExp(`^[A-Za-z]+ ${String(day)} ${month} 2026$`);

/** Finds a day button in the portaled calendar by ISO date. */
const day = (date: string) => {
  const button = document.querySelector<HTMLElement>(`[data-day="${date}"]`);
  if (!button) throw new Error(`No day ${date} in the calendar`);
  return button;
};

/** Updates an `<input type="range">` slider via the native `input` event Angular's time sliders bind to. */
const slide = async (slider: HTMLElement, value: number) => {
  await fireEvent.input(slider, { target: { value: String(value) } });
};

type FormDateTimeStoryArgs = FastFormDateTimeFieldComponent & {
  initial?: string;
  error?: string;
};

const createControl = (initial = "2026-03-10", error?: string) => {
  const control = new FormControl(initial, {
    nonNullable: true,
    validators: error ? [() => ({ validation: error })] : [],
  });
  if (error) control.markAsTouched();
  const shown = signal(control.value);
  control.valueChanges.subscribe((next) => shown.set(next));
  return { control, shown };
};

const meta: Meta<FormDateTimeStoryArgs> = {
  title: "Patterns/Form fields/FormDateTimeField",
  component: FastFormDateTimeFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormDateTimeFieldComponent] })],
  args: {
    label: "Start date",
    mode: "date",
    showSeconds: false,
    clearable: true,
    showNow: true,
    display: "full",
    initial: "2026-03-10",
    size: "medium",
    orientation: "vertical",
    required: false,
    disabled: false,
  },
  argTypes: {
    mode: { control: "select", options: ["date", "datetime", "time"] },
    display: { control: "select", options: ["full", "dayMonth"] },
    size: { control: "select", options: ["small", "medium", "large"] },
    orientation: { control: "select", options: ["vertical", "horizontal"] },
    initial: {
      control: "text",
      description: "Story only: initial ISO date/time string of the Angular FormControl.",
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
        <div class="flex max-w-80 flex-col gap-3 pb-110">
          <fast-form-date-time-field
            [control]="control"
            [label]="label"
            [hideLabel]="hideLabel ?? false"
            [hint]="hint"
            [successMessage]="successMessage"
            [placeholder]="placeholder"
            [mode]="mode ?? 'date'"
            [showSeconds]="showSeconds ?? false"
            [min]="min"
            [max]="max"
            [defaultTime]="defaultTime"
            [clearable]="clearable ?? false"
            [showNow]="showNow ?? true"
            [display]="display ?? 'full'"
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
type Story = StoryObj<FormDateTimeStoryArgs>;

/**
 * Date field opening a portaled calendar: stores ISO `"yyyy-MM-dd"` in `FormControl` while displaying the
 * formatted value. Offers Today, optional Clear, and Done controls.
 */
export const Playground: Story = {};

/** `mode="datetime"` pairs the calendar with hour and minute sliders and stores `"2026-03-10T09:30"`. */
export const DateAndTime: Story = {
  args: { label: "Starts at", mode: "datetime", initial: "2026-03-10T09:30" },
};

/** `mode="time"` shows only the time sliders and stores `"14:05"`. */
export const Time: Story = {
  args: { label: "Opens at", mode: "time", initial: "14:05" },
};

/** `min` and `max` mark out-of-range days unavailable (`aria-disabled="true"`) and ignore clicks on them. */
export const WithBounds: Story = {
  args: { min: "2026-03-05", max: "2026-03-20", hint: "Between 5 and 20 March." },
};

/** `successMessage` displays a green confirmation below the date-time trigger. */
export const WithSuccess: Story = {
  args: { successMessage: "Deployment window confirmed" },
};

/** Validation error announces via `role="alert"`, marks the trigger `data-invalid`, and describes the button. */
export const Invalid: Story = {
  args: { required: true, initial: "", error: "Choose a start date" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Choose a start date");
    const trigger = canvas.getByRole("button", { name: /Start date/ });
    await expect(trigger).toHaveAttribute("data-invalid", "");
    await expect(trigger).toHaveAccessibleDescription(/Choose a start date/);
  },
};

/** Small (30px), medium (42px), and large (48px) picker trigger heights. */
export const Sizes: Story = {
  render: () => ({
    props: {
      sm: new FormControl("2026-03-10", { nonNullable: true }),
      md: new FormControl("2026-03-10", { nonNullable: true }),
      lg: new FormControl("2026-03-10", { nonNullable: true }),
    },
    template: `
      <div class="flex max-w-80 flex-col gap-4 pb-20">
        <fast-form-date-time-field label="Small" size="small" [control]="sm" />
        <fast-form-date-time-field label="Medium" size="medium" [control]="md" />
        <fast-form-date-time-field label="Large" size="large" [control]="lg" />
      </div>
    `,
  }),
};

/** Horizontal orientation aligns the label beside the date-time trigger button. */
export const Horizontal: Story = {
  args: { orientation: "horizontal" },
};

/** Disabled state prevents opening the picker dialog. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Tab focuses the trigger button; Enter/Space opens the calendar, arrows & PageDown navigate, Escape restores focus. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/**
 * Verifies keyboard-only calendar flow: Enter opens on the selected day, ArrowDown and Home move focus,
 * Enter selects, and Escape closes while restoring focus to the trigger.
 */
export const KeyboardInteractions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("button", { name: "Start date 10/03/2026" });
    field.focus();
    await userEvent.keyboard("{Enter}");
    await findOpenPopup("dialog", { name: "Choose date" });
    await waitFor(() => expect(day("2026-03-10")).toHaveFocus());

    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(day("2026-03-17")).toHaveFocus());
    await userEvent.keyboard("{Home}");
    await waitFor(() => expect(day("2026-03-15")).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(canvas.getByText('value: "2026-03-15"')).toBeVisible());

    await userEvent.keyboard("{Escape}");
    await waitFor(async () => {
      await expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      await expect(field).toHaveFocus();
      await expect(field).toHaveAccessibleName("Start date 15/03/2026");
    });
  },
};

/**
 * Verifies pointer + keyboard calendar interaction: opening focuses the selected day, clicking picks a day,
 * reading-order arrow key moves, Enter selects, PageDown switches month, and Escape restores trigger focus.
 */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("button", { name: "Start date 10/03/2026" });
    await userEvent.click(field);
    const panel = await findOpenPopup("dialog", { name: "Choose date" });
    await expect(within(panel).getByRole("grid", { name: "March 2026" })).toBeVisible();
    await waitFor(() => expect(day("2026-03-10")).toHaveFocus());

    await userEvent.click(within(panel).getByRole("button", { name: dayOf(15, "March") }));
    await waitFor(async () => {
      await expect(canvas.getByText('value: "2026-03-15"')).toBeVisible();
      await expect(field).toHaveAccessibleName("Start date 15/03/2026");
    });

    await waitFor(() => expect(day("2026-03-15")).toHaveFocus());
    await userEvent.keyboard(readingKeys().next);
    await waitFor(() => expect(day("2026-03-16")).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(canvas.getByText('value: "2026-03-16"')).toBeVisible());

    await userEvent.keyboard("{PageDown}");
    await waitFor(async () => {
      await expect(day("2026-04-16")).toHaveFocus();
      await expect(within(panel).getByRole("grid", { name: "April 2026" })).toBeVisible();
    });

    await userEvent.keyboard("{Escape}");
    await waitFor(async () => {
      await expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      await expect(field).toHaveFocus();
      await expect(canvas.getByText('value: "2026-03-16"')).toBeVisible();
    });
  },
};

/** Verifies hint wiring, unavailable days outside `min`/`max` ignoring clicks, and Done closing the dialog. */
export const BoundsInteractions: Story = {
  ...WithBounds,
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("button", { name: /Start date/ });
    await expect(field).toHaveAccessibleDescription("Between 5 and 20 March.");
    await userEvent.click(field);
    const panel = await findOpenPopup("dialog", { name: "Choose date" });
    const outside = within(panel).getByRole("button", { name: dayOf(4, "March") });
    await expect(outside).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(outside);
    await expect(canvas.getByText('value: "2026-03-10"')).toBeVisible();
    await userEvent.click(within(panel).getByRole("button", { name: "Done" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  },
};

/** Verifies time-only sliders focus Hour on open, update `FormControl` as sliders move, and close on Done. */
export const TimeInteractions: Story = {
  ...Time,
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Opens at 14:05" }));
    const panel = await findOpenPopup("dialog", { name: "Choose time" });
    const hour = within(panel).getByRole("slider", { name: "Hour" });
    const minute = within(panel).getByRole("slider", { name: "Minute" });
    await waitFor(() => expect(hour).toHaveFocus());
    await expect(hour).toHaveValue("14");
    await expect(within(panel).queryByRole("slider", { name: "Second" })).not.toBeInTheDocument();

    await slide(hour, 9);
    await waitFor(() => expect(canvas.getByText('value: "09:05"')).toBeVisible());
    await slide(minute, 45);
    await waitFor(async () => {
      await expect(canvas.getByText('value: "09:45"')).toBeVisible();
      await expect(panel).toHaveTextContent("09:45");
    });

    await userEvent.click(within(panel).getByRole("button", { name: "Done" }));
    await waitFor(async () => {
      await expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      await expect(canvas.getByRole("button", { name: "Opens at 09:45" })).toBeVisible();
    });
  },
};

/** Verifies `datetime` + `showSeconds`: sliders stay disabled until a day is chosen with `defaultTime`. */
export const DateTimeInteractions: Story = {
  tags: ["!autodocs"],
  args: {
    label: "Starts at",
    mode: "datetime",
    showSeconds: true,
    initial: "",
    defaultTime: "08:00",
    min: "2026-03-01",
    max: "2026-03-31",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /Starts at/ }));
    const panel = await findOpenPopup("dialog", { name: "Choose date and time" });
    const hour = within(panel).getByRole("slider", { name: "Hour" });
    await expect(hour).toBeDisabled();

    await userEvent.click(within(panel).getByRole("button", { name: dayOf(12, "March") }));
    await waitFor(async () => {
      await expect(canvas.getByText('value: "2026-03-12T08:00:00"')).toBeVisible();
      await expect(hour).toBeEnabled();
    });

    await slide(hour, 17);
    await waitFor(() => expect(canvas.getByText('value: "2026-03-12T17:00:00"')).toBeVisible());
    await slide(within(panel).getByRole("slider", { name: "Second" }), 30);
    await waitFor(() => expect(canvas.getByText('value: "2026-03-12T17:00:30"')).toBeVisible());

    await userEvent.click(within(panel).getByRole("button", { name: "Done" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  },
};

/** Verifies Clear empties the `FormControl`, disables Done, and restores the placeholder text on close. */
export const ClearInteractions: Story = {
  tags: ["!autodocs"],
  args: { clearable: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /Start date/ }));
    const panel = await findOpenPopup("dialog", { name: "Choose date" });
    await userEvent.click(within(panel).getByRole("button", { name: "Clear" }));
    await waitFor(async () => {
      await expect(canvas.getByText('value: ""')).toBeVisible();
      await expect(within(panel).getByRole("button", { name: "Done" })).toBeDisabled();
    });
    await userEvent.keyboard("{Escape}");
    await waitFor(async () => {
      await expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      await expect(canvas.getByRole("button", { name: "Start date Select" })).toBeVisible();
    });
  },
};
