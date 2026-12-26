import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { Download, MoreHorizontal, Plus, Trash2 } from "lucide";
import { expect, fn, userEvent, within } from "storybook/test";
import { FastButtonComponent } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

const meta: Meta<FastButtonComponent> = {
  title: "Components/Button",
  component: FastButtonComponent,
  decorators: [moduleMetadata({ imports: [FastButtonComponent] })],
  args: {
    variant: "primary",
    size: "medium",
    disabled: false,
    disabledFocusable: false,
    isLoading: false,
    fullWidth: false,
    type: "button",
  },
  argTypes: {
    variant: {
      control: "select",
      options: ["primary", "secondary", "outline", "tertiary", "subtle", "destructive", "icon"],
    },
    size: {
      control: "select",
      options: ["small", "medium", "large"],
    },
    type: {
      control: "select",
      options: ["button", "submit", "reset"],
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <fast-button
        [variant]="variant"
        [size]="size"
        [disabled]="disabled"
        [disabledFocusable]="disabledFocusable"
        [isLoading]="isLoading"
        [fullWidth]="fullWidth"
        [type]="type"
      >Save changes</fast-button>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastButtonComponent>;

/** Interactive button playground with all variants, sizes, and states controllable from the panel. */
export const Playground: Story = {};

/** Primary once per view, for the main action; secondary (the default) for the rest. */
export const Variants: Story = {
  render: () => ({
    props: { moreIcon: MoreHorizontal },
    template: `
      <div class="flex flex-wrap items-center gap-3">
        <fast-button variant="primary">Primary</fast-button>
        <fast-button variant="secondary">Secondary</fast-button>
        <fast-button variant="outline">Outline</fast-button>
        <fast-button variant="tertiary">Tertiary</fast-button>
        <fast-button variant="subtle">Subtle</fast-button>
        <fast-button variant="destructive">Destructive</fast-button>
        <fast-button variant="icon" aria-label="More actions" [icon]="moreIcon" />
      </div>
    `,
  }),
};

/** Small is 30px, medium 42px, large 48px. */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-3">
        <fast-button variant="primary" size="small">Small</fast-button>
        <fast-button variant="primary" size="medium">Medium</fast-button>
        <fast-button variant="primary" size="large">Large</fast-button>
      </div>
    `,
  }),
};

/** The icon is sized by the button. An icon-only button is square and requires an `aria-label`. */
export const WithIcon: Story = {
  render: () => ({
    props: { plusIcon: Plus, downloadIcon: Download, trashIcon: Trash2, moreIcon: MoreHorizontal },
    template: `
      <div class="flex flex-wrap items-center gap-3">
        <fast-button variant="primary" [icon]="plusIcon">Add item</fast-button>
        <fast-button variant="secondary" [icon]="downloadIcon" iconPosition="end">Export</fast-button>
        <fast-button variant="destructive" [icon]="trashIcon">Delete</fast-button>
        <fast-button variant="secondary" [iconOnly]="true" aria-label="Download" [icon]="downloadIcon" />
        <fast-button size="small" variant="icon" aria-label="More actions" [icon]="moreIcon" />
      </div>
    `,
  }),
};

/**
 * `isLoading` shows a spinner and ignores clicks; `disabledFocusable` looks disabled but stays in the
 * tab order. Both keep focus on the button. `disabled` removes it from the tab order.
 */
export const States: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-3">
        <fast-button variant="primary" [isLoading]="true">Saving</fast-button>
        <fast-button variant="primary" [disabled]="true">Disabled</fast-button>
        <fast-button variant="primary" [disabledFocusable]="true">Disabled, focusable</fast-button>
        <fast-button variant="secondary" [disabled]="true">Disabled</fast-button>
      </div>
    `,
  }),
};

/** Stretches across its container for stacked authentication forms and narrow mobile sheets. */
export const FullWidth: Story = {
  render: () => ({
    template: `
      <div class="flex max-w-sm flex-col gap-2">
        <fast-button variant="primary" [fullWidth]="true">Continue</fast-button>
        <fast-button variant="secondary" [fullWidth]="true">Cancel</fast-button>
      </div>
    `,
  }),
};

/**
 * Tab moves to the button and Enter or Space presses it. The focus ring shows for keyboard focus only.
 * A busy (`isLoading`) or `disabledFocusable` button stays in the tab order so focus is not lost while
 * it works; `disabled` takes it out.
 */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

const onActionClick = fn().mockName("clicked");

/** A click and Enter both emit `clicked`. Tab still reaches a `disabledFocusable` button, which ignores both. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: (args) => ({
    props: { ...args, onActionClick },
    template: `
      <div class="flex flex-wrap items-center gap-3">
        <fast-button [variant]="variant" [size]="size" (clicked)="onActionClick($event)">Save changes</fast-button>
        <fast-button variant="secondary" [disabledFocusable]="true" (clicked)="onActionClick($event)">
          Disabled, focusable
        </fast-button>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    onActionClick.mockClear();
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Save changes" }));
    await expect(onActionClick).toHaveBeenCalledTimes(1);
    await userEvent.keyboard("{Enter}");
    await expect(onActionClick).toHaveBeenCalledTimes(2);

    const disabled = canvas.getByRole("button", { name: "Disabled, focusable" });
    await expect(disabled).toHaveAttribute("aria-disabled", "true");
    await userEvent.tab();
    await expect(disabled).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await userEvent.click(disabled);
    await expect(onActionClick).toHaveBeenCalledTimes(2);
  },
};

const onFormClick = fn().mockName("clicked");
const onFormSubmit = fn().mockName("submit");

/**
 * A busy button (`isLoading`) is marked busy, keeps its focus, and ignores clicks. Inside a form a button
 * does not submit unless it is given `type="submit"`.
 */
export const BusyAndFormInteractions: Story = {
  tags: ["!autodocs"],
  render: () => ({
    props: {
      onFormClick,
      onSubmit: (event: Event) => {
        event.preventDefault();
        onFormSubmit();
      },
    },
    template: `
      <form class="flex flex-wrap items-center gap-3" (submit)="onSubmit($event)">
        <fast-button variant="primary" [isLoading]="true" (clicked)="onFormClick($event)">Saving</fast-button>
        <fast-button variant="secondary" (clicked)="onFormClick($event)">Preview</fast-button>
        <fast-button type="submit" variant="primary">Submit</fast-button>
      </form>
    `,
  }),
  play: async ({ canvasElement }) => {
    onFormClick.mockClear();
    onFormSubmit.mockClear();
    const canvas = within(canvasElement);
    const busy = canvas.getByRole("button", { name: "Saving" });
    await expect(busy).toHaveAttribute("aria-busy", "true");
    await expect(busy).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(busy);
    await expect(onFormClick).not.toHaveBeenCalled();
    busy.blur();
    await userEvent.tab();
    await expect(busy).toHaveFocus();

    await userEvent.click(canvas.getByRole("button", { name: "Preview" }));
    await expect(onFormClick).toHaveBeenCalledTimes(1);
    await expect(onFormSubmit).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole("button", { name: "Submit" }));
    await expect(onFormSubmit).toHaveBeenCalledTimes(1);
  },
};
