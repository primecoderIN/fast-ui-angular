import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { CircleAlert, CircleCheck, Clock, Info, Lock, SearchX, TriangleAlert } from "lucide";
import { FastStateIconComponent, type FastIconNode, type ToneName } from "@primecoderin/fast-ui-angular";

const STATES: readonly { tone: ToneName; icon: FastIconNode; label: string }[] = [
  { tone: "neutral", icon: SearchX, label: "No results" },
  { tone: "success", icon: CircleCheck, label: "Done" },
  { tone: "error", icon: CircleAlert, label: "Failed" },
  { tone: "warning", icon: TriangleAlert, label: "Attention" },
  { tone: "info", icon: Info, label: "Information" },
  { tone: "pending", icon: Clock, label: "Pending" },
  { tone: "reserved", icon: Lock, label: "Reserved" },
];

const meta: Meta<FastStateIconComponent> = {
  title: "Components/StateIcon",
  component: FastStateIconComponent,
  decorators: [moduleMetadata({ imports: [FastStateIconComponent] })],
  args: {
    tone: "neutral",
    size: "medium",
    icon: SearchX,
  },
  argTypes: {
    tone: { control: "select", options: ["neutral", "success", "error", "warning", "info", "pending", "reserved"] },
    size: { control: "select", options: ["small", "medium", "large"] },
    icon: { control: false },
  },
  render: (args) => ({
    props: { ...args },
    template: `<fast-state-icon [tone]="tone" [size]="size" [icon]="icon" />`,
  }),
};

export default meta;
type Story = StoryObj<FastStateIconComponent>;

/** Circular tinted disc housing a semantic state icon for empty states, results, and confirmation banners. */
export const Playground: Story = {};

/** All seven semantic tones paired with their characteristic empty, confirmation, warning, or error icons. */
export const Tones: Story = {
  render: (args) => ({
    props: { size: args.size, states: STATES },
    template: `
      <div class="flex flex-wrap gap-6">
        @for (item of states; track item.tone) {
          <div class="flex flex-col items-center gap-2">
            <fast-state-icon [tone]="item.tone" [icon]="item.icon" [size]="size" />
            <span class="text-caption text-fg-secondary">{{ item.label }}</span>
          </div>
        }
      </div>
    `,
  }),
};

/** Small (40px), medium (48px), and large (64px) diameters for inline notifications through full-page results. */
export const Sizes: Story = {
  render: (args) => ({
    props: { tone: args.tone, icon: args.icon },
    template: `
      <div class="flex items-end gap-4">
        <fast-state-icon [tone]="tone" [icon]="icon" size="small" />
        <fast-state-icon [tone]="tone" [icon]="icon" size="medium" />
        <fast-state-icon [tone]="tone" [icon]="icon" size="large" />
      </div>
    `,
  }),
};
