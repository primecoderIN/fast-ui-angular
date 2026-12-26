import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { Bell } from "lucide";
import { FastEmptyStateComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastEmptyStateComponent> = {
  title: "Patterns/EmptyState",
  component: FastEmptyStateComponent,
  decorators: [moduleMetadata({ imports: [FastEmptyStateComponent] })],
  args: {
    title: "No webhooks configured",
    description: "Add an HTTPS endpoint to stream real-time deployment events.",
    compact: false,
  },
  render: (args) => ({
    props: { ...args, bellIcon: Bell },
    template: `<fast-empty-state [title]="title" [description]="description" [icon]="bellIcon" [compact]="compact" />`,
  }),
};

export default meta;
type Story = StoryObj<FastEmptyStateComponent>;

export const Playground: Story = {};
export const Compact: Story = { args: { compact: true } };
