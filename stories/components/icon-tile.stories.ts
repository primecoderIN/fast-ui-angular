import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { ShieldCheck, Sparkles, Zap } from "lucide";
import { FastIconComponent, FastIconTileComponent, type IconTileTone } from "@primecoderin/fast-ui-angular";

const TONES: readonly IconTileTone[] = [
  "brand",
  "accent",
  "sky",
  "success",
  "warning",
  "error",
  "info",
  "neutral",
  "pending",
  "reserved",
];

const meta: Meta<FastIconTileComponent> = {
  title: "Components/IconTile",
  component: FastIconTileComponent,
  decorators: [moduleMetadata({ imports: [FastIconComponent, FastIconTileComponent] })],
  args: { tone: "brand", size: "medium" },
  argTypes: {
    tone: { control: "select", options: [...TONES] },
    size: { control: "select", options: ["small", "medium", "large"] },
  },
  render: (args) => ({
    props: { ...args, zapIcon: Zap },
    template: `<fast-icon-tile [icon]="zapIcon" [tone]="tone" [size]="size" />`,
  }),
};

export default meta;
type Story = StoryObj<FastIconTileComponent>;

/** Tinted rounded square holding a decorative foundation icon (`aria-hidden="true"`). */
export const Playground: Story = {};

/** All ten semantic and brand tones paired with matching border and foreground tokens. */
export const Tones: Story = {
  render: (args) => ({
    props: { ...args, zapIcon: Zap, tones: TONES },
    template: `
      <div class="flex flex-wrap gap-3">
        @for (t of tones; track t) {
          <div class="flex flex-col items-center gap-1.5">
            <fast-icon-tile [icon]="zapIcon" [size]="size" [tone]="t" />
            <span class="text-caption text-fg-secondary">{{ t }}</span>
          </div>
        }
      </div>
    `,
  }),
};

/** Small (32px) heads a list row, medium (38px) a section heading, large (42px) a dialog header. */
export const Sizes: Story = {
  render: (args) => ({
    props: { ...args, zapIcon: Zap },
    template: `
      <div class="flex items-end gap-3">
        <fast-icon-tile [icon]="zapIcon" [tone]="tone" size="small" />
        <fast-icon-tile [icon]="zapIcon" [tone]="tone" size="medium" />
        <fast-icon-tile [icon]="zapIcon" [tone]="tone" size="large" />
      </div>
    `,
  }),
};

/** `FastIconComponent` also renders standalone Lucide nodes or named `FAST_ICONS` entries directly. */
export const StandaloneIcon: Story = {
  render: () => ({
    props: { shieldIcon: ShieldCheck, sparklesIcon: Sparkles },
    template: `
      <div class="flex items-center gap-4 text-primary-text">
        <fast-icon icon="dashboard" className="size-5" />
        <fast-icon icon="bolt" className="size-5" />
        <fast-icon [icon]="shieldIcon" className="size-5" />
        <fast-icon [icon]="sparklesIcon" className="size-6" />
      </div>
    `,
  }),
};
