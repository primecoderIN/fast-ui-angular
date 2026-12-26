import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, fireEvent, waitFor, within } from "storybook/test";
import { FastAreaChartComponent } from "@primecoderin/fast-ui-angular/charts";
import { CARTESIAN_ARGS } from "./chart-data";

const meta: Meta<FastAreaChartComponent> = {
  title: "Patterns/Charts/AreaChart",
  component: FastAreaChartComponent,
  decorators: [moduleMetadata({ imports: [FastAreaChartComponent] })],
  args: {
    ...CARTESIAN_ARGS,
    stacked: false,
    curve: "monotone",
    height: 240,
    showGrid: true,
    hideGrid: false,
    showLegend: true,
    hideLegend: false,
  },
  argTypes: {
    curve: { control: "select", options: ["monotone", "linear", "step"] },
  },
  render: (args) => ({
    props: args,
    template: `
      <div class="w-full max-w-160">
        <fast-area-chart
          [data]="data"
          [xKey]="xKey"
          [xLabel]="xLabel"
          [series]="series"
          [stacked]="stacked"
          [curve]="curve"
          [title]="title"
          [height]="height"
          [formatValue]="formatValue"
          [showGrid]="showGrid"
          [hideGrid]="hideGrid"
          [showLegend]="showLegend"
          [hideLegend]="hideLegend"
          [aria-label]="ariaLabel"
        />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastAreaChartComponent>;

/** Pure SVG multi-series area chart using `--fast-chart-*` tokens, distinct dashed strokes, and an accessible `sr-only` data table. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvasElement.querySelectorAll('svg path[fill-opacity="0.18"]')).toHaveLength(2);
    const lines = canvasElement.querySelectorAll('svg path[fill="none"]');
    await expect(lines).toHaveLength(2);
    await expect(lines[1]).toHaveAttribute("stroke-dasharray", "8 4");
    await expect(canvasElement.querySelectorAll("ul line")[1]).toHaveAttribute("stroke-dasharray", "8 4");
    await expect(canvas.getByRole("table", { name: "Orders and returns per month" })).toBeInTheDocument();
  },
};

/** `stacked` accumulates series vertically so the top curve represents the combined monthly total. */
export const Stacked: Story = {
  args: { stacked: true },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('svg path[fill-opacity="0.18"]')).toHaveLength(2);
  },
};

/** `curve="linear"` connects points with straight segments instead of monotone cubic splines. */
export const Straight: Story = {
  args: { curve: "linear" },
};

/** `curve="step"` draws horizontal-then-vertical step transitions ideal for discrete quotas and capacity levels. */
export const Stepped: Story = {
  args: { curve: "step" },
};

/** Empty data renders axes cleanly while keeping the accessible data table header with zero body rows. */
export const Empty: Story = {
  args: { data: [] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      within(canvas.getByRole("table", { name: "Orders and returns per month" })).getAllByRole("row"),
    ).toHaveLength(1);
    await expect(canvasElement.querySelectorAll('svg path[fill-opacity="0.18"]')).toHaveLength(0);
  },
};

/** Hovering a month column band displays the direction-aware tooltip with both series values. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const bands = canvasElement.querySelectorAll<SVGRectElement>('svg rect[fill="transparent"]');
    await expect(bands).toHaveLength(6);
    fireEvent.mouseEnter(bands[2]!);
    await waitFor(() => expect(canvasElement.textContent).toContain("135"));
    await expect(canvasElement.textContent).toContain("9");
    fireEvent.mouseLeave(bands[2]!);
  },
};
