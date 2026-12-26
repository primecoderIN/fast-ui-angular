import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { Download, MoreHorizontal, Plus, Trash2 } from "lucide";
import { FastButtonComponent } from "@primecoderin/fast-ui-angular";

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
    template: `<fast-button
      [variant]="variant"
      [size]="size"
      [disabled]="disabled"
      [disabledFocusable]="disabledFocusable"
      [isLoading]="isLoading"
      [fullWidth]="fullWidth"
      [type]="type"
    >Save changes</fast-button>`,
  }),
};

export default meta;
type Story = StoryObj<FastButtonComponent>;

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

/** Icons scale automatically with button size. Icon-only buttons require `aria-label`. */
export const WithIcon: Story = {
  render: () => ({
    props: { plusIcon: Plus, downloadIcon: Download, trashIcon: Trash2, moreIcon: MoreHorizontal },
    template: `
      <div class="flex flex-wrap items-center gap-3">
        <fast-button variant="primary" [icon]="plusIcon">Add item</fast-button>
        <fast-button variant="secondary" [icon]="downloadIcon" iconPosition="after">Export</fast-button>
        <fast-button variant="destructive" [icon]="trashIcon">Delete</fast-button>
        <fast-button variant="secondary" aria-label="Download" [icon]="downloadIcon" />
        <fast-button size="small" variant="icon" aria-label="More actions" [icon]="moreIcon" />
      </div>
    `,
  }),
};

/** `isLoading` shows a spinner and ignores clicks; `disabledFocusable` stays in the tab order with `aria-disabled`. */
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

/** Tab moves focus to the button and Enter or Space activates it. Focus ring renders for keyboard focus only. */
export const Keyboard: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-3">
        <fast-button variant="primary">Focused with Tab</fast-button>
        <fast-button variant="secondary" [disabledFocusable]="true">Focusable disabled</fast-button>
      </div>
    `,
  }),
};
