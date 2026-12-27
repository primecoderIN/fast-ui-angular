import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { FastHoverPopoverComponent, FastStatusBadgeComponent } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";
import { findOpenPopup } from "../popup";

const meta: Meta<FastHoverPopoverComponent> = {
  title: "Components/HoverPopover",
  component: FastHoverPopoverComponent,
  decorators: [
    moduleMetadata({
      imports: [FastHoverPopoverComponent, FastStatusBadgeComponent],
    }),
  ],
  args: {
    ariaLabel: "Reviewers",
    side: "bottom",
    align: "center",
    openDelayMs: 100,
    closeDelayMs: 150,
  },
  argTypes: {
    side: { control: "select", options: ["top", "bottom", "inline-start", "inline-end"] },
    align: { control: "select", options: ["start", "center", "end"] },
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <div class="flex justify-center pb-30">
        <fast-hover-popover
          [aria-label]="ariaLabelText"
          [side]="side"
          [align]="align"
          [openDelayMs]="openDelayMs"
          [closeDelayMs]="closeDelayMs"
        >
          <button
            type="button"
            slot="trigger"
            class="cursor-default border-0 bg-transparent p-0 text-body-sm text-primary-text underline decoration-dotted underline-offset-4 focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
          >
            3 reviewers
          </button>
          <ul class="m-0 flex list-none flex-col gap-1.5 p-1">
            <li class="flex items-center justify-between gap-6 text-body-sm text-fg-body">
              Jane Doe
              <fast-status-badge tone="success" size="small" label="Approved" />
            </li>
            <li class="flex items-center justify-between gap-6 text-body-sm text-fg-body">
              John Smith
              <fast-status-badge tone="info" size="small" label="Reviewing" />
            </li>
            <li class="flex items-center justify-between gap-6 text-body-sm text-fg-body">
              Alex Lee
              <fast-status-badge tone="error" size="small" label="Declined" />
            </li>
          </ul>
        </fast-hover-popover>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastHoverPopoverComponent>;

/** Rich preview card portaled via CDK Overlay on pointer hover or keyboard Enter/Space. */
export const Playground: Story = {};

/** Logical placements mirror automatically in right-to-left layouts. */
export const Placements: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center justify-center gap-8 py-12">
        <fast-hover-popover side="top" align="center" aria-label="Top preview">
          <button
            type="button"
            slot="trigger"
            class="cursor-default border-0 bg-transparent p-0 text-body-sm text-primary-text underline decoration-dotted underline-offset-4 focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
          >
            Top
          </button>
          <p class="m-0 text-caption text-fg-secondary">Opens above the trigger.</p>
        </fast-hover-popover>

        <fast-hover-popover side="bottom" align="center" aria-label="Bottom preview">
          <button
            type="button"
            slot="trigger"
            class="cursor-default border-0 bg-transparent p-0 text-body-sm text-primary-text underline decoration-dotted underline-offset-4 focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
          >
            Bottom
          </button>
          <p class="m-0 text-caption text-fg-secondary">Opens below the trigger.</p>
        </fast-hover-popover>

        <fast-hover-popover side="inline-end" align="center" aria-label="End preview">
          <button
            type="button"
            slot="trigger"
            class="cursor-default border-0 bg-transparent p-0 text-body-sm text-primary-text underline decoration-dotted underline-offset-4 focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
          >
            Inline end
          </button>
          <p class="m-0 text-caption text-fg-secondary">Opens at the inline end side.</p>
        </fast-hover-popover>
      </div>
    `,
  }),
};

/**
 * Tab reaches the trigger button: Enter or Space opens the card without stealing focus, and Escape closes it.
 * Keyboard focus alone does not open the card.
 */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/**
 * Resting the pointer on the trigger opens the card, and moving it away closes it after `closeDelayMs`.
 * From the keyboard, Enter opens the card with focus preserved on the trigger, and Escape dismisses it.
 */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "3 reviewers" });

    await userEvent.hover(trigger);
    const card = await findOpenPopup("dialog", { name: "Reviewers" });
    await expect(card).toHaveTextContent("Jane Doe");
    await userEvent.unhover(trigger);
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(await findOpenPopup("dialog", { name: "Reviewers" })).toHaveTextContent("Alex Lee");
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(trigger).toHaveFocus();
  },
};
