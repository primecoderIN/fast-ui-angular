import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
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
        <fast-checkbox-box [checked]="true" aria-label="Selected" />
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

const meta: Meta = {
  title: "Foundations/Branding",
  decorators: [moduleMetadata({ imports: [BrandedComponentsDemo] })],
  render: () => ({ template: `<sb-branded-components />` }),
  parameters: {
    docs: {
      description: {
        component:
          "Pass `[branding]` to `<fast-design-system-provider>` or `provideFastUi({ branding })` to derive hover, active, tint, and WCAG-safe text shades dynamically at runtime with zero rebuild.",
      },
    },
  },
};

export default meta;
type Story = StoryObj;

/** A light primary colour: derived text shades darken to preserve readable contrast on light surfaces. */
export const LightPrimary: Story = {
  parameters: { branding: { primary: "lightskyblue" } },
};

/** A deep primary colour paired with light `onPrimary` text. */
export const DeepPrimary: Story = {
  parameters: { branding: { primary: "rebeccapurple", onPrimary: "white" } },
};

/** Light primary in dark mode: derived text shades lighten for dark surfaces. */
export const LightPrimaryDark: Story = {
  parameters: { branding: { primary: "lightskyblue" } },
  globals: { theme: "dark" },
};

/** Deep primary in dark mode. */
export const DeepPrimaryDark: Story = {
  parameters: { branding: { primary: "rebeccapurple", onPrimary: "white" } },
  globals: { theme: "dark" },
};

/** Unsafe or invalid CSS colours are discarded so the default teal stays intact. */
export const InvalidColour: Story = {
  parameters: { branding: { primary: "teal; } body { display: none" } },
};
