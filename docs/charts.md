# Charts

Charts live in their own secondary entry point, `@primecoderin/fast-ui-angular/charts`, and render **pure SVG with
zero extra peer dependencies** — no Chart.js, D3, ECharts or Recharts required.

```ts
import { ChangeDetectionStrategy, Component } from "@angular/core";
import { FastLineChartComponent, type ChartSeries } from "@primecoderin/fast-ui-angular/charts";

@Component({
  selector: "app-orders-chart",
  imports: [FastLineChartComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fast-line-chart
      aria-label="Orders and returns per month"
      [data]="data"
      xKey="month"
      xLabel="Month"
      [series]="series"
    />
  `,
})
export class OrdersChartComponent {
  readonly data = [
    { month: "Jan", orders: 120, returns: 12 },
    { month: "Feb", orders: 150, returns: 18 },
    { month: "Mar", orders: 190, returns: 14 },
  ];

  readonly series: ChartSeries[] = [
    { key: "orders", label: "Orders" },
    { key: "returns", label: "Returns" },
  ];
}
```

| Chart                     | Selector             | For                                                                                                  |
| ------------------------- | -------------------- | ---------------------------------------------------------------------------------------------------- |
| `FastLineChartComponent`  | `<fast-line-chart>`  | a trend over time, a few measures side by side (`curve`: `"linear"`, `"monotone"`, `"step"`)         |
| `FastAreaChartComponent`  | `<fast-area-chart>`  | a volume over time; `[stacked]="true"` for how a total divides into parts                            |
| `FastBarChartComponent`   | `<fast-bar-chart>`   | a comparison between categories; `[stacked]="true"` for parts of each total                          |
| `FastDonutChartComponent` | `<fast-donut-chart>` | how a whole splits into five parts or fewer                                                          |
| `FastGaugeChartComponent` | `<fast-gauge-chart>` | one value in a range (load, quota used, score); `[bands]` turn it green, amber, red (`role="meter"`) |
| `FastSparklineComponent`  | `<fast-sparkline>`   | a compact inline trend with no axes, inside a stat card or table cell                                |

- **Pure SVG, live-themed.** Because every chart renders SVG elements reading CSS variables (`--fast-chart-1` through
  `--fast-chart-5`, `--fast-chart-grid`, `--fast-chart-axis`), switching light/dark mode or calling `createTheme()`
  updates every chart immediately without re-rendering canvas bitmaps. The first series (`--fast-chart-1`) follows
  the primary brand colour. Each series can override `color` with any CSS colour or variable. `getChartPalette()` is
  also exported from the main entry if your app draws to `<canvas>` elsewhere.
- **Interactive hover tooltips and null gaps.** Hovering or focusing data points shows formatted values in a themed
  tooltip, and `null` values in `LineChart` / `AreaChart` render clean gaps rather than dropping to zero.
- **Accessible screen-reader data tables.** The visual SVG is marked `aria-hidden="true"`, and `LineChart`,
  `AreaChart`, `BarChart` and `DonutChart` render a visually hidden (`sr-only`) HTML `<table>` named by `aria-label`
  holding the exact formatted numbers. `series[].label`, `xLabel` and formatters come from your app, so charts hold
  no built-in text. `FastGaugeChartComponent` uses `role="meter"` with clamped `aria-valuenow` and `aria-valuetext`;
  `FastSparklineComponent` is an `img` named by `aria-label`.
- **Always left to right.** Coordinate plots read left to right on RTL pages too (just as number and date axes do),
  while legends and surrounding headings follow the page's direction.
- **Series that differ by more than colour.** Line and area series after the first are dashed or dotted, and the
  legend shows the matching stroke style; bars differ by colour and position only.
- **Formatting and sizing.** Pass `[formatValue]` and `[formatX]` to format ticks, tooltips and table cells (for
  example `` (n) => `${n} ms` ``). Charts fill their container width; `[height]` (default `240`) sets plot height.
