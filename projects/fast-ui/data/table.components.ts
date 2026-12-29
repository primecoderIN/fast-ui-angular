import { OverlayModule } from "@angular/cdk/overlay";
import { NgTemplateOutlet } from "@angular/common";
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  contentChildren,
  inject,
  input,
  model,
  output,
  signal,
  TemplateRef,
} from "@angular/core";
import {
  ɵIconArrowDown as ArrowDown,
  ɵIconArrowUp as ArrowUp,
  ɵIconChevronRight as ChevronRight,
  ɵIconChevronsUpDown as ChevronsUpDown,
  ɵIconColumns3 as Columns3,
  ɵIconDownload as Download,
  ɵIconSearch as Search,
  cn,
  FastCheckboxBoxComponent,
  FastIconComponent,
  FastSkeletonItemComponent,
  FastUiThemeService,
  POPOVER_END_POSITIONS,
} from "@primecoderin/fast-ui-angular/core";

export interface DataTableSort {
  key: string;
  direction: "asc" | "desc";
}

export interface DataTableState {
  sorts: readonly DataTableSort[];
  filterQuery: string;
  columnFilters: Readonly<Record<string, string>>;
}

export interface DataTableColumn<T = Record<string, unknown>> {
  key: string;
  header: string;
  sortable?: boolean | undefined;
  /** Enables a per-column filter input when `FastDataTableComponent.filterable` is active. */
  filterable?: boolean | undefined;
  /** Sticks the column to the logical start (`inset-s-0`) or end (`inset-e-0`) edge for horizontal scrolling. */
  pinned?: "start" | "end" | undefined;
  align?: "start" | "center" | "end" | undefined;
  width?: string | undefined;
  cellClassName?: string | undefined;
  accessor?: ((row: T) => string | number) | undefined;
  cellTemplate?: TemplateRef<{ $implicit: T; row: T }> | undefined;
}

/** Pure RFC 4180 CSV serializer for `FastDataTableComponent` rows and columns (SSR-safe). */
export function dataTableToCsv<T extends Record<string, unknown>>(
  columns: readonly DataTableColumn<T>[],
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

/**
 * Declarative column definition projected inside `<fast-data-table>`.
 * Supports an optional `<ng-template let-row>` child for rich custom cell rendering.
 */
@Component({
  selector: "fast-column",
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: ``,
})
export class FastColumnComponent<T = Record<string, unknown>> {
  readonly key = input.required<string>();
  readonly header = input.required<string>();
  readonly sortable = input(false, { transform: booleanAttribute });
  readonly filterable = input(false, { transform: booleanAttribute });
  readonly pinned = input<"start" | "end" | undefined>(undefined);
  readonly align = input<"start" | "center" | "end" | undefined>(undefined);
  readonly width = input<string | undefined>(undefined);
  readonly cellClassName = input<string | undefined>(undefined);
  readonly accessor = input<((row: T) => string | number) | undefined>(undefined);

  readonly cellTemplate = contentChild<TemplateRef<{ $implicit: T; row: T }>>(TemplateRef);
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

  readonly dense = input(false, { transform: booleanAttribute });
  readonly striped = input(false, { transform: booleanAttribute });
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
  readonly selected = input(false, { transform: booleanAttribute });
  readonly clickable = input(false, { transform: booleanAttribute });
  readonly className = input<string>("");

  protected readonly rowClass = computed(() =>
    cn(
      "transition-colors duration-150 group-data-striped/table:in-[tbody]:even:bg-faint in-[tbody]:hover:bg-surface-hover data-selected:bg-selected data-selected:hover:bg-selected",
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
      "border-b border-line px-5 py-3 text-body-sm font-semibold tracking-[0.02em] whitespace-nowrap text-fg-body group-data-dense/table:px-3.5 group-data-dense/table:py-2",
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
  readonly numeric = input(false, { transform: booleanAttribute });
  readonly className = input<string>("");

  protected readonly cellClass = computed(() =>
    cn(
      "px-5 py-3.5 align-middle text-body-sm font-normal text-fg-body group-data-dense/table:px-3.5 group-data-dense/table:py-2",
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
  readonly visuallyHidden = input(false, { transform: booleanAttribute });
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
 * Full-featured enterprise data table supporting single & multi-column sort (Shift+Click), global & per-column
 * filtering, logical start/end pinned columns, declarative `<fast-column>` children, optional signal virtual windowing,
 * built-in RFC 4180 CSV export, selection, row expansion, skeleton loading, sticky headers, and RTL-safe disclosure.
 */
@Component({
  selector: "fast-data-table",
  imports: [NgTemplateOutlet, OverlayModule, FastCheckboxBoxComponent, FastIconComponent, FastSkeletonItemComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div
      data-slot="container"
      [attr.class]="
        cn(
          'w-full overflow-hidden rounded-md border border-line bg-surface',
          globalSlots()?.container,
          slotClasses().container,
          className()
        )
      "
    >
      @if (filterable() || columnToggleable() || exportable()) {
        <div
          data-slot="toolbar"
          class="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-subtle/50 px-3 py-2"
        >
          @if (filterable()) {
            <div class="relative flex min-w-48 flex-1 items-center sm:max-w-72">
              <fast-icon
                [icon]="searchIcon"
                className="pointer-events-none absolute inset-s-2.5 size-3.5 text-fg-tertiary"
              />
              <input
                type="search"
                [attr.aria-label]="filterPlaceholder()"
                [attr.placeholder]="filterPlaceholder()"
                [value]="filterQuery()"
                (input)="onGlobalFilterInput($any($event.target).value)"
                class="h-8 w-full rounded-sm border border-line bg-surface ps-8 pe-2.5 text-caption text-fg outline-none placeholder:text-fg-tertiary focus:border-primary-active focus:ring-2 focus:ring-focus/20"
              />
            </div>
          }
          <div class="ms-auto flex items-center gap-2">
            @if (columnToggleable()) {
              <button
                type="button"
                cdkOverlayOrigin
                #columnsOrigin="cdkOverlayOrigin"
                aria-haspopup="menu"
                [attr.aria-expanded]="columnMenuOpen()"
                (click)="columnMenuOpen.set(!columnMenuOpen())"
                class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-sm border border-line bg-surface px-2.5 text-caption font-medium text-fg-body transition-colors hover:border-primary hover:text-primary-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
              >
                <fast-icon [icon]="columnsIcon" className="size-3.5" />
                <span>{{ columnsLabel() }}</span>
              </button>
              <ng-template
                cdkConnectedOverlay
                [cdkConnectedOverlayOrigin]="columnsOrigin"
                [cdkConnectedOverlayOpen]="columnMenuOpen()"
                [cdkConnectedOverlayPositions]="columnMenuPositions"
                (overlayOutsideClick)="columnMenuOpen.set(false)"
                (detach)="columnMenuOpen.set(false)"
              >
                <div
                  role="menu"
                  [attr.aria-label]="columnsLabel()"
                  (keydown.escape)="columnMenuOpen.set(false)"
                  class="fast-popup-enter z-1200 mt-1 max-w-64 min-w-48 rounded-md border border-line bg-surface p-1.5 text-fg shadow-md"
                >
                  @for (col of resolvedColumns(); track col.key) {
                    <button
                      type="button"
                      role="menuitemcheckbox"
                      [attr.aria-checked]="!isColumnHidden(col.key)"
                      (click)="toggleColumnVisibility(col.key)"
                      class="flex w-full cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-start text-caption text-fg-body transition-colors hover:bg-subtle focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
                    >
                      <fast-checkbox-box [checked]="!isColumnHidden(col.key)" />
                      <span class="truncate">{{ col.header }}</span>
                    </button>
                  }
                </div>
              </ng-template>
            }
            @if (exportable()) {
              <button
                type="button"
                (click)="exportCsv()"
                class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-sm border border-line bg-surface px-2.5 text-caption font-medium text-fg-body transition-colors hover:border-primary hover:text-primary-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
              >
                <fast-icon [icon]="downloadIcon" className="size-3.5" />
                <span>{{ exportLabel() }}</span>
              </button>
            }
          </div>
        </div>
      }
      <div
        class="w-full overflow-x-auto"
        [class.overflow-y-auto]="virtualHeight() !== undefined"
        [style.maxHeight.px]="virtualHeight() ?? null"
        (scroll)="onScroll($event)"
      >
        <table
          data-slot="table"
          [attr.aria-label]="ariaLabel() ?? null"
          [attr.aria-busy]="loading() ? 'true' : null"
          [attr.class]="
            cn('w-full border-collapse text-start text-body-sm text-fg-body', globalSlots()?.table, slotClasses().table)
          "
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
              @for (col of visibleColumns(); track col.key) {
                <th
                  scope="col"
                  data-slot="header"
                  [style.width]="col.width ?? null"
                  [attr.aria-sort]="ariaSortFor(col)"
                  [attr.class]="
                    cn(
                      headerCellClass(),
                      col.align === 'end' ? 'text-end' : col.align === 'center' ? 'text-center' : 'text-start',
                      pinnedHeaderClass(col),
                      globalSlots()?.header,
                      slotClasses().header
                    )
                  "
                >
                  @if (col.sortable) {
                    <button
                      type="button"
                      (click)="toggleSort(col.key, $event)"
                      class="inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 font-semibold text-inherit transition-colors duration-150 ease-standard hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
                    >
                      <span>{{ col.header }}</span>
                      <fast-icon
                        [icon]="
                          sortFor(col.key) ? (sortFor(col.key)!.direction === 'asc' ? arrowUp : arrowDown) : arrowUpDown
                        "
                        [className]="sortFor(col.key) ? 'size-3.5 text-primary-text' : 'size-3.5 text-line-strong'"
                      />
                      @if (multiSort() && activeSorts().length > 1 && sortRank(col.key) > 0) {
                        <span class="rounded-pill bg-primary-light px-1 text-micro font-semibold text-primary-text">
                          {{ sortRank(col.key) }}
                        </span>
                      }
                    </button>
                  } @else {
                    {{ col.header }}
                  }
                </th>
              }
            </tr>
            @if (hasColumnFilters()) {
              <tr class="border-b border-line bg-muted/60">
                @if (selectable()) {
                  <th scope="col" class="px-3 py-1.5"></th>
                }
                @for (col of visibleColumns(); track col.key) {
                  <th scope="col" [attr.class]="cn('px-3 py-1.5', pinnedHeaderClass(col))">
                    @if (col.filterable) {
                      <input
                        type="search"
                        [attr.aria-label]="col.header"
                        [attr.placeholder]="col.header"
                        [value]="columnFilters()[col.key] ?? ''"
                        (input)="setColumnFilter(col.key, $any($event.target).value)"
                        class="h-7 w-full min-w-20 rounded-sm border border-line bg-surface px-2 text-micro font-normal text-fg outline-none placeholder:text-fg-tertiary focus:border-primary-active"
                      />
                    }
                  </th>
                }
              </tr>
            }
          </thead>
          <tbody>
            @if (loading()) {
              @for (n of loadingPlaceholders(); track n) {
                <tr class="border-b border-line-subtle last:border-0">
                  @if (selectable()) {
                    <td class="h-15.5 w-14.25 px-3"></td>
                  }
                  @for (col of visibleColumns(); track col.key) {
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
              @if (virtualSlice().topPad > 0) {
                <tr aria-hidden="true">
                  <td [attr.colspan]="totalColSpan()" [style.height.px]="virtualSlice().topPad" class="p-0"></td>
                </tr>
              }
              @for (entry of virtualSlice().items; track keyOf(entry.row, entry.index)) {
                <tr
                  data-slot="row"
                  [attr.aria-selected]="selectable() ? isSelected(keyOf(entry.row, entry.index)) : null"
                  [attr.data-selected]="isSelected(keyOf(entry.row, entry.index)) ? '' : null"
                  [attr.data-expanded]="expandable() && isExpanded(keyOf(entry.row, entry.index)) ? '' : null"
                  [attr.tabindex]="rowClickable() ? 0 : null"
                  (click)="onRowClick($event, entry.row, keyOf(entry.row, entry.index))"
                  (keydown)="onRowKeydown($event, entry.row)"
                  [attr.class]="
                    cn(
                      'border-b border-line-subtle transition-colors duration-150 last:border-0 not-data-selected:hover:bg-surface-hover data-expanded:bg-primary-pale data-selected:bg-selected focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus',
                      (rowClickable() || expandable()) && 'cursor-pointer',
                      striped() && entry.index % 2 === 1 && 'bg-faint',
                      globalSlots()?.row,
                      slotClasses().row,
                      rowClassName()?.(entry.row)
                    )
                  "
                >
                  @if (selectable()) {
                    <td class="w-14.25 px-3 text-center" (click)="$event.stopPropagation()">
                      <button
                        type="button"
                        role="checkbox"
                        [attr.aria-checked]="isSelected(keyOf(entry.row, entry.index))"
                        [attr.aria-label]="selectRowLabelFor(entry.row, entry.index)"
                        (click)="toggleRow(keyOf(entry.row, entry.index))"
                        class="inline-flex cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
                      >
                        <fast-checkbox-box [checked]="isSelected(keyOf(entry.row, entry.index))" />
                      </button>
                    </td>
                  }
                  @for (col of visibleColumns(); track col.key; let at = $index) {
                    <td
                      data-slot="cell"
                      [attr.class]="
                        cn(
                          dense() ? 'h-12 px-4 py-2' : 'h-15.5 px-5 py-2.5',
                          'align-middle text-body-sm font-normal text-fg-body',
                          col.align === 'end'
                            ? 'text-end tabular-nums'
                            : col.align === 'center'
                              ? 'text-center'
                              : 'text-start',
                          pinnedCellClass(col),
                          globalSlots()?.cell,
                          slotClasses().cell,
                          col.cellClassName
                        )
                      "
                    >
                      @if (expandable() && at === 0) {
                        <button
                          type="button"
                          [attr.aria-expanded]="isExpanded(keyOf(entry.row, entry.index))"
                          [attr.aria-controls]="isExpanded(keyOf(entry.row, entry.index)) ? panelId(entry.index) : null"
                          [attr.aria-label]="expandRowLabelFor(entry.row, entry.index)"
                          (click)="$event.stopPropagation(); toggleExpand(keyOf(entry.row, entry.index))"
                          class="me-2 inline-flex size-6 cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 align-middle text-fg-secondary transition-colors duration-150 ease-standard hover:bg-subtle hover:text-fg focus-visible:outline-2 focus-visible:outline-focus"
                        >
                          <fast-icon
                            [icon]="chevronRight"
                            [className]="
                              cn(
                                'size-4 transition-transform duration-150 motion-reduce:transition-none rtl:rotate-180',
                                isExpanded(keyOf(entry.row, entry.index)) && 'rotate-90 rtl:rotate-90'
                              )
                            "
                          />
                        </button>
                      }
                      @if (col.cellTemplate) {
                        <ng-container
                          *ngTemplateOutlet="col.cellTemplate; context: { $implicit: entry.row, row: entry.row }"
                        />
                      } @else {
                        {{ cellText(entry.row, col) }}
                      }
                    </td>
                  }
                </tr>
                @if (expandable() && isExpanded(keyOf(entry.row, entry.index))) {
                  <tr class="border-b border-line-subtle bg-primary-pale last:border-0">
                    <td
                      [attr.id]="panelId(entry.index)"
                      [attr.colspan]="totalColSpan()"
                      class="px-5 py-3 text-caption text-fg-secondary"
                    >
                      @if (expandedTemplate()) {
                        <ng-container
                          *ngTemplateOutlet="expandedTemplate()!; context: { $implicit: entry.row, row: entry.row }"
                        />
                      } @else {
                        {{ expandedText()(entry.row) }}
                      }
                    </td>
                  </tr>
                }
              }
              @if (virtualSlice().bottomPad > 0) {
                <tr aria-hidden="true">
                  <td [attr.colspan]="totalColSpan()" [style.height.px]="virtualSlice().bottomPad" class="p-0"></td>
                </tr>
              }
            }
          </tbody>
          @if (footerTemplate()) {
            <tfoot
              data-slot="footer"
              [attr.class]="
                cn('border-t border-line bg-faint font-semibold text-fg', globalSlots()?.footer, slotClasses().footer)
              "
            >
              <ng-container
                [ngTemplateOutlet]="footerTemplate()!"
                [ngTemplateOutletContext]="{ $implicit: sortedRows(), rows: sortedRows(), columns: visibleColumns() }"
              />
            </tfoot>
          }
        </table>
      </div>
    </div>
  `,
})
export class FastDataTableComponent<T extends Record<string, unknown> = Record<string, unknown>> {
  private readonly theme = inject(FastUiThemeService);
  protected readonly cn = cn;
  protected readonly arrowUp = ArrowUp;
  protected readonly arrowDown = ArrowDown;
  protected readonly arrowUpDown = ChevronsUpDown;
  protected readonly chevronRight = ChevronRight;
  protected readonly columnsIcon = Columns3;
  protected readonly searchIcon = Search;
  protected readonly downloadIcon = Download;
  protected readonly columnMenuPositions = POPOVER_END_POSITIONS;
  private readonly uid = ++tableUid;
  private readonly projectedColumns = contentChildren(FastColumnComponent);
  private readonly scrollTop = signal(0);
  protected readonly columnMenuOpen = signal(false);

  readonly rows = input<readonly T[]>([]);
  readonly columns = input<readonly DataTableColumn<T>[]>([]);
  readonly rowKey = input<((row: T, index: number) => string) | undefined>(undefined);
  readonly sort = model<DataTableSort | null>(null);
  /** Enables Shift+Click multi-column sorting with visible priority badges. */
  readonly multiSort = input(false, { transform: booleanAttribute });
  /** Ordered active sort stack used when `multiSort` is enabled. */
  readonly sorts = model<readonly DataTableSort[]>([]);
  /** Shows the built-in global search bar and activates column filter inputs. */
  readonly filterable = input(false, { transform: booleanAttribute });
  /** Current global filter query (`[(filterQuery)]`). */
  readonly filterQuery = model<string>("");
  /** Per-column filter values keyed by column `key` (`[(columnFilters)]`). */
  readonly columnFilters = model<Readonly<Record<string, string>>>({});
  readonly filterPlaceholder = input<string>("Filter rows...");
  /** Shows a built-in column visibility toggle popover in the toolbar backed by `[(hiddenColumns)]`. */
  readonly columnToggleable = input(false, { transform: booleanAttribute });
  /** Label for the toolbar column visibility chooser button. */
  readonly columnsLabel = input<string>("Columns");
  /** Shows a built-in CSV download button in the toolbar. */
  readonly exportable = input(false, { transform: booleanAttribute });
  readonly exportFilename = input<string>("export.csv");
  readonly exportLabel = input<string>("Export CSV");
  /** Optional scroll viewport height in pixels to enable zero-dependency signal row windowing for large datasets. */
  readonly virtualHeight = input<number | undefined>(undefined);
  /** Estimated row height in pixels used when `virtualHeight` is active. */
  readonly rowHeight = input<number>(52);
  readonly selectedKeys = model<string[]>([]);
  readonly selectable = input(false, { transform: booleanAttribute });
  readonly expandable = input(false, { transform: booleanAttribute });
  readonly expandedKeys = model<string[]>([]);
  readonly expandedText = input<(row: T) => string>(() => "");
  readonly expandedTemplate = input<TemplateRef<{ $implicit: T; row: T }> | undefined>(undefined);
  readonly emptyTemplate = input<TemplateRef<unknown> | undefined>(undefined);
  /** Shows skeleton placeholder rows while data is fetching. */
  readonly loading = input(false, { transform: booleanAttribute });
  readonly loadingRows = input<number>(5);
  readonly stickyHeader = input(false, { transform: booleanAttribute });
  readonly rowClickable = input(false, { transform: booleanAttribute });
  readonly rowClassName = input<((row: T) => string | undefined) | undefined>(undefined);
  readonly dense = input(false, { transform: booleanAttribute });
  readonly striped = input(false, { transform: booleanAttribute });
  readonly emptyText = input<string>("No records found");
  readonly selectAllLabel = input<string>("Select all rows");
  readonly selectRowLabel = input<((row: T, index: number) => string) | undefined>(undefined);
  readonly expandLabel = input<string>("Toggle row details");
  readonly expandRowLabel = input<((row: T, index: number) => string) | undefined>(undefined);
  /** Enables server-side / lazy mode: skips client-side sorting and filtering while still emitting `(stateChange)`. */
  readonly lazy = input(false, { transform: booleanAttribute });
  /** Column keys to hide from rendering and CSV export (`[(hiddenColumns)]`). */
  readonly hiddenColumns = model<string[]>([]);
  /** Optional custom `<tfoot>` summary template receiving `{ $implicit: rows, rows, columns }`. */
  readonly footerTemplate = input<
    TemplateRef<{ $implicit: readonly T[]; rows: readonly T[]; columns: readonly DataTableColumn<T>[] }> | undefined
  >(undefined);
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  /** Optional slot-level Tailwind class overrides (`container`, `table`, `header`, `row`, `cell`, `footer`). */
  readonly slotClasses = input<Partial<Record<"container" | "table" | "header" | "row" | "cell" | "footer", string>>>(
    {},
  );
  readonly className = input<string>("");

  readonly rowClick = output<T>();
  /** Emits the updated sort & filter snapshot on sort or filter interaction (ideal for `lazy` server-side tables). */
  readonly stateChange = output<DataTableState>();

  protected readonly globalSlots = computed(() => this.theme.defaults().slotClasses?.dataTable);

  protected readonly resolvedColumns = computed<readonly DataTableColumn<T>[]>(() => {
    const projected = this.projectedColumns().map<DataTableColumn<T>>((col) => ({
      key: col.key(),
      header: col.header(),
      sortable: col.sortable(),
      filterable: col.filterable(),
      pinned: col.pinned(),
      align: col.align(),
      width: col.width(),
      cellClassName: col.cellClassName(),
      accessor: col.accessor() as ((row: T) => string | number) | undefined,
      cellTemplate: col.cellTemplate() as TemplateRef<{ $implicit: T; row: T }> | undefined,
    }));
    const fromInput = this.columns();
    if (projected.length === 0) return fromInput;
    if (fromInput.length === 0) return projected;
    return [...fromInput, ...projected];
  });

  protected readonly visibleColumns = computed<readonly DataTableColumn<T>[]>(() => {
    const hidden = this.hiddenColumns();
    if (hidden.length === 0) return this.resolvedColumns();
    const hiddenSet = new Set(hidden);
    return this.resolvedColumns().filter((c) => !hiddenSet.has(c.key));
  });

  protected readonly hasColumnFilters = computed(
    () => this.filterable() && this.visibleColumns().some((c) => c.filterable),
  );

  protected readonly activeSorts = computed<readonly DataTableSort[]>(() => {
    const multi = this.sorts();
    if (this.multiSort() && multi.length > 0) return multi;
    const single = this.sort();
    return single ? [single] : [];
  });

  protected readonly headerCellClass = computed(() =>
    cn(
      "h-11.5 bg-muted px-5 text-body-sm font-semibold tracking-[0.02em] whitespace-nowrap text-fg-body shadow-[inset_0_1px_0_var(--fast-line),inset_0_-1px_0_var(--fast-line)]",
      (this.stickyHeader() || this.virtualHeight() !== undefined) && "sticky top-0 z-3",
    ),
  );

  protected readonly loadingPlaceholders = computed(() =>
    Array.from({ length: Math.max(1, this.loadingRows()) }, (_, i) => i),
  );

  protected readonly totalColSpan = computed(() => this.visibleColumns().length + (this.selectable() ? 1 : 0));

  protected readonly filteredRows = computed(() => {
    const rows = this.rows();
    if (this.lazy()) return rows;
    const cols = this.resolvedColumns();
    const globalQ = this.filterQuery().trim().toLowerCase();
    const colFilters = this.columnFilters();
    const activeColFilters = Object.entries(colFilters).filter(([, v]) => v.trim() !== "");
    if (!globalQ && activeColFilters.length === 0) return rows;

    return rows.filter((row) => {
      if (globalQ) {
        const matchedGlobal = cols.some((c) => this.cellText(row, c).toLowerCase().includes(globalQ));
        if (!matchedGlobal) return false;
      }
      for (const [key, q] of activeColFilters) {
        const col = cols.find((c) => c.key === key);
        const text = col ? this.cellText(row, col) : String(row[key] ?? "");
        if (!text.toLowerCase().includes(q.trim().toLowerCase())) return false;
      }
      return true;
    });
  });

  protected readonly sortedRows = computed(() => {
    const rows = this.filteredRows();
    if (this.lazy()) return rows;
    const list = [...rows];
    const active = this.activeSorts();
    if (active.length === 0) return list;
    const cols = this.resolvedColumns();
    return list.sort((a, b) => {
      for (const s of active) {
        const col = cols.find((c) => c.key === s.key);
        const factor = s.direction === "asc" ? 1 : -1;
        const av = col?.accessor ? col.accessor(a) : a[s.key];
        const bv = col?.accessor ? col.accessor(b) : b[s.key];
        const cmp = String(av ?? "").localeCompare(String(bv ?? ""), undefined, { numeric: true }) * factor;
        if (cmp !== 0) return cmp;
      }
      return 0;
    });
  });

  protected readonly virtualSlice = computed(() => {
    const rows = this.sortedRows();
    const vh = this.virtualHeight();
    if (vh === undefined || vh <= 0 || this.expandable()) {
      return {
        items: rows.map((row, index) => ({ row, index })),
        topPad: 0,
        bottomPad: 0,
      };
    }
    const rh = Math.max(24, this.rowHeight());
    const overscan = 4;
    const start = Math.max(0, Math.floor(this.scrollTop() / rh) - overscan);
    const visibleCount = Math.ceil(vh / rh) + overscan * 2;
    const end = Math.min(rows.length, start + visibleCount);
    const items: { row: T; index: number }[] = [];
    for (let i = start; i < end; i++) items.push({ row: rows[i]!, index: i });
    return {
      items,
      topPad: start * rh,
      bottomPad: Math.max(0, (rows.length - end) * rh),
    };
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

  /** Returns the current filtered and sorted rows serialized as RFC 4180 CSV (respecting `hiddenColumns`). */
  toCsv(): string {
    return dataTableToCsv(this.visibleColumns(), this.sortedRows());
  }

  /** Downloads the current filtered and sorted rows as a `.csv` file in the browser. */
  exportCsv(filename?: string): void {
    if (typeof document === "undefined" || typeof URL === "undefined") return;
    const csv = this.toCsv();
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename ?? this.exportFilename();
    link.click();
    URL.revokeObjectURL(url);
  }

  protected pinnedHeaderClass(col: DataTableColumn<T>): string {
    if (col.pinned === "start") return "sticky inset-s-0 z-4 bg-muted shadow-[inset_-1px_0_0_var(--fast-line)]";
    if (col.pinned === "end") return "sticky inset-e-0 z-4 bg-muted shadow-[inset_1px_0_0_var(--fast-line)]";
    return "";
  }

  protected pinnedCellClass(col: DataTableColumn<T>): string {
    if (col.pinned === "start")
      return "sticky inset-s-0 z-2 bg-surface shadow-[inset_-1px_0_0_var(--fast-line-subtle)]";
    if (col.pinned === "end") return "sticky inset-e-0 z-2 bg-surface shadow-[inset_1px_0_0_var(--fast-line-subtle)]";
    return "";
  }

  protected sortFor(key: string): DataTableSort | undefined {
    return this.activeSorts().find((s) => s.key === key);
  }

  protected sortRank(key: string): number {
    return this.activeSorts().findIndex((s) => s.key === key) + 1;
  }

  protected ariaSortFor(col: DataTableColumn<T>): "ascending" | "descending" | "none" | null {
    if (!col.sortable) return null;
    const found = this.sortFor(col.key);
    if (!found) return "none";
    return found.direction === "asc" ? "ascending" : "descending";
  }

  private emitState(): void {
    this.stateChange.emit({
      sorts: this.activeSorts(),
      filterQuery: this.filterQuery(),
      columnFilters: this.columnFilters(),
    });
  }

  protected onGlobalFilterInput(val: string): void {
    this.filterQuery.set(val);
    this.emitState();
  }

  protected setColumnFilter(key: string, val: string): void {
    this.columnFilters.set({ ...this.columnFilters(), [key]: val });
    this.emitState();
  }

  protected onScroll(event: Event): void {
    if (this.virtualHeight() === undefined) return;
    this.scrollTop.set((event.target as HTMLElement).scrollTop);
  }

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

  protected isColumnHidden(key: string): boolean {
    return this.hiddenColumns().includes(key);
  }

  protected toggleColumnVisibility(key: string): void {
    const cur = this.hiddenColumns();
    this.hiddenColumns.set(cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key]);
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

  protected toggleSort(key: string, event?: MouseEvent): void {
    if (this.multiSort() && event?.shiftKey) {
      const cur = [...this.activeSorts()];
      const idx = cur.findIndex((s) => s.key === key);
      if (idx === -1) cur.push({ key, direction: "asc" });
      else if (cur[idx]!.direction === "asc") cur[idx] = { key, direction: "desc" };
      else cur.splice(idx, 1);
      this.sorts.set(cur);
      this.sort.set(cur[0] ?? null);
      this.emitState();
      return;
    }
    const cur = this.sort();
    const next: DataTableSort | null =
      !cur || cur.key !== key ? { key, direction: "asc" } : cur.direction === "asc" ? { key, direction: "desc" } : null;
    this.sort.set(next);
    if (this.multiSort()) this.sorts.set(next ? [next] : []);
    this.emitState();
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
