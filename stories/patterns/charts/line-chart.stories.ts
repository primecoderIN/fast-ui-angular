import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastLineChartComponent } from "@primecoderin/fast-ui-angular/charts";
import { CHART_DATA, CHART_SERIES } from "./chart-data";

const meta: Meta<FastLineChartComponent> = {
  title: "Patterns/Charts/LineChart",
  component: FastLineChartComponent,
  decorators: [moduleMetadata({ imports: [FastLineChartComponent] })],
  args: { data: CHART_DATA, xKey: "month", series: CHART_SERIES, title: "Monthly growth", showLegend: true },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-2xl"><fast-line-chart [data]="data" [xKey]="xKey" [series]="series" [title]="title" [showLegend]="showLegend" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastLineChartComponent>;

export const Playground: Story = {};
export const Empty: Story = { args: { data: [] } };
