import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { Copy, Pencil, Plus } from "lucide";
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test";
import { FastFloatingActionButtonComponent, type SplitButtonItem } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";
import { findOpenPopup } from "../popup";

const onNew = fn().mockName("New order");
const onActionSelect = fn().mockName("actionSelect");

const SPEED_DIAL_ACTIONS: readonly SplitButtonItem[] = [
  { id: "new-order", label: "New order", icon: Pencil },
  { id: "copy-last", label: "Copy last order", icon: Copy },
];

const meta: Meta<FastFloatingActionButtonComponent> = {
  title: "Components/FloatingActionButton",
  component: FastFloatingActionButtonComponent,
  decorators: [moduleMetadata({ imports: [FastFloatingActionButtonComponent] })],
  parameters: { layout: "fullscreen" },
  args: {
    position: "bottom-end",
    ariaLabel: "New order",
    label: undefined,
    disabled: false,
    actions: undefined,
  },
  argTypes: {
    position: { control: "select", options: ["bottom-end", "bottom-start", "static"] },
    disabled: { control: "boolean" },
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel, plusIcon: Plus, onNew, onActionSelect },
    template: `
      <div class="h-72 p-6 text-body-sm text-fg-secondary">
        <p class="m-0">The button is fixed to the corner of the window.</p>
        <fast-floating-action-button
          [position]="position"
          [icon]="plusIcon"
          [label]="label"
          [aria-label]="ariaLabelText"
          [disabled]="disabled"
          [actions]="actions"
          (clicked)="onNew($event)"
          (actionSelect)="onActionSelect($event)"
        />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastFloatingActionButtonComponent>;

/** Fixed to the logical end corner of the window, above the page content but below popups and dialogs. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "New order" });
    await expect(getComputedStyle(button).position).toBe("fixed");
  },
};

/** With a visible `label` beside the icon it becomes an extended pill button named by its text. */
export const Extended: Story = {
  args: { label: "New order", ariaLabel: undefined },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "New order" })).toBeVisible();
  },
};

/** Anchors the floating action button to the logical start corner (`inset-s-6`), mirroring in RTL. */
export const StartCorner: Story = {
  args: { position: "bottom-start" },
};

/** Passing `actions` turns the floating button into a speed-dial trigger that opens a menu above it. */
export const WithActions: Story = {
  args: {
    actions: SPEED_DIAL_ACTIONS,
  },
};

/** Disabled state prevents both direct clicks and speed-dial menu opening. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Tab moves focus to the floating action button; Enter or Space activates it. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** Clicking a standalone floating action button emits `clicked`. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    onNew.mockClear();
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "New order" }));
    await expect(onNew).toHaveBeenCalledTimes(1);
  },
};

/** Clicking a speed-dial FAB opens its CDK overlay menu above the button; Escape closes it and restores focus. */
export const MenuInteractions: Story = {
  ...WithActions,
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    onActionSelect.mockClear();
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "New order" });
    await userEvent.click(trigger);

    const menu = await findOpenPopup("menu");
    await expect(menu).toBeVisible();
    await expect(within(menu).getAllByRole("menuitem")).toHaveLength(2);

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());

    await userEvent.click(trigger);
    const reopened = await findOpenPopup("menu");
    await userEvent.click(within(reopened).getByRole("menuitem", { name: "Copy last order" }));
    await expect(onActionSelect).toHaveBeenCalledWith(SPEED_DIAL_ACTIONS[1]);
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
  },
};
