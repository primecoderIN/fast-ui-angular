import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { FastNavigationMenuComponent, type NavigationMenuItem } from "@primecoderin/fast-ui-angular";
import { keyboardFocus, readingKeys } from "../keyboard";

const ITEMS: readonly NavigationMenuItem[] = [
  {
    id: "products",
    label: "Products",
    links: [
      {
        id: "analytics",
        label: "Analytics",
        href: "#analytics",
        description: "Understand how people use your product",
      },
      { id: "automation", label: "Automation", href: "#automation", description: "Run routine work by itself" },
      {
        id: "security",
        label: "Security",
        href: "#security",
        description: "Keep accounts and data safe",
        current: true,
      },
    ],
  },
  { id: "pricing", label: "Pricing", href: "#pricing" },
  { id: "docs", label: "Docs", href: "#docs", current: true },
];

const SIMPLE_ITEMS: readonly NavigationMenuItem[] = [
  { id: "overview", label: "Overview", href: "#overview", current: true },
  { id: "components", label: "Components", href: "#components" },
  { id: "tokens", label: "Tokens", href: "#tokens" },
  { id: "changelog", label: "Changelog", href: "#changelog" },
];

const meta: Meta<FastNavigationMenuComponent> = {
  title: "Patterns/NavigationMenu",
  component: FastNavigationMenuComponent,
  decorators: [moduleMetadata({ imports: [FastNavigationMenuComponent] })],
  args: {
    ariaLabel: "Main",
    items: ITEMS,
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <div class="min-h-60">
        <fast-navigation-menu [items]="items" [aria-label]="ariaLabelText" />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastNavigationMenuComponent>;

/** Top-level navigation bar mixing direct links (`aria-current="page"`) and portaled dropdown link panels. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("navigation", { name: "Main" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Docs" })).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByRole("button", { name: "Products" })).toBeVisible();
  },
};

/** Flat navigation bar without dropdown panels for compact headers. */
export const DirectLinksOnly: Story = {
  args: {
    ariaLabel: "Section navigation",
    items: SIMPLE_ITEMS,
  },
};

/** Tab moves through top-level links and menu buttons; ArrowLeft/ArrowRight move horizontally, ArrowDown opens a panel, and Escape closes it. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** Clicking a trigger opens its dropdown panel of described links, preserves `aria-current="page"`, and closes on Escape. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const products = canvas.getByRole("button", { name: "Products" });
    await userEvent.click(products);

    const analytics = await screen.findByRole("link", { name: /Analytics/ });
    await waitFor(() => expect(analytics).toBeVisible());
    await expect(analytics).toHaveAttribute("href", "#analytics");
    await expect(screen.getByRole("link", { name: /Security/ })).toHaveAttribute("aria-current", "page");
    await expect(products).toHaveAttribute("aria-expanded", "true");

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("link", { name: /Analytics/ })).not.toBeInTheDocument());

    products.focus();
    await userEvent.keyboard(readingKeys().next);
    await expect(canvas.getByRole("link", { name: "Pricing" })).toHaveFocus();
  },
};
