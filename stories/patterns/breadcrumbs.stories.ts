import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, within } from "storybook/test";
import { FastBreadcrumbsComponent, type BreadcrumbItem } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

const ITEMS: readonly BreadcrumbItem[] = [
  { label: "Home", href: "#home" },
  { label: "Orders", href: "#orders" },
  { label: "Order 1042" },
];

const LONG_ITEMS: readonly BreadcrumbItem[] = [
  { label: "Home", href: "#home" },
  { label: "Projects", href: "#projects" },
  { label: "Website redesign", href: "#redesign" },
  { label: "Design system", href: "#ds" },
  { label: "Components", href: "#components" },
  { label: "Navigation", href: "#navigation" },
  { label: "Breadcrumbs" },
];

@Component({
  selector: "sb-breadcrumbs-buttons",
  imports: [FastBreadcrumbsComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col gap-2">
      <fast-breadcrumbs [items]="items" aria-label="Breadcrumb" (itemClick)="lastClicked.set($event.label)" />
      <code class="text-caption text-fg-secondary">clicked: {{ lastClicked() || "none" }}</code>
    </div>
  `,
})
class BreadcrumbsButtonsHostComponent {
  protected readonly items: readonly BreadcrumbItem[] = [
    { label: "Workspace" },
    { label: "Orders" },
    { label: "Order 1042" },
  ];
  protected readonly lastClicked = signal("");
}

const meta: Meta<FastBreadcrumbsComponent> = {
  title: "Patterns/Breadcrumbs",
  component: FastBreadcrumbsComponent,
  decorators: [moduleMetadata({ imports: [FastBreadcrumbsComponent] })],
  args: {
    items: ITEMS,
  },
  render: (args) => ({
    props: args,
    template: `<fast-breadcrumbs [items]="items" aria-label="Breadcrumb" />`,
  }),
};

export default meta;
type Story = StoryObj<FastBreadcrumbsComponent>;

/** Each ancestor renders as a link; the last item renders as plain text with `aria-current="page"`. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("navigation", { name: "Breadcrumb" })).toBeVisible();
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
    await expect(canvas.getAllByRole("link")).toHaveLength(2);
    await expect(canvas.getByText("Order 1042")).toHaveAttribute("aria-current", "page");
  },
};

/** A deep path wraps cleanly onto multiple lines inside a narrow container instead of overflowing. */
export const Long: Story = {
  args: { items: LONG_ITEMS },
  render: (args) => ({
    props: args,
    template: `<div class="w-80"><fast-breadcrumbs [items]="items" aria-label="Breadcrumb" /></div>`,
  }),
};

/** Ancestor items without `href` render as semantic buttons that emit `itemClick` for programmatic router navigation. */
export const WithButtonItems: Story = {
  decorators: [moduleMetadata({ imports: [BreadcrumbsButtonsHostComponent] })],
  render: () => ({
    template: `<sb-breadcrumbs-buttons />`,
  }),
};

/** Tab steps through ancestor links in reading order; the current page item is not interactive. */
export const Keyboard: Story = {
  ...keyboardFocus("a"),
};

/** Clicking a button ancestor emits `itemClick` with the selected `BreadcrumbItem`. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [BreadcrumbsButtonsHostComponent] })],
  render: () => ({
    template: `<sb-breadcrumbs-buttons />`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Orders" }));
    await expect(canvas.getByText("clicked: Orders")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Workspace" }));
    await expect(canvas.getByText("clicked: Workspace")).toBeVisible();
  },
};
