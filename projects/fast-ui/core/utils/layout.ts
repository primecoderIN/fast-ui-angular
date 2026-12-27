export const GAP = {
  0: "gap-0",
  1: "gap-1",
  2: "gap-2",
  3: "gap-3",
  4: "gap-4",
  5: "gap-5",
  6: "gap-6",
  8: "gap-8",
  10: "gap-10",
  12: "gap-12",
} as const;

export type LayoutGap = keyof typeof GAP;

export const ALIGN = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  stretch: "items-stretch",
  baseline: "items-baseline",
} as const;

export type LayoutAlign = keyof typeof ALIGN;

export const JUSTIFY = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between",
} as const;

export type LayoutJustify = keyof typeof JUSTIFY;

export type LayoutElement =
  "div" | "section" | "article" | "aside" | "header" | "footer" | "main" | "nav" | "ul" | "ol";
