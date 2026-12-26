import { expect, within } from "storybook/test";

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Play-function helper verifying a form field announces `message` as an accessible error:
 * `role="alert"`, `aria-invalid="true"`, `aria-describedby` matching `message`, and optional `aria-required="true"`.
 */
export const expectFieldError = async (
  canvasElement: HTMLElement,
  control: HTMLElement,
  message: string,
  { required = false }: { required?: boolean } = {},
) => {
  const alert = await within(canvasElement).findByRole("alert");
  await expect(alert).toHaveTextContent(message);
  await expect(control).toHaveAttribute("aria-invalid", "true");
  await expect(control).toHaveAccessibleDescription(new RegExp(escapeRegExp(message)));
  if (required) await expect(control).toHaveAttribute("aria-required", "true");
};
