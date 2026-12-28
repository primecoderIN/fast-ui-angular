import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { Pencil } from "lucide";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { FastButtonComponent, FastTooltipComponent, FastTooltipDirective } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";
import { findOpenPopup } from "../popup";

const MEASURES = ["Views", "Visitors", "Sign-ups", "Orders", "Returns", "Reviews"] as const;

const meta: Meta<FastTooltipComponent> = {
  title: "Components/Tooltip",
  component: FastTooltipComponent,
  decorators: [moduleMetadata({ imports: [FastButtonComponent, FastTooltipComponent, FastTooltipDirective] })],
  args: {
    content: "Edit",
    placement: "top",
    side: undefined,
    delayMs: 400,
    disabled: false,
  },
  argTypes: {
    content: { control: "text" },
    placement: { control: "select", options: ["top", "bottom", "start", "end"] },
    side: { control: "select", options: ["top", "bottom", "inline-start", "inline-end"] },
    delayMs: { control: { type: "number", min: 0, max: 1000, step: 50 } },
    disabled: { control: "boolean" },
  },
  render: (args) => ({
    props: { ...args, pencilIcon: Pencil },
    template: `
      <div class="flex justify-center py-10">
        <fast-tooltip
          [content]="content"
          [placement]="placement"
          [side]="side"
          [delayMs]="delayMs"
          [disabled]="disabled"
        >
          <fast-button variant="icon" aria-label="Edit" [icon]="pencilIcon" />
        </fast-tooltip>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastTooltipComponent>;

/** Hover or focus the icon button. Tooltips supplement an already accessible trigger name and flip automatically near viewport edges. */
export const Playground: Story = {};

/** `inline-start` and `inline-end` mirror automatically with text direction. */
export const Sides: Story = {
  render: () => ({
    props: { sides: ["top", "bottom", "inline-start", "inline-end"] as const },
    template: `
      <div class="flex flex-wrap justify-center gap-3 py-10">
        @for (side of sides; track side) {
          <fast-tooltip [content]="'Shown ' + side" [side]="side">
            <fast-button variant="secondary" size="small">{{ side }}</fast-button>
          </fast-tooltip>
        }
      </div>
    `,
  }),
};

/**
 * Adjacent tooltips share a root warmup service automatically: after the first tooltip opens, moving across
 * neighbouring figures shows each subsequent tooltip immediately without repeating the open delay.
 */
export const Group: Story = {
  render: () => ({
    props: {
      items: MEASURES.map((label, index) => ({ label, value: (index * 7.3).toFixed(1) })),
    },
    template: `
      <div class="flex flex-wrap justify-center gap-4 py-10">
        @for (item of items; track item.label) {
          <fast-tooltip [content]="item.label">
            <span
              tabindex="0"
              class="rounded-sm px-1 text-body-sm text-fg tabular-nums focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
            >
              {{ item.value }}
            </span>
          </fast-tooltip>
        }
      </div>
    `,
  }),
};

/** Attribute directive `[fastTooltip]` attaches an accessible CDK-portaled tooltip directly without a wrapper element. */
export const Directive: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap justify-center gap-4 py-10">
        <fast-button variant="primary" fastTooltip="Save workspace changes">Save</fast-button>
        <fast-button variant="secondary" fastTooltip="Shown below" fastTooltipPlacement="bottom">Below</fast-button>
      </div>
    `,
  }),
};

/** Focusing the trigger via keyboard opens the tooltip immediately, and pressing Escape dismisses it. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** Hovering shows the tooltip and moving away hides it; keyboard focus shows it immediately and Escape dismisses it. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  args: { delayMs: 80 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Edit" });

    await userEvent.hover(button);
    const hoverTip = await findOpenPopup("tooltip");
    await expect(hoverTip).toHaveTextContent("Edit");

    await userEvent.unhover(button);
    await waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument());

    await userEvent.tab();
    await expect(button).toHaveFocus();
    const focusTip = await findOpenPopup("tooltip");
    await expect(focusTip).toHaveTextContent("Edit");

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument());
  },
};
