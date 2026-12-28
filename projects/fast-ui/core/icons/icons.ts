import {
  ɵIconArrowRight,
  ɵIconCalendar,
  ɵIconCalendarClock,
  ɵIconChartLine,
  ɵIconCircleAlert,
  ɵIconCircleCheck,
  ɵIconCirclePlus,
  ɵIconClipboardList,
  ɵIconCreditCard,
  ɵIconDownload,
  ɵIconHouse,
  ɵIconInfo,
  ɵIconLayoutGrid,
  ɵIconListFilter,
  ɵIconMessageCircle,
  ɵIconPencil,
  ɵIconReceiptText,
  ɵIconSearch,
  ɵIconSettings,
  ɵIconTag,
  ɵIconTrash2,
  ɵIconTriangleAlert,
  ɵIconUserRound,
  ɵIconUsers,
  ɵIconUsersRound,
  ɵIconX,
  ɵIconZap,
} from "./lucide-nodes";

/**
 * A Lucide-compatible SVG icon node (`readonly [tag, attrs][]`) accepted by `FastIconComponent`.
 * Structurally compatible with `IconNode` from `"lucide"` without requiring a runtime `"lucide"` import.
 */
export type FastIconNode = readonly (readonly [
  tag: string,
  attrs: Readonly<Record<string, string | number | undefined>>,
])[];

/** Shared foundation icons matching `@primecoderin/fast-ui-react`'s `FAST_ICONS`. */
export const FAST_ICONS = {
  dashboard: ɵIconLayoutGrid,
  home: ɵIconHouse,
  activity: ɵIconCalendarClock,
  analytics: ɵIconChartLine,
  billing: ɵIconCreditCard,
  invoices: ɵIconReceiptText,
  plans: ɵIconClipboardList,
  tags: ɵIconTag,
  messages: ɵIconMessageCircle,
  customers: ɵIconUsers,
  users: ɵIconUserRound,
  groups: ɵIconUsersRound,
  settings: ɵIconSettings,
  search: ɵIconSearch,
  filter: ɵIconListFilter,
  add: ɵIconCirclePlus,
  edit: ɵIconPencil,
  delete: ɵIconTrash2,
  download: ɵIconDownload,
  calendar: ɵIconCalendar,
  arrow: ɵIconArrowRight,
  bolt: ɵIconZap,
  check: ɵIconCircleCheck,
  close: ɵIconX,
  warning: ɵIconTriangleAlert,
  error: ɵIconCircleAlert,
  info: ɵIconInfo,
} as const satisfies Record<string, FastIconNode>;

export type FastIconName = keyof typeof FAST_ICONS;
