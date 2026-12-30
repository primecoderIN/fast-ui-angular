import { isPlatformBrowser, NgTemplateOutlet } from "@angular/common";
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  model,
  output,
  PLATFORM_ID,
  signal,
  viewChild,
  type TemplateRef,
} from "@angular/core";
import {
  ɵIconCheck as Check,
  ɵIconChevronLeft as ChevronLeft,
  ɵIconChevronRight as ChevronRight,
} from "@primecoderin/fast-ui-angular/core";
import { FastIconComponent } from "@primecoderin/fast-ui-angular/core";
import type { FastIconName, FastIconNode } from "@primecoderin/fast-ui-angular/core";
import { FastUiThemeService } from "@primecoderin/fast-ui-angular/core";
import type { ToneName } from "@primecoderin/fast-ui-angular/core";
import { cn, isSafeUrl } from "@primecoderin/fast-ui-angular/core";
import { focusSoon } from "@primecoderin/fast-ui-angular/core";
import { FastButtonComponent } from "@primecoderin/fast-ui-angular/core";
import { FastCheckboxBoxComponent } from "@primecoderin/fast-ui-angular/core";

export interface ListItem {
  id: string;
  primary?: string | undefined;
  title?: string | undefined;
  secondary?: string | undefined;
  description?: string | undefined;
  meta?: string | undefined;
  trailing?: string | undefined;
  icon?: FastIconNode | FastIconName | undefined;
  href?: string | undefined;
  disabled?: boolean | undefined;
}

export interface TreeViewItem {
  id: string;
  label: string;
  icon?: FastIconNode | FastIconName | undefined;
  disabled?: boolean | undefined;
  children?: readonly TreeViewItem[] | undefined;
}

export interface DescriptionListItem {
  term: string;
  description: string;
  descriptionTemplate?: TemplateRef<unknown> | undefined;
}

export interface TimelineEvent {
  id: string;
  title: string;
  description?: string | undefined;
  time?: string | undefined;
  timestamp?: string | undefined;
  dateTime?: string | undefined;
  tone?: ToneName | undefined;
  icon?: FastIconNode | FastIconName | undefined;
}

export interface CarouselLabels {
  previous: string;
  next: string;
  slide?: ((index: number, total?: number) => string) | undefined;
  goToSlide?: ((index: number) => string) | undefined;
}

/**
 * Structured list of items supporting `selection="none" | "single" | "multiple"`,
 * link rows (`href`), radio-group roving navigation, checkboxes, leading icons, and trailing text.
 */
@Component({
  selector: "fast-list",
  imports: [NgTemplateOutlet, FastIconComponent, FastCheckboxBoxComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (effectiveSelection() === "single") {
      <div
        #radioGroupEl
        data-slot="root"
        role="radiogroup"
        [attr.aria-label]="ariaLabel() ?? null"
        (keydown)="onRadioKeydown($event)"
        [attr.class]="
          cn(
            'm-0 flex flex-col overflow-hidden rounded-lg border border-line bg-surface p-0',
            divided() && 'divide-y divide-line-subtle',
            globalSlots()?.root,
            slotClasses().root,
            className()
          )
        "
      >
        @for (item of items(); track item.id; let i = $index) {
          <div class="flex items-center">
            <button
              type="button"
              role="radio"
              data-slot="item"
              [attr.data-list-radio]="item.id"
              [disabled]="item.disabled ?? false"
              [attr.aria-checked]="isSelected(item.id)"
              [attr.tabindex]="radioTabIndex(item.id, i)"
              [attr.data-selected]="isSelected(item.id) ? '' : null"
              [attr.data-checked]="isSelected(item.id) ? '' : null"
              (click)="selectSingle(item)"
              [attr.class]="
                cn(
                  'flex min-w-0 flex-1 cursor-pointer items-center gap-3 border-0 bg-transparent text-start outline-none transition-colors hover:bg-subtle focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset data-checked:bg-primary-light disabled:cursor-not-allowed disabled:opacity-48',
                  dense() ? 'min-h-11 px-3 py-2' : 'min-h-14 px-4 py-2.5',
                  globalSlots()?.item,
                  slotClasses().item
                )
              "
            >
              @if (itemTemplate()) {
                <span class="min-w-0 flex-1">
                  <ng-container
                    [ngTemplateOutlet]="itemTemplate()!"
                    [ngTemplateOutletContext]="{ $implicit: item, selected: isSelected(item.id) }"
                  />
                </span>
              } @else {
                @if (item.icon) {
                  <fast-icon [icon]="item.icon" className="size-4.5 shrink-0 text-fg-tertiary" />
                }
                <span class="flex min-w-0 flex-1 flex-col">
                  <span class="truncate text-body-sm font-medium text-fg">{{ primaryOf(item) }}</span>
                  @if (secondaryOf(item)) {
                    <span class="truncate text-caption text-fg-secondary">{{ secondaryOf(item) }}</span>
                  }
                </span>
                @if (trailingOf(item)) {
                  <span class="shrink-0 text-caption text-fg-tertiary">{{ trailingOf(item) }}</span>
                }
              }
              @if (isSelected(item.id)) {
                <fast-icon [icon]="checkIcon" className="size-4 shrink-0 text-primary-text" />
              }
            </button>
          </div>
        }
      </div>
    } @else {
      <ul
        data-slot="root"
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.class]="
          cn(
            'm-0 flex list-none flex-col overflow-hidden rounded-lg border border-line bg-surface p-0',
            divided() && 'divide-y divide-line-subtle',
            globalSlots()?.root,
            slotClasses().root,
            className()
          )
        "
      >
        @for (item of items(); track item.id) {
          <li class="flex items-center">
            @if (effectiveSelection() === "multiple") {
              <label
                data-slot="item"
                [attr.class]="
                  cn(
                    'flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-start transition-colors hover:bg-subtle',
                    dense() ? 'min-h-11 px-3 py-2' : 'min-h-14 px-4 py-2.5',
                    item.disabled && 'cursor-not-allowed opacity-48',
                    globalSlots()?.item,
                    slotClasses().item
                  )
                "
              >
                <button
                  type="button"
                  role="checkbox"
                  [disabled]="item.disabled ?? false"
                  [attr.aria-checked]="isSelected(item.id)"
                  [attr.aria-label]="primaryOf(item)"
                  (click)="toggleMulti(item)"
                  class="inline-flex cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none disabled:cursor-not-allowed"
                >
                  <fast-checkbox-box [checked]="isSelected(item.id)" [disabled]="item.disabled ?? false" />
                </button>
                @if (itemTemplate()) {
                  <span class="min-w-0 flex-1">
                    <ng-container
                      [ngTemplateOutlet]="itemTemplate()!"
                      [ngTemplateOutletContext]="{ $implicit: item, selected: isSelected(item.id) }"
                    />
                  </span>
                } @else {
                  @if (item.icon) {
                    <fast-icon [icon]="item.icon" className="size-4.5 shrink-0 text-fg-tertiary" />
                  }
                  <span class="flex min-w-0 flex-1 flex-col">
                    <span class="truncate text-body-sm font-medium text-fg">{{ primaryOf(item) }}</span>
                    @if (secondaryOf(item)) {
                      <span class="truncate text-caption text-fg-secondary">{{ secondaryOf(item) }}</span>
                    }
                  </span>
                  @if (trailingOf(item)) {
                    <span class="shrink-0 text-caption text-fg-tertiary">{{ trailingOf(item) }}</span>
                  }
                }
              </label>
            } @else if (!item.disabled && safeHref(item.href); as hrefUrl) {
              <a
                data-slot="item"
                [attr.href]="hrefUrl"
                (click)="itemClick.emit(item)"
                [attr.class]="
                  cn(
                    'flex min-w-0 flex-1 items-center gap-3 text-start font-normal no-underline transition-colors hover:bg-subtle hover:no-underline focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset focus-visible:outline-none',
                    dense() ? 'min-h-11 px-3 py-2' : 'min-h-14 px-4 py-2.5',
                    globalSlots()?.item,
                    slotClasses().item
                  )
                "
              >
                @if (itemTemplate()) {
                  <span class="min-w-0 flex-1">
                    <ng-container
                      [ngTemplateOutlet]="itemTemplate()!"
                      [ngTemplateOutletContext]="{ $implicit: item, selected: false }"
                    />
                  </span>
                } @else {
                  @if (item.icon) {
                    <fast-icon [icon]="item.icon" className="size-4.5 shrink-0 text-fg-tertiary" />
                  }
                  <span class="flex min-w-0 flex-1 flex-col">
                    <span class="truncate text-body-sm font-medium text-fg">{{ primaryOf(item) }}</span>
                    @if (secondaryOf(item)) {
                      <span class="truncate text-caption text-fg-secondary">{{ secondaryOf(item) }}</span>
                    }
                  </span>
                  @if (trailingOf(item)) {
                    <span class="shrink-0 text-caption text-fg-tertiary">{{ trailingOf(item) }}</span>
                  }
                }
              </a>
            } @else {
              <div
                data-slot="item"
                [attr.aria-disabled]="item.disabled ? 'true' : null"
                [attr.class]="
                  cn(
                    'flex min-w-0 flex-1 items-center gap-3 text-start',
                    dense() ? 'min-h-11 px-3 py-2' : 'min-h-14 px-4 py-2.5',
                    item.disabled && 'cursor-not-allowed opacity-48',
                    globalSlots()?.item,
                    slotClasses().item
                  )
                "
              >
                @if (itemTemplate()) {
                  <span class="min-w-0 flex-1">
                    <ng-container
                      [ngTemplateOutlet]="itemTemplate()!"
                      [ngTemplateOutletContext]="{ $implicit: item, selected: false }"
                    />
                  </span>
                } @else {
                  @if (item.icon) {
                    <fast-icon [icon]="item.icon" className="size-4.5 shrink-0 text-fg-tertiary" />
                  }
                  <span class="flex min-w-0 flex-1 flex-col">
                    <span class="truncate text-body-sm font-medium text-fg">{{ primaryOf(item) }}</span>
                    @if (secondaryOf(item)) {
                      <span class="truncate text-caption text-fg-secondary">{{ secondaryOf(item) }}</span>
                    }
                  </span>
                  @if (trailingOf(item)) {
                    <span class="shrink-0 text-caption text-fg-tertiary">{{ trailingOf(item) }}</span>
                  }
                }
              </div>
            }
          </li>
        }
      </ul>
    }
  `,
})
export class FastListComponent {
  private readonly theme = inject(FastUiThemeService);
  protected readonly cn = cn;
  protected readonly checkIcon = Check;
  private readonly radioGroupEl = viewChild<ElementRef<HTMLDivElement>>("radioGroupEl");
  protected readonly globalSlots = computed(() => this.theme.defaults().slotClasses?.list);

  readonly items = input<readonly ListItem[]>([]);
  readonly divided = input(true, { transform: booleanAttribute });
  readonly dense = input(false, { transform: booleanAttribute });
  readonly interactive = input(true, { transform: booleanAttribute });
  readonly selection = input<"none" | "single" | "multiple" | undefined>(undefined);
  readonly selectedId = model<string | null>(null);
  readonly value = model<string[]>([]);
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  /** Optional custom template for rendering each item's content (`let-item let-selected="selected"`). */
  readonly itemTemplate = input<TemplateRef<{ $implicit: ListItem; selected: boolean }> | undefined>(undefined);
  /** Optional slot-level Tailwind class overrides (`root`, `item`). */
  readonly slotClasses = input<Partial<Record<"root" | "item", string>>>({});
  readonly className = input<string>("");

  readonly itemClick = output<ListItem>();

  protected readonly effectiveSelection = computed(() => this.selection() ?? (this.interactive() ? "single" : "none"));

  protected primaryOf(item: ListItem): string {
    return item.primary ?? item.title ?? "";
  }

  protected safeHref(href: string | undefined): string | null {
    return href && isSafeUrl(href) ? href : null;
  }

  protected secondaryOf(item: ListItem): string | undefined {
    return item.secondary ?? item.description;
  }

  protected trailingOf(item: ListItem): string | undefined {
    return item.trailing ?? item.meta;
  }

  protected isSelected(id: string): boolean {
    if (this.effectiveSelection() === "single") {
      const sel = this.selectedId();
      if (sel !== null) return sel === id;
      return this.value()[0] === id;
    }
    return this.value().includes(id);
  }

  protected radioTabIndex(id: string, index: number): number {
    const items = this.items();
    const selected = this.selectedId() ?? this.value()[0] ?? null;
    if (selected && items.some((i) => i.id === selected && !i.disabled)) {
      return selected === id ? 0 : -1;
    }
    const firstEnabled = items.findIndex((i) => !i.disabled);
    return index === (firstEnabled >= 0 ? firstEnabled : 0) ? 0 : -1;
  }

  protected selectSingle(item: ListItem): void {
    if (item.disabled) return;
    this.selectedId.set(item.id);
    this.value.set([item.id]);
    this.itemClick.emit(item);
  }

  protected toggleMulti(item: ListItem): void {
    if (item.disabled) return;
    const cur = this.value();
    const next = cur.includes(item.id) ? cur.filter((id) => id !== item.id) : [...cur, item.id];
    this.value.set(next);
    this.itemClick.emit(item);
  }

  protected onRadioKeydown(event: KeyboardEvent): void {
    const root = this.radioGroupEl()?.nativeElement;
    if (!root) return;
    const enabled = this.items().filter((i) => !i.disabled);
    if (enabled.length === 0) return;
    const currentEl = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-list-radio]");
    const curId = currentEl?.getAttribute("data-list-radio") ?? null;
    const idx = Math.max(
      0,
      enabled.findIndex((i) => i.id === curId),
    );

    let nextItem: ListItem | undefined;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") nextItem = enabled[(idx + 1) % enabled.length];
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft")
      nextItem = enabled[(idx - 1 + enabled.length) % enabled.length];
    else if (event.key === "Home") nextItem = enabled[0];
    else if (event.key === "End") nextItem = enabled[enabled.length - 1];
    else return;

    event.preventDefault();
    if (!nextItem) return;
    this.selectSingle(nextItem);
    const el = root.querySelector<HTMLElement>(`[data-list-radio="${CSS.escape(nextItem.id)}"]`);
    el?.focus();
  }
}

interface TreeFlatRow {
  item: TreeViewItem;
  level: number;
  position: number;
  size: number;
  parent: string | null;
}

const TREE_TYPEAHEAD_MS = 500;

/**
 * Full WAI-ARIA hierarchical tree view (`role="tree"`, `role="group"`, `role="treeitem"`)
 * with roving tabindex, RTL-aware Arrow/Home/End navigation, 500ms type-ahead,
 * disabled branch protection, and properly oriented RTL chevrons.
 */
@Component({
  selector: "fast-tree-view",
  imports: [FastIconComponent, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <ng-template #branchTpl let-nodes let-level="level">
      @for (item of nodes; track item.id; let at = $index) {
        <li role="none">
          <div
            role="treeitem"
            [attr.data-tree-id]="item.id"
            [attr.aria-level]="level"
            [attr.aria-posinset]="at + 1"
            [attr.aria-setsize]="nodes.length"
            [attr.aria-selected]="selectedId() === item.id"
            [attr.aria-disabled]="item.disabled ? 'true' : null"
            [attr.aria-expanded]="hasChildren(item) ? isExpanded(item.id) : null"
            [attr.tabindex]="item.id === tabId() ? 0 : -1"
            [attr.data-selected]="selectedId() === item.id ? '' : null"
            [style.paddingInlineStart.px]="level * 12 - 4"
            (click)="onItemClick(item)"
            class="flex min-h-8 cursor-pointer items-center gap-1.5 rounded-sm pe-2 text-body-sm text-fg-body outline-none hover:bg-subtle focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset aria-disabled:cursor-not-allowed aria-disabled:opacity-48 data-selected:bg-primary-light data-selected:font-semibold data-selected:text-primary-text"
          >
            <span class="inline-flex size-4 shrink-0 items-center justify-center text-fg-secondary">
              @if (hasChildren(item)) {
                <fast-icon
                  [icon]="chevronRight"
                  [className]="
                    cn(
                      'size-3.5 transition-transform duration-150 motion-reduce:transition-none rtl:rotate-180',
                      isExpanded(item.id) && 'rotate-90 rtl:rotate-90'
                    )
                  "
                />
              }
            </span>
            @if (item.icon) {
              <fast-icon [icon]="item.icon" className="size-4 shrink-0" />
            }
            <span class="min-w-0 truncate">{{ item.label }}</span>
          </div>
          @if (hasChildren(item) && isExpanded(item.id)) {
            <ul role="group" class="m-0 list-none p-0">
              <ng-container *ngTemplateOutlet="branchTpl; context: { $implicit: item.children, level: level + 1 }" />
            </ul>
          }
        </li>
      }
    </ng-template>

    <ul
      #rootEl
      role="tree"
      [attr.aria-label]="ariaLabel() ?? null"
      (keydown)="onKeydown($event)"
      [attr.class]="cn('m-0 list-none rounded-lg border border-line bg-surface p-2', className())"
    >
      <ng-container *ngTemplateOutlet="branchTpl; context: { $implicit: items(), level: 1 }" />
    </ul>
  `,
})
export class FastTreeViewComponent {
  private readonly theme = inject(FastUiThemeService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly cn = cn;
  protected readonly chevronRight = ChevronRight;
  private readonly rootEl = viewChild<ElementRef<HTMLUListElement>>("rootEl");

  readonly items = input<readonly TreeViewItem[]>([]);
  readonly selectedId = model<string>("");
  readonly expandedIds = model<string[]>([]);
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  private readonly focusId = signal<string | null>(null);
  private typedBuffer = "";
  private typedTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.typedTimer !== null) clearTimeout(this.typedTimer);
    });
  }

  protected readonly rows = computed<TreeFlatRow[]>(() => {
    const out: TreeFlatRow[] = [];
    const exp = this.expandedIds();
    const walk = (nodes: readonly TreeViewItem[], level: number, parent: string | null) => {
      nodes.forEach((item, at) => {
        out.push({ item, level, position: at + 1, size: nodes.length, parent });
        if (this.hasChildren(item) && exp.includes(item.id)) walk(item.children!, level + 1, item.id);
      });
    };
    walk(this.items(), 1, null);
    return out;
  });

  protected readonly tabId = computed(() => {
    const list = this.rows();
    const focused = this.focusId();
    if (focused && list.some((r) => r.item.id === focused)) return focused;
    const sel = this.selectedId();
    if (sel && list.some((r) => r.item.id === sel)) return sel;
    return list[0]?.item.id ?? "";
  });

  protected hasChildren(item: TreeViewItem): boolean {
    return Boolean(item.children && item.children.length > 0);
  }

  protected isExpanded(id: string): boolean {
    return this.expandedIds().includes(id);
  }

  private setBranchOpen(id: string, open: boolean): void {
    const cur = this.expandedIds();
    if (open) {
      if (!cur.includes(id)) this.expandedIds.set([...cur, id]);
    } else if (cur.includes(id)) {
      this.expandedIds.set(cur.filter((v) => v !== id));
    }
  }

  private reach(id: string): void {
    this.focusId.set(id);
    focusSoon(
      () => this.rootEl()?.nativeElement.querySelector<HTMLElement>(`[data-tree-id="${CSS.escape(id)}"]`) ?? null,
    );
  }

  protected onItemClick(item: TreeViewItem): void {
    if (item.disabled) return;
    this.focusId.set(item.id);
    this.selectedId.set(item.id);
    if (this.hasChildren(item)) {
      this.setBranchOpen(item.id, !this.isExpanded(item.id));
    }
  }

  private typeAhead(key: string, at: number): void {
    if (this.typedTimer !== null) clearTimeout(this.typedTimer);
    this.typedBuffer += key.toLocaleLowerCase();
    this.typedTimer = setTimeout(() => {
      this.typedBuffer = "";
      this.typedTimer = null;
    }, TREE_TYPEAHEAD_MS);

    const list = this.rows();
    const from = this.typedBuffer.length === 1 ? at + 1 : at;
    const ordered = [...list.slice(from), ...list.slice(0, from)];
    const found = ordered.find(
      (c) => !c.item.disabled && c.item.label.toLocaleLowerCase().startsWith(this.typedBuffer),
    );
    if (found) this.reach(found.item.id);
  }

  protected onKeydown(event: KeyboardEvent): void {
    const target = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-tree-id]");
    const id = target?.getAttribute("data-tree-id");
    const list = this.rows();
    const at = list.findIndex((r) => r.item.id === id);
    const row = list[at];
    if (!row) return;

    const isRtl = this.theme.direction() === "rtl";
    const endKey = isRtl ? "ArrowLeft" : "ArrowRight";
    const startKey = isRtl ? "ArrowRight" : "ArrowLeft";
    const isBranch = this.hasChildren(row.item);
    const isOpen = this.isExpanded(row.item.id);
    const canToggle = isBranch && !row.item.disabled;

    const isPrintable = event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey;
    if (isPrintable && (event.key !== " " || this.typedBuffer !== "")) {
      event.preventDefault();
      this.typeAhead(event.key, at);
      return;
    }

    let nextId: string | undefined;
    if (event.key === "ArrowDown") nextId = list[at + 1]?.item.id;
    else if (event.key === "ArrowUp") nextId = list[at - 1]?.item.id;
    else if (event.key === "Home") nextId = list[0]?.item.id;
    else if (event.key === "End") nextId = list[list.length - 1]?.item.id;
    else if (event.key === endKey) {
      if (!isBranch) return;
      if (!isOpen) {
        event.preventDefault();
        if (canToggle) this.setBranchOpen(row.item.id, true);
        return;
      }
      nextId = list[at + 1]?.item.id;
    } else if (event.key === startKey) {
      if (canToggle && isOpen) {
        event.preventDefault();
        this.setBranchOpen(row.item.id, false);
        return;
      }
      nextId = row.parent ?? undefined;
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (row.item.disabled) return;
      this.focusId.set(row.item.id);
      this.selectedId.set(row.item.id);
      if (canToggle) this.setBranchOpen(row.item.id, !isOpen);
      return;
    } else {
      return;
    }

    event.preventDefault();
    if (nextId !== undefined) this.reach(nextId);
  }
}

/** Semantic `<dl>` key-value summary list with aligned horizontal (1:2) or stacked layouts. */
@Component({
  selector: "fast-description-list",
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <dl [attr.class]="listClass()">
      @for (item of items(); track item.term + $index) {
        <div
          [attr.class]="
            cn(
              'grid gap-x-6 gap-y-0.5 py-2.5',
              isHorizontal() ? 'grid-cols-[minmax(0,1fr)_minmax(0,2fr)] items-baseline' : 'grid-cols-1',
              divided() && 'border-b border-line last:border-b-0'
            )
          "
        >
          <dt class="text-caption font-medium text-fg-secondary">{{ item.term }}</dt>
          <dd class="m-0 min-w-0 text-body-sm text-fg">
            @if (item.descriptionTemplate) {
              <ng-container [ngTemplateOutlet]="item.descriptionTemplate" />
            } @else {
              {{ item.description }}
            }
          </dd>
        </div>
      }
    </dl>
  `,
})
export class FastDescriptionListComponent {
  protected readonly cn = cn;

  readonly items = input<readonly DescriptionListItem[]>([]);
  readonly columns = input<1 | 2 | 3>(1);
  readonly orientation = input<"vertical" | "stacked" | "horizontal">("stacked");
  readonly divided = input(false, { transform: booleanAttribute });
  readonly className = input<string>("");

  protected readonly isHorizontal = computed(() => this.orientation() === "horizontal");

  protected readonly listClass = computed(() =>
    cn(
      "m-0 grid gap-x-6",
      this.columns() === 1
        ? "grid-cols-1"
        : this.columns() === 3
          ? "grid-cols-1 sm:grid-cols-3"
          : "grid-cols-1 sm:grid-cols-2",
      this.className(),
    ),
  );
}

const TIMELINE_DOT: Record<ToneName, string> = {
  neutral: "bg-neutral-tint text-neutral-text border-neutral-border",
  info: "bg-info-tint text-info-text border-info-border",
  success: "bg-success-tint text-success-text border-success-border",
  warning: "bg-warning-tint text-warning-text border-warning-border",
  error: "bg-error-tint text-error-text border-error-border",
  pending: "bg-pending-tint text-pending-text border-pending-border",
  reserved: "bg-reserved-tint text-reserved-text border-reserved-border",
};

/**
 * Vertical chronological activity timeline with 20px bordered tinted tone markers,
 * optional icons, `<time>` elements, and vertical connector lines.
 */
@Component({
  selector: "fast-timeline",
  imports: [FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <ol [attr.aria-label]="ariaLabel() ?? null" [attr.class]="cn('m-0 flex list-none flex-col p-0', className())">
      @for (event of events(); track event.id; let last = $last) {
        <li [attr.class]="cn('relative flex gap-3', !last && (compact() ? 'pb-4' : 'pb-6'))">
          @if (!last) {
            <span aria-hidden="true" class="absolute inset-s-[9.5px] top-5 bottom-0 w-px bg-line"></span>
          }
          <span
            aria-hidden="true"
            [attr.class]="
              cn(
                'mt-0.5 box-border inline-flex size-5 shrink-0 items-center justify-center rounded-full border [&_svg]:size-3',
                dotClass(event.tone)
              )
            "
          >
            @if (event.icon) {
              <fast-icon [icon]="event.icon" className="size-3" />
            } @else {
              <span class="size-1.5 rounded-full bg-current"></span>
            }
          </span>
          <div class="flex min-w-0 flex-1 flex-col gap-0.5">
            <span class="text-body-sm font-medium text-fg">{{ event.title }}</span>
            @if (event.time || event.timestamp) {
              <time [attr.datetime]="event.dateTime ?? null" class="text-caption text-fg-secondary">
                {{ event.time ?? event.timestamp }}
              </time>
            }
            @if (event.description) {
              <div class="text-body-sm text-fg-body">{{ event.description }}</div>
            }
          </div>
        </li>
      }
    </ol>
  `,
})
export class FastTimelineComponent {
  protected readonly cn = cn;

  readonly events = input<readonly TimelineEvent[]>([]);
  readonly compact = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  protected dotClass(tone: ToneName | undefined): string {
    return TIMELINE_DOT[tone ?? "neutral"];
  }
}

const SLIDE_BASIS: Record<1 | 2 | 3, string> = {
  1: "basis-full",
  2: "basis-1/2",
  3: "basis-1/3",
};

/**
 * Accessible horizontal scroll-snap carousel with native touch/keyboard scrolling,
 * `slidesPerView` (1–3), focus-preserving Prev/Next buttons (`disabledFocusable`),
 * and 24×24px WCAG 2.5.8 dot targets.
 */
@Component({
  selector: "fast-carousel",
  imports: [NgTemplateOutlet, FastButtonComponent, FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div
      role="region"
      aria-roledescription="carousel"
      [attr.aria-label]="ariaLabel() ?? 'Carousel'"
      [attr.class]="cn('flex min-w-0 flex-col gap-3', className())"
    >
      <div class="relative">
        <div #trackEl tabindex="0" (scroll)="onScroll()" (keydown)="onTrackKeydown($event)" [attr.class]="trackClass()">
          @if (slides().length > 0 && slideTemplate()) {
            @for (slide of slides(); track $index; let i = $index) {
              <div
                role="group"
                aria-roledescription="slide"
                [attr.aria-label]="slideAriaLabel(i)"
                [attr.class]="cn('min-w-0 shrink-0 snap-start', slideBasisClass())"
              >
                <ng-container *ngTemplateOutlet="slideTemplate()!; context: { $implicit: slide, index: i }" />
              </div>
            }
          } @else {
            <ng-content />
          }
        </div>
      </div>

      @if (slideCount() > slidesPerView()) {
        <div class="flex items-center justify-center gap-3">
          <fast-button
            variant="subtle"
            size="small"
            [aria-label]="labels().previous"
            [disabledFocusable]="!loop() && activeIndex() <= 0"
            (clicked)="prev()"
          >
            <fast-icon [icon]="chevronLeft" className="size-4 rtl:rotate-180" />
          </fast-button>

          @if (showIndicators()) {
            <div class="flex items-center">
              @for (idx of pageIndices(); track idx) {
                <button
                  type="button"
                  [attr.aria-label]="goToSlideAriaLabel(idx)"
                  [attr.aria-current]="activeIndex() === idx ? 'true' : null"
                  (click)="goTo(idx)"
                  class="group/dot inline-flex size-6 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 outline-none focus-visible:ring-2 focus-visible:ring-focus"
                >
                  <span
                    aria-hidden="true"
                    class="size-2 rounded-full bg-line-strong transition-colors group-aria-current/dot:bg-primary"
                  ></span>
                </button>
              }
            </div>
          }

          <fast-button
            variant="subtle"
            size="small"
            [aria-label]="labels().next"
            [disabledFocusable]="!loop() && activeIndex() >= lastIndex()"
            (clicked)="next()"
          >
            <fast-icon [icon]="chevronRight" className="size-4 rtl:rotate-180" />
          </fast-button>
        </div>
      }
    </div>
  `,
})
export class FastCarouselComponent<T = unknown> {
  private readonly theme = inject(FastUiThemeService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly cn = cn;
  protected readonly chevronLeft = ChevronLeft;
  protected readonly chevronRight = ChevronRight;
  private readonly trackEl = viewChild<ElementRef<HTMLDivElement>>("trackEl");

  readonly slides = input<readonly T[]>([]);
  readonly slideTemplate = input<TemplateRef<{ $implicit: T; index: number }> | undefined>(undefined);
  readonly totalSlides = input<number>(1);
  readonly slidesPerView = input<1 | 2 | 3>(1);
  readonly activeIndex = model<number>(0);
  readonly loop = input(false, { transform: booleanAttribute });
  readonly showIndicators = input(true, { transform: booleanAttribute });
  readonly labels = input<CarouselLabels>({
    previous: "Previous slide",
    next: "Next slide",
    slide: (n, total) => (total ? `${n} of ${total}` : `Slide ${n}`),
    goToSlide: (n) => `Go to slide ${n}`,
  });
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  private frameId = 0;

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.frameId && typeof cancelAnimationFrame === "function") cancelAnimationFrame(this.frameId);
    });
  }

  protected readonly slideCount = computed(() =>
    this.slides().length > 0 ? this.slides().length : Math.max(1, this.totalSlides()),
  );
  protected readonly lastIndex = computed(() => Math.max(0, this.slideCount() - this.slidesPerView()));
  protected readonly slideBasisClass = computed(() => SLIDE_BASIS[this.slidesPerView()]);
  protected readonly trackClass = computed(() =>
    cn(
      "flex snap-x snap-mandatory scrollbar-none overflow-x-auto overscroll-x-contain rounded-lg border border-line bg-surface outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page [&::-webkit-scrollbar]:hidden",
      !(this.slides().length > 0 && this.slideTemplate()) &&
        cn(
          "*:min-w-0 *:shrink-0 *:snap-start",
          this.slidesPerView() === 1 ? "*:basis-full" : this.slidesPerView() === 2 ? "*:basis-1/2" : "*:basis-1/3",
        ),
    ),
  );
  protected readonly pageIndices = computed(() => Array.from({ length: this.lastIndex() + 1 }, (_, i) => i));

  protected slideAriaLabel(index: number): string {
    const fn = this.labels().slide;
    return fn ? fn(index + 1, this.slideCount()) : `${index + 1} of ${this.slideCount()}`;
  }

  protected goToSlideAriaLabel(index: number): string {
    const fn = this.labels().goToSlide ?? this.labels().slide;
    return fn ? fn(index + 1, this.slideCount()) : `Go to slide ${index + 1}`;
  }

  protected goTo(to: number): void {
    const clamped = Math.min(Math.max(to, 0), this.lastIndex());
    this.activeIndex.set(clamped);
    const track = this.trackEl()?.nativeElement;
    if (!track || !isPlatformBrowser(this.platformId)) return;
    const child = track.children[clamped];
    if (child instanceof HTMLElement && track.children.length > 1) {
      const reduce =
        typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      child.scrollIntoView?.({ behavior: reduce ? "auto" : "smooth", inline: "start", block: "nearest" });
    }
  }

  protected prev(): void {
    const cur = this.activeIndex();
    if (cur > 0) this.goTo(cur - 1);
    else if (this.loop()) this.goTo(this.lastIndex());
  }

  protected next(): void {
    const cur = this.activeIndex();
    if (cur < this.lastIndex()) this.goTo(cur + 1);
    else if (this.loop()) this.goTo(0);
  }

  protected onScroll(): void {
    const track = this.trackEl()?.nativeElement;
    if (!track || track.children.length <= 1 || typeof requestAnimationFrame !== "function") return;
    if (this.frameId) cancelAnimationFrame(this.frameId);
    this.frameId = requestAnimationFrame(() => {
      const isRtl = this.theme.direction() === "rtl";
      const box = track.getBoundingClientRect();
      let best = 0;
      let dist = Infinity;
      Array.from(track.children).forEach((child, at) => {
        const rect = child.getBoundingClientRect();
        const gap = Math.abs(isRtl ? rect.right - box.right : rect.left - box.left);
        if (gap < dist) {
          dist = gap;
          best = at;
        }
      });
      this.activeIndex.set(Math.min(best, this.lastIndex()));
    });
  }

  protected onTrackKeydown(event: KeyboardEvent): void {
    const target = event.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT" ||
        target.isContentEditable)
    ) {
      return;
    }
    const isRtl = this.theme.direction() === "rtl";
    const nextKey = isRtl ? "ArrowLeft" : "ArrowRight";
    const prevKey = isRtl ? "ArrowRight" : "ArrowLeft";
    if (event.key === nextKey) {
      event.preventDefault();
      this.next();
    } else if (event.key === prevKey) {
      event.preventDefault();
      this.prev();
    }
  }
}
