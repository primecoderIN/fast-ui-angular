import { ChangeDetectionStrategy, Component, computed, DestroyRef, effect, inject, input, signal } from "@angular/core";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import type { FieldOrientation, FieldSize, TreeSelectOption } from "@primecoderin/fast-ui-angular";
import { FastFormTreeSelectFieldComponent } from "@primecoderin/fast-ui-angular/forms";
import { keyboardFocus } from "../../keyboard";
import { findOpenPopup } from "../../popup";

const ORGANIZATIONS: readonly TreeSelectOption[] = [
  {
    value: "1",
    label: "Acme Inc",
    children: [
      { value: "11", label: "Acme North" },
      { value: "12", label: "Acme South" },
    ],
  },
  {
    value: "2",
    label: "Globex",
    children: [{ value: "21", label: "Globex Labs" }],
  },
  { value: "3", label: "Initech" },
];

@Component({
  selector: "sb-form-tree-select-host",
  imports: [ReactiveFormsModule, FastFormTreeSelectFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-md flex-col gap-3 pb-72">
      <fast-form-tree-select-field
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
class FormTreeSelectHostComponent {
  readonly label = input<string | undefined>("Organization");
  readonly hideLabel = input<boolean>(false);
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly placeholder = input<string | undefined>("Choose an organization");
  readonly options = input<readonly TreeSelectOption[]>(ORGANIZATIONS);
  readonly size = input<FieldSize>("medium");
  readonly orientation = input<FieldOrientation>("vertical");
  readonly required = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly errorMessage = input<string | undefined>(undefined);

  readonly control = new FormControl("", { nonNullable: true });
  private readonly currentValue = signal(this.control.value);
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
  selector: "sb-form-tree-select-sizes",
  imports: [ReactiveFormsModule, FastFormTreeSelectFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-md flex-col gap-4 pb-72">
      <fast-form-tree-select-field label="Small" size="small" [options]="options" [control]="smallControl" />
      <fast-form-tree-select-field label="Medium" size="medium" [options]="options" [control]="mediumControl" />
      <fast-form-tree-select-field label="Large" size="large" [options]="options" [control]="largeControl" />
    </div>
  `,
})
class FormTreeSelectSizesComponent {
  readonly options = ORGANIZATIONS;
  readonly smallControl = new FormControl("11", { nonNullable: true });
  readonly mediumControl = new FormControl("21", { nonNullable: true });
  readonly largeControl = new FormControl("3", { nonNullable: true });
}

const meta: Meta<FastFormTreeSelectFieldComponent> = {
  title: "Patterns/Form fields/FormTreeSelectField",
  component: FastFormTreeSelectFieldComponent,
  decorators: [
    moduleMetadata({
      imports: [
        ReactiveFormsModule,
        FastFormTreeSelectFieldComponent,
        FormTreeSelectHostComponent,
        FormTreeSelectSizesComponent,
      ],
    }),
  ],
  args: {
    label: "Organization",
    hideLabel: false,
    hint: undefined,
    successMessage: undefined,
    placeholder: "Choose an organization",
    options: ORGANIZATIONS,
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
      <sb-form-tree-select-host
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
type Story = StoryObj<FastFormTreeSelectFieldComponent>;

/** Hierarchical tree selector bound to `FormControl<string>`: stores the chosen node's `value`, or `""` while empty. */
export const Playground: Story = {};

/** Helper copy displayed beneath the tree selector. */
export const WithHint: Story = {
  args: { hint: "Pick a parent organization or any child division.", required: true },
};

/** The error message announces as an alert, describes the trigger button, and sets `data-invalid` for red error styling. */
export const Invalid: Story = {
  args: { required: true, errorMessage: "Choose an organization" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Choose an organization");
    const trigger = canvas.getByRole("button", { name: /Organization/ });
    await expect(trigger).toHaveAttribute("data-invalid", "");
    await expect(trigger).toHaveAccessibleDescription(/Choose an organization/);
  },
};

/** Green confirmation message shown once an organization branch is selected. */
export const WithSuccess: Story = {
  args: { successMessage: "Billing cost center linked" },
};

/** Small (32px), medium (42px, default), and large (46px) tree select triggers. */
export const Sizes: Story = {
  render: () => ({ template: `<sb-form-tree-select-sizes />` }),
};

/** Places the label in a side column beside the tree selector for long forms. */
export const Horizontal: Story = {
  args: { orientation: "horizontal", hint: "Pick a parent organization or any child division." },
};

/** Disabled state prevents opening the tree dialog. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Space or Enter opens the searchable tree popup and focuses its filter input; ArrowDown/Up move across visible nodes, Enter selects, and Escape closes. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** Opening the dialog, filtering by `"glob"` auto-expands matching branches, ArrowDown highlights `"Globex Labs"`, and Enter stores `"21"`. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: /Organization/ });
    await expect(canvas.getByText('value: ""')).toBeVisible();

    await userEvent.click(trigger);
    const dialog = await findOpenPopup("dialog");
    const search = within(dialog).getByRole("textbox");
    await userEvent.type(search, "glob");

    const listbox = within(dialog).getByRole("listbox");
    await expect(within(listbox).getAllByRole("option")).toHaveLength(2);
    await userEvent.keyboard("{ArrowDown}{Enter}");

    await expect(trigger).toHaveTextContent("Globex Labs");
    await expect(canvas.getByText('value: "21"')).toBeVisible();
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  },
};
