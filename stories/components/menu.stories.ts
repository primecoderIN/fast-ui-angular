import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { ArrowDownUp, Copy, Download, MoreHorizontal, Pencil, Trash2 } from "lucide";
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test";
import {
  FastButtonComponent,
  FastMenuCheckboxItemComponent,
  FastMenuComponent,
  FastMenuGroupComponent,
  FastMenuItemComponent,
  FastMenuLinkItemComponent,
  FastMenuRadioGroupComponent,
  FastMenuRadioItemComponent,
  FastMenuSeparatorComponent,
  FastMenuSubmenuComponent,
} from "@primecoderin/fast-ui-angular";
import { keyboardFocus, readingKeys } from "../keyboard";
import { findOpenPopup } from "../popup";

const onEdit = fn().mockName("Edit");
const onDuplicate = fn().mockName("Duplicate");
const onExport = fn().mockName("Export");
const onDelete = fn().mockName("Delete");

const SORTS: Record<string, string> = {
  name: "Name",
  date: "Date created",
  size: "Size",
};

@Component({
  selector: "sb-menu-radio-host",
  imports: [FastButtonComponent, FastMenuComponent, FastMenuRadioGroupComponent, FastMenuRadioItemComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fast-menu placement="bottom-start" aria-label="Sort menu">
      <fast-button slot="trigger" variant="secondary" [icon]="sortIcon">Sort: {{ sortLabel() }}</fast-button>
      <fast-menu-radio-group [value]="sort()" (valueChange)="sort.set($event)" aria-label="Sort by">
        <fast-menu-radio-item value="name">Name</fast-menu-radio-item>
        <fast-menu-radio-item value="date">Date created</fast-menu-radio-item>
        <fast-menu-radio-item value="size">Size</fast-menu-radio-item>
      </fast-menu-radio-group>
    </fast-menu>
  `,
})
class MenuRadioHostComponent {
  protected readonly sortIcon = ArrowDownUp;
  protected readonly sort = signal<string>("name");
  protected sortLabel(): string {
    return SORTS[this.sort()] ?? "Name";
  }
}

@Component({
  selector: "sb-menu-checkbox-host",
  imports: [
    FastButtonComponent,
    FastMenuCheckboxItemComponent,
    FastMenuComponent,
    FastMenuGroupComponent,
    FastMenuLinkItemComponent,
    FastMenuSeparatorComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fast-menu placement="bottom-end" aria-label="Row actions">
      <fast-button slot="trigger" variant="icon" aria-label="Row actions" [icon]="moreIcon" />
      <fast-menu-group label="View">
        <fast-menu-checkbox-item [(checked)]="showGrid">Show grid</fast-menu-checkbox-item>
        <fast-menu-checkbox-item [(checked)]="wordWrap">Word wrap</fast-menu-checkbox-item>
      </fast-menu-group>
      <fast-menu-separator />
      <fast-menu-link-item href="#settings">Settings</fast-menu-link-item>
    </fast-menu>
  `,
})
class MenuCheckboxHostComponent {
  protected readonly moreIcon = MoreHorizontal;
  protected readonly showGrid = signal(true);
  protected readonly wordWrap = signal(false);
}

const meta: Meta<FastMenuComponent> = {
  title: "Components/Menu",
  component: FastMenuComponent,
  decorators: [
    moduleMetadata({
      imports: [
        FastButtonComponent,
        FastMenuComponent,
        FastMenuItemComponent,
        FastMenuCheckboxItemComponent,
        FastMenuRadioGroupComponent,
        FastMenuRadioItemComponent,
        FastMenuGroupComponent,
        FastMenuSeparatorComponent,
        FastMenuSubmenuComponent,
        FastMenuLinkItemComponent,
        MenuRadioHostComponent,
        MenuCheckboxHostComponent,
      ],
    }),
  ],
  args: {
    placement: "bottom-end",
    size: "default",
    ariaLabel: "Row actions",
  },
  argTypes: {
    size: { control: "select", options: ["default", "large"] },
    placement: { control: "select", options: ["bottom-start", "bottom-end", "top-start", "top-end"] },
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: {
      ...rest,
      ariaLabelText: ariaLabel,
      moreIcon: MoreHorizontal,
      pencilIcon: Pencil,
      copyIcon: Copy,
      downloadIcon: Download,
      trashIcon: Trash2,
      onEdit,
      onDuplicate,
      onExport,
      onDelete,
    },
    template: `
      <fast-menu [placement]="placement" [size]="size" [aria-label]="ariaLabelText">
        <fast-button slot="trigger" variant="icon" aria-label="Row actions" [icon]="moreIcon" />
        <fast-menu-item [icon]="pencilIcon" (selected)="onEdit()">Edit</fast-menu-item>
        <fast-menu-item [icon]="copyIcon" shortcut="Ctrl+D" (selected)="onDuplicate()">Duplicate</fast-menu-item>
        <fast-menu-item [icon]="downloadIcon" [disabled]="true" (selected)="onExport()">Export</fast-menu-item>
        <fast-menu-separator />
        <fast-menu-item [icon]="trashIcon" tone="danger" (selected)="onDelete()">Delete</fast-menu-item>
      </fast-menu>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastMenuComponent>;

/** A row's actions: items with icons, a disabled entry, a separator, and the destructive action last in red. */
export const Playground: Story = {};

/** A mutually exclusive choice such as sort order: the chosen item is ticked and updates the trigger label. */
export const RadioChoices: Story = {
  render: () => ({
    template: `<sb-menu-radio-host />`,
  }),
};

/** The roomier menu presentation: 40px rows and 16px (`text-body-lg`) labels. */
export const Large: Story = {
  args: { size: "large", placement: "bottom-start" },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <fast-menu [placement]="placement" [size]="size" aria-label="Account">
        <fast-button slot="trigger" variant="secondary">Jane Doe</fast-button>
        <fast-menu-item>Profile</fast-menu-item>
        <fast-menu-item>Settings</fast-menu-item>
        <fast-menu-separator />
        <fast-menu-item>Sign out</fast-menu-item>
      </fast-menu>
    `,
  }),
};

/**
 * Enter, Space, or ArrowDown opens the menu on its first enabled item. Arrow keys move between items and wrap
 * around the ends, Enter activates the focused item, and Escape closes the menu and restores focus to the trigger.
 */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/**
 * Clicking an item emits `selected`, closes the menu, and restores focus; disabled items ignore clicks.
 * From the keyboard, Enter opens on the first item, ArrowUp/ArrowDown skip disabled items and wrap,
 * Enter runs the focused item, and Escape closes without invoking any action.
 */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    for (const handler of [onEdit, onDuplicate, onExport, onDelete]) handler.mockClear();
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Row actions" });

    await userEvent.click(trigger);
    const menu = await findOpenPopup("menu");
    const exportItem = within(menu).getByRole("menuitem", { name: "Export" });
    await expect(exportItem).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(exportItem);
    await expect(onExport).not.toHaveBeenCalled();

    await userEvent.click(within(menu).getByRole("menuitem", { name: "Edit" }));
    await expect(onEdit).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());

    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "Edit" })).toHaveFocus());
    await userEvent.keyboard("{ArrowUp}");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "Delete" })).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "Edit" })).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: /Duplicate/ })).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await expect(onDuplicate).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());

    await waitFor(() => expect(trigger).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await findOpenPopup("menu");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
    await expect(trigger).toHaveFocus();
    await expect(onDelete).not.toHaveBeenCalled();
    await expect(onEdit).toHaveBeenCalledTimes(1);
  },
};

/**
 * The open menu in the dark theme, left open so accessibility checks verify dark-mode contrast
 * including the destructive action item.
 */
export const OpenInDarkTheme: Story = {
  tags: ["!autodocs"],
  globals: { theme: "dark" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Row actions" }));
    await expect(await findOpenPopup("menu")).toBeVisible();
  },
};

/** The chosen sort option is checked; picking another closes the menu, updates the trigger, and stays ticked next time. */
export const RadioInteractions: Story = {
  ...RadioChoices,
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Sort: Name" });
    await userEvent.click(trigger);
    const menu = await findOpenPopup("menu");
    await expect(within(menu).getByRole("group", { name: "Sort by" })).toBeVisible();
    await expect(within(menu).getByRole("menuitemradio", { name: "Name" })).toBeChecked();

    await userEvent.click(within(menu).getByRole("menuitemradio", { name: "Date created" }));
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
    await expect(trigger).toHaveTextContent("Sort: Date created");

    await userEvent.click(trigger);
    const reopened = await findOpenPopup("menu");
    await expect(within(reopened).getByRole("menuitemradio", { name: "Date created" })).toBeChecked();
    await expect(within(reopened).getByRole("menuitemradio", { name: "Name" })).not.toBeChecked();
  },
};

/** Nested CDK-portaled submenus open toward the inline end edge on hover or arrow key without overflow clipping. */
export const Submenu: Story = {
  render: () => ({
    props: { moreIcon: MoreHorizontal },
    template: `
      <fast-menu placement="bottom-start" aria-label="Row actions">
        <fast-button slot="trigger" variant="icon" aria-label="Row actions" [icon]="moreIcon" />
        <fast-menu-item>Open</fast-menu-item>
        <fast-menu-submenu label="Share">
          <fast-menu-item>Copy link</fast-menu-item>
          <fast-menu-item>Email</fast-menu-item>
        </fast-menu-submenu>
      </fast-menu>
    `,
  }),
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Row actions" }));
    await findOpenPopup("menu");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "Open" })).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}");
    const share = await screen.findByRole("menuitem", { name: "Share" });
    await waitFor(() => expect(share).toHaveFocus());
    await userEvent.keyboard(readingKeys().next);
    const copy = await screen.findByRole("menuitem", { name: "Copy link" });
    await waitFor(() => expect(copy).toBeVisible());
    await waitFor(() => expect(copy).toHaveFocus());
    await userEvent.keyboard(readingKeys().previous);
    await waitFor(() => expect(share).toHaveFocus());
  },
};

/** Checkbox items stay open while toggled, `FastMenuGroupComponent` adds a section heading, and `FastMenuLinkItemComponent` renders a real anchor. */
export const CheckboxLinkAndGroup: Story = {
  render: () => ({
    template: `<sb-menu-checkbox-host />`,
  }),
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Row actions" }));
    const menu = await findOpenPopup("menu");
    const showGrid = within(menu).getByRole("menuitemcheckbox", { name: "Show grid" });
    const wordWrap = within(menu).getByRole("menuitemcheckbox", { name: "Word wrap" });
    await expect(showGrid).toHaveAttribute("aria-checked", "true");
    await expect(wordWrap).toHaveAttribute("aria-checked", "false");

    await userEvent.click(wordWrap);
    await expect(wordWrap).toHaveAttribute("aria-checked", "true");
    await expect(menu).toBeVisible();
    await expect(within(menu).getByRole("menuitem", { name: "Settings" })).toHaveAttribute("href", "#settings");
  },
};
