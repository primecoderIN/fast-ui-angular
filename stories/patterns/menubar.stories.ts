import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import {
  FastMenubarComponent,
  FastMenubarMenuComponent,
  FastMenuCheckboxItemComponent,
  FastMenuItemComponent,
  FastMenuSeparatorComponent,
} from "@primecoderin/fast-ui-angular";
import { keyboardFocus, readingKeys } from "../keyboard";

@Component({
  selector: "sb-menubar-demo",
  imports: [
    FastMenubarComponent,
    FastMenubarMenuComponent,
    FastMenuItemComponent,
    FastMenuSeparatorComponent,
    FastMenuCheckboxItemComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col items-start gap-3 pb-44">
      <fast-menubar aria-label="Application">
        <fast-menubar-menu label="File">
          <fast-menu-item shortcut="⌘N" (selected)="lastAction.set('New')">New</fast-menu-item>
          <fast-menu-item shortcut="⌘O" (selected)="lastAction.set('Open')">Open</fast-menu-item>
          <fast-menu-separator />
          <fast-menu-item shortcut="⌘W" (selected)="lastAction.set('Close')">Close</fast-menu-item>
        </fast-menubar-menu>
        <fast-menubar-menu label="Edit">
          <fast-menu-item shortcut="⌘Z" (selected)="lastAction.set('Undo')">Undo</fast-menu-item>
          <fast-menu-item shortcut="⇧⌘Z" (selected)="lastAction.set('Redo')">Redo</fast-menu-item>
        </fast-menubar-menu>
        <fast-menubar-menu label="View">
          <fast-menu-item (selected)="lastAction.set('Zoom in')">Zoom in</fast-menu-item>
          <fast-menu-item (selected)="lastAction.set('Zoom out')">Zoom out</fast-menu-item>
          <fast-menu-separator />
          <fast-menu-checkbox-item [(checked)]="showGrid">Show grid</fast-menu-checkbox-item>
        </fast-menubar-menu>
      </fast-menubar>
      <code class="text-caption text-fg-secondary">last action: {{ lastAction() }}</code>
    </div>
  `,
})
class MenubarDemo {
  readonly lastAction = signal("none");
  readonly showGrid = signal(true);
}

const meta: Meta<FastMenubarComponent> = {
  title: "Patterns/Menubar",
  component: FastMenubarComponent,
  decorators: [
    moduleMetadata({
      imports: [
        FastMenubarComponent,
        FastMenubarMenuComponent,
        FastMenuItemComponent,
        FastMenuSeparatorComponent,
        FastMenuCheckboxItemComponent,
        MenubarDemo,
      ],
    }),
  ],
  render: () => ({ template: `<sb-menubar-demo />` }),
};

export default meta;
type Story = StoryObj<FastMenubarComponent>;

/** Desktop-style horizontal menu bar coordinating sibling menus, keyboard shortcuts, separators, and checkbox items. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("menubar", { name: "Application" })).toBeVisible();
    await expect(canvas.getAllByRole("menuitem")).toHaveLength(3);
  },
};

/** Tab enters the menubar at its first menu (single roving tab stop); ArrowLeft/ArrowRight switch menus and ArrowDown/Enter open one. */
export const Keyboard: Story = {
  ...keyboardFocus('[role="menuitem"]'),
};

/** Verifies roving focus across top-level triggers with reading-order arrow keys. */
export const KeyboardInteractions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const file = canvas.getByRole("menuitem", { name: "File" });
    file.focus();
    await expect(file).toHaveFocus();
    await userEvent.keyboard(readingKeys().next);
    await expect(canvas.getByRole("menuitem", { name: "Edit" })).toHaveFocus();
  },
};

/** Clicking opens a menu, selecting an item emits `selected` and closes it, and arrowing while open switches straight to the adjacent menu. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("menuitem", { name: "File" }));
    const fileMenu = await screen.findByRole("menu");
    await expect(within(fileMenu).getAllByRole("menuitem")).toHaveLength(3);

    await userEvent.click(within(fileMenu).getByRole("menuitem", { name: /New/ }));
    await expect(canvas.getByText("last action: New")).toBeVisible();
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());

    await userEvent.click(canvas.getByRole("menuitem", { name: "Edit" }));
    await screen.findByRole("menu");
    await userEvent.keyboard(readingKeys().next);
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "Zoom in" })).toBeVisible());
  },
};
