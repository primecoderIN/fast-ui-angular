import type { ChartDatum, ChartSeries, DonutSlice } from "@primecoderin/fast-ui-angular/charts";

/** Six months of orders, returns, and revenue shared across the cartesian chart stories. */
export const MONTHS: readonly ChartDatum[] = [
  { month: "Jan", orders: 120, returns: 12, revenue: 4100 },
  { month: "Feb", orders: 150, returns: 18, revenue: 5200 },
  { month: "Mar", orders: 135, returns: 9, revenue: 4700 },
  { month: "Apr", orders: 180, returns: 22, revenue: 6300 },
  { month: "May", orders: 210, returns: 16, revenue: 7600 },
  { month: "Jun", orders: 195, returns: 11, revenue: 7000 },
];

/** Single-series orders dataset definition. */
export const ORDERS: readonly ChartSeries[] = [{ key: "orders", label: "Orders" }];

/** Dual-series orders and returns definition showcasing distinct colours and line dashes. */
export const ORDERS_AND_RETURNS: readonly ChartSeries[] = [
  { key: "orders", label: "Orders" },
  { key: "returns", label: "Returns" },
];

/** Shared default inputs for cartesian chart stories (`AreaChart`, `BarChart`, `LineChart`). */
export const CARTESIAN_ARGS = {
  data: MONTHS,
  xKey: "month",
  xLabel: "Month",
  series: ORDERS_AND_RETURNS,
  ariaLabel: "Orders and returns per month",
} as const;

/** Default donut slices for status distribution examples. */
export const STATUS_SLICES: readonly DonutSlice[] = [
  { id: "shipped", label: "Shipped", value: 120 },
  { id: "pending", label: "Pending", value: 45 },
  { id: "returned", label: "Returned", value: 12 },
];
