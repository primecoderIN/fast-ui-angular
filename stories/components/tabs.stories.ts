import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { Activity, LayoutGrid, Settings } from "lucide";
import { expect, userEvent, within } from "storybook/test";
import { FastTabComponent, FastTabsComponent, type TabItem } from "@primecoderin/fast-ui-angular";
import { keyboardFocus, readingKeys } from "../keyboard";

const ITEMS: readonly TabItem[] = [
  { id: "overview", label: "Overview" },
  { id: "activity", label: "Activity" },
  { id: "members", label: "Members" },
  { id: "history", label: "History", disabled: true },
];

const ICON_ITEMS: readonly TabItem[] = [
  { id: "overview", label: "Overview", icon: LayoutGrid },
  { id: "activity", label: "Activity", icon: Activity, badge: "12" },
  { id: "settings", label: "Settings", icon: Settings },
];

const meta: Meta<FastTabsComponent> = {
  title: "Components/Tabs",
  component: FastTabsComponent,
  decorators: [moduleMetadata({ imports: [FastTabsComponent, FastTabComponent] })],
  args: {
    items: ITEMS,
    value: "overview",
    variant: "underline",
    size: "medium",
    ariaLabel: "Project sections",
  },
  argTypes: {
    variant: { control: "select", options: ["underline", "pills"] },
    size: { control: "select", options: ["small", "medium", "large"] },
    ariaLabel: { control: "text" },
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <div class="max-w-xl">
        <fast-tabs
          [items]="items"
          [(value)]="value"
          [variant]="variant"
          [size]="size"
          [aria-label]="ariaLabelText"
        >
          <p class="m-0 py-2 text-body-sm text-fg-secondary">The {{ value }} panel.</p>
        </fast-tabs>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastTabsComponent>;

/** Controlled tab bar linking each tab to its `tabpanel` via `aria-controls` and `aria-labelledby`. */
export const Playground: Story = {};

/** Tabs can include leading icons and optional count badges alongside each label. */
export const WithIcons: Story = {
  args: {
    items: ICON_ITEMS,
    value: "overview",
  },
};

/** Pill variant places tabs inside a subtle bordered track for secondary view switching. */
export const Pills: Story = {
  args: {
    variant: "pills",
  },
};

/** Compact tab padding for tight toolbars and drawers. */
export const Small: Story = {
  args: { size: "small" },
};

/** Declarative `<fast-tab>` children let each panel contain rich Angular templates directly in markup. */
export const Declarative: Story = {
  render: () => ({
    template: `
      <div class="max-w-xl">
        <fast-tabs value="summary" aria-label="Declarative tabs">
          <fast-tab id="summary" label="Summary">
            <p class="m-0 py-2 text-body-sm text-fg-secondary">Projected summary template content.</p>
          </fast-tab>
          <fast-tab id="metrics" label="Metrics" badge="3">
            <p class="m-0 py-2 text-body-sm text-fg-secondary">Projected metrics template content.</p>
          </fast-tab>
          <fast-tab id="audit" label="Audit" disabled>
            <p class="m-0 py-2 text-body-sm text-fg-secondary">Disabled tab content.</p>
          </fast-tab>
        </fast-tabs>
      </div>
    `,
  }),
};

/** Roomier tab padding for top-level page headers. */
export const Large: Story = {
  args: { size: "large" },
};

/**
 * Tab enters the tab row at the active tab. Arrow keys move between enabled tabs (mirrored in right-to-left)
 * and activate them immediately; Home and End jump to the first and last enabled tabs.
 */
export const Keyboard: Story = {
  ...keyboardFocus('[role="tab"][aria-selected="true"]'),
};

/**
 * Clicking a tab selects it and connects it to its named panel. Arrow keys move and activate across enabled
 * tabs, skipping disabled items and wrapping from the last enabled tab back to the first.
 */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const activity = canvas.getByRole("tab", { name: "Activity" });
    await userEvent.click(activity);
    await expect(activity).toHaveAttribute("aria-selected", "true");
    const panel = canvas.getByRole("tabpanel", { name: "Activity" });
    await expect(panel).toHaveTextContent("The activity panel.");
    await expect(activity).toHaveAttribute("aria-controls", panel.id);

    await userEvent.keyboard(readingKeys().next);
    const members = canvas.getByRole("tab", { name: "Members" });
    await expect(members).toHaveFocus();
    await expect(members).toHaveAttribute("aria-selected", "true");

    const history = canvas.getByRole("tab", { name: "History" });
    await expect(history).toBeDisabled();
    await expect(history).toHaveAttribute("aria-disabled", "true");
    await expect(history).toHaveAttribute("aria-selected", "false");

    // Disabled tab is skipped and arrowing past the last enabled tab wraps to the first.
    await userEvent.keyboard(readingKeys().next);
    const overview = canvas.getByRole("tab", { name: "Overview" });
    await expect(overview).toHaveFocus();
    await expect(overview).toHaveAttribute("aria-selected", "true");

    await userEvent.keyboard("{End}");
    await expect(members).toHaveFocus();
    await userEvent.keyboard("{Home}");
    await expect(overview).toHaveFocus();
  },
};

/**
 * Right to left, the tab row flows from the right and arrow keys mirror it: ArrowLeft advances to the next tab
 * and ArrowRight moves back.
 */
export const RightToLeft: Story = {
  tags: ["!autodocs"],
  globals: { direction: "rtl" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("tab", { name: "Overview" }));
    await userEvent.keyboard("{ArrowLeft}");
    await expect(canvas.getByRole("tab", { name: "Activity" })).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("tab", { name: "Overview" })).toHaveFocus();
  },
};
