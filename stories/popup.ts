import { expect, screen, waitFor } from "storybook/test";

/**
 * Play-function helper finding a portaled CDK overlay (menu, listbox, dialog, popover) by ARIA role
 * and waiting until it is visible.
 */
export const findOpenPopup = async (...args: Parameters<typeof screen.findByRole>) => {
  const popup = await screen.findByRole(...args);
  await waitFor(() => expect(popup).toBeVisible());
  return popup;
};
