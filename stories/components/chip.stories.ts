import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { Sparkles, Tag } from "lucide";
import { expect, userEvent, within } from "storybook/test";
import { FastChipComponent, FastChipGroupComponent, type ChipGroupItem } from "@primecoderin/fast-ui-angular";
import { keyboardFocus, readingKeys } from "../keyboard";

const STATUSES: readonly ChipGroupItem[] = [
  { value: "open", label: "Open" },
  { value: "pending", label: "Pending" },
  { value: "paid", label: "Paid" },
  { value: "archived", label: "Archived", disabled: true },
];

const TAGGED_ITEMS: readonly ChipGroupItem[] = [
  { value: "featured", label: "Featured", icon: Sparkles },
  { value: "sale", label: "On sale", icon: Tag },
  { value: "new", label: "New" },
];

@Component({
  selector: "sb-chip-removable-demo",
  imports: [FastChipComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-wrap items-center gap-2">
      @for (item of items(); track item) {
        <fast-chip [checked]="true" [removable]="true" [removeLabel]="'Remove ' + item" (removed)="remove(item)">
          {{ item }}
        </fast-chip>
      }
      @if (items().length === 0) {
        <span class="text-caption text-fg-secondary">All filters removed</span>
      }
    </div>
  `,
})
class RemovableChipsDemoComponent {
  protected readonly items = signal<string[]>(["WCAG AA", "RTL Ready", "Zoneless"]);

  protected remove(target: string): void {
    this.items.update((list) => list.filter((entry) => entry !== target));
  }
}

const meta: Meta<FastChipGroupComponent> = {
  title: "Components/Chip",
  component: FastChipGroupComponent,
  decorators: [
    moduleMetadata({
      imports: [FastChipComponent, FastChipGroupComponent, RemovableChipsDemoComponent],
    }),
  ],
  args: {
    items: STATUSES,
    value: ["open"],
    multiple: true,
    size: "medium",
    showCheck: true,
    disabled: false,
    ariaLabel: "Filter by status",
  },
  argTypes: {
    size: { control: "select", options: ["small", "medium"] },
    multiple: { control: "boolean" },
    showCheck: { control: "boolean" },
    disabled: { control: "boolean" },
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <fast-chip-group
        [items]="items"
        [value]="value"
        [multiple]="multiple"
        [size]="size"
        [showCheck]="showCheck"
        [disabled]="disabled"
        [aria-label]="ariaLabelText"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastChipGroupComponent>;

/** Multi-select filter pills supporting keyboard arrow navigation and disabled items. */
export const Playground: Story = {};

/** Single-choice mode: selecting one chip releases the previous one. */
export const SingleChoice: Story = {
  args: { multiple: false, value: ["open"] },
};

/** Small chips and custom icons, shown both standalone (`FastChipComponent`) and in a group. */
export const SmallAndIcons: Story = {
  render: () => ({
    props: { sparklesIcon: Sparkles, items: TAGGED_ITEMS, initialTags: ["featured"] },
    template: `
      <div class="flex flex-col items-start gap-4">
        <fast-chip [checked]="true" size="small" [icon]="sparklesIcon">Featured only</fast-chip>
        <fast-chip-group
          size="small"
          [multiple]="true"
          aria-label="Tags"
          [value]="initialTags"
          [items]="items"
        />
      </div>
    `,
  }),
};

/** Removable filter pills expose a dedicated clear button with an accessible `removeLabel`. */
export const Removable: Story = {
  render: () => ({
    template: `<sb-chip-removable-demo />`,
  }),
};

/** Arrow keys move between chips; Space or Enter toggles the focused pill. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** Verifies standalone `FastChipComponent` toggling and `FastChipGroupComponent` multi-select and arrow navigation. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: () => ({
    props: { statuses: STATUSES, initial: ["open"] },
    template: `
      <div class="flex flex-col items-start gap-4">
        <fast-chip [checked]="false">Active only</fast-chip>
        <fast-chip-group
          [items]="statuses"
          [value]="initial"
          [multiple]="true"
          aria-label="Invoice statuses"
        />
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const soloBtn = canvas.getByRole("button", { name: "Active only" });
    await expect(soloBtn).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(soloBtn);
    await expect(soloBtn).toHaveAttribute("aria-pressed", "true");

    const group = canvas.getByRole("group", { name: "Invoice statuses" });
    const openBtn = within(group).getByRole("button", { name: "Open" });
    const pendingBtn = within(group).getByRole("button", { name: "Pending" });
    await expect(openBtn).toHaveAttribute("aria-pressed", "true");

    openBtn.focus();
    await userEvent.keyboard(readingKeys().next);
    await expect(pendingBtn).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(pendingBtn).toHaveAttribute("aria-pressed", "true");
    await expect(openBtn).toHaveAttribute("aria-pressed", "true");
  },
};
