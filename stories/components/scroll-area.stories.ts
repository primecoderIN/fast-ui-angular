import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, within } from "storybook/test";
import { FastScrollAreaComponent } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

const LINES = Array.from({ length: 30 }, (_, index) => `Event ${String(index + 1)}: a deploy finished`);

const meta: Meta<FastScrollAreaComponent> = {
  title: "Components/ScrollArea",
  component: FastScrollAreaComponent,
  decorators: [moduleMetadata({ imports: [FastScrollAreaComponent] })],
  args: {
    orientation: "vertical",
    maxHeight: "10rem",
    ariaLabel: "Activity log",
  },
  argTypes: {
    orientation: { control: "select", options: ["vertical", "horizontal", "both"] },
    maxHeight: { control: "text" },
    ariaLabel: { control: "text" },
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel, lines: LINES },
    template: `
      <div class="w-80 rounded-md border border-line bg-surface">
        <fast-scroll-area [orientation]="orientation" [maxHeight]="maxHeight" [aria-label]="ariaLabelText">
          <ul class="m-0 list-none p-3 text-body-sm text-fg-body">
            @for (line of lines; track line) {
              <li class="py-1">{{ line }}</li>
            }
          </ul>
        </fast-scroll-area>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastScrollAreaComponent>;

/** Taller than its `maxHeight`, so it scrolls vertically; the region is named and takes keyboard focus. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = canvas.getByRole("region", { name: "Activity log" });
    await expect(region).toHaveAttribute("tabindex", "0");
    await expect(region.scrollHeight).toBeGreaterThan(region.clientHeight);
  },
};

/** Sideways scrolling for a wide table, timeline, or long unwrapped line. */
export const Horizontal: Story = {
  render: () => ({
    template: `
      <div class="w-80 rounded-md border border-line bg-surface">
        <fast-scroll-area orientation="horizontal" aria-label="Wide table">
          <div class="w-200 p-3 text-body-sm whitespace-nowrap text-fg-body">
            A line of text that is much wider than the area it sits in, so the area scrolls sideways.
          </div>
        </fast-scroll-area>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = canvas.getByRole("region", { name: "Wide table" });
    await expect(region.scrollWidth).toBeGreaterThan(region.clientWidth);
  },
};

/** Scrolls along both axes when content overflows horizontally and vertically. */
export const Both: Story = {
  render: () => ({
    template: `
      <div class="w-80 rounded-md border border-line bg-surface">
        <fast-scroll-area orientation="both" maxHeight="10rem" aria-label="Canvas preview">
          <div class="h-80 w-200 p-3 text-body-sm text-fg-body">
            Content larger than the area in both directions.
          </div>
        </fast-scroll-area>
      </div>
    `,
  }),
};

/**
 * Tab reaches the region and shows the focus ring; from there the arrow keys, Page Up and Page Down, Home and End
 * scroll the viewport using native browser scrolling.
 */
export const Keyboard: Story = { ...keyboardFocus('[role="region"]') };

/** Verifies the scrollable region enters the tab order and receives focus via keyboard navigation. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("region", { name: "Activity log" })).toHaveFocus();
  },
};
