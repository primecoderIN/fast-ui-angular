import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { BarChart3, Home, Package, Settings, Users } from "lucide";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { FastButtonComponent, FastSideNavComponent, type SideNavSection } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

const SECTIONS: readonly SideNavSection[] = [
  {
    id: "main",
    items: [
      { id: "home", label: "Home", icon: Home },
      { id: "orders", label: "Orders", icon: Package, badge: "12" },
      { id: "customers", label: "Customers", icon: Users },
      {
        id: "reports",
        label: "Reports",
        icon: BarChart3,
        children: [
          { id: "monthly", label: "Monthly" },
          { id: "yearly", label: "Yearly" },
        ],
      },
    ],
  },
  {
    id: "account",
    label: "Account",
    items: [{ id: "settings", label: "Settings", icon: Settings }],
  },
];

const LINK_SECTIONS: readonly SideNavSection[] = [
  {
    id: "main",
    items: [
      { id: "home", label: "Home", icon: Home, href: "#home" },
      { id: "orders", label: "Orders", icon: Package, href: "#orders", badge: "12" },
      { id: "customers", label: "Customers", icon: Users, href: "#customers" },
    ],
  },
  {
    id: "account",
    label: "Account",
    items: [{ id: "settings", label: "Settings", icon: Settings, href: "#settings" }],
  },
];

@Component({
  selector: "sb-side-nav-route-demo",
  imports: [FastSideNavComponent, FastButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex gap-6">
      <div class="h-120 w-(--fast-size-sidenav) border-e border-line bg-surface">
        <fast-side-nav
          aria-label="Main"
          [sections]="sections"
          [current]="current()"
          (itemSelect)="current.set($event.id)"
        />
      </div>
      <div class="flex flex-col items-start gap-2">
        <fast-button variant="secondary" (clicked)="current.set('monthly')">Open the monthly report</fast-button>
        <fast-button variant="secondary" (clicked)="current.set('yearly')">Open the yearly report</fast-button>
      </div>
    </div>
  `,
})
class SideNavRouteDemo {
  readonly sections = SECTIONS;
  readonly current = signal("orders");
}

@Component({
  selector: "sb-side-nav-collapsed-demo",
  imports: [FastSideNavComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex items-start gap-4">
      <div class="h-120 w-(--fast-size-sidenav-collapsed) border-e border-line bg-surface">
        <fast-side-nav
          aria-label="Main"
          [sections]="sections"
          [collapsed]="true"
          [(activeId)]="activeId"
          (expandRequest)="expandedRequested.set(true)"
        />
      </div>
      <code class="text-caption text-fg-secondary">expand requested: {{ expandedRequested() }}</code>
    </div>
  `,
})
class SideNavCollapsedDemo {
  readonly sections = SECTIONS;
  readonly activeId = signal("orders");
  readonly expandedRequested = signal(false);
}

@Component({
  selector: "sb-side-nav-interactions-demo",
  imports: [FastSideNavComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex items-start gap-4">
      <div class="h-120 w-(--fast-size-sidenav) border-e border-line bg-surface">
        <fast-side-nav
          aria-label="Main"
          [sections]="sections"
          [(activeId)]="activeId"
          (navigate)="navCount.set(navCount() + 1)"
        />
      </div>
      <code class="text-caption text-fg-secondary">navigated: {{ navCount() }}</code>
    </div>
  `,
})
class SideNavInteractionsDemo {
  readonly sections = SECTIONS;
  readonly activeId = signal("orders");
  readonly navCount = signal(0);
}

const meta: Meta<FastSideNavComponent> = {
  title: "Patterns/SideNav",
  component: FastSideNavComponent,
  decorators: [moduleMetadata({ imports: [FastSideNavComponent] })],
  args: {
    ariaLabel: "Main",
    sections: SECTIONS,
    activeId: "orders",
    collapsed: false,
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <div
        [attr.data-collapsed]="collapsed ? '' : null"
        class="h-120 w-(--fast-size-sidenav) border-e border-line bg-surface data-collapsed:w-(--fast-size-sidenav-collapsed)"
      >
        <fast-side-nav
          [aria-label]="ariaLabelText"
          [sections]="sections"
          [(activeId)]="activeId"
          [current]="current"
          [collapsed]="collapsed"
        />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastSideNavComponent>;

/** Grouped sidebar navigation marking the active route with `aria-current="page"` and badges. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("navigation", { name: "Main" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: /Orders/ })).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByRole("button", { name: "Home" })).not.toHaveAttribute("aria-current");
  },
};

/** Items supplying `href` render semantic `<a>` links rather than buttons for router and anchor navigation. */
export const WithLinks: Story = {
  args: { sections: LINK_SECTIONS, activeId: "orders" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("link", { name: /Orders/ })).toHaveAttribute("aria-current", "page");
  },
};

/** A collapsible group opens automatically when the active route lives inside its children. */
export const GroupOpen: Story = {
  args: { activeId: "monthly" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Reports" })).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByRole("button", { name: "Monthly" })).toHaveAttribute("aria-current", "page");
  },
};

/** Collapsed icon-rail mode hides badges and shows each item's label via accessible tooltips and `sr-only` text. */
export const Collapsed: Story = {
  args: { collapsed: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Orders" })).toHaveAttribute("aria-current", "page");
    await expect(canvas.queryByText("12")).not.toBeInTheDocument();
  },
};

/** In collapsed mode, a group containing the active child carries `aria-current="true"` without rendering its nested list. */
export const CollapsedGroupCurrent: Story = {
  args: { collapsed: true, activeId: "monthly" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Reports" })).toHaveAttribute("aria-current", "true");
    await expect(canvas.getByRole("button", { name: "Orders" })).not.toHaveAttribute("aria-current");
  },
};

/** Tab moves sequentially through items and collapsible group triggers; Enter or Space activates items or expands groups. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** Clicking an item switches `aria-current="page"` and emits `navigate`; clicking a group expands its nested children. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [SideNavInteractionsDemo] })],
  render: () => ({ template: `<sb-side-nav-interactions-demo />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Customers" }));
    await expect(canvas.getByRole("button", { name: "Customers" })).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByRole("button", { name: /Orders/ })).not.toHaveAttribute("aria-current");
    await expect(canvas.getByText("navigated: 1")).toBeVisible();

    const reports = canvas.getByRole("button", { name: "Reports" });
    await expect(reports).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(reports);
    await expect(reports).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(await canvas.findByRole("button", { name: "Yearly" }));
    await expect(canvas.getByRole("button", { name: "Yearly" })).toHaveAttribute("aria-current", "page");
  },
};

/** When `current` updates externally into a collapsed group, the group opens automatically; closing and re-entering re-opens it. */
export const RouteChangeInteractions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [SideNavRouteDemo] })],
  render: () => ({ template: `<sb-side-nav-route-demo />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const reports = canvas.getByRole("button", { name: "Reports" });
    await expect(reports).toHaveAttribute("aria-expanded", "false");

    await userEvent.click(canvas.getByRole("button", { name: "Open the monthly report" }));
    await expect(reports).toHaveAttribute("aria-expanded", "true");
    await expect(await canvas.findByRole("button", { name: "Monthly" })).toHaveAttribute("aria-current", "page");

    await userEvent.click(reports);
    await expect(reports).toHaveAttribute("aria-expanded", "false");

    await userEvent.click(canvas.getByRole("button", { name: "Open the yearly report" }));
    await expect(reports).toHaveAttribute("aria-expanded", "true");
    await expect(await canvas.findByRole("button", { name: "Yearly" })).toHaveAttribute("aria-current", "page");
  },
};

/** Focusing a collapsed icon reveals its portaled tooltip, and clicking a collapsed group emits `expandRequest`. */
export const CollapsedInteractions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [SideNavCollapsedDemo] })],
  render: () => ({ template: `<sb-side-nav-collapsed-demo />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const home = canvas.getByRole("button", { name: "Home" });
    home.focus();
    await expect(home).toHaveFocus();
    await waitFor(() => expect(screen.getByRole("tooltip")).toHaveTextContent("Home"));

    await userEvent.click(canvas.getByRole("button", { name: "Reports" }));
    await expect(canvas.getByText("expand requested: true")).toBeVisible();
  },
};
