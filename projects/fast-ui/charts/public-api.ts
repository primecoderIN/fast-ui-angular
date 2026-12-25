// Pure SVG accessible charts entry (`@primecoderin/fast-ui-angular/charts`) — zero heavy chart peer dependencies.
export {
  DEFAULT_CHART_COLORS,
  FastAreaChartComponent,
  FastBarChartComponent,
  FastDonutChartComponent,
  FastGaugeChartComponent,
  FastLineChartComponent,
  FastSparklineComponent,
  type ChartDatum,
  type ChartSeries,
  type DonutSlice,
} from "./charts.components";
export { clampGaugeValue, gaugeBandColor, gaugeFraction, type GaugeBand } from "./gauge-math";
export { sparklineAreaPath, sparklinePath, sparklinePoints } from "./sparkline-path";
