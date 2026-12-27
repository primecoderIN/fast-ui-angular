import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, fireEvent, waitFor, within } from "storybook/test";
import { FastDonutChartComponent } from "@primecoderin/fast-ui-angular/charts";
import { STATUS_SLICES } from "./chart-data";

const meta: Meta<FastDonutChartComponent> = {
  title: "Patterns/Charts/DonutChart",
  component: FastDonutChartComponent,
  decorators: [moduleMetadata({ imports: [FastDonutChartComponent] })],
  args: {
    ariaLabel: "Orders by status",
    nameLabel: "Status",
    valueLabel: "Orders",
    slices: STATUS_SLICES,
    centerValue: "177",
    centerLabel: "Total",
    size: 220,
    showLegend: true,
    hideLegend: false,
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <div class="w-full max-w-90">
        <fast-donut-chart
          [slices]="slices"
          [title]="title"
          [nameLabel]="nameLabel"
          [valueLabel]="valueLabel"
          [formatValue]="formatValue"
          [size]="size"
          [thickness]="thickness"
          [centerValue]="centerValue"
          [centerLabel]="centerLabel"
          [showLegend]="showLegend"
          [hideLegend]="hideLegend"
          [aria-label]="ariaLabelText"
        />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastDonutChartComponent>;

/** Pure SVG donut ring with center KPI slot, formatted legend, hover tooltips, and an accessible `sr-only` table. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvasElement.querySelectorAll("svg path[data-slice]")).toHaveLength(3);
    const table = canvas.getByRole("table", { name: "Orders by status" });
    await expect(within(table).getByRole("rowheader", { name: "Pending" })).toBeInTheDocument();
    await expect(within(table).getByRole("cell", { name: "45" })).toBeInTheDocument();
    await expect(canvas.getByText("177")).toBeVisible();
  },
};

/** Semantic status tokens assigned per slice via `color` (`--fast-tone-success-solid`, `--fast-primary-large`, `--fast-tone-error-solid`). */
export const StatusColours: Story = {
  args: {
    slices: [
      { id: "healthy", label: "Healthy", value: 18, color: "var(--fast-tone-success-solid)" },
      { id: "in-progress", label: "In progress", value: 7, color: "var(--fast-primary-large)" },
      { id: "failed", label: "Failed", value: 2, color: "var(--fast-tone-error-solid)" },
    ],
    centerValue: undefined,
    centerLabel: undefined,
  },
};

/** Compact ring without a legend (`hideLegend: true`) for inline summary cards. */
export const WithoutLegend: Story = {
  args: { hideLegend: true, size: 180 },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("ul")).toBeNull();
  },
};

/** Custom `formatValue` formats both legend totals and accessible table cells. */
export const Formatted: Story = {
  args: {
    formatValue: (value: number) => `${String(value)} orders`,
    valueLabel: "Orders",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const table = canvas.getByRole("table", { name: "Orders by status" });
    await expect(within(table).getByRole("cell", { name: "45 orders" })).toBeInTheDocument();
  },
};

/** Empty slice array draws no arcs or legend while retaining a header-only accessible data table. */
export const Empty: Story = {
  args: { slices: [], centerValue: undefined, centerLabel: undefined },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(within(canvas.getByRole("table", { name: "Orders by status" })).getAllByRole("row")).toHaveLength(1);
    await expect(canvasElement.querySelectorAll("svg path[data-slice]")).toHaveLength(0);
  },
};

/** Hovering a slice highlights it, dims sibling slices to 65% opacity, and displays the floating slice tooltip. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const slices = canvasElement.querySelectorAll<SVGPathElement>("svg path[data-slice]");
    await expect(slices).toHaveLength(3);
    fireEvent.mouseEnter(slices[1]!);
    await waitFor(() => expect(slices[0]).toHaveAttribute("opacity", "0.65"));
    await expect(slices[1]).toHaveAttribute("opacity", "1");
    fireEvent.mouseLeave(slices[1]!);
    await waitFor(() => expect(slices[0]).toHaveAttribute("opacity", "1"));
  },
};
