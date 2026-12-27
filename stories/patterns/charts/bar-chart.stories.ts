import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, fireEvent, waitFor, within } from "storybook/test";
import { FastBarChartComponent } from "@primecoderin/fast-ui-angular/charts";
import { CARTESIAN_ARGS, ORDERS } from "./chart-data";

const meta: Meta<FastBarChartComponent> = {
  title: "Patterns/Charts/BarChart",
  component: FastBarChartComponent,
  decorators: [moduleMetadata({ imports: [FastBarChartComponent] })],
  args: {
    ...CARTESIAN_ARGS,
    stacked: false,
    height: 240,
    showGrid: true,
    hideGrid: false,
    showLegend: true,
    hideLegend: false,
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <div class="w-full max-w-160">
        <fast-bar-chart
          [data]="data"
          [xKey]="xKey"
          [xLabel]="xLabel"
          [series]="series"
          [stacked]="stacked"
          [title]="title"
          [height]="height"
          [formatValue]="formatValue"
          [showGrid]="showGrid"
          [hideGrid]="hideGrid"
          [showLegend]="showLegend"
          [hideLegend]="hideLegend"
          [aria-label]="ariaLabelText"
        />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastBarChartComponent>;

/** Grouped bars side by side for each month: six months × two series render twelve SVG bar paths plus an accessible table. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvasElement.querySelectorAll("svg path[data-bar]")).toHaveLength(12);
    await expect(canvas.getByRole("table", { name: "Orders and returns per month" })).toBeInTheDocument();
  },
};

/** `stacked` combines all series into one vertical bar per category. */
export const Stacked: Story = {
  args: { stacked: true },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("svg path[data-bar]")).toHaveLength(12);
  },
};

/** Single-series bar chart hiding the redundant legend (`hideLegend: true`). */
export const SingleSeries: Story = {
  args: {
    series: ORDERS,
    hideLegend: true,
    ariaLabel: "Orders per month",
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("svg path[data-bar]")).toHaveLength(6);
    await expect(canvasElement.querySelector("ul")).toBeNull();
  },
};

/** Custom `formatValue` formats Y-axis ticks, hover tooltips, and accessible table cells consistently. */
export const Formatted: Story = {
  args: {
    series: [{ key: "revenue", label: "Revenue" }],
    ariaLabel: "Revenue per month",
    hideLegend: true,
    formatValue: (value: number) => `$${value.toLocaleString("en")}`,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      within(canvas.getByRole("table", { name: "Revenue per month" })).getByRole("cell", { name: "$7,600" }),
    ).toBeInTheDocument();
  },
};

/** Empty data draws axes only and keeps a header-only accessible table with zero bar paths. */
export const Empty: Story = {
  args: { data: [] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      within(canvas.getByRole("table", { name: "Orders and returns per month" })).getAllByRole("row"),
    ).toHaveLength(1);
    await expect(canvasElement.querySelectorAll("svg path[data-bar]")).toHaveLength(0);
  },
};

/** Hovering a month column highlights the slot and reveals the floating tooltip with series figures. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const slots = canvasElement.querySelectorAll<SVGRectElement>("svg rect");
    await expect(slots).toHaveLength(6);
    fireEvent.mouseEnter(slots[4]!);
    await waitFor(() => expect(canvasElement.textContent).toContain("210"));
    await expect(canvasElement.textContent).toContain("16");
    fireEvent.mouseLeave(slots[4]!);
  },
};
