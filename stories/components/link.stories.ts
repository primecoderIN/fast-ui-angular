import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, within } from "storybook/test";
import { FastButtonDirective, FastLinkComponent, FastLinkDirective } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

const meta: Meta<FastLinkComponent> = {
  title: "Components/Link",
  component: FastLinkComponent,
  decorators: [moduleMetadata({ imports: [FastLinkComponent, FastLinkDirective, FastButtonDirective] })],
  args: {
    href: "#orders",
    variant: "default",
    underline: "hover",
    external: false,
    showExternalIcon: false,
  },
  argTypes: {
    variant: { control: "select", options: ["default", "subtle", "nav", "inherit"] },
    underline: { control: "select", options: ["hover", "always", "none"] },
    external: { control: "boolean" },
    showExternalIcon: { control: "boolean" },
  },
  render: (args) => ({
    props: args,
    template: `
      <fast-link
        [href]="href"
        [variant]="variant"
        [underline]="underline"
        [external]="external"
        [showExternalIcon]="showExternalIcon"
      >View all orders</fast-link>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastLinkComponent>;

/** Styled inline hyperlink preserving natural text wrapping and visible keyboard focus outlines. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("link", { name: "View all orders" })).toHaveAttribute("href", "#orders");
  },
};

/** In running text, underline links always and use `variant="inherit"` when a secondary link should blend with prose. */
export const InText: Story = {
  render: () => ({
    template: `
      <p class="m-0 max-w-90 text-body-sm text-fg-body">
        Your invoice is ready.
        <fast-link href="#invoice" underline="always">Download it</fast-link>
        or
        <fast-link href="#help" variant="inherit" underline="always">ask for help</fast-link>.
      </p>
    `,
  }),
};

/** Colour variants (`default`, `subtle`, `nav`, `inherit`) and underline styles (`hover`, `always`, `none`). */
export const Variants: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-5 text-body-sm">
        <fast-link href="#default" variant="default" underline="hover">Default (hover)</fast-link>
        <fast-link href="#always" variant="default" underline="always">Always underlined</fast-link>
        <fast-link href="#subtle" variant="subtle" underline="hover">Subtle</fast-link>
        <fast-link href="#nav" variant="nav" underline="none">Navigation</fast-link>
        <fast-link href="#inherit" variant="inherit" underline="always">Inherit tone</fast-link>
      </div>
    `,
  }),
};

/** Setting `external` opens in a new tab with `rel="noopener noreferrer"` and optionally appends an external icon. */
export const External: Story = {
  args: {
    href: "https://angular.dev",
    external: true,
    showExternalIcon: true,
    underline: "always",
  },
  render: (args) => ({
    props: args,
    template: `
      <fast-link
        [href]="href"
        [external]="external"
        [showExternalIcon]="showExternalIcon"
        [underline]="underline"
      >Angular documentation</fast-link>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole("link", { name: "Angular documentation" });
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  },
};

/** Tab moves focus to the link, displaying the focus ring and underline. */
export const Keyboard: Story = {
  ...keyboardFocus("a"),
};

/** Attribute directives (`a[fastLink]`, `a[fastButton]`) compose directly with Angular's native `[routerLink]`. */
export const Directives: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-4 text-body-sm">
        <a fastLink href="#settings" variant="nav">Settings link directive</a>
        <a fastButton href="#create" variant="primary" size="small">Button link directive</a>
        <a fastButton href="#secondary" variant="secondary" size="small">Secondary link button</a>
      </div>
    `,
  }),
};
