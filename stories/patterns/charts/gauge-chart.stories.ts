import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, within } from "storybook/test";
import { FastGaugeChartComponent, type GaugeBand } from "@primecoderin/fast-ui-angular/charts";

const BANDS: readonly GaugeBand[] = [
  { upTo: 60, color: "var(--fast-tone-success-solid)" },
  { upTo: 85, color: "var(--fast-tone-warning-solid)" },
  { upTo: 100, color: "var(--fast-tone-error-solid)" },
];

const meta: Meta<FastGaugeChartComponent> = {
  title: "Patterns/Charts/GaugeChart",
  component: FastGaugeChartComponent,
  decorators: [moduleMetadata({ imports: [FastGaugeChartComponent] })],
  args: {
    value: 72,
    min: 0,
    max: 100,
    label: "CPU load",
    ariaLabel: "CPU load",
    formatValue: (value: number) => `${String(value)}%`,
    bands: [],
    showRange: false,
    size: 200,
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <fast-gauge-chart
        [value]="value"
        [min]="min"
        [max]="max"
        [label]="label"
        [displayValue]="displayValue"
        [formatValue]="formatValue"
        [bands]="bands"
        [color]="color"
        [showRange]="showRange"
        [size]="size"
        [aria-label]="ariaLabelText"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastGaugeChartComponent>;

/** Accessible semicircle `role="meter"` gauge reading `--fast-chart-1` with formatted `aria-valuetext` and RTL-safe label overlays. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const meter = canvas.getByRole("meter", { name: "CPU load" });
    await expect(meter).toHaveAttribute("aria-valuenow", "72");
    await expect(meter).toHaveAttribute("aria-valuemin", "0");
    await expect(meter).toHaveAttribute("aria-valuemax", "100");
    await expect(meter).toHaveAttribute("aria-valuetext", "72%");
    await expect(canvas.getByText("72%")).toBeVisible();
    await expect(canvas.getByText("72%").parentElement).toHaveAttribute(
      "dir",
      document.documentElement.dir === "rtl" ? "rtl" : "ltr",
    );
    await expect(meter.querySelectorAll("path")[1]?.getAttribute("stroke")).toBe("var(--fast-chart-1)");
  },
};

/** Threshold `bands` colour the arc dynamically by range (green, amber, red). */
export const WithBands: Story = {
  args: { bands: BANDS },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("meter").querySelectorAll("path")[1]?.getAttribute("stroke")).toBe(
      "var(--fast-tone-warning-solid)",
    );
  },
};

/** Low value landing in the first healthy threshold band (`--fast-tone-success-solid`). */
export const Low: Story = {
  args: { value: 18, bands: BANDS },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("meter").querySelectorAll("path")[1]?.getAttribute("stroke")).toBe(
      "var(--fast-tone-success-solid)",
    );
  },
};

/** High value landing in the critical threshold band (`--fast-tone-error-solid`). */
export const Critical: Story = {
  args: { value: 94, bands: BANDS },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("meter").querySelectorAll("path")[1]?.getAttribute("stroke")).toBe(
      "var(--fast-tone-error-solid)",
    );
  },
};

/** Custom `min` and `max` bounds with `showRange` rendering formatted endpoints beneath the arc. */
export const WithRange: Story = {
  args: {
    value: 21,
    min: -10,
    max: 40,
    showRange: true,
    formatValue: (value: number) => `${String(value)}°C`,
    label: "Temperature",
    ariaLabel: "Temperature",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("meter")).toHaveAttribute("aria-valuemin", "-10");
    await expect(canvas.getByText("-10°C")).toBeVisible();
    await expect(canvas.getByText("40°C")).toBeVisible();
  },
};

/** At minimum (`0`), the active arc hides cleanly (`display: none`) so no round cap dot leaks onto the empty track. */
export const Empty: Story = {
  args: { value: 0 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const arc = canvas.getByRole("meter").querySelectorAll("path")[1];
    await expect(arc ? getComputedStyle(arc).display : "").toBe("none");
  },
};

/** Values past `max` fill the arc to 100% and clamp `aria-valuenow` while displaying the raw reading in `aria-valuetext`. */
export const OverRange: Story = {
  args: { value: 130, bands: BANDS },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const meter = canvas.getByRole("meter");
    await expect(meter).toHaveAttribute("aria-valuenow", "100");
    await expect(meter).toHaveAttribute("aria-valuetext", "130%");
    await expect(meter.querySelectorAll("path")[1]?.getAttribute("stroke-dasharray")).toBe("100 100");
  },
};

/** Non-finite (`NaN`) readings clamp `aria-valuenow` safely to `min` while allowing a custom fallback label. */
export const NotANumber: Story = {
  args: {
    value: Number.NaN,
    formatValue: (value: number) => (Number.isNaN(value) ? "No reading" : `${String(value)}%`),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const meter = canvas.getByRole("meter");
    await expect(meter).toHaveAttribute("aria-valuenow", "0");
    await expect(meter).toHaveAttribute("aria-valuetext", "No reading");
  },
};

/** Compact 120px gauge without caption text for tight dashboard KPI tiles. */
export const Small: Story = {
  args: { size: 120, label: undefined },
};

/** Large 320px hero gauge for executive status screens. */
export const Large: Story = {
  args: { size: 320 },
};
