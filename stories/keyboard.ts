import { expect } from "storybook/test";

/**
 * A story helper that focuses the first element matching `selector` on render so the keyboard focus ring
 * is visible on the Docs page (with `autoplay: true`) and verified in interactive tests.
 *
 *   export const Keyboard: Story = { ...keyboardFocus("button") };
 */
export const keyboardFocus = (selector: string) => ({
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const element = canvasElement.querySelector<HTMLElement>(selector);
    if (!element) throw new Error(`Keyboard story: nothing matches ${selector}`);
    element.focus({ preventScroll: true });
    await expect(element).toHaveFocus();
  },
  parameters: { docs: { story: { autoplay: true } } },
});

/**
 * Returns the reading-order arrow keys for `userEvent.keyboard`: Right/Left in LTR,
 * swapped in RTL where tabs, segmented controls, sliders, and calendars run right to left.
 */
export const readingKeys = () => {
  const isRtl = document.documentElement.dir === "rtl";
  return { next: isRtl ? "{ArrowLeft}" : "{ArrowRight}", previous: isRtl ? "{ArrowRight}" : "{ArrowLeft}" };
};
