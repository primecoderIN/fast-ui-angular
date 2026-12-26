import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastBarChartComponent } from "@primecoderin/fast-ui-angular/charts";
import { CHART_DATA, CHART_SERIES } from "./chart-data";

const meta: Meta<FastBarChartComponent> = {
  title: "Patterns/Charts/BarChart",
  component: FastBarChartComponent,
  decorators: [moduleMetadata({ imports: [FastBarChartComponent] })],
  args: { data: CHART_DATA, xKey: "month", series: CHART_SERIES, title: "Monthly conversions", showLegend: true },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-2xl"><fast-bar-chart [data]="data" [xKey]="xKey" [series]="series" [title]="title" [showLegend]="showLegend" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastBarChartComponent>;

export const Playground: Story = {};
export const Empty: Story = { args: { data: [] } };
