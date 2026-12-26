import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastProgressCircleComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastProgressCircleComponent> = {
  title: "Components/ProgressCircle",
  component: FastProgressCircleComponent,
  decorators: [moduleMetadata({ imports: [FastProgressCircleComponent] })],
  args: { value: 78, tone: "brand" },
  argTypes: { tone: { control: "select", options: ["brand", "success", "warning", "error", "info"] } },
  render: (args) => ({
    props: args,
    template: `<fast-progress-circle [value]="value" [tone]="tone" />`,
  }),
};

export default meta;
type Story = StoryObj<FastProgressCircleComponent>;

export const Playground: Story = {};

export const Tones: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-4">
        <fast-progress-circle [value]="84" tone="success" />
        <fast-progress-circle [value]="42" tone="warning" />
        <fast-progress-circle [value]="18" tone="error" />
        <fast-progress-circle [value]="65" tone="brand" />
      </div>
    `,
  }),
};
