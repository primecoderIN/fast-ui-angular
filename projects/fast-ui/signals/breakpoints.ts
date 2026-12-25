export type BreakpointName = "base" | "sm" | "md" | "lg" | "xl" | "2xl";

export const BREAKPOINT_MIN_WIDTH = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  "2xl": 1536,
} as const;

export interface BreakpointState {
  current: BreakpointName;
  sm: boolean;
  md: boolean;
  lg: boolean;
  xl: boolean;
  "2xl": boolean;
}

export const resolveBreakpoint = (width: number): BreakpointName => {
  if (width >= BREAKPOINT_MIN_WIDTH["2xl"]) return "2xl";
  if (width >= BREAKPOINT_MIN_WIDTH.xl) return "xl";
  if (width >= BREAKPOINT_MIN_WIDTH.lg) return "lg";
  if (width >= BREAKPOINT_MIN_WIDTH.md) return "md";
  if (width >= BREAKPOINT_MIN_WIDTH.sm) return "sm";
  return "base";
};

export const breakpointStateFromWidth = (width: number): BreakpointState => ({
  current: resolveBreakpoint(width),
  sm: width >= BREAKPOINT_MIN_WIDTH.sm,
  md: width >= BREAKPOINT_MIN_WIDTH.md,
  lg: width >= BREAKPOINT_MIN_WIDTH.lg,
  xl: width >= BREAKPOINT_MIN_WIDTH.xl,
  "2xl": width >= BREAKPOINT_MIN_WIDTH["2xl"],
});
