import { ChangeDetectionStrategy, Component, input, linkedSignal, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { Calendar, ChartLine, FolderKanban, House, ListFilter, Menu, Settings } from "lucide";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import {
  FastButtonComponent,
  FastDrawerComponent,
  FastIconComponent,
  FastSelectFieldComponent,
  FastTextFieldComponent,
  type DrawerSide,
  type FastIconNode,
  type SelectOption,
} from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";
import { findOpenPopup } from "../popup";

const STATUS_OPTIONS: readonly SelectOption[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "archived", label: "Archived" },
];

const NAV_LINKS: readonly { label: string; icon: FastIconNode }[] = [
  { label: "Home", icon: House },
  { label: "Projects", icon: FolderKanban },
  { label: "Calendar", icon: Calendar },
  { label: "Reports", icon: ChartLine },
  { label: "Settings", icon: Settings },
];

@Component({
  selector: "sb-drawer-filters-host",
  imports: [FastButtonComponent, FastDrawerComponent, FastTextFieldComponent, FastSelectFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col items-start gap-2">
      <fast-button variant="secondary" [icon]="filterIcon" (clicked)="open.set(true)">Filters</fast-button>
      <fast-drawer
        [(open)]="open"
        title="Filters"
        [icon]="filterIcon"
        [side]="side()"
        [size]="size()"
        closeLabel="Close filters"
      >
        <form class="flex flex-col gap-4" (submit)="onSubmit($event)">
          <fast-text-field label="Keyword" placeholder="e.g. invoice" [(value)]="keyword" />
          <fast-select-field label="Status" [options]="statusOptions" [(value)]="status" />
          <button type="submit" class="sr-only" tabindex="-1">Submit</button>
        </form>
        <div slot="actions" class="flex w-full items-center justify-between gap-2">
          <fast-button variant="tertiary" size="small" (clicked)="reset()">Reset</fast-button>
          <fast-button variant="primary" (clicked)="apply()">Apply</fast-button>
        </div>
      </fast-drawer>
      <code class="text-caption text-fg-secondary">applied: {{ applied() || "none" }}</code>
    </div>
  `,
})
class DrawerFiltersHostComponent {
  readonly side = input<DrawerSide>("end");
  readonly size = input<"narrow" | "default" | "wide">("default");
  readonly initialOpen = input<boolean>(false);

  protected readonly filterIcon = ListFilter;
  protected readonly statusOptions = STATUS_OPTIONS;
  protected readonly open = linkedSignal(() => this.initialOpen());
  protected readonly keyword = signal("");
  protected readonly status = signal("all");
  protected readonly applied = signal("");

  protected reset(): void {
    this.keyword.set("");
    this.status.set("all");
  }

  protected apply(): void {
    this.applied.set(`${this.keyword() || "*"} (${this.status()})`);
    this.open.set(false);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.apply();
  }
}

@Component({
  selector: "sb-drawer-plain-host",
  imports: [FastButtonComponent, FastDrawerComponent, FastTextFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fast-button variant="secondary" [icon]="filterIcon" (clicked)="open.set(true)">Filters</fast-button>
    <fast-drawer [(open)]="open" title="Filters" [icon]="filterIcon" closeLabel="Close filters">
      <fast-text-field label="Keyword" placeholder="e.g. invoice" [(value)]="keyword" />
      <div slot="actions" class="w-full">
        <fast-button variant="secondary" [fullWidth]="true" (clicked)="open.set(false)">Done</fast-button>
      </div>
    </fast-drawer>
  `,
})
class DrawerPlainHostComponent {
  protected readonly filterIcon = ListFilter;
  protected readonly open = signal(false);
  protected readonly keyword = signal("");
}

@Component({
  selector: "sb-drawer-sides-host",
  imports: [FastButtonComponent, FastDrawerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-wrap gap-2">
      <fast-button variant="secondary" (clicked)="openSide('end')">End (default)</fast-button>
      <fast-button variant="secondary" (clicked)="openSide('start')">Start</fast-button>
      <fast-button variant="secondary" (clicked)="openSide('top')">Top</fast-button>
      <fast-button variant="secondary" (clicked)="openSide('bottom')">Bottom</fast-button>
    </div>
    <fast-drawer
      [(open)]="open"
      [side]="activeSide()"
      [title]="'Drawer side: ' + activeSide()"
      description="Logical start/end edges automatically mirror in right-to-left layouts."
    >
      <p class="m-0 text-body-sm text-fg-secondary">
        Press Escape or click the dimmed scrim outside this panel to dismiss it.
      </p>
      <div slot="actions">
        <fast-button variant="primary" (clicked)="open.set(false)">Close</fast-button>
      </div>
    </fast-drawer>
  `,
})
class DrawerSidesHostComponent {
  protected readonly open = signal(false);
  protected readonly activeSide = signal<DrawerSide>("end");

  protected openSide(side: DrawerSide): void {
    this.activeSide.set(side);
    this.open.set(true);
  }
}

@Component({
  selector: "sb-drawer-nav-host",
  imports: [FastButtonComponent, FastDrawerComponent, FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fast-button
      variant="secondary"
      [iconOnly]="true"
      aria-label="Open navigation"
      [icon]="menuIcon"
      (clicked)="open.set(true)"
    />
    <fast-drawer [(open)]="open" title="Navigation" side="start" [hideTitle]="true" padding="none">
      <nav aria-label="Main" class="flex flex-col gap-1 p-4">
        @for (item of links; track item.label) {
          <a
            [attr.href]="'#' + item.label.toLowerCase()"
            class="flex items-center gap-3 rounded-md px-3 py-2.5 text-body-sm text-fg-secondary no-underline hover:bg-primary-light hover:text-primary-text"
            (click)="onNavigate($event)"
          >
            <fast-icon [icon]="item.icon" className="size-4.5" />
            <span>{{ item.label }}</span>
          </a>
        }
      </nav>
    </fast-drawer>
  `,
})
class DrawerNavHostComponent {
  protected readonly menuIcon = Menu;
  protected readonly links = NAV_LINKS;
  protected readonly open = signal(false);

  protected onNavigate(event: Event): void {
    event.preventDefault();
    this.open.set(false);
  }
}

const meta: Meta<FastDrawerComponent> = {
  title: "Patterns/Drawer",
  component: FastDrawerComponent,
  decorators: [
    moduleMetadata({
      imports: [
        FastDrawerComponent,
        DrawerFiltersHostComponent,
        DrawerPlainHostComponent,
        DrawerSidesHostComponent,
        DrawerNavHostComponent,
      ],
    }),
  ],
  args: {
    open: false,
    side: "end",
    size: "default",
  },
  argTypes: {
    side: { control: "select", options: ["end", "start", "top", "bottom"] satisfies DrawerSide[] },
    size: { control: "select", options: ["narrow", "default", "wide"] },
  },
  render: (args) => ({
    props: args,
    template: `<sb-drawer-filters-host [initialOpen]="open" [side]="side" [size]="size" />`,
  }),
};

export default meta;
type Story = StoryObj<FastDrawerComponent>;

/** Logical end-edge filter panel with form fields, Reset/Apply footer actions, focus trap, and Escape dismissal. */
export const Playground: Story = {};

/** All four edge placements (`"end"`, `"start"`, `"top"`, `"bottom"`) with logical RTL mirroring on `start` and `end`. */
export const Sides: Story = {
  render: () => ({
    template: `<sb-drawer-sides-host />`,
  }),
};

/** Without a `<form>` wrapper, pressing Enter in a field does not submit and footer actions close the drawer directly. */
export const WithoutForm: Story = {
  render: () => ({
    template: `<sb-drawer-plain-host />`,
  }),
};

/**
 * Navigation drawer anchored to `side="start"` with `hideTitle="true"` (keeping the accessible title for screen readers)
 * and `padding="none"` so the navigation list controls its own padding.
 */
export const Navigation: Story = {
  render: () => ({
    template: `<sb-drawer-nav-host />`,
  }),
};

/** Resizable edge drawer (`resizable`) supporting both pointer drag and keyboard `ArrowLeft`/`ArrowRight`/`Home`/`End` resizing. */
export const Resizable: Story = {
  render: () => ({
    template: `
      <fast-drawer [open]="true" title="Resizable Inspector" resizable [minSize]="280" [maxSize]="720">
        <p class="m-0 text-body-sm text-fg-secondary">
          Drag the inner border or focus the separator handle and press Arrow keys to resize this drawer.
        </p>
      </fast-drawer>
    `,
  }),
};

/** Focus moves directly into the first editable field on open, stays trapped while open, and returns to the trigger on Escape. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** Submitting the form with Enter closes the drawer; backdrop click and Escape dismiss it and restore focus to the opener. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const open = canvas.getByRole("button", { name: "Filters" });

    await userEvent.click(open);
    const drawer = await findOpenPopup("dialog", { name: "Filters" });
    const keyword = within(drawer).getByLabelText("Keyword");
    await waitFor(() => expect(keyword).toHaveFocus());
    await expect(keyword.closest("form")).not.toBeNull();
    await userEvent.type(keyword, "invoice{Enter}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(canvas.getByText("applied: invoice (all)")).toBeVisible();

    await userEvent.click(open);
    const reopened = await findOpenPopup("dialog", { name: "Filters" });
    if (reopened.parentElement) await userEvent.click(reopened.parentElement);
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

    await userEvent.click(open);
    await findOpenPopup("dialog", { name: "Filters" });
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(open).toHaveFocus());
  },
};

/** Without a form wrapper, Enter leaves the drawer open until Done is clicked explicitly. */
export const WithoutFormInteractions: Story = {
  tags: ["!autodocs"],
  render: () => ({
    template: `<sb-drawer-plain-host />`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Filters" }));
    const drawer = await findOpenPopup("dialog", { name: "Filters" });
    const keyword = within(drawer).getByLabelText("Keyword");
    await waitFor(() => expect(keyword).toHaveFocus());
    await expect(drawer.querySelector("form")).toBeNull();
    await userEvent.type(keyword, "invoice{Enter}");
    await expect(drawer).toBeVisible();

    await userEvent.click(within(drawer).getByRole("button", { name: "Done" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  },
};

/** Navigation drawer stays named `"Navigation"` despite `hideTitle`, traps focus inside, and closes via backdrop click or Escape. */
export const NavigationInteractions: Story = {
  tags: ["!autodocs"],
  render: () => ({
    template: `<sb-drawer-nav-host />`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const open = canvas.getByRole("button", { name: "Open navigation" });

    await userEvent.click(open);
    const drawer = await findOpenPopup("dialog", { name: "Navigation" });
    await waitFor(() => expect(drawer).toContainElement(document.activeElement as HTMLElement));
    await expect(within(drawer).getByRole("navigation", { name: "Main" })).toBeVisible();
    if (drawer.parentElement) await userEvent.click(drawer.parentElement);
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

    await userEvent.click(open);
    await findOpenPopup("dialog", { name: "Navigation" });
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(open).toHaveFocus());
  },
};
