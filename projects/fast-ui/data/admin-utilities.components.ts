import { isPlatformBrowser } from "@angular/common";
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  model,
  output,
  PLATFORM_ID,
  signal,
  viewChild,
} from "@angular/core";
import {
  ɵIconArrowDown as ArrowDown,
  ɵIconArrowUp as ArrowUp,
  ɵIconGripVertical as GripVertical,
} from "@primecoderin/fast-ui-angular/core";
import { FastIconComponent, FastIdService, cn } from "@primecoderin/fast-ui-angular/core";

export interface ReorderItem {
  id: string;
  label: string;
  description?: string | undefined;
  disabled?: boolean | undefined;
}

export interface ReorderListLabels {
  moveUp: string;
  moveDown: string;
  movedAnnouncement: (label: string, position: number, total: number) => string;
}

export const ENGLISH_REORDER_LABELS: ReorderListLabels = {
  moveUp: "Move up",
  moveDown: "Move down",
  movedAnnouncement: (label, pos, total) => `${label} moved to position ${pos} of ${total}`,
};

/**
 * Drag-and-drop AND keyboard-accessible (`Alt+ArrowUp` / `Alt+ArrowDown` + move buttons) reorderable list
 * with `[(items)]` signal model and `aria-live="polite"` move announcements.
 */
@Component({
  selector: "fast-reorder-list",
  imports: [FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div [attr.class]="cn('flex flex-col gap-1.5', className())">
      <ul role="list" [attr.aria-label]="ariaLabel() ?? null" class="m-0 flex list-none flex-col gap-1.5 p-0">
        @for (item of items(); track item.id; let i = $index; let first = $first; let last = $last) {
          <li
            [attr.draggable]="!disabled() && !item.disabled"
            [attr.data-dragging]="draggingId() === item.id ? '' : null"
            [attr.data-drop-target]="overIndex() === i ? '' : null"
            tabindex="0"
            (dragstart)="onDragStart($event, item, i)"
            (dragover)="onDragOver($event, i)"
            (drop)="onDrop($event, i)"
            (dragend)="onDragEnd()"
            (keydown)="onKeydown($event, i)"
            [attr.class]="
              cn(
                'flex items-center justify-between gap-3 rounded-md border border-line bg-surface px-3 py-2.5 text-body-sm text-fg transition-colors outline-none focus-visible:ring-2 focus-visible:ring-focus',
                'data-dragging:opacity-50 data-drop-target:border-primary data-drop-target:bg-primary-pale',
                (disabled() || item.disabled) && 'cursor-not-allowed opacity-55'
              )
            "
          >
            <div class="flex min-w-0 items-center gap-2.5">
              <fast-icon
                [icon]="gripIcon"
                className="size-4 shrink-0 cursor-grab text-fg-tertiary active:cursor-grabbing"
              />
              <div class="min-w-0">
                <div class="truncate font-medium text-fg">{{ item.label }}</div>
                @if (item.description) {
                  <div class="truncate text-caption text-fg-secondary">{{ item.description }}</div>
                }
              </div>
            </div>

            <div class="flex shrink-0 items-center gap-1">
              <button
                type="button"
                [disabled]="disabled() || item.disabled || first"
                [attr.aria-label]="labels().moveUp + ': ' + item.label"
                (click)="move(i, i - 1)"
                class="inline-flex size-7 cursor-pointer items-center justify-center rounded-sm border border-line bg-surface text-fg-secondary transition-colors not-disabled:hover:border-primary not-disabled:hover:text-primary-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-35"
              >
                <fast-icon [icon]="upIcon" className="size-3.5" />
              </button>
              <button
                type="button"
                [disabled]="disabled() || item.disabled || last"
                [attr.aria-label]="labels().moveDown + ': ' + item.label"
                (click)="move(i, i + 1)"
                class="inline-flex size-7 cursor-pointer items-center justify-center rounded-sm border border-line bg-surface text-fg-secondary transition-colors not-disabled:hover:border-primary not-disabled:hover:text-primary-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-35"
              >
                <fast-icon [icon]="downIcon" className="size-3.5" />
              </button>
            </div>
          </li>
        }
      </ul>
      <span class="sr-only" aria-live="polite">{{ announcement() }}</span>
    </div>
  `,
})
export class FastReorderListComponent {
  protected readonly cn = cn;
  protected readonly gripIcon = GripVertical;
  protected readonly upIcon = ArrowUp;
  protected readonly downIcon = ArrowDown;

  readonly items = model<readonly ReorderItem[]>([]);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly labels = input<ReorderListLabels>(ENGLISH_REORDER_LABELS);
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  readonly reordered = output<readonly ReorderItem[]>();

  protected readonly draggingId = signal<string | null>(null);
  protected readonly overIndex = signal<number | null>(null);
  protected readonly announcement = signal("");
  private dragFromIndex: number | null = null;

  move(from: number, to: number): void {
    if (this.disabled()) return;
    const list = [...this.items()];
    if (from < 0 || from >= list.length || to < 0 || to >= list.length || from === to) return;
    if (list[from]?.disabled) return;
    const [moved] = list.splice(from, 1);
    if (!moved) return;
    list.splice(to, 0, moved);
    this.items.set(list);
    this.reordered.emit(list);
    this.announcement.set(this.labels().movedAnnouncement(moved.label, to + 1, list.length));
  }

  protected onDragStart(event: DragEvent, item: ReorderItem, index: number): void {
    if (this.disabled() || item.disabled) {
      event.preventDefault();
      return;
    }
    this.dragFromIndex = index;
    this.draggingId.set(item.id);
    event.dataTransfer?.setData("text/plain", item.id);
  }

  protected onDragOver(event: DragEvent, index: number): void {
    if (this.dragFromIndex === null) return;
    event.preventDefault();
    this.overIndex.set(index);
  }

  protected onDrop(event: DragEvent, toIndex: number): void {
    event.preventDefault();
    if (this.dragFromIndex !== null) {
      this.move(this.dragFromIndex, toIndex);
    }
    this.onDragEnd();
  }

  protected onDragEnd(): void {
    this.dragFromIndex = null;
    this.draggingId.set(null);
    this.overIndex.set(null);
  }

  protected onKeydown(event: KeyboardEvent, index: number): void {
    if (!event.altKey || this.disabled() || this.items()[index]?.disabled) return;
    if (event.key === "ArrowUp") {
      event.preventDefault();
      this.move(index, index - 1);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      this.move(index, index + 1);
    }
  }
}

/**
 * SSR-safe, CSP-friendly tiled SVG diagonal watermark overlay wrapping projected confidential content
 * (`pointer-events-none`, `aria-hidden="true"`, zero inline scripts or `data:` URLs).
 */
@Component({
  selector: "fast-watermark",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div [attr.class]="cn('relative overflow-hidden', className())">
      <ng-content />
      <svg
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 size-full text-fg select-none"
        [style.opacity]="opacity()"
      >
        <defs>
          <pattern
            [attr.id]="patternId"
            patternUnits="userSpaceOnUse"
            [attr.width]="tileWidth()"
            [attr.height]="tileHeight()"
            [attr.patternTransform]="'rotate(' + rotate() + ')'"
          >
            <text
              x="16"
              [attr.y]="fontSize() + 16"
              fill="currentColor"
              [attr.font-size]="fontSize()"
              font-weight="600"
              font-family="var(--fast-font-family)"
            >
              {{ text() }}
            </text>
            @if (subtext()) {
              <text
                x="16"
                [attr.y]="fontSize() * 2 + 22"
                fill="currentColor"
                [attr.font-size]="Math.max(10, fontSize() - 2)"
                font-family="var(--fast-font-family)"
              >
                {{ subtext() }}
              </text>
            }
          </pattern>
        </defs>
        <rect width="100%" height="100%" [attr.fill]="'url(#' + patternId + ')'" />
      </svg>
    </div>
  `,
})
export class FastWatermarkComponent {
  private readonly ids = inject(FastIdService);
  protected readonly cn = cn;
  protected readonly Math = Math;
  protected readonly patternId = this.ids.next("fast-wm");

  readonly text = input.required<string>();
  readonly subtext = input<string | undefined>(undefined);
  readonly rotate = input<number>(-22);
  readonly opacity = input<number>(0.1);
  readonly gap = input<number>(140);
  readonly fontSize = input<number>(14);
  readonly className = input<string>("");

  protected readonly tileWidth = computed(() =>
    Math.max(120, this.gap() + this.text().length * (this.fontSize() * 0.6)),
  );
  protected readonly tileHeight = computed(() => Math.max(80, this.gap()));
}

/**
 * Sticky container that observes when its content enters the affixed state via `IntersectionObserver`
 * (SSR-safe, zero scroll-event jank) and emits `(affixedChange)`.
 */
@Component({
  selector: "fast-affix",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div #sentinelTop aria-hidden="true" class="h-px w-full"></div>
    <div
      [attr.data-affixed]="affixed() ? '' : null"
      [style.top.px]="offsetBottom() === undefined ? offsetTop() : null"
      [style.bottom.px]="offsetBottom() ?? null"
      [attr.class]="cn('sticky z-(--fast-z-sticky)', className())"
    >
      <ng-content />
    </div>
    <div #sentinelBottom aria-hidden="true" class="h-px w-full"></div>
  `,
})
export class FastAffixComponent {
  private readonly platformId = inject(PLATFORM_ID);
  protected readonly cn = cn;

  private readonly sentinelTop = viewChild<ElementRef<HTMLDivElement>>("sentinelTop");
  private readonly sentinelBottom = viewChild<ElementRef<HTMLDivElement>>("sentinelBottom");

  readonly offsetTop = input<number>(0);
  readonly offsetBottom = input<number | undefined>(undefined);
  readonly className = input<string>("");

  readonly affixed = signal(false);
  readonly affixedChange = output<boolean>();

  constructor() {
    effect((onCleanup) => {
      if (!isPlatformBrowser(this.platformId) || typeof IntersectionObserver === "undefined") return;
      const bottom = this.offsetBottom();
      const isBottom = bottom !== undefined;
      const el = isBottom ? this.sentinelBottom()?.nativeElement : this.sentinelTop()?.nativeElement;
      if (!el) return;
      const top = this.offsetTop();
      const rootMargin = isBottom ? `0px 0px -${bottom}px 0px` : `-${top}px 0px 0px 0px`;
      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[entries.length - 1];
          if (!entry) return;
          const next = isBottom
            ? !entry.isIntersecting && entry.boundingClientRect.bottom >= window.innerHeight - bottom
            : !entry.isIntersecting && entry.boundingClientRect.top <= top;
          if (next !== this.affixed()) {
            this.affixed.set(next);
            this.affixedChange.emit(next);
          }
        },
        { rootMargin, threshold: 0 },
      );
      observer.observe(el);
      onCleanup(() => observer.disconnect());
    });
  }
}

/**
 * Floating accessible back-to-top button appearing once vertical scroll passes `visibilityHeight`,
 * respecting `prefers-reduced-motion` and logical RTL corner anchoring.
 */
@Component({
  selector: "fast-back-to-top",
  imports: [FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (visible() || alwaysVisible()) {
      <button type="button" [attr.aria-label]="label()" (click)="scrollToTop()" [attr.class]="buttonClass()">
        <fast-icon [icon]="upIcon" className="size-4.5" />
        @if (showLabel()) {
          <span class="text-caption font-semibold">{{ label() }}</span>
        }
      </button>
    }
  `,
})
export class FastBackToTopComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly upIcon = ArrowUp;

  readonly visibilityHeight = input<number>(300);
  readonly label = input<string>("Back to top");
  readonly showLabel = input(false, { transform: booleanAttribute });
  readonly alwaysVisible = input(false, { transform: booleanAttribute });
  readonly position = input<"bottom-end" | "bottom-start" | "static">("bottom-end");
  readonly className = input<string>("");

  protected readonly visible = signal(false);

  protected readonly buttonClass = computed(() =>
    cn(
      "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-pill border border-line bg-surface text-fg shadow-md transition-colors hover:border-primary hover:text-primary-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page focus-visible:outline-none",
      this.showLabel() ? "h-10 px-4" : "size-11",
      this.position() === "bottom-end" && "fixed inset-e-6 bottom-6 z-(--fast-z-sticky)",
      this.position() === "bottom-start" && "fixed inset-s-6 bottom-6 z-(--fast-z-sticky)",
      this.className(),
    ),
  );

  constructor() {
    effect((onCleanup) => {
      if (!isPlatformBrowser(this.platformId) || typeof window === "undefined") return;
      const threshold = this.visibilityHeight();
      const update = () => this.visible.set(window.scrollY >= threshold);
      update();
      window.addEventListener("scroll", update, { passive: true });
      onCleanup(() => window.removeEventListener("scroll", update));
    });
  }

  /** Scrolls the page smoothly back to the top (instant when `prefers-reduced-motion` is enabled). */
  scrollToTop(): void {
    if (!isPlatformBrowser(this.platformId) || typeof window === "undefined") return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  }
}
