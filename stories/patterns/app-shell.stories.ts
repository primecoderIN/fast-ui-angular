import { ChangeDetectionStrategy, Component, input, linkedSignal, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { Home, Package, PanelLeft, Settings } from "lucide";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import {
  FastAppShellComponent,
  FastButtonComponent,
  FastContainerComponent,
  FastSideNavComponent,
  FastStackComponent,
  FastTypographyComponent,
  type AppShellLabels,
  type SideNavSection,
} from "@primecoderin/fast-ui-angular";
import { findOpenPopup } from "../popup";

const LABELS: AppShellLabels = {
  navigation: "Main navigation",
  openNav: "Open menu",
  closeNav: "Close menu",
  skipToContent: "Skip to content",
};

const SECTIONS: readonly SideNavSection[] = [
  {
    id: "main",
    items: [
      { id: "home", label: "Home", icon: Home, href: "#home" },
      { id: "orders", label: "Orders", icon: Package, href: "#orders" },
      { id: "settings", label: "Settings", icon: Settings, href: "#settings" },
    ],
  },
];

@Component({
  selector: "sb-app-shell-host",
  imports: [
    FastAppShellComponent,
    FastButtonComponent,
    FastContainerComponent,
    FastSideNavComponent,
    FastStackComponent,
    FastTypographyComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fast-app-shell [(sidebarOpen)]="navOpen" [navCollapsed]="collapsed()" [labels]="labels">
      <div slot="header" class="flex items-center gap-3">
        <fast-button
          variant="subtle"
          size="small"
          [icon]="panelLeftIcon"
          aria-label="Collapse navigation"
          [aria-pressed]="collapsed()"
          [iconOnly]="true"
          className="hidden md:inline-flex"
          (clicked)="toggleCollapsed()"
        />
        <span class="text-body font-semibold text-fg">Acme</span>
      </div>

      <fast-side-nav
        slot="sidenav"
        aria-label="Main"
        [sections]="sections"
        [activeId]="current()"
        [collapsed]="collapsed()"
        (itemSelect)="onSelect($event.id)"
        (expandRequest)="collapsed.set(false)"
      />

      <fast-side-nav
        slot="sidenav-mobile"
        aria-label="Main"
        [sections]="sections"
        [activeId]="current()"
        (itemSelect)="onSelect($event.id)"
      />

      <fast-container>
        <fast-stack [gap]="4" className="py-6">
          <fast-typography as="h1" variant="h2">Orders</fast-typography>
          <p class="m-0 text-body-sm text-fg-body">
            The page scrolls under the header; the navigation stays beside it.
          </p>
        </fast-stack>
      </fast-container>
    </fast-app-shell>
  `,
})
class AppShellStoryHostComponent {
  readonly initialCollapsed = input<boolean>(false);

  protected readonly labels = LABELS;
  protected readonly sections = SECTIONS;
  protected readonly panelLeftIcon = PanelLeft;
  protected readonly navOpen = signal(false);
  protected readonly collapsed = linkedSignal(() => this.initialCollapsed());
  protected readonly current = signal("orders");

  protected toggleCollapsed(): void {
    this.collapsed.update((v) => !v);
  }

  protected onSelect(id: string): void {
    this.current.set(id);
    this.navOpen.set(false);
  }
}

const meta: Meta<FastAppShellComponent> = {
  title: "Patterns/AppShell",
  component: FastAppShellComponent,
  parameters: { layout: "fullscreen" },
  decorators: [moduleMetadata({ imports: [AppShellStoryHostComponent] })],
  render: () => ({
    template: `<sb-app-shell-host />`,
  }),
};

export default meta;
type Story = StoryObj<FastAppShellComponent>;

/** From the `md` breakpoint the navigation sits beside the page; the header's mobile menu button stays hidden. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("banner")).toBeVisible();
    await expect(canvas.getByRole("main")).toBeVisible();
    await expect(canvas.getByRole("navigation", { name: "Main" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Orders" })).toHaveAttribute("aria-current", "page");
    await expect(canvas.queryByRole("dialog")).not.toBeInTheDocument();
    await expect(canvas.getByLabelText("Open menu")).not.toBeVisible();
  },
};

/** `navCollapsed` shrinks the desktop sidebar column to an icon rail (`--fast-size-sidenav-collapsed`). */
export const Collapsed: Story = {
  render: () => ({
    template: `<sb-app-shell-host [initialCollapsed]="true" />`,
  }),
};

/** Tab lands on the skip link first, revealing it visually and targeting the `<main>` landmark. */
export const SkipLink: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    const skip = canvas.getByRole("link", { name: "Skip to content" });
    await expect(skip).toHaveFocus();
    await expect(skip).toBeVisible();
    await expect(skip).toHaveAttribute("href", `#${canvas.getByRole("main").id}`);
  },
};

/**
 * On a narrow viewport (320px phone), navigation moves into a modal drawer opened by the header menu button,
 * dismissed by its close button or Escape, with focus restored to the menu toggle.
 */
export const NarrowDrawer: Story = {
  tags: ["!autodocs"],
  globals: { viewport: { value: "mobile1", isRotated: false } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const menu = canvas.getByRole("button", { name: "Open menu" });
    await expect(menu).toBeVisible();
    await expect(menu).toHaveAttribute("aria-expanded", "false");

    await userEvent.click(menu);
    const drawer = await findOpenPopup("dialog", { name: "Main navigation" });
    await expect(within(drawer).getByRole("navigation", { name: "Main" })).toBeVisible();
    await userEvent.click(within(drawer).getByRole("button", { name: "Close menu" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(menu).toHaveFocus());

    menu.focus();
    await userEvent.keyboard("{Enter}");
    await findOpenPopup("dialog", { name: "Main navigation" });
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  },
};

/** Toggling `navCollapsed` transitions the desktop sidebar between 256px and 64px. */
export const Collapsing: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const aside = canvas.getByRole("navigation", { name: "Main" }).closest("aside");
    await waitFor(() => expect(aside?.getBoundingClientRect().width).toBe(256));
    await userEvent.click(canvas.getByRole("button", { name: "Collapse navigation" }));
    await waitFor(() => expect(aside?.getBoundingClientRect().width).toBe(64));
    await userEvent.click(canvas.getByRole("button", { name: "Collapse navigation" }));
    await waitFor(() => expect(aside?.getBoundingClientRect().width).toBe(256));
  },
};
