import { ChangeDetectionStrategy, Component, input, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { File as FileIcon, Folder } from "lucide";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { FastTreeViewComponent, type TreeViewItem } from "@primecoderin/fast-ui-angular";
import { keyboardFocus, readingKeys } from "../keyboard";

const ITEMS: readonly TreeViewItem[] = [
  {
    id: "src",
    label: "src",
    icon: Folder,
    children: [
      {
        id: "components",
        label: "components",
        icon: Folder,
        children: [
          { id: "button", label: "Button.ts", icon: FileIcon },
          { id: "tabs", label: "Tabs.ts", icon: FileIcon },
        ],
      },
      { id: "index", label: "index.ts", icon: FileIcon },
    ],
  },
  {
    id: "docs",
    label: "docs",
    icon: Folder,
    children: [{ id: "intro", label: "intro.md", icon: FileIcon }],
  },
  { id: "readme", label: "README.md", icon: FileIcon },
  { id: "secret", label: "secret.txt", icon: FileIcon, disabled: true },
];

const DISABLED_BRANCH_ITEMS: readonly TreeViewItem[] = [
  {
    id: "archive",
    label: "archive",
    icon: Folder,
    disabled: true,
    children: [{ id: "old", label: "old.md", icon: FileIcon }],
  },
  { id: "notes", label: "notes.md", icon: FileIcon },
];

const pauseTypeAhead = () =>
  new Promise((resolve) => {
    setTimeout(resolve, 600);
  });

@Component({
  selector: "sb-tree-view-interactive-demo",
  imports: [FastTreeViewComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex w-72 flex-col gap-3">
      <fast-tree-view
        aria-label="Files"
        [items]="items()"
        [selectedId]="selected()"
        (selectedIdChange)="selected.set($event)"
        [(expandedIds)]="expanded"
      />
      <code class="text-caption text-fg-secondary">selected: {{ selectedLabel() }}</code>
    </div>
  `,
})
class TreeViewInteractiveDemo {
  readonly items = input<readonly TreeViewItem[]>(ITEMS);
  readonly selected = signal("");
  readonly expanded = signal<string[]>([]);
  selectedLabel(): string {
    return JSON.stringify(this.selected() || null);
  }
}

const meta: Meta<FastTreeViewComponent> = {
  title: "Patterns/TreeView",
  component: FastTreeViewComponent,
  decorators: [moduleMetadata({ imports: [FastTreeViewComponent] })],
  args: {
    ariaLabel: "Files",
    items: ITEMS,
    selectedId: "",
    expandedIds: [],
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <div class="flex w-72 flex-col gap-3">
        <fast-tree-view
          [aria-label]="ariaLabelText"
          [items]="items"
          [(selectedId)]="selectedId"
          [(expandedIds)]="expandedIds"
        />
        <code class="text-caption text-fg-secondary">selected: {{ selectedId || "null" }}</code>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastTreeViewComponent>;

/** Full WAI-ARIA tree view (`role="tree"`, `role="treeitem"`) with icons, nested groups, and disabled rows. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("tree", { name: "Files" })).toBeVisible();
    await expect(canvas.getAllByRole("treeitem")).toHaveLength(4);
    await expect(canvas.getByRole("treeitem", { name: /src/ })).toHaveAttribute("aria-expanded", "false");
  },
};

/** `expandedIds` starts nested branches open; each tree item reports `aria-level`, `aria-posinset`, and `aria-setsize`. */
export const Expanded: Story = {
  args: { expandedIds: ["src", "components"], selectedId: "tabs" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("treeitem")).toHaveLength(8);
    const tabs = canvas.getByRole("treeitem", { name: /Tabs\.ts/ });
    await expect(tabs).toHaveAttribute("aria-level", "3");
    await expect(tabs).toHaveAttribute("aria-posinset", "2");
    await expect(tabs).toHaveAttribute("aria-setsize", "2");
    await expect(tabs).toHaveAttribute("aria-selected", "true");
  },
};

/** Single Tab stop with roving focus: ArrowUp/ArrowDown move rows, reading-order end/start keys expand/collapse branches, Home/End jump, and printable keys type-ahead. */
export const Keyboard: Story = {
  ...keyboardFocus('[role="treeitem"]'),
};

/** Verifies full WAI-ARIA keyboard traversal: expanding/collapsing branches, Home/End, Enter selection, and 500ms type-ahead. */
export const KeyboardInteractions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [TreeViewInteractiveDemo] })],
  render: () => ({ template: `<sb-tree-view-interactive-demo />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const { next, previous } = readingKeys();
    const src = canvas.getByRole("treeitem", { name: /^src/ });
    src.focus();
    await expect(src).toHaveFocus();

    await userEvent.keyboard(next);
    await expect(src).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard(next);
    await waitFor(() => expect(canvas.getByRole("treeitem", { name: /^components/ })).toHaveFocus());

    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(canvas.getByRole("treeitem", { name: /index\.ts/ })).toHaveFocus());

    await userEvent.keyboard(previous);
    await waitFor(() => expect(src).toHaveFocus());
    await userEvent.keyboard(previous);
    await expect(src).toHaveAttribute("aria-expanded", "false");

    await userEvent.keyboard("{End}");
    await waitFor(() => expect(canvas.getByRole("treeitem", { name: /secret\.txt/ })).toHaveFocus());

    await userEvent.keyboard("{Home}");
    await waitFor(() => expect(src).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(canvas.getByRole("treeitem", { name: /^docs/ })).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(canvas.getByRole("treeitem", { name: /README\.md/ })).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText('selected: "readme"')).toBeVisible();

    await userEvent.keyboard("d");
    await waitFor(() => expect(canvas.getByRole("treeitem", { name: /^docs/ })).toHaveFocus());
    await pauseTypeAhead();
    await userEvent.keyboard("s");
    await waitFor(() => expect(src).toHaveFocus());
    await pauseTypeAhead();
    await userEvent.keyboard("re");
    await waitFor(() => expect(canvas.getByRole("treeitem", { name: /README\.md/ })).toHaveFocus());
  },
};

/** Disabled branches remain focusable for discoverability, while clicks, Enter, Space, and expand arrows leave them closed. */
export const DisabledBranchInteractions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [TreeViewInteractiveDemo] })],
  render: () => ({
    props: { items: DISABLED_BRANCH_ITEMS },
    template: `<sb-tree-view-interactive-demo [items]="items" />`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const archive = canvas.getByRole("treeitem", { name: /^archive/ });
    await userEvent.click(archive);
    await expect(archive).toHaveAttribute("aria-expanded", "false");

    archive.focus();
    await userEvent.keyboard("{Enter}");
    await expect(archive).toHaveAttribute("aria-expanded", "false");
    await userEvent.keyboard(" ");
    await expect(archive).toHaveAttribute("aria-expanded", "false");
    await userEvent.keyboard(readingKeys().next);
    await expect(archive).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.getByText("selected: null")).toBeVisible();
  },
};

/** Clicking toggles branch expansion and selects items, while disabled leaves ignore clicks. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [TreeViewInteractiveDemo] })],
  render: () => ({ template: `<sb-tree-view-interactive-demo />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("treeitem", { name: /^docs/ }));
    await expect(canvas.getByRole("treeitem", { name: /^docs/ })).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByText('selected: "docs"')).toBeVisible();

    await userEvent.click(canvas.getByRole("treeitem", { name: /intro\.md/ }));
    await expect(canvas.getByText('selected: "intro"')).toBeVisible();

    await userEvent.click(canvas.getByRole("treeitem", { name: /secret\.txt/ }));
    await expect(canvas.getByText('selected: "intro"')).toBeVisible();

    await userEvent.click(canvas.getByRole("treeitem", { name: /^docs/ }));
    await expect(canvas.queryByRole("treeitem", { name: /intro\.md/ })).not.toBeInTheDocument();
  },
};
