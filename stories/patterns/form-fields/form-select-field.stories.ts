import { ChangeDetectionStrategy, Component, DestroyRef, effect, inject, input, signal } from "@angular/core";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import type { FieldOrientation, FieldSize, SelectOption } from "@primecoderin/fast-ui-angular";
import { FastFormSelectFieldComponent } from "@primecoderin/fast-ui-angular/forms";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";
import { findOpenPopup } from "../../popup";

const PRIORITY_OPTIONS: readonly SelectOption[] = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent", disabled: true },
];

@Component({
  selector: "sb-form-select-host",
  imports: [ReactiveFormsModule, FastFormSelectFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-md flex-col gap-3 pb-52">
      <fast-form-select-field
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
      <code class="text-caption text-fg-secondary">value: "{{ currentValue() }}"</code>
    </div>
  `,
})
class FormSelectHostComponent {
  readonly label = input<string | undefined>("Priority");
  readonly hideLabel = input<boolean>(false);
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly placeholder = input<string | undefined>("Choose a priority");
  readonly options = input<readonly SelectOption[]>(PRIORITY_OPTIONS);
  readonly size = input<FieldSize>("medium");
  readonly orientation = input<FieldOrientation>("vertical");
  readonly required = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly errorMessage = input<string | undefined>(undefined);

  readonly control = new FormControl("", { nonNullable: true });
  protected readonly currentValue = signal(this.control.value);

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
  selector: "sb-form-select-sizes",
  imports: [ReactiveFormsModule, FastFormSelectFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-md flex-col gap-4 pb-52">
      <fast-form-select-field label="Small" size="small" [options]="options" [control]="smallControl" />
      <fast-form-select-field label="Medium" size="medium" [options]="options" [control]="mediumControl" />
      <fast-form-select-field label="Large" size="large" [options]="options" [control]="largeControl" />
    </div>
  `,
})
class FormSelectSizesComponent {
  readonly options = PRIORITY_OPTIONS;
  readonly smallControl = new FormControl("low", { nonNullable: true });
  readonly mediumControl = new FormControl("medium", { nonNullable: true });
  readonly largeControl = new FormControl("high", { nonNullable: true });
}

const meta: Meta<FastFormSelectFieldComponent> = {
  title: "Patterns/Form fields/FormSelectField",
  component: FastFormSelectFieldComponent,
  decorators: [
    moduleMetadata({
      imports: [ReactiveFormsModule, FastFormSelectFieldComponent, FormSelectHostComponent, FormSelectSizesComponent],
    }),
  ],
  args: {
    label: "Priority",
    hideLabel: false,
    hint: undefined,
    successMessage: undefined,
    placeholder: "Choose a priority",
    options: PRIORITY_OPTIONS,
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
      <sb-form-select-host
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
type Story = StoryObj<FastFormSelectFieldComponent>;

/** The bound `FormControl<string>` stores the chosen option's `value`; an empty string displays the placeholder. */
export const Playground: Story = {};

/** Helper copy displayed beneath the select trigger. */
export const WithHint: Story = {
  args: { hint: "Determines SLA response time for incoming tickets.", required: true },
};

/** The error message describes the select combobox, announces as an alert, and sets `aria-required="true"`. */
export const Invalid: Story = {
  args: { required: true, errorMessage: "Choose a priority" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const select = canvas.getByRole("combobox", { name: "Priority" });
    await expectFieldError(canvasElement, select, "Choose a priority", { required: true });
  },
};

/** Green confirmation message shown once a valid option is chosen. */
export const WithSuccess: Story = {
  args: { successMessage: "Routing queue matched" },
};

/** Small (32px), medium (42px, default), and large (46px) select triggers. */
export const Sizes: Story = {
  render: () => ({ template: `<sb-form-select-sizes />` }),
};

/** Places the label in a side column beside the select trigger for long forms. */
export const Horizontal: Story = {
  args: { orientation: "horizontal", hint: "Determines SLA response time." },
};

/** Disabled select cannot open its listbox popup or change value. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** ArrowDown/Up or Enter/Space open the listbox; arrow keys move skipping disabled options, typing jumps by prefix, Enter chooses, and Escape closes without changing the value. */
export const Keyboard: Story = {
  ...keyboardFocus('[role="combobox"]'),
};

/** Click opens the listbox, marks disabled options, selects on click, cancels on Escape, and supports keyboard typeahead + Enter. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const select = canvas.getByRole("combobox", { name: "Priority" });
    await expect(canvas.getByText('value: ""')).toBeVisible();

    await userEvent.click(select);
    const listbox = await findOpenPopup("listbox");
    await expect(listbox).toHaveAccessibleName("Priority");
    const list = within(listbox);
    await expect(list.getByRole("option", { name: "Urgent" })).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(list.getByRole("option", { name: "High" }));
    await expect(select).toHaveTextContent("High");
    await expect(canvas.getByText('value: "high"')).toBeVisible();
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());

    // Escape closes the reopened listbox without changing the stored value.
    await userEvent.click(select);
    await findOpenPopup("listbox");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
    await expect(select).toHaveTextContent("High");

    // Keyboard navigation: ArrowDown opens, typing "m" highlights Medium, Enter chooses it.
    await waitFor(() => expect(select).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}");
    const fromKeyboard = await findOpenPopup("listbox");
    await userEvent.keyboard("m");
    await waitFor(() =>
      expect(within(fromKeyboard).getByRole("option", { name: "Medium" })).toHaveAttribute("data-highlighted"),
    );
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText('value: "medium"')).toBeVisible();
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
  },
};
