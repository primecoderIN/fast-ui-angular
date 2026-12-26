import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastProgressBarComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastProgressBarComponent> = {
  title: "Components/ProgressBar",
  component: FastProgressBarComponent,
  decorators: [moduleMetadata({ imports: [FastProgressBarComponent] })],
  args: { value: 68, tone: "brand", showLabel: true },
  argTypes: { tone: { control: "select", options: ["brand", "success", "warning", "error", "info"] } },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-md"><fast-progress-bar [value]="value" [tone]="tone" [showLabel]="showLabel" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastProgressBarComponent>;

export const Playground: Story = {};

export const Tones: Story = {
  render: () => ({
    template: `
      <div class="flex max-w-md flex-col gap-3">
        <fast-progress-bar [value]="72" tone="brand" [showLabel]="true" />
        <fast-progress-bar [value]="100" tone="success" [showLabel]="true" />
        <fast-progress-bar [value]="55" tone="warning" [showLabel]="true" />
        <fast-progress-bar [value]="25" tone="error" [showLabel]="true" />
      </div>
    `,
  }),
};
