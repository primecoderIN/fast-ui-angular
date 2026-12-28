import { ChangeDetectionStrategy, Component, DestroyRef, effect, inject, input, signal } from "@angular/core";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, within } from "storybook/test";
import type { FieldOrientation, FieldSize, TimeHourCycle } from "@primecoderin/fast-ui-angular";
import { FastFormTimeInputFieldComponent } from "@primecoderin/fast-ui-angular/pickers-forms";
import { keyboardFocus } from "../../keyboard";

@Component({
  selector: "sb-form-time-input-host",
  imports: [ReactiveFormsModule, FastFormTimeInputFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-xs flex-col gap-2 pb-64">
      <fast-form-time-input-field
        [control]="control"
        [label]="label()"
        [hideLabel]="hideLabel()"
        [hint]="hint()"
        [successMessage]="successMessage()"
        [hourCycle]="hourCycle()"
        [showSeconds]="showSeconds()"
        [min]="min()"
        [max]="max()"
        [showSliders]="showSliders()"
        [clearable]="clearable()"
        [size]="size()"
        [orientation]="orientation()"
        [required]="required()"
        [disabled]="disabled()"
      />
      <code class="text-caption text-fg-secondary">value: {{ currentValue() || "(empty)" }}</code>
    </div>
  `,
})
class FormTimeInputHostComponent {
  readonly label = input<string | undefined>("Start time");
  readonly hideLabel = input<boolean>(false);
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly hourCycle = input<TimeHourCycle>(24);
  readonly showSeconds = input<boolean>(false);
  readonly min = input<string | undefined>(undefined);
  readonly max = input<string | undefined>(undefined);
  readonly showSliders = input<boolean>(true);
  readonly clearable = input<boolean>(true);
  readonly size = input<FieldSize>("medium");
  readonly orientation = input<FieldOrientation>("vertical");
  readonly required = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly errorMessage = input<string | undefined>(undefined);
  readonly initial = input<string>("09:30");

  readonly control = new FormControl("09:30", { nonNullable: true });
  protected readonly currentValue = signal(this.control.value);
  private initialized = false;

  constructor() {
    const destroyRef = inject(DestroyRef);
    const sub = this.control.valueChanges.subscribe((next) => this.currentValue.set(next));
    destroyRef.onDestroy(() => sub.unsubscribe());

    effect(() => {
      const init = this.initial();
      if (!this.initialized) {
        this.initialized = true;
        if (init !== this.control.value) this.control.setValue(init);
      }
    });

    effect(() => {
      const err = this.errorMessage();
      if (err) {
        this.control.markAsTouched();
        this.control.setErrors({ story: err });
      } else {
        this.control.setErrors(null);
      }
    });
  }
}

@Component({
  selector: "sb-form-time-input-sizes",
  imports: [ReactiveFormsModule, FastFormTimeInputFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-xs flex-col gap-4 pb-64">
      <fast-form-time-input-field label="Small" size="small" [control]="smallControl" />
      <fast-form-time-input-field label="Medium" size="medium" [control]="mediumControl" />
      <fast-form-time-input-field label="Large" size="large" [control]="largeControl" />
    </div>
  `,
})
class FormTimeInputSizesComponent {
  readonly smallControl = new FormControl("08:00", { nonNullable: true });
  readonly mediumControl = new FormControl("12:30", { nonNullable: true });
  readonly largeControl = new FormControl("18:45", { nonNullable: true });
}

const meta: Meta<FastFormTimeInputFieldComponent> = {
  title: "Patterns/Form fields/FormTimeInputField",
  component: FastFormTimeInputFieldComponent,
  decorators: [
    moduleMetadata({
      imports: [
        ReactiveFormsModule,
        FastFormTimeInputFieldComponent,
        FormTimeInputHostComponent,
        FormTimeInputSizesComponent,
      ],
    }),
  ],
  args: {
    label: "Start time",
    hideLabel: false,
    hint: undefined,
    successMessage: undefined,
    hourCycle: 24,
    showSeconds: false,
    min: undefined,
    max: undefined,
    showSliders: true,
    clearable: true,
    size: "medium",
    orientation: "vertical",
    required: false,
    disabled: false,
    errorMessage: undefined,
  },
  argTypes: {
    hourCycle: { control: "select", options: [12, 24] },
    size: { control: "select", options: ["small", "medium", "large"] },
    orientation: { control: "select", options: ["vertical", "horizontal"] },
    errorMessage: {
      control: "text",
      description: "Validation error message applied to the bound Angular `FormControl`.",
    },
  },
  parameters: { controls: { exclude: ["control", "formatError"] } },
  render: (args) => ({
    props: args,
    template: `
      <sb-form-time-input-host
        [label]="label"
        [hideLabel]="hideLabel"
        [hint]="hint"
        [successMessage]="successMessage"
        [hourCycle]="hourCycle"
        [showSeconds]="showSeconds"
        [min]="min"
        [max]="max"
        [showSliders]="showSliders"
        [clearable]="clearable"
        [size]="size"
        [orientation]="orientation"
        [required]="required"
        [disabled]="disabled"
        [errorMessage]="errorMessage"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastFormTimeInputFieldComponent>;

/** Segmented time input bound to `FormControl<string>` storing `"HH:mm"` (or `"HH:mm:ss"` with seconds). */
export const Playground: Story = {};

/** Helper copy clarifying timezone or scheduling window beneath the time input. */
export const WithHint: Story = {
  args: { hint: "24-hour local time (UTC+05:30).", required: true },
};

/** Twelve-hour clock with seconds and AM/PM period segment while still storing 24-hour ISO time. */
export const TwelveHour: Story = {
  render: () => ({
    template: `
      <sb-form-time-input-host
        label="Broadcast slot"
        [hourCycle]="12"
        [showSeconds]="true"
        initial="14:30:15"
      />
    `,
  }),
};

/** The error message announces as an alert, describes the time group, and marks each spinbutton invalid and required. */
export const Invalid: Story = {
  args: { required: true, errorMessage: "Choose a start time" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Choose a start time");
    await expect(canvas.getByRole("group", { name: /Start time/ })).toHaveAccessibleDescription(/Choose a start time/);
    const hour = canvas.getByRole("spinbutton", { name: "Hour" });
    await expect(hour).toHaveAttribute("aria-invalid", "true");
    await expect(hour).toHaveAttribute("aria-required", "true");
  },
};

/** Green confirmation message shown once the selected time falls inside the allowed window. */
export const WithSuccess: Story = {
  args: { successMessage: "Window available for deployment" },
};

/** Small (32px), medium (42px, default), and large (46px) time inputs. */
export const Sizes: Story = {
  render: () => ({ template: `<sb-form-time-input-sizes />` }),
};

/** Places the label in a side column beside the segmented time control. */
export const Horizontal: Story = {
  args: { orientation: "horizontal", hint: "Maintenance begins promptly at this time." },
};

/** Disabled time input blocks segment stepping, typing, clearing, and opening the time sliders popover. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** ArrowUp/ArrowDown step the focused segment, digits type directly with auto-advance, and ArrowLeft/ArrowRight move across segments. */
export const Keyboard: Story = {
  ...keyboardFocus('[role="spinbutton"]'),
};

/** Stepping the Hour and Minute segments via Arrow keys updates the bound `FormControl<string>` immediately. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const hour = canvas.getByRole("spinbutton", { name: "Hour" });
    hour.focus();
    await userEvent.keyboard("{ArrowUp}");
    await expect(canvas.getByText("value: 10:30")).toBeVisible();

    await userEvent.keyboard("{ArrowRight}{ArrowUp}");
    await expect(canvas.getByText("value: 10:31")).toBeVisible();
  },
};
