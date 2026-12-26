import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastAvatarComponent, FastIndicatorComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastIndicatorComponent> = {
  title: "Components/Indicator",
  component: FastIndicatorComponent,
  decorators: [moduleMetadata({ imports: [FastAvatarComponent, FastIndicatorComponent] })],
  args: { count: 7, tone: "brand" },
  argTypes: { tone: { control: "select", options: ["brand", "success", "warning", "error", "info", "neutral"] } },
  render: (args) => ({
    props: args,
    template: `
      <fast-indicator [count]="count" [tone]="tone">
        <fast-avatar name="Sanjeev Kumar" size="medium" />
      </fast-indicator>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastIndicatorComponent>;

export const Playground: Story = {};
export const DotOnly: Story = {
  render: () => ({
    template: `
      <fast-indicator [dot]="true" tone="success">
        <fast-avatar name="Maya Lin" size="medium" />
      </fast-indicator>
    `,
  }),
};
