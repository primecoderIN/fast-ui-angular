import type { ThemeMode } from "../types/direction";

export type RgbaColor = readonly [number, number, number, number];

export interface ChartMeasure {
  color: string;
  onColor: string;
}

export interface ChartPalette {
  primary: string;
  primaryStrong: string;
  primaryMuted: string;
  series: readonly string[];
  status: {
    success: string;
    info: string;
    neutral: string;
    warning: string;
    error: string;
  };
  grid: string;
  axis: string;
  axisLine: string;
  measures: readonly [ChartMeasure, ChartMeasure, ChartMeasure, ChartMeasure, ChartMeasure, ChartMeasure];
  cursor: string;
  dotRing: string;
  heatmap: readonly RgbaColor[];
}

const HEATMAP: ChartPalette["heatmap"] = [
  [0, 255, 0, 160],
  [255, 255, 0, 180],
  [255, 165, 0, 200],
  [255, 0, 0, 255],
];

const MEASURES: ChartPalette["measures"] = [
  { color: "#D1EC71", onColor: "#111827" },
  { color: "#FF7F0E", onColor: "#FFFFFF" },
  { color: "#17BECF", onColor: "#111827" },
  { color: "#2B8CBE", onColor: "#FFFFFF" },
  { color: "#CE2A96", onColor: "#FFFFFF" },
  { color: "#6C60FF", onColor: "#FFFFFF" },
];

const LIGHT: ChartPalette = {
  primary: "#00C5C1",
  primaryStrong: "#00977A",
  primaryMuted: "#E9FBFA",
  series: ["#00977A", "#F59E0B", "#7C3AED", "#16A34A", "#9CA3AF"],
  status: {
    success: "#16A34A",
    info: "#00C5C1",
    neutral: "#9CA3AF",
    warning: "#F59E0B",
    error: "#EF4444",
  },
  grid: "#F3F4F6",
  axis: "#6B7280",
  axisLine: "#655B96",
  measures: MEASURES,
  cursor: "#8C77E9",
  dotRing: "#FFFFFF",
  heatmap: HEATMAP,
};

const DARK: ChartPalette = {
  primary: "#00C5C1",
  primaryStrong: "#33DEDA",
  primaryMuted: "#0B3A3F",
  series: ["#33DEDA", "#FBBF24", "#A78BFA", "#22C55E", "#9CA3AF"],
  status: {
    success: "#22C55E",
    info: "#00C5C1",
    neutral: "#9CA3AF",
    warning: "#FBBF24",
    error: "#F87171",
  },
  grid: "#2A2F3A",
  axis: "#9CA3AF",
  axisLine: "#9CA3AF",
  measures: MEASURES,
  cursor: "#8C77E9",
  dotRing: "#FFFFFF",
  heatmap: HEATMAP,
};

export const getChartPalette = (mode: ThemeMode): ChartPalette => (mode === "dark" ? DARK : LIGHT);

export const heatmapGradient = (palette: ChartPalette, direction: "ltr" | "rtl"): string => {
  const stops = palette.heatmap.map(([red, green, blue, alpha]) => `rgba(${red}, ${green}, ${blue}, ${alpha / 255})`);
  return `linear-gradient(to ${direction === "rtl" ? "left" : "right"}, ${stops.join(", ")})`;
};
