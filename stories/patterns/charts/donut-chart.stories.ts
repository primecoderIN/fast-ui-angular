import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastDonutChartComponent } from "@primecoderin/fast-ui-angular/charts";
import { DONUT_DATA } from "./chart-data";

const meta: Meta<FastDonutChartComponent> = {
  title: "Patterns/Charts/DonutChart",
  component: FastDonutChartComponent,
  decorators: [moduleMetadata({ imports: [FastDonutChartComponent] })],
  args: { data: DONUT_DATA, centerLabel: "Total", centerValue: "166", showLegend: true },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-lg"><fast-donut-chart [data]="data" [centerLabel]="centerLabel" [centerValue]="centerValue" [showLegend]="showLegend" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastDonutChartComponent>;

export const Playground: Story = {};
