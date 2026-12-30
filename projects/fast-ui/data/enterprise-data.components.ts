import { A11yModule } from "@angular/cdk/a11y";
import { DOCUMENT, isPlatformBrowser, NgTemplateOutlet } from "@angular/common";
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  effect,
  ElementRef,
  inject,
  input,
  model,
  output,
  PLATFORM_ID,
  signal,
  TemplateRef,
  untracked,
  viewChild,
} from "@angular/core";
import {
  ɵIconChevronLeft as ChevronLeft,
  ɵIconChevronRight as ChevronRight,
  ɵIconRotateCcw as RotateCcw,
  ɵIconRotateCw as RotateCw,
  ɵIconX as X,
  ɵIconZoomIn as ZoomIn,
  ɵIconZoomOut as ZoomOut,
} from "@primecoderin/fast-ui-angular/core";
import { FastIconComponent, FastIdService, FastOverlayStackService } from "@primecoderin/fast-ui-angular/core";
import { FastUiThemeService } from "@primecoderin/fast-ui-angular/core";
import { cn } from "@primecoderin/fast-ui-angular/core";
import { acquireScrollLock, focusSoon, restoreFocus } from "@primecoderin/fast-ui-angular/core";
import { FastSkeletonItemComponent } from "@primecoderin/fast-ui-angular/core";
import { FastCheckboxBoxComponent } from "@primecoderin/fast-ui-angular/core";
import type { DataTableColumn } from "./table.components";

export interface TreeTableNode<T = Record<string, unknown>> {
  id: string;
  data: T;
  children?: readonly TreeTableNode<T>[] | undefined;
  disabled?: boolean | undefined;
}

export interface TreeTableLabels {
  expand: string;
  collapse: string;
  selectAll: string;
  selectRow: string;
}

export const ENGLISH_TREE_TABLE_LABELS: TreeTableLabels = {
  expand: "Expand row",
  collapse: "Collapse row",
  selectAll: "Select all rows",
  selectRow: "Select row",
};

interface FlattenedTreeRow<T> {
  node: TreeTableNode<T>;
  depth: number;
  hasChildren: boolean;
  expanded: boolean;
}

/**
 * Hierarchical expandable & selectable tree data grid (`role="treegrid"`) with logical RTL indentation,
 * ArrowRight/ArrowLeft expand/collapse keyboard navigation, custom cell templates, and skeleton loading.
 */
@Component({
  selector: "fast-tree-table",
  imports: [NgTemplateOutlet, FastCheckboxBoxComponent, FastIconComponent, FastSkeletonItemComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div [attr.class]="cn('w-full overflow-x-auto rounded-md border border-line bg-surface', className())">
      <table
        role="treegrid"
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.aria-busy]="loading() ? 'true' : null"
        class="w-full border-collapse text-start text-body-sm text-fg-body"
      >
        <thead>
          <tr>
            @if (selectable()) {
              <th
                scope="col"
                class="h-11.5 w-14.25 bg-muted px-3 text-center shadow-[inset_0_1px_0_var(--fast-line),inset_0_-1px_0_var(--fast-line)]"
              >
                <button
                  type="button"
                  role="checkbox"
                  [attr.aria-label]="labels().selectAll"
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
                [attr.class]="
                  cn(
                    'h-11.5 bg-muted px-5 text-body-sm font-semibold tracking-[0.02em] whitespace-nowrap text-fg-body shadow-[inset_0_1px_0_var(--fast-line),inset_0_-1px_0_var(--fast-line)]',
                    col.align === 'end' ? 'text-end' : col.align === 'center' ? 'text-center' : 'text-start'
                  )
                "
              >
                {{ col.header }}
              </th>
            }
          </tr>
        </thead>
        <tbody>
          @if (loading()) {
            @for (n of loadingPlaceholders(); track n) {
              <tr class="border-b border-line-subtle last:border-0">
                @if (selectable()) {
                  <td class="h-14 w-14.25 px-3"></td>
                }
                @for (col of columns(); track col.key) {
                  <td [attr.class]="dense() ? 'h-11 px-4 py-2' : 'h-14 px-5 py-2.5'">
                    <fast-skeleton-item />
                  </td>
                }
              </tr>
            }
          } @else if (visibleRows().length === 0) {
            <tr>
              <td [attr.colspan]="totalColSpan()" class="px-5 py-8 text-center text-body-sm text-fg-tertiary">
                {{ emptyText() }}
              </td>
            </tr>
          } @else {
            @for (entry of visibleRows(); track entry.node.id; let i = $index) {
              <tr
                role="row"
                [attr.aria-level]="entry.depth + 1"
                [attr.aria-expanded]="entry.hasChildren ? entry.expanded : null"
                [attr.aria-selected]="selectable() ? isSelected(entry.node.id) : null"
                [attr.data-selected]="isSelected(entry.node.id) ? '' : null"
                tabindex="0"
                (keydown)="onRowKeydown($event, entry)"
                (click)="rowClick.emit(entry.node)"
                [attr.class]="
                  cn(
                    'border-b border-line-subtle transition-colors duration-150 last:border-0 not-data-selected:hover:bg-surface-hover data-selected:bg-selected focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus',
                    striped() && i % 2 === 1 && 'bg-faint'
                  )
                "
              >
                @if (selectable()) {
                  <td class="w-14.25 px-3 text-center" (click)="$event.stopPropagation()">
                    <button
                      type="button"
                      role="checkbox"
                      [disabled]="entry.node.disabled ?? false"
                      [attr.aria-checked]="isSelected(entry.node.id)"
                      [attr.aria-label]="labels().selectRow + ' ' + entry.node.id"
                      (click)="toggleRow(entry.node.id)"
                      class="inline-flex cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-48"
                    >
                      <fast-checkbox-box
                        [checked]="isSelected(entry.node.id)"
                        [disabled]="entry.node.disabled ?? false"
                      />
                    </button>
                  </td>
                }
                @for (col of columns(); track col.key; let colIdx = $index) {
                  <td
                    [style.paddingInlineStart.px]="colIdx === 0 ? 20 + entry.depth * 20 : null"
                    [attr.class]="
                      cn(
                        dense() ? 'h-11 px-4 py-2' : 'h-14 px-5 py-2.5',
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
                    @if (colIdx === 0) {
                      <span class="inline-flex items-center gap-1.5">
                        @if (entry.hasChildren) {
                          <button
                            type="button"
                            [attr.aria-expanded]="entry.expanded"
                            [attr.aria-label]="entry.expanded ? labels().collapse : labels().expand"
                            (click)="$event.stopPropagation(); toggleExpand(entry.node.id)"
                            class="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 text-fg-secondary transition-colors hover:bg-subtle hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
                          >
                            <fast-icon
                              [icon]="chevronRight"
                              [className]="
                                cn(
                                  'size-4 transition-transform duration-150 motion-reduce:transition-none rtl:rotate-180',
                                  entry.expanded && 'rotate-90 rtl:rotate-90'
                                )
                              "
                            />
                          </button>
                        } @else {
                          <span aria-hidden="true" class="inline-block size-6 shrink-0"></span>
                        }
                        @if (col.cellTemplate) {
                          <ng-container
                            *ngTemplateOutlet="
                              col.cellTemplate;
                              context: { $implicit: entry.node.data, row: entry.node.data }
                            "
                          />
                        } @else {
                          <span>{{ cellText(entry.node.data, col) }}</span>
                        }
                      </span>
                    } @else if (col.cellTemplate) {
                      <ng-container
                        *ngTemplateOutlet="
                          col.cellTemplate;
                          context: { $implicit: entry.node.data, row: entry.node.data }
                        "
                      />
                    } @else {
                      {{ cellText(entry.node.data, col) }}
                    }
                  </td>
                }
              </tr>
            }
          }
        </tbody>
      </table>
    </div>
  `,
})
export class FastTreeTableComponent<T extends Record<string, unknown> = Record<string, unknown>> {
  private readonly theme = inject(FastUiThemeService);
  protected readonly cn = cn;
  protected readonly chevronRight = ChevronRight;

  readonly nodes = input<readonly TreeTableNode<T>[]>([]);
  readonly columns = input<readonly DataTableColumn<T>[]>([]);
  readonly expandedIds = model<string[]>([]);
  readonly selectedIds = model<string[]>([]);
  readonly selectable = input(false, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly loadingRows = input<number>(4);
  readonly dense = input(false, { transform: booleanAttribute });
  readonly striped = input(false, { transform: booleanAttribute });
  readonly emptyText = input<string>("No records found");
  readonly labels = input<TreeTableLabels>(ENGLISH_TREE_TABLE_LABELS);
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  readonly rowClick = output<TreeTableNode<T>>();

  protected readonly loadingPlaceholders = computed(() =>
    Array.from({ length: Math.max(1, this.loadingRows()) }, (_, i) => i),
  );
  protected readonly totalColSpan = computed(() => this.columns().length + (this.selectable() ? 1 : 0));

  protected readonly visibleRows = computed<readonly FlattenedTreeRow<T>[]>(() => {
    const exp = new Set(this.expandedIds());
    const out: FlattenedTreeRow<T>[] = [];
    const walk = (list: readonly TreeTableNode<T>[], depth: number) => {
      for (const node of list) {
        const hasChildren = Boolean(node.children && node.children.length > 0);
        const expanded = hasChildren && exp.has(node.id);
        out.push({ node, depth, hasChildren, expanded });
        if (expanded && node.children) walk(node.children, depth + 1);
      }
    };
    walk(this.nodes(), 0);
    return out;
  });

  protected readonly allSelected = computed(() => {
    const selectableRows = this.visibleRows().filter((r) => !r.node.disabled);
    if (selectableRows.length === 0) return false;
    const sel = new Set(this.selectedIds());
    return selectableRows.every((r) => sel.has(r.node.id));
  });

  protected readonly someSelected = computed(() => {
    const selectableRows = this.visibleRows().filter((r) => !r.node.disabled);
    if (selectableRows.length === 0) return false;
    const sel = new Set(this.selectedIds());
    return selectableRows.some((r) => sel.has(r.node.id));
  });

  protected cellText(row: T, col: DataTableColumn<T>): string {
    const raw = col.accessor ? col.accessor(row) : row[col.key];
    return raw === null || raw === undefined ? "" : String(raw);
  }

  protected isSelected(id: string): boolean {
    return this.selectedIds().includes(id);
  }

  protected toggleExpand(id: string): void {
    const cur = this.expandedIds();
    this.expandedIds.set(cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]);
  }

  protected toggleRow(id: string): void {
    const cur = this.selectedIds();
    this.selectedIds.set(cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]);
  }

  protected toggleAll(): void {
    const ids = this.visibleRows()
      .filter((r) => !r.node.disabled)
      .map((r) => r.node.id);
    const next = new Set(this.selectedIds());
    if (this.allSelected()) {
      for (const id of ids) next.delete(id);
    } else {
      for (const id of ids) next.add(id);
    }
    this.selectedIds.set([...next]);
  }

  protected onRowKeydown(event: KeyboardEvent, entry: FlattenedTreeRow<T>): void {
    const target = event.target as HTMLElement | null;
    if (target?.closest("input, textarea, select, [contenteditable='true']")) return;
    const expandKey = this.theme.direction() === "rtl" ? "ArrowLeft" : "ArrowRight";
    const collapseKey = this.theme.direction() === "rtl" ? "ArrowRight" : "ArrowLeft";
    if (event.key === expandKey && entry.hasChildren && !entry.expanded) {
      event.preventDefault();
      this.toggleExpand(entry.node.id);
    } else if (event.key === collapseKey && entry.hasChildren && entry.expanded) {
      event.preventDefault();
      this.toggleExpand(entry.node.id);
    }
  }
}

/**
 * High-performance, SSR-safe signal-windowed virtual list rendering only visible items + overscan buffer
 * for smooth 60fps scrolling over 10,000+ rows with zero external dependencies.
 */
@Component({
  selector: "fast-virtual-list",
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div
      #viewportEl
      role="list"
      tabindex="0"
      [attr.aria-label]="ariaLabel() ?? null"
      [style.height.px]="height()"
      (scroll)="onScroll($event)"
      [attr.class]="
        cn(
          'w-full overflow-y-auto rounded-md border border-line bg-surface focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none',
          className()
        )
      "
    >
      @if (items().length === 0) {
        <div class="flex h-full items-center justify-center px-4 text-body-sm text-fg-tertiary">
          {{ emptyText() }}
        </div>
      } @else {
        <div class="relative w-full" [style.height.px]="totalHeight()">
          <div class="absolute inset-x-0 top-0" [style.transform]="'translateY(' + window().offsetTop + 'px)'">
            @for (entry of window().visible; track trackKey(entry.item, entry.index)) {
              <div
                role="listitem"
                [style.height.px]="itemHeight()"
                (click)="itemClick.emit(entry)"
                class="box-border flex items-center border-b border-line-subtle px-4 text-body-sm text-fg-body last:border-0 hover:bg-surface-hover"
              >
                @if (resolvedTemplate(); as tpl) {
                  <ng-container
                    *ngTemplateOutlet="tpl; context: { $implicit: entry.item, item: entry.item, index: entry.index }"
                  />
                } @else {
                  <span class="truncate">{{ entry.item }}</span>
                }
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
})
export class FastVirtualListComponent<T = unknown> {
  protected readonly cn = cn;
  private readonly viewportEl = viewChild<ElementRef<HTMLDivElement>>("viewportEl");
  private readonly projectedTemplate = contentChild<TemplateRef<{ $implicit: T; item: T; index: number }>>(TemplateRef);
  private readonly scrollTop = signal(0);

  readonly items = input<readonly T[]>([]);
  /** Fixed row height in pixels used to compute the visible slice. */
  readonly itemHeight = input<number>(44);
  /** Scroll viewport height in pixels. */
  readonly height = input<number>(360);
  /** Extra rows rendered above and below the viewport to eliminate blank flashes while scrolling. */
  readonly overscan = input<number>(5);
  readonly trackBy = input<((item: T, index: number) => string | number) | undefined>(undefined);
  readonly itemTemplate = input<TemplateRef<{ $implicit: T; item: T; index: number }> | undefined>(undefined);
  readonly emptyText = input<string>("No items");
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  readonly itemClick = output<{ item: T; index: number }>();

  protected readonly resolvedTemplate = computed(() => this.itemTemplate() ?? this.projectedTemplate());
  protected readonly totalHeight = computed(() => this.items().length * Math.max(16, this.itemHeight()));

  protected readonly window = computed(() => {
    const list = this.items();
    const rowH = Math.max(16, this.itemHeight());
    const viewH = Math.max(rowH, this.height());
    const buffer = Math.max(0, this.overscan());
    const count = Math.ceil(viewH / rowH) + buffer * 2;
    const maxStart = Math.max(0, list.length - count);
    const start = Math.max(0, Math.min(maxStart, Math.floor(this.scrollTop() / rowH) - buffer));
    const end = Math.min(list.length, start + count);
    const visible: { item: T; index: number }[] = [];
    for (let i = start; i < end; i++) visible.push({ item: list[i]!, index: i });
    return { visible, offsetTop: start * rowH };
  });

  /** Programmatically scrolls the viewport so `index` is aligned at the top edge. */
  scrollToIndex(index: number): void {
    const clamped = Math.max(0, Math.min(this.items().length - 1, Math.trunc(index)));
    const target = clamped * Math.max(16, this.itemHeight());
    this.scrollTop.set(target);
    const el = this.viewportEl()?.nativeElement;
    if (el) el.scrollTop = target;
  }

  protected trackKey(item: T, index: number): string | number {
    const fn = this.trackBy();
    return fn ? fn(item, index) : index;
  }

  protected onScroll(event: Event): void {
    this.scrollTop.set((event.target as HTMLElement).scrollTop);
  }
}

export interface LightboxImage {
  src: string;
  alt: string;
  caption?: string | undefined;
  thumbnail?: string | undefined;
}

export interface ImageLightboxLabels {
  dialog: string;
  close: string;
  previous: string;
  next: string;
  zoomIn: string;
  zoomOut: string;
  rotateLeft: string;
  rotateRight: string;
}

export const ENGLISH_LIGHTBOX_LABELS: ImageLightboxLabels = {
  dialog: "Image gallery",
  close: "Close gallery",
  previous: "Previous image",
  next: "Next image",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  rotateLeft: "Rotate counter-clockwise",
  rotateRight: "Rotate clockwise",
};

/**
 * Full-screen accessible modal image gallery with zoom (`0.5×–3×`), 90° rotation, previous/next navigation,
 * optional thumbnail strip, scroll lock, and Escape/Arrow/+/- keyboard shortcuts.
 */
@Component({
  selector: "fast-image-lightbox",
  imports: [A11yModule, FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (open() && activeImage(); as img) {
      <div
        #dialogEl
        cdkTrapFocus
        role="dialog"
        aria-modal="true"
        tabindex="-1"
        [style.z-index]="stackZIndex()"
        [attr.aria-label]="labels().dialog"
        (keydown)="onKeydown($event)"
        (click)="onBackdropClick($event)"
        [attr.class]="
          cn(
            'fixed inset-0 z-1150 flex flex-col bg-overlay/90 p-4 text-white backdrop-blur-xs outline-none',
            className()
          )
        "
      >
        <!-- Top toolbar -->
        <div class="flex items-center justify-between gap-2 pb-3" (click)="$event.stopPropagation()">
          <span class="text-caption font-medium tabular-nums">
            {{ clampedIndex() + 1 }} / {{ images().length }}
            @if (img.caption) {
              <span class="ms-2 text-white/80">{{ img.caption }}</span>
            }
          </span>
          <div class="flex items-center gap-1">
            <button
              type="button"
              [attr.aria-label]="labels().zoomOut"
              (click)="adjustZoom(-0.25)"
              class="inline-flex size-9 cursor-pointer items-center justify-center rounded-md border border-white/15 bg-white/10 text-white hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
            >
              <fast-icon [icon]="zoomOutIcon" className="size-4" />
            </button>
            <span class="min-w-12 text-center text-caption tabular-nums">{{ Math.round(zoom() * 100) }}%</span>
            <button
              type="button"
              [attr.aria-label]="labels().zoomIn"
              (click)="adjustZoom(0.25)"
              class="inline-flex size-9 cursor-pointer items-center justify-center rounded-md border border-white/15 bg-white/10 text-white hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
            >
              <fast-icon [icon]="zoomInIcon" className="size-4" />
            </button>
            <button
              type="button"
              [attr.aria-label]="labels().rotateLeft"
              (click)="rotate(-90)"
              class="inline-flex size-9 cursor-pointer items-center justify-center rounded-md border border-white/15 bg-white/10 text-white hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
            >
              <fast-icon [icon]="rotateLeftIcon" className="size-4" />
            </button>
            <button
              type="button"
              [attr.aria-label]="labels().rotateRight"
              (click)="rotate(90)"
              class="inline-flex size-9 cursor-pointer items-center justify-center rounded-md border border-white/15 bg-white/10 text-white hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
            >
              <fast-icon [icon]="rotateRightIcon" className="size-4" />
            </button>
            <button
              type="button"
              [attr.aria-label]="labels().close"
              (click)="close()"
              class="ms-2 inline-flex size-9 cursor-pointer items-center justify-center rounded-md border border-white/15 bg-white/10 text-white hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
            >
              <fast-icon [icon]="closeIcon" className="size-4" />
            </button>
          </div>
        </div>

        <!-- Stage -->
        <div class="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden">
          @if (images().length > 1) {
            <button
              type="button"
              [disabled]="!canPrev()"
              [attr.aria-label]="labels().previous"
              (click)="$event.stopPropagation(); step(-1)"
              class="absolute inset-s-2 z-2 inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/50 text-white hover:bg-black/75 focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-35"
            >
              <fast-icon [icon]="prevIcon" className="size-5 rtl:rotate-180" />
            </button>
          }

          <img
            [src]="img.src"
            [alt]="img.alt"
            (click)="$event.stopPropagation()"
            [style.transform]="'scale(' + zoom() + ') rotate(' + rotation() + 'deg)'"
            class="max-h-full max-w-full rounded-md object-contain shadow-modal transition-transform duration-200 ease-standard select-none motion-reduce:transition-none"
          />

          @if (images().length > 1) {
            <button
              type="button"
              [disabled]="!canNext()"
              [attr.aria-label]="labels().next"
              (click)="$event.stopPropagation(); step(1)"
              class="absolute inset-e-2 z-2 inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/50 text-white hover:bg-black/75 focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-35"
            >
              <fast-icon [icon]="nextIcon" className="size-5 rtl:rotate-180" />
            </button>
          }
        </div>

        <!-- Thumbnail strip -->
        @if (showThumbnails() && images().length > 1) {
          <div class="mt-3 flex justify-center gap-2 overflow-x-auto pb-1" (click)="$event.stopPropagation()">
            @for (thumb of images(); track thumb.src + $index; let i = $index) {
              <button
                type="button"
                [attr.aria-label]="thumb.alt"
                [attr.aria-current]="clampedIndex() === i ? 'true' : null"
                (click)="goTo(i)"
                [attr.class]="
                  cn(
                    'size-14 shrink-0 cursor-pointer overflow-hidden rounded-sm border-2 transition-opacity focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none',
                    clampedIndex() === i
                      ? 'border-primary opacity-100'
                      : 'border-transparent opacity-60 hover:opacity-90'
                  )
                "
              >
                <img [src]="thumb.thumbnail ?? thumb.src" [alt]="thumb.alt" class="size-full object-cover" />
              </button>
            }
          </div>
        }
      </div>
    }
  `,
})
export class FastImageLightboxComponent {
  private readonly doc = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly theme = inject(FastUiThemeService);
  private readonly ids = inject(FastIdService);
  private readonly overlayStack = inject(FastOverlayStackService);
  protected readonly cn = cn;
  protected readonly Math = Math;
  protected readonly closeIcon = X;
  protected readonly prevIcon = ChevronLeft;
  protected readonly nextIcon = ChevronRight;
  protected readonly zoomInIcon = ZoomIn;
  protected readonly zoomOutIcon = ZoomOut;
  protected readonly rotateLeftIcon = RotateCcw;
  protected readonly rotateRightIcon = RotateCw;
  private readonly overlayId = this.ids.next("fast-lbx");

  private readonly dialogEl = viewChild<ElementRef<HTMLDivElement>>("dialogEl");
  private openerEl: HTMLElement | null = null;
  private readonly handledEvents = new WeakSet<KeyboardEvent>();

  readonly open = model<boolean>(false);
  readonly images = input<readonly LightboxImage[]>([]);
  readonly activeIndex = model<number>(0);
  readonly showThumbnails = input(true, { transform: booleanAttribute });
  readonly loop = input(true, { transform: booleanAttribute });
  readonly labels = input<ImageLightboxLabels>(ENGLISH_LIGHTBOX_LABELS);
  readonly className = input<string>("");

  protected readonly zoom = signal(1);
  protected readonly rotation = signal(0);
  protected readonly stackZIndex = computed(() => this.overlayStack.zIndexOf(this.overlayId, 1150));

  protected readonly clampedIndex = computed(() => {
    const list = this.images();
    if (list.length === 0) return 0;
    const raw = Number.isFinite(this.activeIndex()) ? Math.trunc(this.activeIndex()) : 0;
    return Math.max(0, Math.min(list.length - 1, raw));
  });

  protected readonly activeImage = computed<LightboxImage | null>(() => {
    const list = this.images();
    if (list.length === 0) return null;
    return list[this.clampedIndex()] ?? null;
  });

  protected readonly canPrev = computed(() => this.loop() || this.clampedIndex() > 0);
  protected readonly canNext = computed(() => this.loop() || this.clampedIndex() < this.images().length - 1);

  constructor() {
    effect((onCleanup) => {
      if (!this.open() || !isPlatformBrowser(this.platformId)) return;
      untracked(() => this.overlayStack.push(this.overlayId));
      this.openerEl = this.doc.activeElement as HTMLElement | null;
      const unlock = acquireScrollLock(this.doc);
      this.zoom.set(1);
      this.rotation.set(0);
      focusSoon(() => this.dialogEl()?.nativeElement);

      const onDocKeydown = (event: KeyboardEvent) => {
        if (event.defaultPrevented || !this.overlayStack.isTop(this.overlayId)) return;
        this.handleKey(event);
      };
      this.doc.addEventListener("keydown", onDocKeydown);

      onCleanup(() => {
        this.doc.removeEventListener("keydown", onDocKeydown);
        unlock();
        untracked(() => this.overlayStack.remove(this.overlayId));
        if (this.openerEl) {
          const prev = this.openerEl;
          this.openerEl = null;
          restoreFocus(prev);
        }
      });
    });
  }

  protected close(): void {
    this.open.set(false);
    if (this.openerEl) {
      const prev = this.openerEl;
      this.openerEl = null;
      restoreFocus(prev);
    }
  }

  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.close();
  }

  protected adjustZoom(delta: number): void {
    this.zoom.update((z) => Math.round(Math.min(3, Math.max(0.5, z + delta)) * 100) / 100);
  }

  protected rotate(delta: number): void {
    this.rotation.update((r) => (r + delta) % 360);
  }

  protected goTo(index: number): void {
    const len = this.images().length;
    if (len === 0) return;
    this.activeIndex.set(Math.max(0, Math.min(len - 1, index)));
    this.zoom.set(1);
    this.rotation.set(0);
  }

  protected step(delta: -1 | 1): void {
    const len = this.images().length;
    if (len <= 1) return;
    const cur = this.clampedIndex();
    const next = this.loop() ? (cur + delta + len) % len : Math.max(0, Math.min(len - 1, cur + delta));
    this.goTo(next);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.defaultPrevented || !this.overlayStack.isTop(this.overlayId)) return;
    this.handleKey(event);
  }

  private handleKey(event: KeyboardEvent): void {
    if (this.handledEvents.has(event)) return;
    this.handledEvents.add(event);
    const forward: -1 | 1 = this.theme.direction() === "rtl" ? -1 : 1;
    if (event.key === "Escape") {
      event.preventDefault();
      this.close();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      this.step(-forward as -1 | 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      this.step(forward);
    } else if (event.key === "+" || event.key === "=") {
      event.preventDefault();
      this.adjustZoom(0.25);
    } else if (event.key === "-") {
      event.preventDefault();
      this.adjustZoom(-0.25);
    } else if (event.key === "0") {
      event.preventDefault();
      this.zoom.set(1);
      this.rotation.set(0);
    }
  }
}
