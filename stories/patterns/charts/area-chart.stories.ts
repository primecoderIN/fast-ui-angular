import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastAreaChartComponent } from "@primecoderin/fast-ui-angular/charts";
import { CHART_DATA, CHART_SERIES } from "./chart-data";

const meta: Meta<FastAreaChartComponent> = {
  title: "Patterns/Charts/AreaChart",
  component: FastAreaChartComponent,
  decorators: [moduleMetadata({ imports: [FastAreaChartComponent] })],
  args: {
    data: CHART_DATA,
    xKey: "month",
    series: CHART_SERIES,
    title: "Orders and returns per month",
    showLegend: true,
  },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-2xl"><fast-area-chart [data]="data" [xKey]="xKey" [series]="series" [title]="title" [showLegend]="showLegend" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastAreaChartComponent>;

export const Playground: Story = {};
export const Empty: Story = { args: { data: [] } };
