import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastButtonComponent, FastTooltipComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastTooltipComponent> = {
  title: "Components/Tooltip",
  component: FastTooltipComponent,
  decorators: [moduleMetadata({ imports: [FastButtonComponent, FastTooltipComponent] })],
  args: { content: "Keyboard & pointer accessible tooltip" },
  render: (args) => ({
    props: args,
    template: `
      <fast-tooltip [content]="content">
        <fast-button variant="secondary">Hover or focus me</fast-button>
      </fast-tooltip>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastTooltipComponent>;

export const Playground: Story = {};
