import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { Plus } from "lucide";
import { FastFloatingActionButtonComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastFloatingActionButtonComponent> = {
  title: "Components/FloatingActionButton",
  component: FastFloatingActionButtonComponent,
  decorators: [moduleMetadata({ imports: [FastFloatingActionButtonComponent] })],
  args: { position: "bottom-end", label: "Quick action" },
  argTypes: { position: { control: "select", options: ["bottom-end", "bottom-start"] } },
  render: (args) => ({
    props: { ...args, plusIcon: Plus },
    template: `
      <div class="relative h-40 rounded-lg border border-dashed border-line bg-faint p-4 text-caption text-fg-secondary">
        Fixed floating action button anchored to viewport corner.
        <fast-floating-action-button [position]="position" [icon]="plusIcon" [label]="label" />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastFloatingActionButtonComponent>;

export const Playground: Story = {};
