// Pure, stateless data-processing engine for FastDataTableComponent (SSR-safe, zero Angular dependencies).

export interface DataTableSortRule {
  key: string;
  direction: "asc" | "desc";
}

export interface DataTableColumnSpec<T = Record<string, unknown>> {
  key: string;
  header: string;
  accessor?: ((row: T) => string | number) | undefined;
}

export interface VirtualRowSlice<T> {
  readonly items: readonly { readonly row: T; readonly index: number }[];
  readonly topPad: number;
  readonly bottomPad: number;
}

/** Formats a single cell value using a column's optional `accessor` or property lookup. */
export function cellDisplayText<T extends Record<string, unknown>>(row: T, col: DataTableColumnSpec<T>): string {
  const raw = col.accessor ? col.accessor(row) : row[col.key];
  return raw === null || raw === undefined ? "" : String(raw);
}

/** Pure RFC 4180 CSV serializer for `FastDataTableComponent` rows and columns (SSR-safe). */
export function dataTableToCsv<T extends Record<string, unknown>>(
  columns: readonly DataTableColumnSpec<T>[],
  rows: readonly T[],
): string {
  const escapeCell = (raw: unknown): string => {
    const str = raw === null || raw === undefined ? "" : String(raw);
    return /[",\r\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };
  const headerLine = columns.map((c) => escapeCell(c.header)).join(",");
  const dataLines = rows.map((row) =>
    columns.map((col) => escapeCell(col.accessor ? col.accessor(row) : row[col.key])).join(","),
  );
  return [headerLine, ...dataLines].join("\r\n");
}

/** Filters rows against an optional global query and per-column filter map. */
export function filterDataRows<T extends Record<string, unknown>>(
  rows: readonly T[],
  columns: readonly DataTableColumnSpec<T>[],
  globalQuery: string,
  columnFilters: Readonly<Record<string, string>>,
): readonly T[] {
  const globalQ = globalQuery.trim().toLowerCase();
  const activeColFilters = Object.entries(columnFilters).filter(([, v]) => v.trim() !== "");
  if (!globalQ && activeColFilters.length === 0) return rows;

  return rows.filter((row) => {
    if (globalQ) {
      const matchedGlobal = columns.some((c) => cellDisplayText(row, c).toLowerCase().includes(globalQ));
      if (!matchedGlobal) return false;
    }
    for (const [key, q] of activeColFilters) {
      const col = columns.find((c) => c.key === key);
      const text = col ? cellDisplayText(row, col) : String(row[key] ?? "");
      if (!text.toLowerCase().includes(q.trim().toLowerCase())) return false;
    }
    return true;
  });
}

/** Returns a new array of rows sorted by one or more ordered `DataTableSortRule` entries (numeric-aware). */
export function sortDataRows<T extends Record<string, unknown>>(
  rows: readonly T[],
  columns: readonly DataTableColumnSpec<T>[],
  activeSorts: readonly DataTableSortRule[],
): readonly T[] {
  const list = [...rows];
  if (activeSorts.length === 0) return list;
  return list.sort((a, b) => {
    for (const s of activeSorts) {
      const col = columns.find((c) => c.key === s.key);
      const factor = s.direction === "asc" ? 1 : -1;
      const av = col?.accessor ? col.accessor(a) : a[s.key];
      const bv = col?.accessor ? col.accessor(b) : b[s.key];
      let cmp = 0;
      if (typeof av === "number" && typeof bv === "number" && Number.isFinite(av) && Number.isFinite(bv)) {
        cmp = (av - bv) * factor;
      } else {
        cmp = String(av ?? "").localeCompare(String(bv ?? ""), undefined, { numeric: true }) * factor;
      }
      if (cmp !== 0) return cmp;
    }
    return 0;
  });
}

/** Computes the visible virtual window slice and top/bottom spacer heights for large tables. */
export function sliceVirtualRows<T>(
  rows: readonly T[],
  virtualHeight: number | undefined,
  rowHeight: number,
  scrollTop: number,
  disabled: boolean,
  overscan = 4,
): VirtualRowSlice<T> {
  if (virtualHeight === undefined || virtualHeight <= 0 || disabled) {
    return {
      items: rows.map((row, index) => ({ row, index })),
      topPad: 0,
      bottomPad: 0,
    };
  }
  const rh = Math.max(24, rowHeight);
  const visibleCount = Math.ceil(virtualHeight / rh) + overscan * 2;
  const maxStart = Math.max(0, rows.length - visibleCount);
  const start = Math.max(0, Math.min(maxStart, Math.floor(scrollTop / rh) - overscan));
  const end = Math.min(rows.length, start + visibleCount);
  const items: { row: T; index: number }[] = [];
  for (let i = start; i < end; i++) items.push({ row: rows[i]!, index: i });
  return {
    items,
    topPad: start * rh,
    bottomPad: Math.max(0, (rows.length - end) * rh),
  };
}
