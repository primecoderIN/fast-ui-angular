import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastStatusBadgeComponent, type StatusTone } from "@primecoderin/fast-ui-angular";

const STATUSES: readonly { tone: StatusTone; label: string }[] = [
  { tone: "success", label: "Active" },
  { tone: "info", label: "In progress" },
  { tone: "warning", label: "Needs review" },
  { tone: "error", label: "Failed" },
  { tone: "neutral", label: "Inactive" },
  { tone: "pending", label: "Pending" },
  { tone: "reserved", label: "On hold" },
];

const meta: Meta<FastStatusBadgeComponent> = {
  title: "Components/StatusBadge",
  component: FastStatusBadgeComponent,
  decorators: [moduleMetadata({ imports: [FastStatusBadgeComponent] })],
  args: {
    tone: "success",
    label: "Active",
    size: "medium",
    dot: false,
  },
  argTypes: {
    tone: { control: "select", options: ["success", "info", "warning", "error", "neutral", "pending", "reserved"] },
    size: { control: "select", options: ["small", "medium"] },
    dot: { control: "boolean" },
    label: { control: "text" },
  },
  render: (args) => ({
    props: { ...args },
    template: `<fast-status-badge [tone]="tone" [label]="label" [size]="size" [dot]="dot" />`,
  }),
};

export default meta;
type Story = StoryObj<FastStatusBadgeComponent>;

/** Pill-shaped status label mapped to one of seven semantic tones. */
export const Playground: Story = {};

/** The seven tones, each paired with a representative status; callers map domain statuses to tones. */
export const Tones: Story = {
  render: (args) => ({
    props: { size: args.size, dot: args.dot, statuses: STATUSES },
    template: `
      <div class="flex flex-wrap items-center gap-2">
        @for (item of statuses; track item.tone) {
          <fast-status-badge [tone]="item.tone" [label]="item.label" [size]="size" [dot]="dot" />
        }
      </div>
    `,
  }),
};

/** `dot` renders a haloed status dot in the tone's solid colour ahead of the label. */
export const WithDot: Story = {
  ...Tones,
  args: { dot: true },
};

/** Small is the tighter pill for dense tables; medium enforces a minimum width so badge columns line up cleanly. */
export const Small: Story = {
  ...Tones,
  args: { size: "small" },
};
