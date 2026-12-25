import { NgTemplateOutlet } from "@angular/common";
import { ChangeDetectionStrategy, Component, computed, input, model, output, type TemplateRef } from "@angular/core";
import { ArrowDown, ArrowUp, ChevronRight, ChevronsUpDown } from "lucide";
import { FastIconComponent } from "../../icons/icon.component";
import { cn } from "../../utils/cn";
import { FastSkeletonItemComponent } from "../core/feedback.components";
import { FastCheckboxBoxComponent } from "../shared/checkbox-box.component";

export interface DataTableSort {
  key: string;
  direction: "asc" | "desc";
}

export interface DataTableColumn<T = Record<string, unknown>> {
  key: string;
  header: string;
  sortable?: boolean | undefined;
  align?: "start" | "center" | "end" | undefined;
  width?: string | undefined;
  cellClassName?: string | undefined;
  accessor?: ((row: T) => string | number) | undefined;
  cellTemplate?: TemplateRef<{ $implicit: T; row: T }> | undefined;
}

const ROW_CONTROLS = "a, button, input, select, textarea, label, [role=checkbox], [role=button], [role=link]";
let tableUid = 0;

/**
 * Semantic HTML table wrapper styled with foundation borders, `group/table` dense & striped propagation,
 * and a horizontal scroll container so wide columns never overflow the page.
 */
@Component({
  selector: "fast-table",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div
      [attr.class]="
        cn('w-full overflow-x-auto rounded-lg border border-line bg-surface shadow-card', containerClassName())
      "
    >
      <table
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.data-dense]="dense() ? '' : null"
        [attr.data-striped]="striped() ? '' : null"
        [attr.class]="cn('group/table w-full border-collapse text-start text-body-sm text-fg-body', className())"
      >
        <ng-content />
      </table>
    </div>
  `,
})
export class FastTableComponent {
  protected readonly cn = cn;

  readonly dense = input<boolean>(false);
  readonly striped = input<boolean>(false);
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly containerClassName = input<string>("");
  readonly className = input<string>("");
}

/** Table header group (`fast-table-head` or `thead[fastTableHead]`). */
@Component({
  selector: "fast-table-head, thead[fastTableHead]",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { "[class]": "headClass()" },
  template: `<ng-content />`,
})
export class FastTableHeadComponent {
  readonly className = input<string>("");
  protected readonly headClass = computed(() => cn("bg-muted", this.className()));
}

/** Table body group (`fast-table-body` or `tbody[fastTableBody]`). */
@Component({
  selector: "fast-table-body, tbody[fastTableBody]",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { "[class]": "bodyClass()" },
  template: `<ng-content />`,
})
export class FastTableBodyComponent {
  readonly className = input<string>("");
  protected readonly bodyClass = computed(() => cn("divide-y divide-line-subtle", this.className()));
}

/** Table footer group (`fast-table-footer` or `tfoot[fastTableFooter]`). */
@Component({
  selector: "fast-table-footer, tfoot[fastTableFooter]",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { "[class]": "footerClass()" },
  template: `<ng-content />`,
})
export class FastTableFooterComponent {
  readonly className = input<string>("");
  protected readonly footerClass = computed(() =>
    cn("border-t border-line bg-faint font-semibold text-fg", this.className()),
  );
}

/** Table row with tbody-scoped hover, `group-data-[striped]/table` zebra striping, and selected highlight. */
@Component({
  selector: "fast-table-row, tr[fastTableRow]",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    "[attr.data-selected]": "selected() ? '' : null",
    "[class]": "rowClass()",
  },
  template: `<ng-content />`,
})
export class FastTableRowComponent {
  readonly selected = input<boolean>(false);
  readonly clickable = input<boolean>(false);
  readonly className = input<string>("");

  protected readonly rowClass = computed(() =>
    cn(
      "transition-colors duration-150 group-data-[striped]/table:in-[tbody]:even:bg-faint in-[tbody]:hover:bg-surface-hover data-[selected]:bg-selected data-[selected]:hover:bg-selected",
      this.clickable() && "cursor-pointer",
      this.className(),
    ),
  );
}

/** Table header cell (`<th>`) defaulting to `scope="col"` and Figma sentence-case styling. */
@Component({
  selector: "fast-table-header-cell, th[fastTableHeaderCell]",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    "[class]": "cellClass()",
    "[attr.scope]": "scope()",
    "[attr.aria-sort]": "ariaSort()",
  },
  template: `<ng-content />`,
})
export class FastTableHeaderCellComponent {
  readonly align = input<"start" | "center" | "end">("start");
  readonly scope = input<"col" | "row" | "colgroup" | "rowgroup">("col");
  readonly sortDirection = input<"asc" | "desc" | null>(null);
  readonly className = input<string>("");

  protected readonly ariaSort = computed(() =>
    this.sortDirection() === "asc" ? "ascending" : this.sortDirection() === "desc" ? "descending" : null,
  );
  protected readonly cellClass = computed(() =>
    cn(
      "border-b border-line px-5 py-3 text-body-sm font-semibold tracking-[0.02em] whitespace-nowrap text-fg-body group-data-[dense]/table:px-3.5 group-data-[dense]/table:py-2",
      this.align() === "end" ? "text-end" : this.align() === "center" ? "text-center" : "text-start",
      this.className(),
    ),
  );
}

/** Table data cell (`<td>`) with dense support and logical alignment. */
@Component({
  selector: "fast-table-cell, td[fastTableCell]",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { "[class]": "cellClass()" },
  template: `<ng-content />`,
})
export class FastTableCellComponent {
  readonly align = input<"start" | "center" | "end">("start");
  readonly numeric = input<boolean>(false);
  readonly className = input<string>("");

  protected readonly cellClass = computed(() =>
    cn(
      "px-5 py-3.5 align-middle text-body-sm font-normal text-fg-body group-data-[dense]/table:px-3.5 group-data-[dense]/table:py-2",
      this.align() === "end" ? "text-end" : this.align() === "center" ? "text-center" : "text-start",
      this.numeric() && "tabular-nums",
      this.className(),
    ),
  );
}

/** Accessible table caption with optional `visuallyHidden` (`sr-only`) mode. */
@Component({
  selector: "fast-table-caption, caption[fastTableCaption]",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { "[class]": "captionClass()" },
  template: `<ng-content />`,
})
export class FastTableCaptionComponent {
  readonly visuallyHidden = input<boolean>(false);
  readonly className = input<string>("");

  protected readonly captionClass = computed(() =>
    cn(
      this.visuallyHidden()
        ? "sr-only"
        : "caption-bottom border-t border-line-subtle px-5 py-2.5 text-start text-caption text-fg-secondary",
      this.className(),
    ),
  );
}

/**
 * Full-featured sortable, selectable, expandable data table supporting skeleton loading rows,
 * sticky headers, custom cell/empty/expanded templates, off-page selection preservation,
 * RTL-safe disclosure chevrons, and text-selection-safe row activation.
 */
@Component({
  selector: "fast-data-table",
  imports: [NgTemplateOutlet, FastCheckboxBoxComponent, FastIconComponent, FastSkeletonItemComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div [attr.class]="cn('w-full overflow-x-auto rounded-md border border-line bg-surface', className())">
      <table
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.aria-busy]="isLoading() ? 'true' : null"
        class="w-full border-collapse text-start text-body-sm text-fg-body"
      >
        <thead>
          <tr>
            @if (selectable()) {
              <th scope="col" [attr.class]="cn(headerCellClass(), 'w-14.25 px-3 text-center')">
                <button
                  type="button"
                  role="checkbox"
                  [attr.aria-label]="selectAllLabel()"
                  [attr.aria-checked]="allSelected() ? 'true' : someSelected() ? 'mixed' : 'false'"
                  (click)="toggleAll()"
                  class="inline-flex cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
                >
                  <fast-checkbox-box [checked]="allSelected()" [indeterminate]="someSelected() && !allSelected()" />
                </button>
              </th>
            }
            @for (col of columns(); track col.key) {
              <th
                scope="col"
                [style.width]="col.width ?? null"
                [attr.aria-sort]="
                  col.sortable
                    ? sort()?.key === col.key
                      ? sort()!.direction === 'asc'
                        ? 'ascending'
                        : 'descending'
                      : 'none'
                    : null
                "
                [attr.class]="
                  cn(
                    headerCellClass(),
                    col.align === 'end' ? 'text-end' : col.align === 'center' ? 'text-center' : 'text-start'
                  )
                "
              >
                @if (col.sortable) {
                  <button
                    type="button"
                    (click)="toggleSort(col.key)"
                    class="inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 font-semibold text-inherit transition-colors duration-150 ease-standard hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
                  >
                    <span>{{ col.header }}</span>
                    <fast-icon
                      [icon]="
                        sort()?.key === col.key ? (sort()!.direction === 'asc' ? arrowUp : arrowDown) : arrowUpDown
                      "
                      [className]="sort()?.key === col.key ? 'size-3.5 text-primary-text' : 'size-3.5 text-line-strong'"
                    />
                  </button>
                } @else {
                  {{ col.header }}
                }
              </th>
            }
          </tr>
        </thead>
        <tbody>
          @if (isLoading()) {
            @for (n of loadingPlaceholders(); track n) {
              <tr class="border-b border-line-subtle last:border-0">
                @if (selectable()) {
                  <td class="h-15.5 w-14.25 px-3"></td>
                }
                @for (col of columns(); track col.key) {
                  <td [attr.class]="dense() ? 'h-12 px-4 py-2' : 'h-15.5 px-5 py-2.5'">
                    <fast-skeleton-item />
                  </td>
                }
              </tr>
            }
          } @else if (sortedRows().length === 0) {
            <tr>
              <td [attr.colspan]="totalColSpan()" class="px-5 py-8 text-center text-body-sm text-fg-tertiary">
                @if (emptyTemplate()) {
                  <ng-container [ngTemplateOutlet]="emptyTemplate()!" />
                } @else {
                  {{ emptyText() }}
                }
              </td>
            </tr>
          } @else {
            @for (row of sortedRows(); track keyOf(row, $index); let i = $index) {
              <tr
                [attr.aria-selected]="selectable() ? isSelected(keyOf(row, i)) : null"
                [attr.data-selected]="isSelected(keyOf(row, i)) ? '' : null"
                [attr.data-expanded]="expandable() && isExpanded(keyOf(row, i)) ? '' : null"
                [attr.tabindex]="rowClickable() ? 0 : null"
                (click)="onRowClick($event, row, keyOf(row, i))"
                (keydown)="onRowKeydown($event, row)"
                [attr.class]="
                  cn(
                    'border-b border-line-subtle transition-colors duration-150 last:border-0 not-data-[selected]:hover:bg-surface-hover data-[expanded]:bg-primary-pale data-[selected]:bg-selected focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus',
                    (rowClickable() || expandable()) && 'cursor-pointer',
                    striped() && i % 2 === 1 && 'bg-faint',
                    rowClassName()?.(row)
                  )
                "
              >
                @if (selectable()) {
                  <td class="w-14.25 px-3 text-center" (click)="$event.stopPropagation()">
                    <button
                      type="button"
                      role="checkbox"
                      [attr.aria-checked]="isSelected(keyOf(row, i))"
                      [attr.aria-label]="selectRowLabelFor(row, i)"
                      (click)="toggleRow(keyOf(row, i))"
                      class="inline-flex cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
                    >
                      <fast-checkbox-box [checked]="isSelected(keyOf(row, i))" />
                    </button>
                  </td>
                }
                @for (col of columns(); track col.key; let at = $index) {
                  <td
                    [attr.class]="
                      cn(
                        dense() ? 'h-12 px-4 py-2' : 'h-15.5 px-5 py-2.5',
                        'align-middle text-body-sm font-normal text-fg-body',
                        col.align === 'end'
                          ? 'text-end tabular-nums'
                          : col.align === 'center'
                            ? 'text-center'
                            : 'text-start',
                        col.cellClassName
                      )
                    "
                  >
                    @if (expandable() && at === 0) {
                      <button
                        type="button"
                        [attr.aria-expanded]="isExpanded(keyOf(row, i))"
                        [attr.aria-controls]="isExpanded(keyOf(row, i)) ? panelId(i) : null"
                        [attr.aria-label]="expandRowLabelFor(row, i)"
                        (click)="$event.stopPropagation(); toggleExpand(keyOf(row, i))"
                        class="me-2 inline-flex size-6 cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 align-middle text-fg-secondary transition-colors duration-150 ease-standard hover:bg-subtle hover:text-fg focus-visible:outline-2 focus-visible:outline-focus"
                      >
                        <fast-icon
                          [icon]="chevronRight"
                          [className]="
                            cn(
                              'size-4 transition-transform duration-150 motion-reduce:transition-none rtl:rotate-180',
                              isExpanded(keyOf(row, i)) && 'rotate-90 rtl:rotate-90'
                            )
                          "
                        />
                      </button>
                    }
                    @if (col.cellTemplate) {
                      <ng-container *ngTemplateOutlet="col.cellTemplate; context: { $implicit: row, row: row }" />
                    } @else {
                      {{ cellText(row, col) }}
                    }
                  </td>
                }
              </tr>
              @if (expandable() && isExpanded(keyOf(row, i))) {
                <tr class="border-b border-line-subtle bg-primary-pale last:border-0">
                  <td
                    [attr.id]="panelId(i)"
                    [attr.colspan]="totalColSpan()"
                    class="px-5 py-3 text-caption text-fg-secondary"
                  >
                    @if (expandedTemplate()) {
                      <ng-container *ngTemplateOutlet="expandedTemplate()!; context: { $implicit: row, row: row }" />
                    } @else {
                      {{ expandedText()(row) }}
                    }
                  </td>
                </tr>
              }
            }
          }
        </tbody>
      </table>
    </div>
  `,
})
export class FastDataTableComponent<T extends Record<string, unknown> = Record<string, unknown>> {
  protected readonly cn = cn;
  protected readonly arrowUp = ArrowUp;
  protected readonly arrowDown = ArrowDown;
  protected readonly arrowUpDown = ChevronsUpDown;
  protected readonly chevronRight = ChevronRight;
  private readonly uid = ++tableUid;

  readonly rows = input<readonly T[]>([]);
  readonly columns = input<readonly DataTableColumn<T>[]>([]);
  readonly rowKey = input<((row: T, index: number) => string) | undefined>(undefined);
  readonly sort = model<DataTableSort | null>(null);
  readonly selectedKeys = model<string[]>([]);
  readonly selectable = input<boolean>(false);
  readonly expandable = input<boolean>(false);
  readonly expandedKeys = model<string[]>([]);
  readonly expandedText = input<(row: T) => string>(() => "");
  readonly expandedTemplate = input<TemplateRef<{ $implicit: T; row: T }> | undefined>(undefined);
  readonly emptyTemplate = input<TemplateRef<unknown> | undefined>(undefined);
  readonly isLoading = input<boolean>(false);
  readonly loadingRows = input<number>(5);
  readonly stickyHeader = input<boolean>(false);
  readonly rowClickable = input<boolean>(false);
  readonly rowClassName = input<((row: T) => string | undefined) | undefined>(undefined);
  readonly dense = input<boolean>(false);
  readonly striped = input<boolean>(false);
  readonly emptyText = input<string>("No records found");
  readonly selectAllLabel = input<string>("Select all rows");
  readonly selectRowLabel = input<((row: T, index: number) => string) | undefined>(undefined);
  readonly expandLabel = input<string>("Toggle row details");
  readonly expandRowLabel = input<((row: T, index: number) => string) | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  readonly rowClick = output<T>();

  protected readonly headerCellClass = computed(() =>
    cn(
      "h-11.5 bg-muted px-5 text-body-sm font-semibold tracking-[0.02em] whitespace-nowrap text-fg-body shadow-[inset_0_1px_0_var(--fast-line),inset_0_-1px_0_var(--fast-line)]",
      this.stickyHeader() && "sticky top-0 z-3",
    ),
  );

  protected readonly loadingPlaceholders = computed(() =>
    Array.from({ length: Math.max(1, this.loadingRows()) }, (_, i) => i),
  );

  protected readonly totalColSpan = computed(() => this.columns().length + (this.selectable() ? 1 : 0));

  protected readonly sortedRows = computed(() => {
    const list = [...this.rows()];
    const activeSort = this.sort();
    if (!activeSort) return list;
    const col = this.columns().find((c) => c.key === activeSort.key);
    const factor = activeSort.direction === "asc" ? 1 : -1;
    return list.sort((a, b) => {
      const av = col?.accessor ? col.accessor(a) : a[activeSort.key];
      const bv = col?.accessor ? col.accessor(b) : b[activeSort.key];
      return String(av ?? "").localeCompare(String(bv ?? ""), undefined, { numeric: true }) * factor;
    });
  });

  protected readonly allSelected = computed(() => {
    const list = this.sortedRows();
    if (list.length === 0) return false;
    const sel = new Set(this.selectedKeys());
    return list.every((r, i) => sel.has(this.keyOf(r, i)));
  });

  protected readonly someSelected = computed(() => {
    const list = this.sortedRows();
    if (list.length === 0) return false;
    const sel = new Set(this.selectedKeys());
    return list.some((r, i) => sel.has(this.keyOf(r, i)));
  });

  protected panelId(index: number): string {
    return `fast-dt-${this.uid}-panel-${index}`;
  }

  protected keyOf(row: T, index: number): string {
    const fn = this.rowKey();
    if (fn) return fn(row, index);
    return String(row["id"] ?? index);
  }

  protected selectRowLabelFor(row: T, index: number): string {
    const fn = this.selectRowLabel();
    return fn ? fn(row, index) : `Select row ${index + 1}`;
  }

  protected expandRowLabelFor(row: T, index: number): string {
    const fn = this.expandRowLabel();
    return fn ? fn(row, index) : this.expandLabel();
  }

  protected cellText(row: T, col: DataTableColumn<T>): string {
    const raw = col.accessor ? col.accessor(row) : row[col.key];
    return raw === null || raw === undefined ? "" : String(raw);
  }

  protected isSelected(key: string): boolean {
    return this.selectedKeys().includes(key);
  }

  protected isExpanded(key: string): boolean {
    return this.expandedKeys().includes(key);
  }

  protected toggleRow(key: string): void {
    const cur = this.selectedKeys();
    this.selectedKeys.set(cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key]);
  }

  protected toggleAll(): void {
    const visibleKeys = this.sortedRows().map((r, i) => this.keyOf(r, i));
    const next = new Set(this.selectedKeys());
    if (this.allSelected()) {
      for (const k of visibleKeys) next.delete(k);
    } else {
      for (const k of visibleKeys) next.add(k);
    }
    this.selectedKeys.set([...next]);
  }

  protected toggleExpand(key: string): void {
    const cur = this.expandedKeys();
    this.expandedKeys.set(cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key]);
  }

  protected toggleSort(key: string): void {
    const cur = this.sort();
    if (!cur || cur.key !== key) this.sort.set({ key, direction: "asc" });
    else if (cur.direction === "asc") this.sort.set({ key, direction: "desc" });
    else this.sort.set(null);
  }

  protected onRowClick(event: MouseEvent, row: T, key: string): void {
    if (typeof window !== "undefined" && window.getSelection()?.toString()) return;
    const target = event.target as Element | null;
    const current = event.currentTarget as HTMLElement | null;
    const control = target?.closest(ROW_CONTROLS);
    if (control && current?.contains(control)) return;

    this.rowClick.emit(row);
    if (this.expandable() && !this.rowClickable()) {
      this.toggleExpand(key);
    }
  }

  protected onRowKeydown(event: KeyboardEvent, row: T): void {
    if (!this.rowClickable() || event.target !== event.currentTarget) return;
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    this.rowClick.emit(row);
  }
}
