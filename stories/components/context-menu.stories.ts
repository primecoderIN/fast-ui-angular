import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { Copy, Pencil, Trash2 } from "lucide";
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test";
import {
  FastContextMenuComponent,
  FastMenuItemComponent,
  FastMenuSeparatorComponent,
} from "@primecoderin/fast-ui-angular";
import { findOpenPopup } from "../popup";

const onEdit = fn().mockName("Edit");
const onCopy = fn().mockName("Copy");
const onDelete = fn().mockName("Delete");

const meta: Meta<FastContextMenuComponent> = {
  title: "Components/ContextMenu",
  component: FastContextMenuComponent,
  decorators: [
    moduleMetadata({
      imports: [FastContextMenuComponent, FastMenuItemComponent, FastMenuSeparatorComponent],
    }),
  ],
  args: { ariaLabel: "Project card" },
  render: ({ ariaLabel, ...rest }) => ({
    props: {
      ...rest,
      ariaLabelText: ariaLabel,
      pencilIcon: Pencil,
      copyIcon: Copy,
      trashIcon: Trash2,
      onEdit,
      onCopy,
      onDelete,
    },
    template: `
      <div class="pb-60">
        <fast-context-menu [aria-label]="ariaLabelText">
          <div class="flex h-32 w-72 items-center justify-center rounded-md border border-dashed border-line-strong bg-surface text-body-sm text-fg-secondary">
            Right-click here
          </div>
          <div slot="menu">
            <fast-menu-item [icon]="pencilIcon" (selected)="onEdit()">Edit</fast-menu-item>
            <fast-menu-item [icon]="copyIcon" (selected)="onCopy()">Copy link</fast-menu-item>
            <fast-menu-separator />
            <fast-menu-item [icon]="trashIcon" tone="danger" (selected)="onDelete()">Delete</fast-menu-item>
          </div>
        </fast-context-menu>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastContextMenuComponent>;

/** With an `aria-label` the trigger region is a named `role="group"` tab stop ready for right-click or `Shift+F10`. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("group", { name: "Project card" })).toHaveAttribute("tabindex", "0");
  },
};

/**
 * Tab focuses the trigger region. Pressing `Shift+F10` (or the ContextMenu key) opens the menu and moves
 * focus to the first item; Arrow keys move between items, and Escape closes the menu and restores focus.
 */
export const Keyboard: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const area = canvas.getByRole("group", { name: "Project card" });
    await userEvent.tab();
    await expect(area).toHaveFocus();

    await userEvent.keyboard("{Shift>}{F10}{/Shift}");
    const menu = await findOpenPopup("menu");
    await waitFor(() => expect(within(menu).getByRole("menuitem", { name: "Edit" })).toHaveFocus());

    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(within(menu).getByRole("menuitem", { name: "Copy link" })).toHaveFocus());

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
    await waitFor(() => expect(area).toHaveFocus());
  },
};

/**
 * A right-click opens the menu clamped inside the viewport at the pointer. Selecting an item emits
 * `selected` and closes the menu; pressing Escape dismisses it.
 */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    onCopy.mockClear();
    const canvas = within(canvasElement);
    const area = canvas.getByText("Right-click here");

    await userEvent.pointer({ keys: "[MouseRight]", target: area });
    const menu = await findOpenPopup("menu");
    await expect(within(menu).getAllByRole("menuitem")).toHaveLength(3);

    await userEvent.click(within(menu).getByRole("menuitem", { name: "Copy link" }));
    await expect(onCopy).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());

    await userEvent.pointer({ keys: "[MouseRight]", target: area });
    await findOpenPopup("menu");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
  },
};
