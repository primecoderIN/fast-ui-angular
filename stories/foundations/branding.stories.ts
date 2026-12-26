import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, waitFor } from "storybook/test";
import {
  FastAvatarComponent,
  FastButtonComponent,
  FastCheckboxBoxComponent,
  FastPaginationComponent,
  FastSegmentedControlComponent,
  FastStatComponent,
  FastStatGroupComponent,
  FastTabsComponent,
  FastTagComponent,
} from "@primecoderin/fast-ui-angular";

/** Every component that draws in the primary colour, so tenant branding is verified across all of them. */
@Component({
  selector: "sb-branded-components",
  imports: [
    FastAvatarComponent,
    FastButtonComponent,
    FastCheckboxBoxComponent,
    FastPaginationComponent,
    FastSegmentedControlComponent,
    FastStatComponent,
    FastStatGroupComponent,
    FastTabsComponent,
    FastTagComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-2xl flex-col gap-5">
      <div class="flex flex-wrap items-center gap-3">
        <fast-button variant="primary">Primary</fast-button>
        <fast-button variant="outline">Outline</fast-button>
        <fast-button variant="tertiary">Tertiary</fast-button>
        <fast-tag tone="brand">12 projects</fast-tag>
        <fast-avatar name="Jane Doe" />
        <fast-checkbox-box [(checked)]="checked" aria-label="Selected" />
      </div>
      <fast-tabs [items]="tabItems" [(value)]="tab" aria-label="Project sections" />
      <fast-segmented-control [items]="segmentItems" [(value)]="segment" aria-label="Filter by status" />
      <fast-stat-group aria-label="Summary" variant="strip" [columns]="2">
        <fast-stat label="Open" value="24" helperText="Across all teams" />
        <fast-stat label="Done" value="128" />
      </fast-stat-group>
      <fast-pagination [(page)]="page" [(pageSize)]="pageSize" [totalItems]="100" />
    </div>
  `,
})
class BrandedComponentsDemo {
  readonly checked = signal(true);
  readonly tabItems = [
    { id: "overview", label: "Overview", content: "The overview panel." },
    { id: "activity", label: "Activity", content: "Recent workspace activity." },
  ];
  readonly tab = signal("overview");
  readonly segmentItems = [
    { value: "all", label: "All" },
    { value: "active", label: "Active" },
  ];
  readonly segment = signal("active");
  readonly page = signal(2);
  readonly pageSize = signal(20);
}

const readToken = (name: string): string => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

const meta: Meta = {
  title: "Foundations/Branding",
  decorators: [moduleMetadata({ imports: [BrandedComponentsDemo] })],
  render: () => ({ template: `<sb-branded-components />` }),
  parameters: {
    docs: {
      description: {
        component: [
          "A tenant can have its own primary colour without a rebuild: pass `[branding]` to `<fast-design-system-provider>`",
          "or `provideFastUi({ branding })`. Only `primary` is required; hover, pressed, tint, and WCAG-safe text shades",
          "are mixed dynamically from it (toward black in light mode, toward white in dark mode). Text on the primary fill",
          "(`onPrimary`) defaults to dark ink unless the tenant provides a light colour for a deep primary.",
        ].join(" "),
      },
    },
  },
};

export default meta;
type Story = StoryObj;

/** A very light primary. Derived text shades darken to stay readable on white; the primary fill keeps dark ink. */
export const LightPrimary: Story = {
  parameters: { branding: { primary: "lightskyblue" } },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(readToken("--fast-primary")).toBe("lightskyblue"));
    await expect(document.getElementById("fast-tenant-branding")).not.toBeNull();
    await expect(canvasElement).toBeInTheDocument();
  },
};

/** A deep primary paired with light `onPrimary`, so text on the primary fill maintains contrast. */
export const DeepPrimary: Story = {
  tags: ["!autodocs"],
  parameters: { branding: { primary: "rebeccapurple", onPrimary: "white" } },
  play: async () => {
    await waitFor(() => expect(readToken("--fast-primary")).toBe("rebeccapurple"));
    await expect(readToken("--fast-on-primary")).toBe("white");
    await expect(document.getElementById("fast-tenant-branding")).not.toBeNull();
  },
};

/** In the dark theme, derived text shades mix toward white so a light primary stays readable on dark surfaces. */
export const LightPrimaryDark: Story = {
  ...LightPrimary,
  tags: ["!autodocs"],
  globals: { theme: "dark" },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(document.documentElement.dataset["theme"]).toBe("dark"));
    await waitFor(() => expect(readToken("--fast-primary")).toBe("lightskyblue"));
    await expect(canvasElement).toBeInTheDocument();
  },
};

/** A deep primary in the dark theme: derived text shades lighten enough to read on dark surfaces. */
export const DeepPrimaryDark: Story = {
  ...DeepPrimary,
  tags: ["!autodocs"],
  globals: { theme: "dark" },
  play: async () => {
    await waitFor(() => expect(document.documentElement.dataset["theme"]).toBe("dark"));
    await waitFor(() => expect(readToken("--fast-primary")).toBe("rebeccapurple"));
  },
};

/** Unsafe or invalid CSS colours are discarded so `#fast-tenant-branding` is omitted and the default teal stays intact. */
export const InvalidColour: Story = {
  tags: ["!autodocs"],
  parameters: { branding: { primary: "teal; } body { display: none" } },
  play: async () => {
    await waitFor(() => expect(document.getElementById("fast-tenant-branding")).toBeNull());
    await expect(document.body).toBeVisible();
  },
};
