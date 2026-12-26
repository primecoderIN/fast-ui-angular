import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { ShieldCheck, Sparkles, Zap } from "lucide";
import { FastIconComponent, FastIconTileComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastIconTileComponent> = {
  title: "Components/IconTile",
  component: FastIconTileComponent,
  decorators: [moduleMetadata({ imports: [FastIconComponent, FastIconTileComponent] })],
  args: { tone: "brand", size: "medium" },
  argTypes: {
    tone: { control: "select", options: ["brand", "success", "warning", "error", "info", "neutral", "reserved"] },
    size: { control: "select", options: ["small", "medium", "large"] },
  },
  render: (args) => ({
    props: { ...args, zapIcon: Zap },
    template: `<fast-icon-tile [icon]="zapIcon" [tone]="tone" [size]="size" />`,
  }),
};

export default meta;
type Story = StoryObj<FastIconTileComponent>;

export const Playground: Story = {};

export const TonesAndIcon: Story = {
  render: () => ({
    props: { zapIcon: Zap, shieldIcon: ShieldCheck, sparklesIcon: Sparkles },
    template: `
      <div class="flex flex-wrap items-center gap-3">
        <fast-icon-tile [icon]="zapIcon" tone="brand" />
        <fast-icon-tile [icon]="shieldIcon" tone="success" />
        <fast-icon-tile [icon]="sparklesIcon" tone="info" />
        <fast-icon-tile [icon]="zapIcon" tone="warning" />
        <fast-icon-tile [icon]="zapIcon" tone="error" />
        <fast-icon [icon]="sparklesIcon" className="size-6 text-primary-text" />
      </div>
    `,
  }),
};
