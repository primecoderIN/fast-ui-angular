import { ChangeDetectionStrategy, Component, input, linkedSignal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FileText } from "lucide";
import { expect, userEvent, within } from "storybook/test";
import { FastListComponent, type ListItem } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

const ITEMS: readonly ListItem[] = [
  { id: "ada", primary: "Ada Lovelace", secondary: "ada@example.com", icon: FileText },
  { id: "grace", primary: "Grace Hopper", secondary: "grace@example.com", icon: FileText },
  { id: "alan", primary: "Alan Turing", secondary: "alan@example.com", icon: FileText, disabled: true },
];

const TRAILING_ITEMS: readonly ListItem[] = [
  { id: "ada", primary: "Ada Lovelace", secondary: "ada@example.com", icon: FileText, trailing: "Admin" },
  { id: "grace", primary: "Grace Hopper", secondary: "grace@example.com", icon: FileText, trailing: "Maintainer" },
  { id: "alan", primary: "Alan Turing", secondary: "alan@example.com", icon: FileText, trailing: "Viewer" },
];

const LINK_ITEMS: readonly ListItem[] = [
  { id: "ada", primary: "Ada Lovelace", secondary: "ada@example.com", icon: FileText, href: "#ada" },
  { id: "grace", primary: "Grace Hopper", secondary: "grace@example.com", icon: FileText, href: "#grace" },
  { id: "alan", primary: "Alan Turing", secondary: "alan@example.com", icon: FileText, href: "#alan" },
];

@Component({
  selector: "sb-list-host",
  imports: [FastListComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-100 flex-col gap-3">
      <fast-list
        [items]="items()"
        [selection]="selection()"
        [divided]="divided()"
        [dense]="dense()"
        [(value)]="value"
        [(selectedId)]="selectedId"
        aria-label="People"
      />
      @if (selection() !== "none") {
        <code class="text-caption text-fg-secondary">value: {{ formattedValue() }}</code>
      }
    </div>
  `,
})
class ListStoryHostComponent {
  readonly items = input<readonly ListItem[]>(ITEMS);
  readonly selection = input<"none" | "single" | "multiple">("none");
  readonly divided = input<boolean>(true);
  readonly dense = input<boolean>(false);
  readonly initialValue = input<string[]>([]);

  protected readonly value = linkedSignal<string[]>(() => [...this.initialValue()]);
  protected readonly selectedId = linkedSignal<string | null>(() => this.initialValue()[0] ?? null);

  protected formattedValue(): string {
    return JSON.stringify(this.value());
  }
}

const meta: Meta<FastListComponent> = {
  title: "Patterns/List",
  component: FastListComponent,
  decorators: [moduleMetadata({ imports: [FastListComponent, ListStoryHostComponent] })],
  args: {
    items: ITEMS,
    selection: "none",
    divided: true,
    dense: false,
    value: [],
  },
  argTypes: {
    selection: { control: "select", options: ["none", "single", "multiple"] },
  },
  render: (args) => ({
    props: args,
    template: `
      <sb-list-host
        [items]="items"
        [selection]="selection ?? 'none'"
        [divided]="divided"
        [dense]="dense"
        [initialValue]="value"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastListComponent>;

/** Semantic `<ul>` displaying primary labels, secondary captions, and leading icons. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("list", { name: "People" })).toBeVisible();
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
  },
};

/** Trailing metadata aligns cleanly to the end edge of every list row. */
export const WithTrailing: Story = {
  args: { items: TRAILING_ITEMS },
};

/** Rows providing `href` render semantic `<a>` navigation links across the full row surface. */
export const Links: Story = {
  args: { items: LINK_ITEMS, selection: "none" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("link", { name: /Ada Lovelace/ })).toHaveAttribute("href", "#ada");
  },
};

/** `selection="multiple"` renders accessible checkbox rows that toggle IDs in `[(value)]` while keeping disabled items locked. */
export const MultipleSelection: Story = {
  args: { selection: "multiple", value: ["ada"] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("checkbox", { name: "Ada Lovelace" })).toBeChecked();
    await userEvent.click(canvas.getByRole("checkbox", { name: "Grace Hopper" }));
    await expect(canvas.getByText('value: ["ada","grace"]')).toBeVisible();
    await userEvent.click(canvas.getByRole("checkbox", { name: "Ada Lovelace" }));
    await expect(canvas.getByText('value: ["grace"]')).toBeVisible();
    await expect(canvas.getByRole("checkbox", { name: "Alan Turing" })).toBeDisabled();
  },
};

/** `selection="single"` uses a semantic `role="radiogroup"` with roving tabindex and ArrowUp/ArrowDown selection. */
export const SingleSelection: Story = {
  args: { selection: "single", value: ["ada"] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("radiogroup", { name: "People" })).toBeVisible();
    await expect(canvas.getByRole("radio", { name: /Ada Lovelace/ })).toBeChecked();
    await userEvent.click(canvas.getByRole("radio", { name: /Grace Hopper/ }));
    await expect(canvas.getByText('value: ["grace"]')).toBeVisible();
    await expect(canvas.getByRole("radio", { name: /Alan Turing/ })).toBeDisabled();
  },
};

/** `dense` tightens row height from 56px to 44px for compact sidebars and inspection lists. */
export const Dense: Story = {
  args: { dense: true },
};

/** `divided="false"` removes horizontal separators between rows. */
export const WithoutDividers: Story = {
  args: { divided: false },
};

/** In single-selection mode, Tab reaches the selected radio row and Arrow keys move and select (skipping disabled items). */
export const Keyboard: Story = {
  args: { selection: "single", value: ["ada"] },
  ...keyboardFocus('[role="radio"][aria-checked="true"]'),
};
