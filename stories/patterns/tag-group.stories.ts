import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, waitFor, within } from "storybook/test";
import {
  FastButtonComponent,
  FastTagGroupComponent,
  type TagGroupItem,
  type TagGroupLabels,
} from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

const FILTERS: readonly TagGroupItem[] = [
  { id: "status", label: "Status: Active", tone: "success" },
  { id: "owner", label: "Owner: Jane Doe", tone: "info" },
  { id: "created", label: "Created: this month", tone: "neutral" },
];

const OVERFLOW_ITEMS: readonly TagGroupItem[] = [
  { id: "1", label: "Angular 22", tone: "brand" },
  { id: "2", label: "Zoneless", tone: "success" },
  { id: "3", label: "WCAG AA", tone: "info" },
  { id: "4", label: "RTL", tone: "reserved" },
  { id: "5", label: "SSR", tone: "neutral" },
  { id: "6", label: "CDK", tone: "neutral" },
];

const FILTER_LABELS: TagGroupLabels = {
  remove: (label: string) => `Remove filter ${label}`,
  clearAll: "Clear all",
};

@Component({
  selector: "sb-tag-group-demo",
  imports: [FastButtonComponent, FastTagGroupComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col items-start gap-3">
      <fast-tag-group
        aria-label="Active filters"
        [items]="items()"
        [removable]="true"
        [labels]="labels"
        (itemRemove)="remove($event)"
        (clearAll)="clear()"
      />
      @if (items().length === 0) {
        <fast-button variant="secondary" size="small" (clicked)="reset()">Restore filters</fast-button>
      }
      <code class="text-caption text-fg-secondary">last removed: {{ lastRemoved() }}</code>
    </div>
  `,
})
class TagGroupDemo {
  readonly labels = FILTER_LABELS;
  readonly items = signal<readonly TagGroupItem[]>(FILTERS);
  readonly lastRemoved = signal("none");

  remove(id: string): void {
    this.lastRemoved.set(id);
    this.items.update((list) => list.filter((item) => item.id !== id));
  }

  clear(): void {
    this.lastRemoved.set("all");
    this.items.set([]);
  }

  reset(): void {
    this.items.set(FILTERS);
    this.lastRemoved.set("none");
  }
}

const meta: Meta<FastTagGroupComponent> = {
  title: "Patterns/TagGroup",
  component: FastTagGroupComponent,
  decorators: [moduleMetadata({ imports: [FastTagGroupComponent] })],
  args: {
    ariaLabel: "Active filters",
    items: FILTERS,
    removable: true,
    size: "medium",
    labels: FILTER_LABELS,
  },
  argTypes: {
    size: { control: "select", options: ["small", "medium"] },
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <fast-tag-group
        [items]="items"
        [maxVisible]="maxVisible"
        [size]="size"
        [removable]="removable"
        [labels]="labels"
        [aria-label]="ariaLabelText"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastTagGroupComponent>;

/** Removable filter tags inside a semantic `<ul>` with an optional Clear All action. */
export const Playground: Story = {
  decorators: [moduleMetadata({ imports: [TagGroupDemo] })],
  render: () => ({ template: `<sb-tag-group-demo />` }),
};

/** `maxVisible` truncates long collections into a single `+N` overflow tag. */
export const WithOverflow: Story = {
  args: {
    ariaLabel: "Package highlights",
    items: OVERFLOW_ITEMS,
    maxVisible: 4,
    removable: false,
    labels: { overflow: (count: number) => `+${count} more` },
  },
};

/** Without `labels.clearAll`, only the removable tag pills render. */
export const WithoutClearAll: Story = {
  args: {
    labels: { remove: (label: string) => `Remove filter ${label}` },
  },
};

/** Compact `small` size for dense table toolbars and card footers. */
export const Small: Story = {
  args: { size: "small" },
};

/** Tab moves through each tag's remove button and onto Clear All; Enter or Space removes the tag and keeps focus in the list. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** Verifies removing individual tags, keyboard focus moving to the surviving sibling button, and Clear All unmounting the list. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [TagGroupDemo] })],
  render: () => ({ template: `<sb-tag-group-demo />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("list", { name: "Active filters" })).toBeVisible();
    await expect(canvas.getAllByRole("listitem")).toHaveLength(4);

    const removeOwner = canvas.getByRole("button", { name: "Remove filter Owner: Jane Doe" });
    removeOwner.focus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText("last removed: owner")).toBeVisible();
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Remove filter Created: this month" })).toHaveFocus(),
    );

    await userEvent.click(canvas.getByRole("button", { name: "Clear all" }));
    await expect(canvas.getByText("last removed: all")).toBeVisible();
    await expect(canvas.queryByRole("list")).not.toBeInTheDocument();
  },
};
