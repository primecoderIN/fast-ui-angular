import { ChangeDetectionStrategy, Component, computed, DestroyRef, effect, inject, input, signal } from "@angular/core";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, within } from "storybook/test";
import type { TransferListItem, TransferListLabels } from "@primecoderin/fast-ui-angular";
import { FastFormTransferListFieldComponent } from "@primecoderin/fast-ui-angular/forms";
import { keyboardFocus } from "../../keyboard";

const PERMISSION_ITEMS: readonly TransferListItem[] = [
  { id: "read", label: "Read" },
  { id: "write", label: "Write" },
  { id: "delete", label: "Delete" },
];

const PERMISSION_LABELS: TransferListLabels = {
  available: "Available",
  chosen: "Selected",
  moveToChosen: "Add selected",
  moveToAvailable: "Remove selected",
  moveAllToChosen: "Add all",
  moveAllToAvailable: "Remove all",
  searchPlaceholder: "Filter...",
  count: (ticked: number, total: number) => `${ticked}/${total}`,
};

@Component({
  selector: "sb-form-transfer-list-host",
  imports: [ReactiveFormsModule, FastFormTransferListFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-xl flex-col gap-3">
      <fast-form-transfer-list-field
        [control]="control"
        [label]="label()"
        [hideLabel]="hideLabel()"
        [hint]="hint()"
        [successMessage]="successMessage()"
        [items]="items()"
        [searchable]="searchable()"
        [labels]="labels()"
        [required]="required()"
        [disabled]="disabled()"
      />
      <code class="text-caption text-fg-secondary">value: {{ valueText() }}</code>
    </div>
  `,
})
class FormTransferListHostComponent {
  readonly label = input<string | undefined>("Permissions");
  readonly hideLabel = input<boolean>(false);
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly items = input<readonly TransferListItem[]>(PERMISSION_ITEMS);
  readonly searchable = input<boolean>(false);
  readonly labels = input<TransferListLabels>(PERMISSION_LABELS);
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

const meta: Meta<FastFormTransferListFieldComponent> = {
  title: "Patterns/Form fields/FormTransferListField",
  component: FastFormTransferListFieldComponent,
  decorators: [
    moduleMetadata({
      imports: [ReactiveFormsModule, FastFormTransferListFieldComponent, FormTransferListHostComponent],
    }),
  ],
  args: {
    label: "Permissions",
    hideLabel: false,
    hint: undefined,
    successMessage: undefined,
    items: PERMISSION_ITEMS,
    searchable: false,
    labels: PERMISSION_LABELS,
    required: false,
    disabled: false,
    errorMessage: undefined,
  },
  argTypes: {
    errorMessage: {
      control: "text",
      description: "Validation error message applied to the bound Angular `FormControl`.",
    },
  },
  parameters: { controls: { exclude: ["control", "formatError"] } },
  render: (args) => ({
    props: args,
    template: `
      <sb-form-transfer-list-host
        [label]="label"
        [hideLabel]="hideLabel"
        [hint]="hint"
        [successMessage]="successMessage"
        [items]="items"
        [searchable]="searchable"
        [labels]="labels"
        [required]="required"
        [disabled]="disabled"
        [errorMessage]="errorMessage"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastFormTransferListFieldComponent>;

/** Dual-list shuttle bound to `FormControl<string[]>`: chosen item IDs are stored in insertion order. */
export const Playground: Story = {};

/** Helper copy shown beneath the transfer list. */
export const WithHint: Story = {
  args: { hint: "Move permissions into Selected to grant access to this role.", required: true },
};

/** Enables inline filter inputs at the top of both the Available and Selected lists. */
export const Searchable: Story = {
  args: { searchable: true },
};

/** The error message describes the transfer list group and announces as an alert; the label turns red. */
export const Invalid: Story = {
  args: { required: true, hint: "At least one.", errorMessage: "Choose at least one permission" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Choose at least one permission");
    await expect(canvas.getByRole("group", { name: /Permissions/ })).toHaveAccessibleDescription(
      /Choose at least one permission/,
    );
  },
};

/** Green confirmation message shown once role permissions pass validation. */
export const WithSuccess: Story = {
  args: { successMessage: "Role permissions validated" },
};

/** Disabled state locks all row checkboxes and transfer action buttons. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Tab moves across row checkboxes and transfer action buttons; Space or Enter toggles row ticks and triggers transfers. */
export const Keyboard: Story = {
  ...keyboardFocus('[role="checkbox"]'),
};

/** Ticking an item and clicking Add selected appends its `id` to the `FormControl<string[]>`; Remove selected moves it back. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("checkbox", { name: "Write" }));
    await userEvent.click(canvas.getByRole("button", { name: "Add selected" }));
    await expect(canvas.getByText('value: ["write"]')).toBeVisible();

    await userEvent.click(canvas.getByRole("checkbox", { name: "Write" }));
    await userEvent.click(canvas.getByRole("button", { name: "Remove selected" }));
    await expect(canvas.getByText("value: []")).toBeVisible();
  },
};
