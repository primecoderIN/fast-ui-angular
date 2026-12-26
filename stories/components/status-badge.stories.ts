import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastStatusBadgeComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastStatusBadgeComponent> = {
  title: "Components/StatusBadge",
  component: FastStatusBadgeComponent,
  decorators: [moduleMetadata({ imports: [FastStatusBadgeComponent] })],
  args: { tone: "success", label: "Active", size: "medium", dot: true },
  argTypes: {
    tone: { control: "select", options: ["success", "warning", "error", "info", "neutral", "pending", "reserved"] },
    size: { control: "select", options: ["small", "medium"] },
  },
  render: (args) => ({
    props: args,
    template: `<fast-status-badge [tone]="tone" [label]="label" [size]="size" [dot]="dot" />`,
  }),
};

export default meta;
type Story = StoryObj<FastStatusBadgeComponent>;

export const Playground: Story = {};

export const AllTones: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-2">
        <fast-status-badge tone="success" label="Active" [dot]="true" />
        <fast-status-badge tone="warning" label="Degraded" [dot]="true" />
        <fast-status-badge tone="error" label="Incident" [dot]="true" />
        <fast-status-badge tone="info" label="Deploying" [dot]="true" />
        <fast-status-badge tone="pending" label="Queued" [dot]="true" />
        <fast-status-badge tone="reserved" label="On hold" [dot]="true" />
        <fast-status-badge tone="neutral" label="Archived" [dot]="true" />
      </div>
    `,
  }),
};
