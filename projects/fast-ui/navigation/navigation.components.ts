import { OverlayModule } from "@angular/cdk/overlay";
import { NgTemplateOutlet } from "@angular/common";
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  DestroyRef,
  effect,
  ElementRef,
  forwardRef,
  inject,
  InjectionToken,
  input,
  model,
  output,
  signal,
  TemplateRef,
  untracked,
  viewChild,
  type Signal,
  type WritableSignal,
} from "@angular/core";
import {
  ɵIconCheck as Check,
  ɵIconChevronDown as ChevronDown,
  ɵIconChevronLeft as ChevronLeft,
  ɵIconChevronRight as ChevronRight,
  ɵIconCircleAlert as CircleAlert,
} from "@primecoderin/fast-ui-angular/core";
import { getPageItems } from "./helpers/page-items";
import { FastIconComponent, FastIdService } from "@primecoderin/fast-ui-angular/core";
import type { FastIconName, FastIconNode } from "@primecoderin/fast-ui-angular/core";
import {
  FastRouterBridgeService,
  type FastRouterLink,
  type FastRouterLinkActiveOptions,
} from "@primecoderin/fast-ui-angular/core";
import { FastUiThemeService } from "@primecoderin/fast-ui-angular/core";
import { cn } from "@primecoderin/fast-ui-angular/core";
import { focusSoon, moveFocusInList, restoreFocus } from "@primecoderin/fast-ui-angular/core";
import { placementPositions } from "@primecoderin/fast-ui-angular/core";
import { popup } from "@primecoderin/fast-ui-angular/core";
import { FAST_MENU_CONTROLLER, type FastMenuController } from "@primecoderin/fast-ui-angular/overlays";
import { FastTooltipComponent } from "@primecoderin/fast-ui-angular/overlays";

export interface TabItem {
  id: string;
  label: string;
  content?: string | undefined;
  contentTemplate?: TemplateRef<unknown> | undefined;
  icon?: FastIconNode | FastIconName | undefined;
  badge?: string | undefined;
  disabled?: boolean | undefined;
}

/**
 * Declarative child tab item projected inside `<fast-tabs>`.
 * Use alongside or instead of `[items]` when tab panels contain rich Angular templates.
 */
@Component({
  selector: "fast-tab",
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-template><ng-content /></ng-template>`,
})
export class FastTabComponent {
  readonly id = input.required<string>();
  readonly label = input.required<string>();
  readonly icon = input<FastIconNode | FastIconName | undefined>(undefined);
  readonly badge = input<string | undefined>(undefined);
  readonly disabled = input(false, { transform: booleanAttribute });

  /** Projected panel template rendered by parent `FastTabsComponent` when this tab is active. */
  readonly contentTemplate = viewChild.required(TemplateRef);
}

export interface BreadcrumbItem {
  label: string;
  href?: string | undefined;
  routerLink?: FastRouterLink | undefined;
  queryParams?: Record<string, unknown> | null | undefined;
  fragment?: string | undefined;
}

export interface PaginationLabels {
  navigation: string;
  previous: string;
  next: string;
  pageSize?: string | undefined;
  page?: ((page: number) => string) | undefined;
  summary?: ((range: { from: number; to: number; total: number }) => string) | undefined;
}

export interface StepperStep {
  id: string;
  label: string;
  description?: string | undefined;
  error?: boolean | undefined;
}

export interface StepperLabels {
  navigation?: string | undefined;
  completed?: string | undefined;
  error?: string | undefined;
}

export interface NavigationMenuLink {
  id?: string | undefined;
  label: string;
  href?: string | undefined;
  routerLink?: FastRouterLink | undefined;
  queryParams?: Record<string, unknown> | null | undefined;
  fragment?: string | undefined;
  routerLinkActiveOptions?: FastRouterLinkActiveOptions | undefined;
  description?: string | undefined;
  active?: boolean | undefined;
}

export interface NavigationMenuItem extends NavigationMenuLink {
  links?: readonly NavigationMenuLink[] | undefined;
}

export interface SideNavLeaf {
  id: string;
  label: string;
  href?: string | undefined;
  routerLink?: FastRouterLink | undefined;
  queryParams?: Record<string, unknown> | null | undefined;
  fragment?: string | undefined;
  routerLinkActiveOptions?: FastRouterLinkActiveOptions | undefined;
  icon?: FastIconNode | FastIconName | undefined;
  badge?: string | undefined;
  disabled?: boolean | undefined;
  onSelect?: (() => void) | undefined;
}

export interface SideNavItem extends SideNavLeaf {
  children?: readonly SideNavLeaf[] | undefined;
}

export interface SideNavSection {
  id: string;
  label?: string | undefined;
  items: readonly SideNavItem[];
}

/**
 * Accessible tablist with underline or pills style, `small`/`medium`/`large` sizing,
 * roving tabindex, RTL-aware Arrow/Home/End focus movement, and linked `role="tabpanel"`.
 * Accepts either data-driven `[items]` or declarative `<fast-tab>` children.
 */
@Component({
  selector: "fast-tabs",
  imports: [NgTemplateOutlet, FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div
      data-slot="root"
      [attr.class]="cn('flex flex-col gap-3', globalSlots()?.root, slotClasses().root, className())"
    >
      <div
        #tablistEl
        data-slot="tablist"
        role="tablist"
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.class]="
          cn(
            variant() === 'pills'
              ? 'inline-flex flex-wrap gap-1 rounded-md border border-line bg-subtle p-1'
              : 'flex flex-wrap gap-1 border-b border-line',
            globalSlots()?.tablist,
            slotClasses().tablist
          )
        "
        (keydown)="onKeydown($event)"
      >
        @for (item of resolvedItems(); track item.id; let i = $index) {
          <button
            type="button"
            data-slot="tab"
            role="tab"
            [attr.id]="tabId(i)"
            [attr.data-tab-id]="item.id"
            [disabled]="item.disabled ?? false"
            [attr.aria-disabled]="item.disabled ? 'true' : null"
            [attr.aria-selected]="activeId() === item.id"
            [attr.aria-controls]="activeId() === item.id ? panelId : null"
            [attr.tabindex]="tabStopId() === item.id ? 0 : -1"
            [attr.data-active]="activeId() === item.id ? '' : null"
            [attr.data-disabled]="item.disabled ? '' : null"
            (click)="select(item)"
            [attr.class]="cn(tabClass(), globalSlots()?.tab, slotClasses().tab)"
          >
            @if (item.icon) {
              <fast-icon [icon]="item.icon" className="size-3.5 shrink-0" />
            }
            <span>{{ item.label }}</span>
            @if (item.badge) {
              <span class="rounded-pill bg-primary-light px-1.5 py-0.5 text-micro font-semibold text-primary-text">{{
                item.badge
              }}</span>
            }
          </button>
        }
      </div>
      <div
        data-slot="panel"
        role="tabpanel"
        tabindex="0"
        [attr.id]="panelId"
        [attr.aria-labelledby]="activeTabId()"
        [attr.class]="
          cn(
            'text-body-sm text-fg-body outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset',
            globalSlots()?.panel,
            slotClasses().panel,
            panelClassName()
          )
        "
      >
        @if (activeTab()?.contentTemplate) {
          <ng-container [ngTemplateOutlet]="activeTab()!.contentTemplate!" />
        } @else if (activeTab()?.content) {
          {{ activeTab()!.content }}
        }
        <ng-content />
      </div>
    </div>
  `,
})
export class FastTabsComponent {
  private readonly theme = inject(FastUiThemeService);
  private readonly ids = inject(FastIdService);
  protected readonly cn = cn;
  private readonly uid = this.ids.next("fast-tabs");
  protected readonly panelId = `${this.uid}-panel`;
  private readonly tablistEl = viewChild<ElementRef<HTMLDivElement>>("tablistEl");
  private readonly projectedTabs = contentChildren(FastTabComponent);
  protected readonly globalSlots = computed(() => this.theme.defaults().slotClasses?.tabs);

  readonly items = input<readonly TabItem[]>([]);
  readonly value = model<string>("");
  readonly variant = input<"underline" | "pills">("underline");
  readonly size = input<"small" | "medium" | "large">("medium");
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  /** Optional slot-level Tailwind class overrides (`root`, `tablist`, `tab`, `panel`). */
  readonly slotClasses = input<Partial<Record<"root" | "tablist" | "tab" | "panel", string>>>({});
  readonly className = input<string>("");
  readonly panelClassName = input<string>("");

  protected readonly resolvedItems = computed<readonly TabItem[]>(() => {
    const projected = this.projectedTabs().map<TabItem>((tab) => ({
      id: tab.id(),
      label: tab.label(),
      icon: tab.icon(),
      badge: tab.badge(),
      disabled: tab.disabled(),
      contentTemplate: tab.contentTemplate(),
    }));
    const fromInput = this.items();
    if (projected.length === 0) return fromInput;
    if (fromInput.length === 0) return projected;
    return [...fromInput, ...projected];
  });

  protected readonly activeId = computed(() => this.value() || this.resolvedItems()[0]?.id || "");
  protected readonly tabStopId = computed(() => {
    const items = this.resolvedItems();
    const active = this.activeId();
    if (active && items.some((i) => i.id === active && !i.disabled)) return active;
    return items.find((i) => !i.disabled)?.id ?? items[0]?.id ?? "";
  });
  protected readonly activeTab = computed(() => this.resolvedItems().find((i) => i.id === this.activeId()));
  protected readonly activeTabId = computed(() => {
    const idx = this.resolvedItems().findIndex((i) => i.id === this.activeId());
    return idx >= 0 ? this.tabId(idx) : null;
  });

  protected tabId(index: number): string {
    return `${this.uid}-tab-${index}`;
  }

  protected readonly tabClass = computed(() => {
    const pad = this.size() === "small" ? "px-2 py-1.5" : this.size() === "large" ? "px-4 py-3" : "px-3 py-2.5";
    return this.variant() === "pills"
      ? cn(
          "inline-flex cursor-pointer items-center gap-1.5 rounded-sm text-caption font-semibold whitespace-nowrap text-fg-secondary transition-colors hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-48 data-active:bg-surface data-active:text-primary-text data-active:shadow-sm [&_svg]:size-3.5",
          this.size() === "small" ? "px-2 py-1" : this.size() === "large" ? "px-3.5 py-2" : "px-3 py-1.5",
        )
      : cn(
          "-mb-px inline-flex cursor-pointer items-center gap-1.5 border-0 border-b-2 border-transparent bg-transparent text-caption font-semibold whitespace-nowrap text-fg-secondary transition-colors duration-150 ease-standard not-disabled:hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none focus-visible:ring-inset disabled:cursor-not-allowed disabled:text-fg-disabled data-active:border-primary data-active:text-primary-text [&_svg]:size-3.5",
          pad,
        );
  });

  protected select(item: TabItem): void {
    if (!item.disabled) this.value.set(item.id);
  }

  protected onKeydown(event: KeyboardEvent): void {
    const enabled = this.resolvedItems().filter((i) => !i.disabled);
    if (enabled.length === 0) return;
    const isRtl = this.theme.direction() === "rtl";
    const nextKey = isRtl ? "ArrowLeft" : "ArrowRight";
    const prevKey = isRtl ? "ArrowRight" : "ArrowLeft";
    const idx = Math.max(
      0,
      enabled.findIndex((i) => i.id === this.activeId()),
    );

    let targetItem: TabItem | undefined;
    if (event.key === nextKey) targetItem = enabled[(idx + 1) % enabled.length];
    else if (event.key === prevKey) targetItem = enabled[(idx - 1 + enabled.length) % enabled.length];
    else if (event.key === "Home") targetItem = enabled[0];
    else if (event.key === "End") targetItem = enabled[enabled.length - 1];
    else return;

    event.preventDefault();
    if (!targetItem) return;
    this.value.set(targetItem.id);
    const el = this.tablistEl()?.nativeElement.querySelector<HTMLButtonElement>(
      `[data-tab-id="${CSS.escape(targetItem.id)}"]`,
    );
    el?.focus();
  }
}

/** Hierarchical breadcrumb navigation trail with RTL-flippable chevron separators and optional SPA `routerLink` support. */
@Component({
  selector: "fast-breadcrumbs",
  imports: [FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <nav [attr.aria-label]="ariaLabel()" [attr.class]="className()">
      <ol class="m-0 flex list-none flex-wrap items-center gap-x-1.5 gap-y-1 p-0 text-body-sm">
        @for (item of items(); track item.label + $index; let last = $last) {
          <li class="inline-flex items-center gap-1.5">
            @if (last) {
              <span aria-current="page" class="font-medium text-fg">{{ item.label }}</span>
            } @else if (item.href || item.routerLink !== undefined) {
              <a
                [attr.href]="itemHref(item)"
                (click)="onLinkClick(item, $event)"
                class="rounded-sm font-normal text-fg-secondary no-underline hover:text-fg hover:underline focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
              >
                {{ item.label }}
              </a>
            } @else {
              <button
                type="button"
                (click)="itemClick.emit(item)"
                class="cursor-pointer rounded-sm border-0 bg-transparent p-0 font-normal text-fg-secondary hover:text-fg hover:underline focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
              >
                {{ item.label }}
              </button>
            }
            @if (!last) {
              <fast-icon [icon]="chevronRight" className="size-3.5 shrink-0 text-fg-tertiary rtl:rotate-180" />
            }
          </li>
        }
      </ol>
    </nav>
  `,
})
export class FastBreadcrumbsComponent {
  private readonly routerBridge = inject(FastRouterBridgeService);
  protected readonly chevronRight = ChevronRight;

  readonly items = input<readonly BreadcrumbItem[]>([]);
  readonly ariaLabel = input<string>("Breadcrumb", { alias: "aria-label" });
  readonly className = input<string>("");

  readonly itemClick = output<BreadcrumbItem>();

  protected itemHref(item: BreadcrumbItem): string | null {
    return this.routerBridge.resolveHref(item.routerLink, item.href, {
      queryParams: item.queryParams,
      fragment: item.fragment,
    });
  }

  protected onLinkClick(item: BreadcrumbItem, event: MouseEvent): void {
    this.routerBridge.handleClick(event, item.routerLink, {
      queryParams: item.queryParams,
      fragment: item.fragment,
    });
    this.itemClick.emit(item);
  }
}

/**
 * Page switcher backed by `getPageItems()`, supporting optional full bar mode (`totalItems`,
 * `pageSize`, CDK-portaled `pageSizeOptions` dropdown, `aria-live="polite"` summary) or standalone compact mode
 * (`totalPages`), focus-preserving `aria-disabled` end buttons, and RTL-mirrored chevrons.
 */
@Component({
  selector: "fast-pagination",
  imports: [OverlayModule, FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (showBar()) {
      <div
        data-slot="root"
        [attr.class]="
          cn(
            'flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface px-4 py-3 text-tiny text-fg-secondary',
            globalSlots()?.root,
            slotClasses().root,
            className()
          )
        "
      >
        <div
          data-slot="summary"
          [attr.class]="cn('flex items-center gap-2', globalSlots()?.summary, slotClasses().summary)"
        >
          @if (pageSizeOptions() && pageSizeOptions()!.length > 0) {
            <button
              #pageSizeBtn
              cdkOverlayOrigin
              #pageSizeOrigin="cdkOverlayOrigin"
              type="button"
              role="combobox"
              aria-haspopup="listbox"
              [attr.aria-expanded]="pageSizeMenuOpen()"
              [attr.aria-controls]="pageSizeMenuOpen() ? pageSizeListboxId : null"
              [attr.aria-label]="labels().pageSize ?? 'Rows per page'"
              (click)="togglePageSizeMenu()"
              (keydown)="onPageSizeTriggerKeydown($event)"
              class="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 text-tiny font-medium text-fg tabular-nums transition-colors duration-150 ease-standard hover:border-primary focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
            >
              <span>{{ safePageSize() }}</span>
              <fast-icon
                [icon]="chevronDown"
                [className]="
                  cn(
                    'size-3.5 text-fg-tertiary transition-transform duration-150 motion-reduce:transition-none',
                    pageSizeMenuOpen() && 'rotate-180'
                  )
                "
              />
            </button>

            <ng-template
              cdkConnectedOverlay
              [cdkConnectedOverlayOrigin]="pageSizeOrigin"
              [cdkConnectedOverlayOpen]="pageSizeMenuOpen()"
              [cdkConnectedOverlayPositions]="pageSizePositions"
              [cdkConnectedOverlayViewportMargin]="8"
              [cdkConnectedOverlayPush]="true"
              [cdkConnectedOverlayDisableClose]="true"
              (detach)="closePageSizeMenu(false)"
              (overlayOutsideClick)="onPageSizeOutsideClick($event)"
              (overlayKeydown)="onPageSizeOverlayKeydown($event)"
            >
              <div
                #pageSizeListbox
                role="listbox"
                [attr.id]="pageSizeListboxId"
                [attr.aria-label]="labels().pageSize ?? 'Rows per page'"
                (keydown)="onPageSizeListKeydown($event)"
                [attr.class]="cn(popup.popup, 'min-w-20')"
              >
                @for (opt of pageSizeOptions()!; track opt) {
                  <button
                    type="button"
                    role="option"
                    [attr.aria-selected]="opt === safePageSize()"
                    [attr.data-selected]="opt === safePageSize() ? '' : null"
                    (click)="selectPageSize(opt)"
                    [attr.class]="
                      cn(
                        popup.item,
                        'w-full justify-between tabular-nums data-selected:bg-primary-light data-selected:text-primary-text'
                      )
                    "
                  >
                    <span>{{ opt }}</span>
                    @if (opt === safePageSize()) {
                      <fast-icon [icon]="checkIcon" className="size-3.5 shrink-0" />
                    }
                  </button>
                }
              </div>
            </ng-template>
          }
          <span aria-live="polite">{{ summaryText() }}</span>
        </div>
        <nav
          data-slot="nav"
          [attr.aria-label]="labels().navigation"
          [attr.class]="cn('flex items-center gap-1', globalSlots()?.nav, slotClasses().nav)"
        >
          <button
            type="button"
            [attr.aria-disabled]="isFirst() ? 'true' : null"
            (click)="!isFirst() && goTo(currentPage() - 1)"
            class="inline-flex cursor-pointer items-center justify-center gap-1 rounded-md border-0 bg-transparent px-2 py-1 text-tiny text-fg-secondary transition-colors duration-150 ease-standard not-aria-disabled:hover:bg-subtle focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none aria-disabled:cursor-not-allowed aria-disabled:text-fg-disabled"
          >
            <fast-icon [icon]="chevronLeft" className="size-3.5 rtl:-scale-x-100" />
            <span>{{ labels().previous }}</span>
          </button>
          @for (entry of entries(); track entry.type === "gap" ? entry.key : entry.page) {
            @if (entry.type === "gap") {
              <span aria-hidden="true" class="px-1 text-tiny text-fg-tertiary">…</span>
            } @else {
              <button
                type="button"
                data-slot="page-button"
                [attr.aria-label]="pageAriaLabel(entry.page)"
                [attr.aria-current]="currentPage() === entry.page ? 'page' : null"
                [attr.data-active]="currentPage() === entry.page ? '' : null"
                (click)="goTo(entry.page)"
                [attr.class]="
                  cn(
                    'inline-flex h-7 min-w-7 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent px-1 text-tiny font-semibold text-fg-secondary tabular-nums transition-colors duration-150 ease-standard hover:bg-subtle focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none data-active:bg-primary data-active:text-on-primary data-active:hover:bg-primary',
                    globalSlots()?.pageButton,
                    slotClasses().pageButton
                  )
                "
              >
                {{ entry.page }}
              </button>
            }
          }
          <button
            type="button"
            [attr.aria-disabled]="isLast() ? 'true' : null"
            (click)="!isLast() && goTo(currentPage() + 1)"
            class="inline-flex cursor-pointer items-center justify-center gap-1 rounded-md border-0 bg-transparent px-2 py-1 text-tiny text-fg-secondary transition-colors duration-150 ease-standard not-aria-disabled:hover:bg-subtle focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none aria-disabled:cursor-not-allowed aria-disabled:text-fg-disabled"
          >
            <span>{{ labels().next }}</span>
            <fast-icon [icon]="chevronRight" className="size-3.5 rtl:-scale-x-100" />
          </button>
        </nav>
      </div>
    } @else {
      <nav
        data-slot="root"
        [attr.aria-label]="labels().navigation"
        [attr.class]="
          cn(
            'inline-flex items-center gap-1',
            globalSlots()?.root,
            globalSlots()?.nav,
            slotClasses().root,
            slotClasses().nav,
            className()
          )
        "
      >
        <button
          type="button"
          [attr.aria-disabled]="isFirst() ? 'true' : null"
          [attr.aria-label]="labels().previous"
          (click)="!isFirst() && goTo(currentPage() - 1)"
          class="inline-flex h-7 min-w-7 cursor-pointer items-center justify-center gap-1 rounded-md border border-line bg-surface px-1.5 text-tiny text-fg-secondary transition-colors duration-150 ease-standard not-aria-disabled:hover:border-primary not-aria-disabled:hover:text-primary-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none aria-disabled:cursor-not-allowed aria-disabled:text-fg-disabled"
        >
          <fast-icon [icon]="chevronLeft" className="size-3.5 rtl:-scale-x-100" />
        </button>
        @for (entry of entries(); track entry.type === "gap" ? entry.key : entry.page) {
          @if (entry.type === "gap") {
            <span
              aria-hidden="true"
              class="inline-flex h-7 min-w-7 items-center justify-center text-tiny text-fg-tertiary"
              >…</span
            >
          } @else {
            <button
              type="button"
              data-slot="page-button"
              [attr.aria-label]="pageAriaLabel(entry.page)"
              [attr.aria-current]="currentPage() === entry.page ? 'page' : null"
              [attr.data-active]="currentPage() === entry.page ? '' : null"
              (click)="goTo(entry.page)"
              [attr.class]="
                cn(
                  'inline-flex h-7 min-w-7 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent px-1 text-tiny font-semibold text-fg-secondary tabular-nums transition-colors duration-150 ease-standard hover:bg-subtle focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none data-active:bg-primary data-active:text-on-primary data-active:hover:bg-primary',
                  globalSlots()?.pageButton,
                  slotClasses().pageButton
                )
              "
            >
              {{ entry.page }}
            </button>
          }
        }
        <button
          type="button"
          [attr.aria-disabled]="isLast() ? 'true' : null"
          [attr.aria-label]="labels().next"
          (click)="!isLast() && goTo(currentPage() + 1)"
          class="inline-flex h-7 min-w-7 cursor-pointer items-center justify-center gap-1 rounded-md border border-line bg-surface px-1.5 text-tiny text-fg-secondary transition-colors duration-150 ease-standard not-aria-disabled:hover:border-primary not-aria-disabled:hover:text-primary-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none aria-disabled:cursor-not-allowed aria-disabled:text-fg-disabled"
        >
          <fast-icon [icon]="chevronRight" className="size-3.5 rtl:-scale-x-100" />
        </button>
      </nav>
    }
  `,
})
export class FastPaginationComponent {
  private readonly theme = inject(FastUiThemeService);
  private readonly ids = inject(FastIdService);
  protected readonly cn = cn;
  protected readonly popup = popup;
  protected readonly chevronDown = ChevronDown;
  protected readonly chevronLeft = ChevronLeft;
  protected readonly chevronRight = ChevronRight;
  protected readonly checkIcon = Check;
  protected readonly pageSizePositions = placementPositions("bottom-start", 4);
  protected readonly pageSizeListboxId = this.ids.next("fast-pag-size");
  protected readonly pageSizeMenuOpen = signal(false);
  protected readonly globalSlots = computed(() => this.theme.defaults().slotClasses?.pagination);

  private readonly pageSizeBtn = viewChild<ElementRef<HTMLButtonElement>>("pageSizeBtn");
  private readonly pageSizeListbox = viewChild<ElementRef<HTMLDivElement>>("pageSizeListbox");

  readonly page = model<number>(1);
  readonly totalPages = input<number | undefined>(undefined);
  readonly totalItems = input<number | undefined>(undefined);
  readonly pageSize = model<number>(20);
  readonly pageSizeOptions = input<readonly number[] | undefined>(undefined);
  readonly siblingCount = input<number>(1);
  readonly labels = input<PaginationLabels>({
    navigation: "Pagination",
    previous: "Previous",
    next: "Next",
    pageSize: "Rows per page",
    page: (p) => `Page ${p}`,
    summary: ({ from, to, total }) => `Showing ${from}–${to} of ${total}`,
  });
  /** Optional slot-level Tailwind class overrides (`root`, `summary`, `nav`, `pageButton`). */
  readonly slotClasses = input<Partial<Record<"root" | "summary" | "nav" | "pageButton", string>>>({});
  readonly className = input<string>("");

  protected readonly showBar = computed(() => this.totalItems() !== undefined);

  protected readonly safePageSize = computed(() => {
    const raw = this.pageSize();
    return Number.isFinite(raw) && raw >= 1 ? Math.floor(raw) : 1;
  });

  protected readonly safeTotalItems = computed(() => {
    const raw = this.totalItems() ?? 0;
    return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 0;
  });

  protected readonly pageCount = computed(() => {
    if (this.totalItems() !== undefined) {
      return Math.max(1, Math.ceil(this.safeTotalItems() / this.safePageSize()));
    }
    const raw = this.totalPages() ?? 1;
    return Number.isFinite(raw) && raw >= 1 ? Math.floor(raw) : 1;
  });

  protected readonly currentPage = computed(() => {
    const raw = this.page();
    const trunc = Number.isFinite(raw) ? Math.trunc(raw) : 1;
    return Math.min(Math.max(trunc, 1), this.pageCount());
  });

  protected readonly isFirst = computed(() => this.currentPage() <= 1);
  protected readonly isLast = computed(() => this.currentPage() >= this.pageCount());
  protected readonly entries = computed(() => getPageItems(this.currentPage(), this.pageCount(), this.siblingCount()));

  protected readonly summaryText = computed(() => {
    const total = this.safeTotalItems();
    const size = this.safePageSize();
    const cur = this.currentPage();
    const from = total === 0 ? 0 : (cur - 1) * size + 1;
    const to = Math.min(cur * size, total);
    const fn = this.labels().summary;
    return fn ? fn({ from, to, total }) : `Showing ${from}–${to} of ${total}`;
  });

  protected pageAriaLabel(p: number): string {
    const fn = this.labels().page;
    return fn ? fn(p) : `Page ${p}`;
  }

  protected goTo(next: number): void {
    const clamped = Math.min(this.pageCount(), Math.max(1, next));
    this.page.set(clamped);
  }

  protected openPageSizeMenu(): void {
    this.pageSizeMenuOpen.set(true);
    focusSoon(() => {
      const box = this.pageSizeListbox()?.nativeElement;
      if (!box) return null;
      return (
        box.querySelector<HTMLElement>('[role="option"][aria-selected="true"]') ??
        box.querySelector<HTMLElement>('[role="option"]')
      );
    });
  }

  protected togglePageSizeMenu(): void {
    if (this.pageSizeMenuOpen()) this.closePageSizeMenu(false);
    else this.openPageSizeMenu();
  }

  protected closePageSizeMenu(restore = false): void {
    if (!this.pageSizeMenuOpen()) return;
    this.pageSizeMenuOpen.set(false);
    if (restore) restoreFocus(this.pageSizeBtn()?.nativeElement);
  }

  protected selectPageSize(opt: number): void {
    if (Number.isFinite(opt) && opt >= 1) {
      const nextSize = Math.floor(opt);
      this.pageSize.set(nextSize);
      if (this.totalItems() !== undefined) {
        const nextTotalPages = Math.max(1, Math.ceil(this.safeTotalItems() / nextSize));
        if (this.page() > nextTotalPages) this.page.set(nextTotalPages);
      }
    }
    this.closePageSizeMenu(true);
  }

  protected onPageSizeOutsideClick(event: MouseEvent): void {
    if (this.pageSizeBtn()?.nativeElement.contains(event.target as Node)) return;
    this.closePageSizeMenu(false);
  }

  protected onPageSizeOverlayKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape") {
      event.preventDefault();
      this.closePageSizeMenu(true);
    }
  }

  protected onPageSizeTriggerKeydown(event: KeyboardEvent): void {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      this.openPageSizeMenu();
    } else if (event.key === "Escape") {
      this.closePageSizeMenu(false);
    }
  }

  protected onPageSizeListKeydown(event: KeyboardEvent): void {
    const options = Array.from(
      this.pageSizeListbox()?.nativeElement.querySelectorAll<HTMLElement>('[role="option"]') ?? [],
    );
    if (options.length === 0) return;
    const idx = options.indexOf(event.target as HTMLElement);
    if (event.key === "ArrowDown") {
      event.preventDefault();
      moveFocusInList(options, idx, 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      moveFocusInList(options, idx, -1);
    } else if (event.key === "Home") {
      event.preventDefault();
      moveFocusInList(options, idx, "first");
    } else if (event.key === "End") {
      event.preventDefault();
      moveFocusInList(options, idx, "last");
    } else if (event.key === "Escape") {
      event.preventDefault();
      this.closePageSizeMenu(true);
    }
  }
}

type StepStatus = "complete" | "current" | "upcoming" | "error";

const STEP_INDICATOR: Record<StepStatus, string> = {
  complete: "bg-primary text-on-primary",
  current: "border-2 border-primary bg-surface text-primary-text",
  upcoming: "border border-line-strong bg-surface text-fg-secondary",
  error: "bg-error-solid text-on-destructive",
};

/**
 * Multi-step workflow progress stepper with horizontal/vertical connector lines,
 * error state (`CircleAlert`), `sr-only` status announcements, and clickable completed steps.
 */
@Component({
  selector: "fast-stepper",
  imports: [FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <ol
      [attr.aria-label]="ariaLabel() ?? labels().navigation ?? 'Progress steps'"
      [attr.class]="
        cn(
          'm-0 flex list-none p-0',
          orientation() === 'vertical' ? 'flex-col' : 'w-full items-start gap-2',
          className()
        )
      "
    >
      @for (step of steps(); track step.id; let i = $index; let last = $last) {
        <li
          [attr.aria-current]="activeStep() === i ? 'step' : null"
          [attr.class]="
            cn(
              'relative flex min-w-0 gap-3',
              orientation() === 'vertical'
                ? 'items-start pb-6 last:pb-0'
                : cn('items-start', last ? 'flex-none' : 'flex-1')
            )
          "
        >
          @if (isClickableStep(i)) {
            <button
              type="button"
              (click)="selectStep(i)"
              class="flex min-w-0 cursor-pointer items-start gap-3 rounded-sm border-0 bg-transparent p-0 outline-none hover:opacity-80 focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page"
            >
              <span
                aria-hidden="true"
                [attr.class]="
                  cn(
                    'box-border inline-flex size-7 shrink-0 items-center justify-center rounded-full text-caption font-semibold tabular-nums [&_svg]:size-3.5',
                    indicatorClass(step, i)
                  )
                "
              >
                @if (statusOf(step, i) === "complete") {
                  <fast-icon [icon]="checkIcon" className="size-3.5" />
                } @else if (statusOf(step, i) === "error") {
                  <fast-icon [icon]="errorIcon" className="size-3.5" />
                } @else {
                  {{ i + 1 }}
                }
              </span>
              <span class="flex min-w-0 flex-col text-start">
                <span
                  [attr.class]="
                    cn(
                      'text-body-sm',
                      statusOf(step, i) === 'upcoming' ? 'text-fg-secondary' : 'font-medium text-fg',
                      statusOf(step, i) === 'error' && 'text-error-text'
                    )
                  "
                >
                  {{ step.label }}
                  @if (srStatus(step, i)) {
                    <span class="sr-only">. {{ srStatus(step, i) }}</span>
                  }
                </span>
                @if (step.description) {
                  <span class="text-caption text-fg-secondary">{{ step.description }}</span>
                }
              </span>
            </button>
          } @else {
            <span class="flex min-w-0 items-start gap-3">
              <span
                aria-hidden="true"
                [attr.class]="
                  cn(
                    'box-border inline-flex size-7 shrink-0 items-center justify-center rounded-full text-caption font-semibold tabular-nums [&_svg]:size-3.5',
                    indicatorClass(step, i)
                  )
                "
              >
                @if (statusOf(step, i) === "complete") {
                  <fast-icon [icon]="checkIcon" className="size-3.5" />
                } @else if (statusOf(step, i) === "error") {
                  <fast-icon [icon]="errorIcon" className="size-3.5" />
                } @else {
                  {{ i + 1 }}
                }
              </span>
              <span class="flex min-w-0 flex-col text-start">
                <span
                  [attr.class]="
                    cn(
                      'text-body-sm',
                      statusOf(step, i) === 'upcoming' ? 'text-fg-secondary' : 'font-medium text-fg',
                      statusOf(step, i) === 'error' && 'text-error-text'
                    )
                  "
                >
                  {{ step.label }}
                  @if (srStatus(step, i)) {
                    <span class="sr-only">. {{ srStatus(step, i) }}</span>
                  }
                </span>
                @if (step.description) {
                  <span class="text-caption text-fg-secondary">{{ step.description }}</span>
                }
              </span>
            </span>
          }

          @if (!last) {
            @if (orientation() === "vertical") {
              <span
                aria-hidden="true"
                [attr.class]="
                  cn('absolute inset-s-[13.5px] top-8 bottom-1 w-px', i < activeStep() ? 'bg-primary' : 'bg-line')
                "
              ></span>
            } @else {
              <span
                aria-hidden="true"
                [attr.class]="cn('mt-3.5 h-px min-w-6 flex-1', i < activeStep() ? 'bg-primary' : 'bg-line')"
              ></span>
            }
          }
        </li>
      }
    </ol>
  `,
})
export class FastStepperComponent {
  protected readonly cn = cn;
  protected readonly checkIcon = Check;
  protected readonly errorIcon = CircleAlert;

  readonly steps = input<readonly StepperStep[]>([]);
  readonly activeStep = model<number>(0);
  readonly orientation = input<"horizontal" | "vertical">("horizontal");
  readonly clickable = input(false, { transform: booleanAttribute });
  readonly labels = input<StepperLabels>({
    navigation: "Progress steps",
    completed: "Completed",
    error: "Needs attention",
  });
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  readonly stepClick = output<number>();

  protected statusOf(step: StepperStep, index: number): StepStatus {
    if (step.error) return "error";
    if (index < this.activeStep()) return "complete";
    if (index === this.activeStep()) return "current";
    return "upcoming";
  }

  protected indicatorClass(step: StepperStep, index: number): string {
    return STEP_INDICATOR[this.statusOf(step, index)];
  }

  protected srStatus(step: StepperStep, index: number): string | undefined {
    const st = this.statusOf(step, index);
    if (st === "complete") return this.labels().completed ?? "Completed";
    if (st === "error") return this.labels().error ?? "Needs attention";
    return undefined;
  }

  protected isClickableStep(index: number): boolean {
    return this.clickable() && index !== this.activeStep();
  }

  protected selectStep(index: number): void {
    this.activeStep.set(index);
    this.stepClick.emit(index);
  }
}

interface FastToolbarContext {
  readonly orientation: Signal<"horizontal" | "vertical">;
  readonly activeBtn: WritableSignal<HTMLElement | null>;
  register(el: HTMLElement): () => void;
}

const FAST_TOOLBAR_CONTEXT = /* @__PURE__ */ new InjectionToken<FastToolbarContext>("FAST_TOOLBAR_CONTEXT");

/**
 * Grouping bar for formatting or action controls (`role="toolbar"`) with roving tabindex
 * and RTL-aware Arrow/Home/End keyboard navigation.
 */
@Component({
  selector: "fast-toolbar",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  providers: [
    {
      provide: FAST_TOOLBAR_CONTEXT,
      useExisting: forwardRef(() => FastToolbarComponent),
    },
  ],
  template: `
    <div
      #rootEl
      role="toolbar"
      [attr.aria-orientation]="orientation()"
      [attr.aria-label]="ariaLabel() ?? null"
      (keydown)="onKeydown($event)"
      [attr.class]="
        cn(
          'inline-flex items-center gap-0.5 rounded-md border border-line bg-surface p-0.75',
          orientation() === 'vertical' && 'flex-col',
          className()
        )
      "
    >
      <ng-content />
    </div>
  `,
})
export class FastToolbarComponent implements FastToolbarContext {
  private readonly theme = inject(FastUiThemeService);
  protected readonly cn = cn;
  private readonly rootEl = viewChild<ElementRef<HTMLDivElement>>("rootEl");

  readonly orientation = input<"horizontal" | "vertical">("horizontal");
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  readonly activeBtn = signal<HTMLElement | null>(null);

  register(el: HTMLElement): () => void {
    untracked(() => {
      if (!this.activeBtn()) this.activeBtn.set(el);
    });
    return () => {
      untracked(() => {
        if (this.activeBtn() === el) this.activeBtn.set(null);
      });
    };
  }

  protected onKeydown(event: KeyboardEvent): void {
    const root = this.rootEl()?.nativeElement;
    if (!root) return;
    const buttons = Array.from(root.querySelectorAll<HTMLElement>("[data-fast-toolbar-btn]"));
    if (buttons.length === 0) return;
    const target = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-fast-toolbar-btn]");
    const idx = target ? buttons.indexOf(target) : -1;
    if (idx === -1) return;

    const isVert = this.orientation() === "vertical";
    const isRtl = this.theme.direction() === "rtl";
    const nextKey = isVert ? "ArrowDown" : isRtl ? "ArrowLeft" : "ArrowRight";
    const prevKey = isVert ? "ArrowUp" : isRtl ? "ArrowRight" : "ArrowLeft";

    let nextEl: HTMLElement | undefined;
    if (event.key === nextKey) nextEl = buttons[(idx + 1) % buttons.length];
    else if (event.key === prevKey) nextEl = buttons[(idx - 1 + buttons.length) % buttons.length];
    else if (event.key === "Home") nextEl = buttons[0];
    else if (event.key === "End") nextEl = buttons[buttons.length - 1];
    else return;

    event.preventDefault();
    if (nextEl) {
      this.activeBtn.set(nextEl);
      nextEl.focus();
    }
  }
}

/** Button designed to sit inside `FastToolbarComponent` with roving focus and focusable disabled state. */
@Component({
  selector: "fast-toolbar-button",
  imports: [FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <button
      #btnEl
      type="button"
      data-fast-toolbar-btn
      [attr.tabindex]="tabIndex()"
      [attr.aria-disabled]="disabled() ? 'true' : null"
      [attr.data-disabled]="disabled() ? '' : null"
      [attr.aria-pressed]="pressed() ?? null"
      [attr.aria-label]="ariaLabel() ?? null"
      [attr.data-pressed]="pressed() ? '' : null"
      (focus)="onFocus()"
      (click)="onClick($event)"
      [attr.class]="
        cn(
          'inline-flex h-8 min-w-8 cursor-pointer items-center justify-center gap-1.5 rounded-sm border-0 bg-transparent px-2 text-caption font-medium text-fg-secondary outline-none transition-colors duration-150 ease-standard hover:bg-subtle hover:text-fg focus-visible:ring-2 focus-visible:ring-focus aria-pressed:bg-primary-light aria-pressed:text-primary-text data-disabled:cursor-not-allowed data-disabled:text-fg-disabled data-disabled:hover:bg-transparent [&_svg]:size-4',
          className()
        )
      "
    >
      @if (icon()) {
        <fast-icon [icon]="icon()" className="size-4" />
      }
      <ng-content />
    </button>
  `,
})
export class FastToolbarButtonComponent {
  private readonly toolbar = inject(FAST_TOOLBAR_CONTEXT, { optional: true });
  protected readonly cn = cn;
  private readonly btnEl = viewChild<ElementRef<HTMLButtonElement>>("btnEl");

  readonly pressed = input<boolean | undefined>(undefined);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly icon = input<FastIconNode | FastIconName | null | undefined>(null);
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  readonly clicked = output<MouseEvent>();

  protected readonly tabIndex = computed(() => {
    if (!this.toolbar) return 0;
    const active = this.toolbar.activeBtn();
    const self = this.btnEl()?.nativeElement ?? null;
    if (!active || !self) return 0;
    return active === self ? 0 : -1;
  });

  constructor() {
    effect((onCleanup) => {
      const el = this.btnEl()?.nativeElement;
      if (!el || !this.toolbar) return;
      const unregister = this.toolbar.register(el);
      onCleanup(unregister);
    });
  }

  protected onFocus(): void {
    const el = this.btnEl()?.nativeElement;
    if (el && this.toolbar) this.toolbar.activeBtn.set(el);
  }

  protected onClick(event: MouseEvent): void {
    if (this.disabled()) {
      event.preventDefault();
      return;
    }
    this.clicked.emit(event);
  }
}

/** Orientation-aware divider inside `FastToolbarComponent`. */
@Component({
  selector: "fast-toolbar-separator",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div
      role="separator"
      [attr.aria-orientation]="sepOrientation()"
      [attr.data-orientation]="sepOrientation()"
      [attr.class]="
        sepOrientation() === 'horizontal'
          ? 'my-0.5 h-px w-5 self-center bg-line'
          : 'mx-0.5 h-5 w-px self-center bg-line'
      "
    ></div>
  `,
})
export class FastToolbarSeparatorComponent {
  private readonly toolbar = inject(FAST_TOOLBAR_CONTEXT, { optional: true });
  protected readonly sepOrientation = computed(() =>
    this.toolbar?.orientation() === "vertical" ? "horizontal" : "vertical",
  );
}

interface MenubarItemHandle {
  readonly id: string;
  triggerEl(): HTMLElement | undefined;
  openMenu(focusFirst?: boolean): void;
  closeMenu(restore?: boolean): void;
}

interface FastMenubarContext {
  readonly openId: WritableSignal<string | null>;
  readonly activeTriggerId: WritableSignal<string | null>;
  register(handle: MenubarItemHandle): () => void;
  openExclusive(id: string): void;
  closeIfOpen(id: string): void;
  move(fromId: string, delta: 1 | -1 | "first" | "last", openTarget: boolean): void;
}

const FAST_MENUBAR_CONTEXT = /* @__PURE__ */ new InjectionToken<FastMenubarContext>("FAST_MENUBAR_CONTEXT");

/**
 * Desktop-style horizontal application menu bar (`role="menubar"`) coordinating sibling menus,
 * hover-to-switch when open, roving tabindex, and RTL-mirrored ArrowLeft/ArrowRight navigation.
 */
@Component({
  selector: "fast-menubar",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  providers: [
    {
      provide: FAST_MENUBAR_CONTEXT,
      useExisting: forwardRef(() => FastMenubarComponent),
    },
  ],
  template: `
    <div
      role="menubar"
      [attr.aria-label]="ariaLabel() ?? null"
      [attr.class]="cn('inline-flex items-center gap-0.5 rounded-md border border-line bg-surface p-0.75', className())"
    >
      <ng-content />
    </div>
  `,
})
export class FastMenubarComponent implements FastMenubarContext {
  private readonly theme = inject(FastUiThemeService);
  protected readonly cn = cn;

  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  readonly openId = signal<string | null>(null);
  readonly activeTriggerId = signal<string | null>(null);
  private readonly handles: MenubarItemHandle[] = [];

  register(handle: MenubarItemHandle): () => void {
    this.handles.push(handle);
    untracked(() => {
      if (!this.activeTriggerId()) this.activeTriggerId.set(handle.id);
    });
    return () => {
      const idx = this.handles.indexOf(handle);
      if (idx >= 0) this.handles.splice(idx, 1);
      untracked(() => {
        if (this.openId() === handle.id) this.openId.set(null);
        if (this.activeTriggerId() === handle.id) this.activeTriggerId.set(this.handles[0]?.id ?? null);
      });
    };
  }

  openExclusive(id: string): void {
    for (const h of this.handles) {
      if (h.id !== id) h.closeMenu(false);
    }
    this.openId.set(id);
    this.activeTriggerId.set(id);
  }

  closeIfOpen(id: string): void {
    if (this.openId() === id) this.openId.set(null);
  }

  move(fromId: string, delta: 1 | -1 | "first" | "last", openTarget: boolean): void {
    if (this.handles.length === 0) return;
    const idx = this.handles.findIndex((h) => h.id === fromId);
    const dir = this.theme.direction() === "rtl" ? -1 : 1;
    let targetIdx: number;
    if (delta === "first") targetIdx = 0;
    else if (delta === "last") targetIdx = this.handles.length - 1;
    else targetIdx = (idx + delta * dir + this.handles.length) % this.handles.length;

    const target = this.handles[targetIdx];
    if (!target) return;
    this.activeTriggerId.set(target.id);
    if (openTarget) {
      this.openExclusive(target.id);
      target.openMenu(true);
    } else {
      target.triggerEl()?.focus();
    }
  }
}

/**
 * Single CDK-portaled dropdown menu slot inside `FastMenubarComponent`.
 * Provides `FAST_MENU_CONTROLLER` so nested `<fast-menu-item>` selections close the menu cleanly.
 */
@Component({
  selector: "fast-menubar-menu",
  imports: [OverlayModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  providers: [
    {
      provide: FAST_MENU_CONTROLLER,
      useExisting: forwardRef(() => FastMenubarMenuComponent),
    },
  ],
  template: `
    <button
      #triggerBtn
      cdkOverlayOrigin
      #origin="cdkOverlayOrigin"
      type="button"
      role="menuitem"
      aria-haspopup="menu"
      [attr.tabindex]="tabIndex()"
      [attr.aria-expanded]="open()"
      [attr.data-open]="open() ? '' : null"
      [attr.data-popup-open]="open() ? '' : null"
      (click)="toggle()"
      (mouseenter)="onTriggerHover()"
      (keydown)="onTriggerKeydown($event)"
      class="inline-flex h-8 cursor-pointer items-center rounded-sm border-0 bg-transparent px-3 text-caption font-medium text-fg-body transition-colors duration-150 ease-standard outline-none hover:bg-subtle focus-visible:ring-2 focus-visible:ring-focus data-open:bg-primary-light data-open:text-primary-text"
    >
      {{ label() }}
    </button>

    <ng-template
      cdkConnectedOverlay
      [cdkConnectedOverlayOrigin]="origin"
      [cdkConnectedOverlayOpen]="open()"
      [cdkConnectedOverlayPositions]="positions"
      [cdkConnectedOverlayFlexibleDimensions]="true"
      [cdkConnectedOverlayPush]="true"
      [cdkConnectedOverlayDisableClose]="true"
      (overlayKeydown)="onOverlayKeydown($event)"
      (overlayOutsideClick)="onOutsideClick($event)"
      (detach)="close(false)"
    >
      <div
        #menuPanel
        role="menu"
        (keydown)="onMenuKeydown($event)"
        [attr.class]="cn(popup.popup, 'min-w-44 py-1 outline-none')"
      >
        <ng-content />
      </div>
    </ng-template>
  `,
})
export class FastMenubarMenuComponent implements FastMenuController {
  private readonly menubar = inject(FAST_MENUBAR_CONTEXT, { optional: true });
  private readonly ids = inject(FastIdService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly cn = cn;
  protected readonly popup = popup;
  protected readonly positions = placementPositions("bottom-start");

  private readonly uid = this.ids.next("fast-mb");
  private readonly triggerBtn = viewChild<ElementRef<HTMLButtonElement>>("triggerBtn");
  private readonly menuPanel = viewChild<ElementRef<HTMLDivElement>>("menuPanel");

  readonly label = input.required<string>();
  readonly open = model<boolean>(false);

  protected readonly tabIndex = computed(() => {
    if (!this.menubar) return 0;
    const active = this.menubar.activeTriggerId();
    return !active || active === this.uid ? 0 : -1;
  });

  constructor() {
    if (this.menubar) {
      const unregister = this.menubar.register({
        id: this.uid,
        triggerEl: () => this.triggerBtn()?.nativeElement,
        openMenu: (focusFirst) => {
          this.open.set(true);
          if (focusFirst) this.focusFirstItem();
        },
        closeMenu: (restore) => this.close(restore),
      });
      this.destroyRef.onDestroy(unregister);
    }
  }

  close(restore = true): void {
    if (!this.open()) return;
    this.open.set(false);
    this.menubar?.closeIfOpen(this.uid);
    if (restore) restoreFocus(this.triggerBtn()?.nativeElement);
  }

  protected toggle(): void {
    if (this.open()) {
      this.close(false);
    } else {
      this.menubar?.openExclusive(this.uid);
      this.open.set(true);
      this.focusFirstItem();
    }
  }

  protected onTriggerHover(): void {
    if (this.menubar && this.menubar.openId() && this.menubar.openId() !== this.uid) {
      this.menubar.openExclusive(this.uid);
      this.open.set(true);
    }
  }

  protected onOutsideClick(event: MouseEvent): void {
    const trigger = this.triggerBtn()?.nativeElement;
    if (trigger && trigger.contains(event.target as Node)) return;
    this.close(false);
  }

  protected onOverlayKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape") {
      event.preventDefault();
      this.close(true);
    }
  }

  protected onTriggerKeydown(event: KeyboardEvent): void {
    if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      this.menubar?.openExclusive(this.uid);
      this.open.set(true);
      this.focusFirstItem();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      this.menubar?.move(this.uid, 1, this.open());
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      this.menubar?.move(this.uid, -1, this.open());
    } else if (event.key === "Home") {
      event.preventDefault();
      this.menubar?.move(this.uid, "first", this.open());
    } else if (event.key === "End") {
      event.preventDefault();
      this.menubar?.move(this.uid, "last", this.open());
    } else if (event.key === "Escape") {
      this.close(true);
    }
  }

  protected onMenuKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape") {
      event.preventDefault();
      this.close(true);
      return;
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      this.menubar?.move(this.uid, 1, true);
      return;
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      this.menubar?.move(this.uid, -1, true);
      return;
    }
    const panel = this.menuPanel()?.nativeElement;
    if (!panel) return;
    const items = Array.from(
      panel.querySelectorAll<HTMLElement>('[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]'),
    );
    if (items.length === 0) return;
    const idx = items.indexOf(event.target as HTMLElement);
    if (event.key === "ArrowDown") {
      event.preventDefault();
      moveFocusInList(items, idx, 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      moveFocusInList(items, idx, -1);
    } else if (event.key === "Home") {
      event.preventDefault();
      moveFocusInList(items, idx, "first");
    } else if (event.key === "End") {
      event.preventDefault();
      moveFocusInList(items, idx, "last");
    }
  }

  private focusFirstItem(): void {
    focusSoon(() => {
      const panel = this.menuPanel()?.nativeElement;
      if (!panel) return null;
      return panel.querySelector<HTMLElement>(
        '[role="menuitem"]:not([disabled]):not([aria-disabled="true"]), [role="menuitemcheckbox"]:not([disabled]):not([aria-disabled="true"]), [role="menuitemradio"]:not([disabled]):not([aria-disabled="true"])',
      );
    });
  }
}

/**
 * Top navigation bar with CDK-portaled dropdown link panels, hover & click activation,
 * `aria-current="page"` support, outside-click/Escape dismissal, and arrow-key navigation.
 */
@Component({
  selector: "fast-navigation-menu",
  imports: [OverlayModule, FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <nav [attr.aria-label]="ariaLabel()" [attr.class]="cn('min-w-0', className())" (keydown)="onNavKeydown($event)">
      <ul #listEl class="m-0 flex list-none flex-wrap items-center gap-0.5 p-0">
        @for (item of items(); track itemKey(item, $index); let i = $index) {
          <li>
            @if (itemLinks(item).length > 0) {
              <button
                cdkOverlayOrigin
                #origin="cdkOverlayOrigin"
                type="button"
                data-nav-top
                [attr.data-nav-key]="itemKey(item, i)"
                [attr.aria-expanded]="openKey() === itemKey(item, i)"
                [attr.data-popup-open]="openKey() === itemKey(item, i) ? '' : null"
                (click)="toggle(itemKey(item, i))"
                (mouseenter)="openHover(itemKey(item, i))"
                (mouseleave)="scheduleClose()"
                (keydown.arrowdown)="$event.preventDefault(); openAndFocus(itemKey(item, i))"
                class="inline-flex h-9 cursor-pointer items-center gap-1 rounded-md border-0 bg-transparent px-3 text-body-sm font-medium text-fg-body no-underline transition-colors duration-150 ease-standard outline-none hover:bg-subtle hover:text-fg focus-visible:ring-2 focus-visible:ring-focus data-popup-open:bg-primary-light data-popup-open:text-primary-text"
              >
                <span>{{ item.label }}</span>
                <fast-icon
                  [icon]="chevronDown"
                  [className]="
                    cn(
                      'size-3.5 text-fg-secondary transition-transform duration-150 motion-reduce:transition-none',
                      openKey() === itemKey(item, i) && 'rotate-180'
                    )
                  "
                />
              </button>

              <ng-template
                cdkConnectedOverlay
                [cdkConnectedOverlayOrigin]="origin"
                [cdkConnectedOverlayOpen]="openKey() === itemKey(item, i)"
                [cdkConnectedOverlayPositions]="positions"
                [cdkConnectedOverlayFlexibleDimensions]="true"
                [cdkConnectedOverlayPush]="true"
                [cdkConnectedOverlayDisableClose]="true"
                (overlayKeydown)="onOverlayKeydown($event, itemKey(item, i))"
                (overlayOutsideClick)="close(false)"
                (detach)="openKey() === itemKey(item, i) && close(false)"
              >
                <div
                  #panelEl
                  (mouseenter)="cancelClose()"
                  (mouseleave)="scheduleClose()"
                  (keydown.escape)="close(true, itemKey(item, i))"
                  [attr.class]="cn(popup.popup, 'w-72 max-w-[calc(100vw-16px)] p-1.5')"
                >
                  <ul class="m-0 grid list-none gap-0.5 p-0">
                    @for (link of itemLinks(item); track link.label + $index) {
                      <li>
                        <a
                          [attr.href]="linkHref(link)"
                          [attr.aria-current]="isLinkActive(link) ? 'page' : null"
                          (click)="onLinkClick(link, $event)"
                          class="flex flex-col gap-0.5 rounded-sm px-3 py-2 text-body-sm no-underline outline-none hover:bg-primary-light focus-visible:bg-primary-light aria-[current=page]:bg-primary-light"
                        >
                          <span class="font-medium text-fg">{{ link.label }}</span>
                          @if (link.description) {
                            <span class="text-caption text-fg-secondary">{{ link.description }}</span>
                          }
                        </a>
                      </li>
                    }
                  </ul>
                </div>
              </ng-template>
            } @else {
              <a
                data-nav-top
                [attr.href]="linkHref(item)"
                [attr.aria-current]="isLinkActive(item) ? 'page' : null"
                (click)="onLinkClick(item, $event)"
                class="inline-flex h-9 items-center rounded-md px-3 text-body-sm font-medium text-fg-body no-underline transition-colors duration-150 ease-standard outline-none hover:bg-subtle hover:text-fg focus-visible:ring-2 focus-visible:ring-focus aria-[current=page]:text-primary-text"
              >
                {{ item.label }}
              </a>
            }
          </li>
        }
      </ul>
    </nav>
  `,
})
export class FastNavigationMenuComponent {
  private readonly theme = inject(FastUiThemeService);
  private readonly routerBridge = inject(FastRouterBridgeService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly cn = cn;
  protected readonly popup = popup;
  protected readonly chevronDown = ChevronDown;
  protected readonly positions = placementPositions("bottom-start");

  private readonly listEl = viewChild<ElementRef<HTMLUListElement>>("listEl");
  private readonly panelEl = viewChild<ElementRef<HTMLDivElement>>("panelEl");
  protected readonly openKey = signal<string | null>(null);
  private closeTimer: ReturnType<typeof setTimeout> | null = null;

  readonly items = input<readonly NavigationMenuItem[]>([]);
  readonly ariaLabel = input<string>("Main navigation", { alias: "aria-label" });
  readonly className = input<string>("");

  readonly itemSelect = output<NavigationMenuLink>();

  constructor() {
    this.destroyRef.onDestroy(() => this.cancelClose());
  }

  protected linkHref(link: NavigationMenuLink): string {
    return (
      this.routerBridge.resolveHref(link.routerLink, link.href, {
        queryParams: link.queryParams,
        fragment: link.fragment,
      }) ?? "#"
    );
  }

  protected isLinkActive(link: NavigationMenuLink): boolean {
    if (link.active) return true;
    return this.routerBridge.isActive(link.routerLink, link.routerLinkActiveOptions, {
      queryParams: link.queryParams,
      fragment: link.fragment,
    });
  }

  protected onLinkClick(link: NavigationMenuLink, event: MouseEvent): void {
    this.routerBridge.handleClick(event, link.routerLink, {
      queryParams: link.queryParams,
      fragment: link.fragment,
    });
    this.close(false);
    this.itemSelect.emit(link);
  }

  protected itemKey(item: NavigationMenuItem, index: number): string {
    return item.id ?? `${item.label}-${index}`;
  }

  protected itemLinks(item: NavigationMenuItem): readonly NavigationMenuLink[] {
    return item.links ?? [];
  }

  protected toggle(key: string): void {
    this.cancelClose();
    this.openKey.set(this.openKey() === key ? null : key);
  }

  protected openHover(key: string): void {
    this.cancelClose();
    this.openKey.set(key);
  }

  protected openAndFocus(key: string): void {
    this.cancelClose();
    this.openKey.set(key);
    focusSoon(() => this.panelEl()?.nativeElement.querySelector<HTMLElement>("a") ?? null);
  }

  protected scheduleClose(): void {
    this.cancelClose();
    this.closeTimer = setTimeout(() => {
      this.closeTimer = null;
      this.openKey.set(null);
    }, 140);
  }

  protected cancelClose(): void {
    if (this.closeTimer !== null) {
      clearTimeout(this.closeTimer);
      this.closeTimer = null;
    }
  }

  protected close(restore: boolean, key?: string): void {
    this.cancelClose();
    this.openKey.set(null);
    if (restore && key) {
      const btn = this.listEl()?.nativeElement.querySelector<HTMLElement>(`[data-nav-key="${CSS.escape(key)}"]`);
      restoreFocus(btn);
    }
  }

  protected onOverlayKeydown(event: KeyboardEvent, key: string): void {
    if (event.key === "Escape") {
      event.preventDefault();
      this.close(true, key);
    }
  }

  protected onNavKeydown(event: KeyboardEvent): void {
    const target = event.target as HTMLElement | null;
    if (!target?.hasAttribute("data-nav-top")) return;
    const tops = Array.from(this.listEl()?.nativeElement.querySelectorAll<HTMLElement>("[data-nav-top]") ?? []);
    const idx = tops.indexOf(target);
    if (idx === -1) return;
    const isRtl = this.theme.direction() === "rtl";
    const nextKey = isRtl ? "ArrowLeft" : "ArrowRight";
    const prevKey = isRtl ? "ArrowRight" : "ArrowLeft";
    if (event.key === nextKey) {
      event.preventDefault();
      moveFocusInList(tops, idx, 1);
    } else if (event.key === prevKey) {
      event.preventDefault();
      moveFocusInList(tops, idx, -1);
    } else if (event.key === "Escape") {
      this.close(false);
    }
  }
}

const SIDENAV_ROW = /* @__PURE__ */ cn(
  "flex min-h-10 w-full cursor-pointer items-center gap-3 rounded-md border-0 bg-transparent px-3 text-start text-body-sm font-medium text-fg-body no-underline outline-none",
  "transition-colors duration-150 ease-standard hover:bg-subtle hover:text-fg hover:no-underline focus-visible:no-underline",
  "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset",
  "aria-[current=page]:bg-primary-light aria-[current=page]:text-primary-text data-current:text-primary-text",
  "disabled:cursor-not-allowed disabled:opacity-48 aria-disabled:cursor-not-allowed aria-disabled:opacity-48 [&_svg]:size-4.5 [&_svg]:shrink-0",
);

/**
 * Vertical sidebar navigation with grouped sections, collapsible nested child groups,
 * semantic links (`<a>` when `href` is present), badges, and accessible collapsed icon rail with tooltips.
 */
@Component({
  selector: "fast-side-nav",
  imports: [FastIconComponent, FastTooltipComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <nav
      data-slot="root"
      [attr.aria-label]="ariaLabel()"
      [attr.class]="
        cn('flex min-h-0 flex-col gap-4 overflow-y-auto p-3', globalSlots()?.root, slotClasses().root, className())
      "
    >
      @for (section of sections(); track section.id; let si = $index) {
        <div
          data-slot="section"
          [attr.class]="cn('flex flex-col gap-1', globalSlots()?.section, slotClasses().section)"
        >
          @if (sectionLabel(section)) {
            @if (collapsed()) {
              @if (si > 0) {
                <span aria-hidden="true" class="mx-2 h-px bg-line"></span>
              }
            } @else {
              <p
                data-slot="section-label"
                [attr.id]="headingId(section.id)"
                [attr.class]="
                  cn(
                    'm-0 px-3 pb-1 text-tiny font-semibold text-fg-tertiary',
                    globalSlots()?.sectionLabel,
                    slotClasses().sectionLabel
                  )
                "
              >
                {{ sectionLabel(section) }}
              </p>
            }
          }
          <ul
            [attr.aria-labelledby]="sectionLabel(section) && !collapsed() ? headingId(section.id) : null"
            [attr.aria-label]="sectionLabel(section) && collapsed() ? sectionLabel(section) : null"
            class="m-0 flex list-none flex-col gap-0.5 p-0"
          >
            @for (item of section.items; track item.id) {
              <li>
                @if (item.children && item.children.length > 0) {
                  @if (collapsed()) {
                    <fast-tooltip [content]="item.label" placement="end">
                      <button
                        type="button"
                        data-slot="item"
                        [disabled]="item.disabled ?? false"
                        [attr.data-current]="groupHasCurrent(item) ? '' : null"
                        [attr.aria-current]="groupHasCurrent(item) ? 'true' : null"
                        (click)="expandRequest.emit()"
                        [attr.class]="cn(SIDENAV_ROW, 'justify-center px-0', globalSlots()?.item, slotClasses().item)"
                      >
                        @if (item.icon) {
                          <fast-icon [icon]="item.icon" className="size-4.5 shrink-0" />
                        }
                        <span class="sr-only">{{ item.label }}</span>
                      </button>
                    </fast-tooltip>
                  } @else {
                    <button
                      type="button"
                      data-slot="item"
                      [disabled]="item.disabled ?? false"
                      [attr.aria-expanded]="isGroupOpen(item.id)"
                      [attr.data-current]="groupHasCurrent(item) ? '' : null"
                      (click)="toggleGroup(item.id)"
                      [attr.class]="cn(SIDENAV_ROW, globalSlots()?.item, slotClasses().item)"
                    >
                      @if (item.icon) {
                        <fast-icon [icon]="item.icon" className="size-4.5 shrink-0" />
                      }
                      <span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
                      <fast-icon
                        [icon]="chevronDown"
                        [className]="
                          cn(
                            'size-4 shrink-0 text-fg-secondary transition-transform duration-200 ease-standard motion-reduce:transition-none',
                            isGroupOpen(item.id) && 'rotate-180'
                          )
                        "
                      />
                    </button>
                    @if (isGroupOpen(item.id)) {
                      <ul
                        data-slot="group"
                        [attr.class]="
                          cn(
                            'm-0 ms-5.5 mt-0.5 flex list-none flex-col gap-0.5 border-s border-line p-0 ps-2',
                            globalSlots()?.group,
                            slotClasses().group
                          )
                        "
                      >
                        @for (child of item.children; track child.id) {
                          <li>
                            @if (isLeafLink(child)) {
                              <a
                                data-slot="item"
                                [attr.href]="leafHref(child)"
                                [attr.aria-current]="isLeafActive(child) ? 'page' : null"
                                [attr.aria-disabled]="child.disabled ? 'true' : null"
                                (click)="selectLeaf(child, $event)"
                                [attr.class]="
                                  cn(SIDENAV_ROW, 'min-h-9 font-normal', globalSlots()?.item, slotClasses().item)
                                "
                              >
                                <span class="min-w-0 flex-1 truncate">{{ child.label }}</span>
                                @if (child.badge) {
                                  <span class="shrink-0 text-caption text-fg-secondary">{{ child.badge }}</span>
                                }
                              </a>
                            } @else {
                              <button
                                type="button"
                                data-slot="item"
                                [disabled]="child.disabled ?? false"
                                [attr.aria-current]="isLeafActive(child) ? 'page' : null"
                                (click)="selectLeaf(child)"
                                [attr.class]="
                                  cn(SIDENAV_ROW, 'min-h-9 font-normal', globalSlots()?.item, slotClasses().item)
                                "
                              >
                                <span class="min-w-0 flex-1 truncate">{{ child.label }}</span>
                                @if (child.badge) {
                                  <span class="shrink-0 text-caption text-fg-secondary">{{ child.badge }}</span>
                                }
                              </button>
                            }
                          </li>
                        }
                      </ul>
                    }
                  }
                } @else {
                  @if (collapsed()) {
                    <fast-tooltip [content]="item.label" placement="end">
                      @if (isLeafLink(item)) {
                        <a
                          data-slot="item"
                          [attr.href]="leafHref(item)"
                          [attr.aria-current]="isLeafActive(item) ? 'page' : null"
                          [attr.aria-disabled]="item.disabled ? 'true' : null"
                          (click)="selectLeaf(item, $event)"
                          [attr.class]="cn(SIDENAV_ROW, 'justify-center px-0', globalSlots()?.item, slotClasses().item)"
                        >
                          @if (item.icon) {
                            <fast-icon [icon]="item.icon" className="size-4.5 shrink-0" />
                          }
                          <span class="sr-only">{{ item.label }}</span>
                        </a>
                      } @else {
                        <button
                          type="button"
                          data-slot="item"
                          [disabled]="item.disabled ?? false"
                          [attr.aria-current]="isLeafActive(item) ? 'page' : null"
                          (click)="selectLeaf(item)"
                          [attr.class]="cn(SIDENAV_ROW, 'justify-center px-0', globalSlots()?.item, slotClasses().item)"
                        >
                          @if (item.icon) {
                            <fast-icon [icon]="item.icon" className="size-4.5 shrink-0" />
                          }
                          <span class="sr-only">{{ item.label }}</span>
                        </button>
                      }
                    </fast-tooltip>
                  } @else {
                    @if (isLeafLink(item)) {
                      <a
                        data-slot="item"
                        [attr.href]="leafHref(item)"
                        [attr.aria-current]="isLeafActive(item) ? 'page' : null"
                        [attr.aria-disabled]="item.disabled ? 'true' : null"
                        (click)="selectLeaf(item, $event)"
                        [attr.class]="cn(SIDENAV_ROW, globalSlots()?.item, slotClasses().item)"
                      >
                        @if (item.icon) {
                          <fast-icon [icon]="item.icon" className="size-4.5 shrink-0" />
                        }
                        <span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
                        @if (item.badge) {
                          <span class="shrink-0 text-caption text-fg-secondary">{{ item.badge }}</span>
                        }
                      </a>
                    } @else {
                      <button
                        type="button"
                        data-slot="item"
                        [disabled]="item.disabled ?? false"
                        [attr.aria-current]="isLeafActive(item) ? 'page' : null"
                        (click)="selectLeaf(item)"
                        [attr.class]="cn(SIDENAV_ROW, globalSlots()?.item, slotClasses().item)"
                      >
                        @if (item.icon) {
                          <fast-icon [icon]="item.icon" className="size-4.5 shrink-0" />
                        }
                        <span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
                        @if (item.badge) {
                          <span class="shrink-0 text-caption text-fg-secondary">{{ item.badge }}</span>
                        }
                      </button>
                    }
                  }
                }
              </li>
            }
          </ul>
        </div>
      }
    </nav>
  `,
})
export class FastSideNavComponent {
  private readonly theme = inject(FastUiThemeService);
  private readonly routerBridge = inject(FastRouterBridgeService);
  private readonly ids = inject(FastIdService);
  protected readonly cn = cn;
  protected readonly chevronDown = ChevronDown;
  protected readonly SIDENAV_ROW = SIDENAV_ROW;
  private readonly uid = this.ids.next("fast-sidenav");
  protected readonly globalSlots = computed(() => this.theme.defaults().slotClasses?.sideNav);

  readonly sections = input<readonly SideNavSection[]>([]);
  readonly activeId = model<string>("");
  readonly collapsed = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string>("Sidebar navigation", { alias: "aria-label" });
  /** Optional slot-level Tailwind class overrides (`root`, `section`, `sectionLabel`, `item`, `group`). */
  readonly slotClasses = input<Partial<Record<"root" | "section" | "sectionLabel" | "item" | "group", string>>>({});
  readonly className = input<string>("");

  readonly itemSelect = output<SideNavLeaf>();
  readonly expandRequest = output<void>();
  readonly navigate = output<void>();

  private readonly openGroups = signal<ReadonlySet<string>>(new Set());

  constructor() {
    effect(() => {
      this.routerBridge.navigationTick();
      const cur = this.activeId();
      const toOpen: string[] = [];
      for (const section of this.sections()) {
        for (const item of section.items) {
          if (item.children?.some((c) => (cur && c.id === cur) || this.isLeafRouteActive(c))) {
            toOpen.push(item.id);
          }
        }
      }
      if (toOpen.length > 0) {
        this.openGroups.update((prev) => {
          const next = new Set(prev);
          let changed = false;
          for (const id of toOpen) {
            if (!next.has(id)) {
              next.add(id);
              changed = true;
            }
          }
          return changed ? next : prev;
        });
      }
    });
  }

  protected isLeafLink(leaf: SideNavLeaf): boolean {
    return Boolean(leaf.href) || leaf.routerLink !== undefined;
  }

  protected leafHref(leaf: SideNavLeaf): string | null {
    if (leaf.disabled) return null;
    return this.routerBridge.resolveHref(leaf.routerLink, leaf.href, {
      queryParams: leaf.queryParams,
      fragment: leaf.fragment,
    });
  }

  protected isLeafRouteActive(leaf: SideNavLeaf): boolean {
    return this.routerBridge.isActive(leaf.routerLink, leaf.routerLinkActiveOptions, {
      queryParams: leaf.queryParams,
      fragment: leaf.fragment,
    });
  }

  protected isLeafActive(leaf: SideNavLeaf): boolean {
    const cur = this.activeId();
    if (cur && cur === leaf.id) return true;
    return this.isLeafRouteActive(leaf);
  }

  protected headingId(sectionId: string): string {
    return `${this.uid}-${sectionId}`;
  }

  protected sectionLabel(section: SideNavSection): string | undefined {
    return section.label;
  }

  protected groupHasCurrent(item: SideNavItem): boolean {
    return this.isLeafActive(item) || Boolean(item.children?.some((c) => this.isLeafActive(c)));
  }

  protected isGroupOpen(id: string): boolean {
    return this.openGroups().has(id);
  }

  protected toggleGroup(id: string): void {
    this.openGroups.update((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  protected selectLeaf(item: SideNavLeaf, event?: MouseEvent): void {
    if (item.disabled) {
      event?.preventDefault();
      return;
    }
    if (event && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0)) {
      return;
    }
    if (event && item.routerLink !== undefined) {
      this.routerBridge.handleClick(event, item.routerLink, {
        queryParams: item.queryParams,
        fragment: item.fragment,
      });
    }
    this.activeId.set(item.id);
    item.onSelect?.();
    this.itemSelect.emit(item);
    this.navigate.emit();
  }
}
