import { ChangeDetectionStrategy, Component, computed, DestroyRef, effect, inject, input, signal } from "@angular/core";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, within } from "storybook/test";
import type { ComboboxOption, FieldOrientation, FieldSize } from "@primecoderin/fast-ui-angular";
import { FastFormMultiSelectFieldComponent } from "@primecoderin/fast-ui-angular/forms";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";
import { findOpenPopup } from "../../popup";

const TEAM_OPTIONS: readonly ComboboxOption[] = [
  { value: "design", label: "Design" },
  { value: "engineering", label: "Engineering" },
  { value: "support", label: "Support" },
];

@Component({
  selector: "sb-form-multi-select-host",
  imports: [ReactiveFormsModule, FastFormMultiSelectFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-md flex-col gap-3 pb-60">
      <fast-form-multi-select-field
        [control]="control"
        [label]="label()"
        [hideLabel]="hideLabel()"
        [hint]="hint()"
        [successMessage]="successMessage()"
        [placeholder]="placeholder()"
        [options]="options()"
        [size]="size()"
        [orientation]="orientation()"
        [required]="required()"
        [disabled]="disabled()"
      />
      <code class="text-caption text-fg-secondary">value: {{ valueText() }}</code>
    </div>
  `,
})
class FormMultiSelectHostComponent {
  readonly label = input<string | undefined>("Teams");
  readonly hideLabel = input<boolean>(false);
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly placeholder = input<string | undefined>("Choose teams");
  readonly options = input<readonly ComboboxOption[]>(TEAM_OPTIONS);
  readonly size = input<FieldSize>("medium");
  readonly orientation = input<FieldOrientation>("vertical");
  readonly required = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly errorMessage = input<string | undefined>(undefined);

  readonly control = new FormControl<string[]>([], { nonNullable: true });
  private readonly currentValue = signal<string[]>(this.control.value);
  protected readonly valueText = computed(() => JSON.stringify(this.currentValue()));

  constructor() {
    const destroyRef = inject(DestroyRef);
    const sub = this.control.valueChanges.subscribe((next) => this.currentValue.set(next));
    destroyRef.onDestroy(() => sub.unsubscribe());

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
  selector: "sb-form-multi-select-sizes",
  imports: [ReactiveFormsModule, FastFormMultiSelectFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-md flex-col gap-4 pb-60">
      <fast-form-multi-select-field
        label="Small"
        size="small"
        placeholder="Choose teams"
        [options]="options"
        [control]="smallControl"
      />
      <fast-form-multi-select-field
        label="Medium"
        size="medium"
        placeholder="Choose teams"
        [options]="options"
        [control]="mediumControl"
      />
      <fast-form-multi-select-field
        label="Large"
        size="large"
        placeholder="Choose teams"
        [options]="options"
        [control]="largeControl"
      />
    </div>
  `,
})
class FormMultiSelectSizesComponent {
  readonly options = TEAM_OPTIONS;
  readonly smallControl = new FormControl<string[]>(["design"], { nonNullable: true });
  readonly mediumControl = new FormControl<string[]>(["engineering"], { nonNullable: true });
  readonly largeControl = new FormControl<string[]>(["support"], { nonNullable: true });
}

const meta: Meta<FastFormMultiSelectFieldComponent> = {
  title: "Patterns/Form fields/FormMultiSelectField",
  component: FastFormMultiSelectFieldComponent,
  decorators: [
    moduleMetadata({
      imports: [
        ReactiveFormsModule,
        FastFormMultiSelectFieldComponent,
        FormMultiSelectHostComponent,
        FormMultiSelectSizesComponent,
      ],
    }),
  ],
  args: {
    label: "Teams",
    hideLabel: false,
    placeholder: "Choose teams",
    options: TEAM_OPTIONS,
    hint: undefined,
    successMessage: undefined,
    size: "medium",
    orientation: "vertical",
    required: false,
    disabled: false,
    errorMessage: undefined,
  },
  argTypes: {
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
      <sb-form-multi-select-host
        [label]="label"
        [hideLabel]="hideLabel"
        [hint]="hint"
        [successMessage]="successMessage"
        [placeholder]="placeholder"
        [options]="options"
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
type Story = StoryObj<FastFormMultiSelectFieldComponent>;

/** Bound to a `FormControl<string[]>`: selected options appear as removable chips and store their values in order. */
export const Playground: Story = {};

/** Helper copy shown beneath the control for selection guidance. */
export const WithHint: Story = {
  args: { hint: "Choose every team that should receive release alerts.", required: true },
};

/** The error message is announced as an alert and wired via `aria-describedby`; the label and box highlight in red. */
export const Invalid: Story = {
  args: { required: true, errorMessage: "Choose at least one team" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expectFieldError(canvasElement, canvas.getByRole("combobox", { name: "Teams" }), "Choose at least one team");
  },
};

/** Confirmation copy shown in green beneath the field once the chosen teams pass validation. */
export const WithSuccess: Story = {
  args: { successMessage: "Team permissions synced" },
};

/** Small (32px), medium (42px, default), and large (46px) multi-select boxes. */
export const Sizes: Story = {
  render: () => ({ template: `<sb-form-multi-select-sizes />` }),
};

/** Places the label in a side column beside the control for dense, long settings forms. */
export const Horizontal: Story = {
  args: { orientation: "horizontal", hint: "Choose every team that should receive release alerts." },
};

/** Disabled multi-select blocks typing, opening the listbox, and removing chips. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Tab focuses the filter combobox; ArrowDown/Up move through options, Enter toggles selection, Backspace removes the last chip, and Escape closes the popup. */
export const Keyboard: Story = {
  ...keyboardFocus("input"),
};

/** Selecting options appends their values to the `FormControl<string[]>`; clicking a chip remove button removes that item. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("combobox", { name: "Teams" }));
    const list = await findOpenPopup("listbox");
    await userEvent.click(within(list).getByRole("option", { name: "Engineering" }));
    await userEvent.click(within(list).getByRole("option", { name: "Support" }));
    await expect(canvas.getByText('value: ["engineering","support"]')).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Remove Engineering" }));
    await expect(canvas.getByText('value: ["support"]')).toBeVisible();
  },
};
