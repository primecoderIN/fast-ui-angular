import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastResizablePanelsComponent } from "@primecoderin/fast-ui-angular";

const PANELS = [
  { id: "left", defaultSize: 40, minSize: 20, content: "Left resizable pane (drag divider)" },
  { id: "right", defaultSize: 60, minSize: 20, content: "Right resizable pane" },
];

const meta: Meta<FastResizablePanelsComponent> = {
  title: "Patterns/ResizablePanels",
  component: FastResizablePanelsComponent,
  decorators: [moduleMetadata({ imports: [FastResizablePanelsComponent] })],
  args: { panels: PANELS },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-2xl"><fast-resizable-panels [panels]="panels" className="h-40" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastResizablePanelsComponent>;

export const Playground: Story = {};
