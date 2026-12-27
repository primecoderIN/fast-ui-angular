import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, within } from "storybook/test";
import {
  FastTransferListComponent,
  type TransferListItem,
  type TransferListLabels,
} from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

const LABELS: TransferListLabels = {
  available: "Available",
  chosen: "Selected",
  moveToChosen: "Add selected",
  moveToAvailable: "Remove selected",
  moveAllToChosen: "Add all",
  moveAllToAvailable: "Remove all",
  count: (ticked: number, total: number) => `${String(ticked)}/${String(total)}`,
};

const ITEMS: readonly TransferListItem[] = [
  { id: "read", label: "Read" },
  { id: "write", label: "Write" },
  { id: "delete", label: "Delete" },
  { id: "invite", label: "Invite people" },
  { id: "billing", label: "Billing", disabled: true },
];

@Component({
  selector: "sb-transfer-list-interactive-demo",
  imports: [FastTransferListComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-140 flex-col gap-3">
      <fast-transfer-list
        [items]="items"
        [value]="value()"
        (valueChange)="value.set($event)"
        [labels]="labels"
        [listHeight]="160"
        aria-label="Permissions"
      />
      <code class="text-caption text-fg-secondary">value: {{ valueJson() }}</code>
    </div>
  `,
})
class TransferListInteractiveDemo {
  readonly items = ITEMS;
  readonly labels = LABELS;
  readonly value = signal<string[]>(["read"]);
  valueJson(): string {
    return JSON.stringify(this.value());
  }
}

const meta: Meta<FastTransferListComponent> = {
  title: "Patterns/TransferList",
  component: FastTransferListComponent,
  decorators: [moduleMetadata({ imports: [FastTransferListComponent] })],
  args: {
    items: ITEMS,
    value: ["read"],
    labels: LABELS,
    ariaLabel: "Permissions",
    listHeight: 160,
    searchable: false,
    disabled: false,
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <div class="flex max-w-140 flex-col gap-3">
        <fast-transfer-list
          [items]="items"
          [(value)]="value"
          [labels]="labels"
          [listHeight]="listHeight"
          [searchable]="searchable"
          [disabled]="disabled"
          [aria-label]="ariaLabelText"
        />
        <code class="text-caption text-fg-secondary">value: {{ value.join(", ") || "(empty)" }}</code>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastTransferListComponent>;

/** Dual-list shuttle transferring items between Available and Selected fieldsets while preserving chosen order. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("group", { name: "Permissions" })).toBeVisible();
    await expect(canvas.getByRole("group", { name: "Available" })).toBeVisible();
    await expect(canvas.getByRole("group", { name: "Selected" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Add selected" })).toBeDisabled();
  },
};

/** Built-in search boxes (`searchable: true`) filter Available and Selected columns independently. */
export const Searchable: Story = {
  args: { searchable: true, value: ["read", "invite"] },
};

/** Empty selection starts with every movable item in the Available column. */
export const Empty: Story = {
  args: { value: [] },
};

/** Disabled transfer list locks all checkboxes and transfer buttons. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Item IDs containing spaces still link cleanly to their visible row labels via generated IDs. */
export const SpacedIds: Story = {
  args: {
    items: [
      { id: "can read", label: "Read files" },
      { id: "can write", label: "Write files" },
    ],
    value: ["can write"],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("checkbox", { name: "Read files" })).toBeInTheDocument();
    await expect(canvas.getByRole("checkbox", { name: "Write files" })).toBeInTheDocument();
  },
};

/** Each enabled checkbox and shuttle button is a Tab stop; Space toggles an item and Enter transfers ticked rows. */
export const Keyboard: Story = {
  ...keyboardFocus('[role="checkbox"]'),
};

/** Verifies full keyboard tabbing, Space ticking, skipping disabled rows, and Enter transfer. */
export const KeyboardInteractions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [TransferListInteractiveDemo] })],
  render: () => ({ template: `<sb-transfer-list-interactive-demo />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const writeBox = canvas.getByRole("checkbox", { name: "Write" });
    writeBox.focus();
    await expect(writeBox).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(writeBox).toBeChecked();

    await userEvent.tab();
    await userEvent.tab();
    await expect(canvas.getByRole("checkbox", { name: "Invite people" })).toHaveFocus();

    // Billing is disabled, so Tab lands on the first shuttle button.
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Add all" })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Add selected" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText('value: ["read","write"]')).toBeVisible();
  },
};

/** Clicking checkboxes and shuttle arrows transfers selected and all movable items while leaving disabled items behind. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [TransferListInteractiveDemo] })],
  render: () => ({ template: `<sb-transfer-list-interactive-demo />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("checkbox", { name: "Write" }));
    await userEvent.click(canvas.getByRole("checkbox", { name: "Delete" }));
    await userEvent.click(canvas.getByRole("button", { name: "Add selected" }));
    await expect(canvas.getByText('value: ["read","write","delete"]')).toBeVisible();

    await userEvent.click(canvas.getByRole("checkbox", { name: "Read" }));
    await userEvent.click(canvas.getByRole("button", { name: "Remove selected" }));
    await expect(canvas.getByText('value: ["write","delete"]')).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "Add all" }));
    await expect(canvas.getByText('value: ["write","delete","read","invite"]')).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "Remove all" }));
    await expect(canvas.getByText("value: []")).toBeVisible();
  },
};
