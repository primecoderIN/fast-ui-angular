import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastGaugeChartComponent } from "@primecoderin/fast-ui-angular/charts";

const meta: Meta<FastGaugeChartComponent> = {
  title: "Patterns/Charts/GaugeChart",
  component: FastGaugeChartComponent,
  decorators: [moduleMetadata({ imports: [FastGaugeChartComponent] })],
  args: { value: 88, label: "Accessibility Score", displayValue: "88%" },
  render: (args) => ({
    props: args,
    template: `<fast-gauge-chart [value]="value" [label]="label" [displayValue]="displayValue" />`,
  }),
};

export default meta;
type Story = StoryObj<FastGaugeChartComponent>;

export const Playground: Story = {};
export const LowScore: Story = { args: { value: 24, label: "Quota Remaining", displayValue: "24%" } };
