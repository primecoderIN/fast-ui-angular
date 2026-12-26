export const CHART_DATA = [
  { month: "Jan", orders: 420, returns: 140 },
  { month: "Feb", orders: 540, returns: 190 },
  { month: "Mar", orders: 610, returns: 230 },
  { month: "Apr", orders: 780, returns: 310 },
  { month: "May", orders: 890, returns: 365 },
  { month: "Jun", orders: 1040, returns: 440 },
] as const;

export const CHART_SERIES = [
  { key: "orders", label: "Orders" },
  { key: "returns", label: "Returns" },
] as const;

export const DONUT_DATA = [
  { label: "Main", value: 130 },
  { label: "Forms", value: 28 },
  { label: "Charts", value: 6 },
  { label: "Editor", value: 2 },
] as const;
