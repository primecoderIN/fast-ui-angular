import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastTimelineComponent } from "@primecoderin/fast-ui-angular";

const EVENTS = [
  { id: "t1", title: "161 design tokens generated", timestamp: "Phase 0", tone: "success" as const },
  { id: "t2", title: "166 standalone components built", timestamp: "Phases 2–5", tone: "info" as const },
  { id: "t3", title: "Storybook 11 & MCP verified", timestamp: "Phase 6", tone: "reserved" as const },
];

const meta: Meta<FastTimelineComponent> = {
  title: "Patterns/Timeline",
  component: FastTimelineComponent,
  decorators: [moduleMetadata({ imports: [FastTimelineComponent] })],
  args: { events: EVENTS, compact: false },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-md"><fast-timeline [events]="events" [compact]="compact" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastTimelineComponent>;

export const Playground: Story = {};
