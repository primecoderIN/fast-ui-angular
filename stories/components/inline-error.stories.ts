import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, fn, userEvent, within } from "storybook/test";
import { FastInlineErrorComponent } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

const onRetry = fn().mockName("retry");

const meta: Meta<FastInlineErrorComponent> = {
  title: "Components/InlineError",
  component: FastInlineErrorComponent,
  decorators: [moduleMetadata({ imports: [FastInlineErrorComponent] })],
  args: {
    message: "The list could not be loaded.",
    retryLabel: "Try again",
  },
  render: (args) => ({
    props: { ...args, onRetry },
    template: `<fast-inline-error [message]="message" [retryLabel]="retryLabel" (retry)="onRetry()" />`,
  }),
};

export default meta;
type Story = StoryObj<FastInlineErrorComponent>;

/** Inline validation or section error announcement (`role="alert"`) with an optional retry control. */
export const Playground: Story = {};

/** Without `retryLabel` only the alert message and icon are rendered. */
export const WithoutRetry: Story = {
  args: { retryLabel: undefined },
};

/** Tab reaches the inline retry button when present; Enter or Space triggers `retry`. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** The message is announced as an accessible `alert`, and clicking its button emits `retry`. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    onRetry.mockClear();
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("alert")).toHaveTextContent("The list could not be loaded.");
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }));
    await expect(onRetry).toHaveBeenCalledTimes(1);
  },
};
