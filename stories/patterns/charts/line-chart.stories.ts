import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, fireEvent, waitFor, within } from "storybook/test";
import { FastLineChartComponent } from "@primecoderin/fast-ui-angular/charts";
import { CARTESIAN_ARGS, MONTHS, ORDERS } from "./chart-data";

const meta: Meta<FastLineChartComponent> = {
  title: "Patterns/Charts/LineChart",
  component: FastLineChartComponent,
  decorators: [moduleMetadata({ imports: [FastLineChartComponent] })],
  args: {
    ...CARTESIAN_ARGS,
    curve: "linear",
    height: 240,
    showGrid: true,
    hideGrid: false,
    showLegend: true,
    hideLegend: false,
    showDots: false,
  },
  argTypes: {
    curve: { control: "select", options: ["linear", "monotone", "step"] },
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <div class="w-full max-w-160">
        <fast-line-chart
          [data]="data"
          [xKey]="xKey"
          [xLabel]="xLabel"
          [series]="series"
          [curve]="curve"
          [title]="title"
          [height]="height"
          [formatValue]="formatValue"
          [showGrid]="showGrid"
          [hideGrid]="hideGrid"
          [showLegend]="showLegend"
          [hideLegend]="hideLegend"
          [showDots]="showDots"
          [aria-label]="ariaLabelText"
        />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastLineChartComponent>;

/** Multi-series SVG line chart differentiating series by both `--fast-chart-*` colour and dash pattern, paired with an `sr-only` table. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const lines = canvasElement.querySelectorAll('svg path[fill="none"]');
    await expect(lines).toHaveLength(2);
    await expect(lines[0]).toHaveAttribute("stroke", "var(--fast-chart-1)");
    await expect(lines[0]).not.toHaveAttribute("stroke-dasharray");
    await expect(lines[1]).toHaveAttribute("stroke-dasharray", "8 4");

    const swatches = canvasElement.querySelectorAll("ul line");
    await expect(swatches[0]).not.toHaveAttribute("stroke-dasharray");
    await expect(swatches[1]).toHaveAttribute("stroke-dasharray", "8 4");

    const table = canvas.getByRole("table", { name: "Orders and returns per month" });
    await expect(within(table).getAllByRole("row")).toHaveLength(7);
    await expect(within(table).getByRole("columnheader", { name: "Returns" })).toBeInTheDocument();
    await expect(within(table).getByRole("rowheader", { name: "Mar" })).toBeInTheDocument();
  },
};

/** `formatValue` formats Y-axis labels, hover tooltips, and accessible table cells with currency symbols. */
export const Formatted: Story = {
  args: {
    series: [{ key: "revenue", label: "Revenue" }],
    ariaLabel: "Revenue per month",
    formatValue: (value: number) => `$${value.toLocaleString("en")}`,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      within(canvas.getByRole("table", { name: "Revenue per month" })).getByRole("cell", { name: "$7,600" }),
    ).toBeInTheDocument();
  },
};

/** Single-series smooth monotone line with visible point markers (`showDots: true`) and hidden legend. */
export const SingleSeries: Story = {
  args: {
    series: ORDERS,
    hideLegend: true,
    curve: "monotone",
    showDots: true,
    ariaLabel: "Orders per month",
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("ul")).toBeNull();
    await expect(canvasElement.querySelectorAll("svg circle")).toHaveLength(6);
  },
};

/** Per-series custom CSS colour override (`--fast-tone-success-solid`). */
export const CustomColour: Story = {
  args: {
    series: [{ key: "orders", label: "Orders", color: "var(--fast-tone-success-solid)" }],
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('svg path[fill="none"]')).toHaveAttribute(
      "stroke",
      "var(--fast-tone-success-solid)",
    );
  },
};

/** Null values split the SVG path cleanly into separate segments rather than connecting across missing intervals. */
export const WithNullGap: Story = {
  args: {
    data: MONTHS.map((row, index) => (index === 2 ? { ...row, orders: null } : row)),
    series: ORDERS,
    showDots: true,
    ariaLabel: "Orders with missing March reading",
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("svg circle")).toHaveLength(5);
  },
};

/** Compact height (`140px`) without background grid lines (`hideGrid: true`). */
export const Short: Story = {
  args: { height: 140, hideGrid: true },
};

/** Empty data renders axes only and a header-only accessible data table. */
export const Empty: Story = {
  args: { data: [] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      within(canvas.getByRole("table", { name: "Orders and returns per month" })).getAllByRole("row"),
    ).toHaveLength(1);
    await expect(canvasElement.querySelectorAll('svg path[fill="none"]')).toHaveLength(0);
  },
};

/** Hovering a month column shows the direction-aware tooltip with all series figures and vertical crosshair. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const bands = canvasElement.querySelectorAll<SVGRectElement>('svg rect[fill="transparent"]');
    await expect(bands).toHaveLength(6);
    fireEvent.mouseEnter(bands[3]!);
    await waitFor(() => expect(canvasElement.textContent).toContain("180"));
    await expect(canvasElement.textContent).toContain("22");
    const tooltip = canvasElement.querySelector<HTMLElement>("[style*='translateX']");
    await expect(tooltip).toHaveAttribute("dir", document.documentElement.dir === "rtl" ? "rtl" : "ltr");
    fireEvent.mouseLeave(bands[3]!);
  },
};
