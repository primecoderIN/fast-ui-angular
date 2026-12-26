import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { FastCollapsibleComponent } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

const meta: Meta<FastCollapsibleComponent> = {
  title: "Components/Collapsible",
  component: FastCollapsibleComponent,
  decorators: [moduleMetadata({ imports: [FastCollapsibleComponent] })],
  args: {
    triggerLabel: "Advanced options",
    open: false,
    disabled: false,
  },
  argTypes: {
    open: { control: "boolean" },
    disabled: { control: "boolean" },
  },
  render: (args) => ({
    props: args,
    template: `
      <div class="max-w-90">
        <fast-collapsible [triggerLabel]="triggerLabel" [open]="open" [disabled]="disabled">
          <p class="m-0 text-body-sm text-fg-secondary">
            These settings change how the report is built. Most people never need them.
          </p>
        </fast-collapsible>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastCollapsibleComponent>;

/** Single disclosure block with an RTL-mirrored chevron and smooth height transition. */
export const Playground: Story = {};

/** Starts expanded with `aria-expanded="true"` and its panel content rendered immediately. */
export const StartsOpen: Story = {
  args: { open: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Advanced options" })).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByText(/Most people never need them/)).toBeVisible();
  },
};

/** Disabled disclosures cannot be toggled by pointer or keyboard. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Tab moves to the trigger button; Enter or Space opens and closes the section. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

const onOpenChange = fn().mockName("openChange");

/** The button's `aria-expanded` tracks the panel state, and the content mounts only while open. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: (args) => ({
    props: { ...args, onOpenChange },
    template: `
      <div class="max-w-90">
        <fast-collapsible
          [triggerLabel]="triggerLabel"
          [open]="false"
          (openChange)="onOpenChange($event)"
        >
          <p class="m-0 text-body-sm text-fg-secondary">
            These settings change how the report is built. Most people never need them.
          </p>
        </fast-collapsible>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    onOpenChange.mockClear();
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Advanced options" });
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.queryByText(/Most people never need them/)).not.toBeInTheDocument();

    await userEvent.click(button);
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(onOpenChange).toHaveBeenLastCalledWith(true);
    await expect(canvas.getByText(/Most people never need them/)).toBeVisible();

    await userEvent.keyboard("{Enter}");
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(onOpenChange).toHaveBeenLastCalledWith(false);
    await waitFor(() => expect(canvas.queryByText(/Most people never need them/)).not.toBeInTheDocument());
  },
};
