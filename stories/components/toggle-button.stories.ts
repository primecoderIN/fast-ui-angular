import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { Bold, Star } from "lucide";
import { expect, userEvent, within } from "storybook/test";
import { FastToggleButtonComponent } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

const meta: Meta<FastToggleButtonComponent> = {
  title: "Components/ToggleButton",
  component: FastToggleButtonComponent,
  decorators: [moduleMetadata({ imports: [FastToggleButtonComponent] })],
  args: {
    pressed: false,
    size: "medium",
    iconOnly: false,
    disabled: false,
    icon: null,
    ariaLabel: undefined,
  },
  argTypes: {
    pressed: { control: "boolean" },
    size: { control: "select", options: ["small", "medium", "large"] },
    iconOnly: { control: "boolean" },
    disabled: { control: "boolean" },
    icon: { control: false },
    ariaLabel: { control: "text" },
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <fast-toggle-button
        [(pressed)]="pressed"
        [size]="size"
        [iconOnly]="iconOnly"
        [disabled]="disabled"
        [icon]="icon"
        [aria-label]="ariaLabelText"
      >
        Notify me
      </fast-toggle-button>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastToggleButtonComponent>;

/** Two-state button that reflects its active state via `aria-pressed` and `data-pressed`. */
export const Playground: Story = {};

/** Initial pressed state with primary border and tinted surface. */
export const Pressed: Story = {
  args: { pressed: true },
};

/** Leading icon paired with a text label. */
export const WithIcon: Story = {
  render: () => ({
    props: { pressed: false, starIcon: Star },
    template: `<fast-toggle-button [(pressed)]="pressed" [icon]="starIcon">Favourite</fast-toggle-button>`,
  }),
};

/** Square icon-only toggle button (`iconOnly: true`); `aria-label` supplies its accessible name. */
export const IconOnly: Story = {
  render: () => ({
    props: { pressed: false, boldIcon: Bold },
    template: `<fast-toggle-button [(pressed)]="pressed" [icon]="boldIcon" [iconOnly]="true" aria-label="Bold" />`,
  }),
};

/** Small (30px), medium (42px, default), and large (48px) match `FastButtonComponent` heights. */
export const Sizes: Story = {
  render: () => ({
    props: { small: false, medium: true, large: false },
    template: `
      <div class="flex items-center gap-3">
        <fast-toggle-button [(pressed)]="small" size="small">Small</fast-toggle-button>
        <fast-toggle-button [(pressed)]="medium" size="medium">Medium</fast-toggle-button>
        <fast-toggle-button [(pressed)]="large" size="large">Large</fast-toggle-button>
      </div>
    `,
  }),
};

/** Disabled toggle button ignores clicks and keyboard activation. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Tab moves to the button; Space or Enter toggles `aria-pressed`. */
export const Keyboard: Story = { ...keyboardFocus("button") };

/** A click presses the button and Space releases it, keeping `aria-pressed` synchronized. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Notify me" });
    await expect(button).toHaveAttribute("aria-pressed", "false");

    await userEvent.click(button);
    await expect(button).toHaveAttribute("aria-pressed", "true");

    await userEvent.keyboard(" ");
    await expect(button).toHaveAttribute("aria-pressed", "false");
  },
};
