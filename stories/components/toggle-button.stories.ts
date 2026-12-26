import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { Star } from "lucide";
import { FastToggleButtonComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastToggleButtonComponent> = {
  title: "Components/ToggleButton",
  component: FastToggleButtonComponent,
  decorators: [moduleMetadata({ imports: [FastToggleButtonComponent] })],
  args: { pressed: true, size: "medium", disabled: false },
  argTypes: { size: { control: "select", options: ["small", "medium", "large"] } },
  render: (args) => ({
    props: { ...args, starIcon: Star },
    template: `<fast-toggle-button [(pressed)]="pressed" [icon]="starIcon" [size]="size" [disabled]="disabled">{{ pressed ? 'Pinned' : 'Pin item' }}</fast-toggle-button>`,
  }),
};

export default meta;
type Story = StoryObj<FastToggleButtonComponent>;

export const Playground: Story = {};
