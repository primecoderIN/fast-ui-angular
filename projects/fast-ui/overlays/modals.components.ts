import { A11yModule } from "@angular/cdk/a11y";
import { DOCUMENT, isPlatformBrowser } from "@angular/common";
import {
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
  untracked,
  viewChild,
  booleanAttribute,
} from "@angular/core";
import {
  ɵIconSearch as Search,
  ɵIconX as X,
  FastButtonComponent,
  FastIconComponent,
  FastIconTileComponent,
  FastIdService,
  FastKbdComponent,
  FastOverlayStackService,
  FastUiThemeService,
  acquireScrollLock,
  cn,
  findFirstField,
  focusSoon,
  restoreFocus,
  type FastIconName,
  type FastIconNode,
} from "@primecoderin/fast-ui-angular/core";

export type DrawerSide = "end" | "start" | "top" | "bottom";
export type DrawerPadding = "none" | "medium" | "default" | "large";

export interface CommandItem {
  id: string;
  label: string;
  keywords?: readonly string[] | undefined;
  shortcut?: string | undefined;
  icon?: FastIconNode | FastIconName | undefined;
  disabled?: boolean | undefined;
  onSelect: () => void;
}

export interface CommandGroup {
  id: string;
  label?: string | undefined;
  items: readonly CommandItem[];
}

export interface CommandPaletteLabels {
  title: string;
  placeholder: string;
  noResults: string;
}

export interface TourStep {
  id: string;
  title: string;
  description: string;
  targetSelector?: string | undefined;
  target?: (() => HTMLElement | null) | undefined;
}

export interface TourLabels {
  previous: string;
  next: string;
  finish: string;
  skip: string;
  close?: string | undefined;
  progress?: ((step: number, total: number) => string) | undefined;
}

/**
 * Accessible modal dialog with CDK focus trap, first-field initial focus, body scroll lock,
 * opener focus restoration, document Escape handling, `alertdialog` dismissal guard, and ARIA title/description wiring.
 */
@Component({
  selector: "fast-dialog",
  imports: [A11yModule, FastIconComponent, FastIconTileComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (open()) {
      <div
        data-slot="backdrop"
        [style.z-index]="stackZIndex()"
        [attr.class]="
          cn(
            'fixed inset-0 z-1100 flex items-center justify-center bg-overlay px-4.5 py-8 backdrop-blur-[5px]',
            globalSlots()?.backdrop,
            slotClasses().backdrop
          )
        "
        (click)="onBackdropClick($event)"
      >
        <div
          #dialogEl
          cdkTrapFocus
          tabindex="-1"
          data-slot="panel"
          [attr.role]="modalType() === 'alert' ? 'alertdialog' : 'dialog'"
          aria-modal="true"
          [attr.aria-labelledby]="titleId"
          [attr.aria-describedby]="description() ? descId : null"
          [attr.class]="dialogClass()"
          (click)="$event.stopPropagation()"
        >
          <div
            data-slot="header"
            [attr.class]="
              cn(
                'flex min-h-20 items-center justify-between gap-3.5 border-b border-line px-6.5 py-5',
                globalSlots()?.header,
                slotClasses().header
              )
            "
          >
            <div class="flex min-w-0 items-center gap-3.5">
              @if (icon()) {
                <fast-icon-tile [icon]="icon()" tone="brand" size="large" />
              }
              <div class="min-w-0">
                @if (eyebrow()) {
                  <div class="text-caption font-semibold tracking-[0.08em] text-primary-text uppercase">
                    {{ eyebrow() }}
                  </div>
                }
                <h2 [attr.id]="titleId" class="m-0 text-dialog-title text-fg">{{ title() }}</h2>
                @if (description()) {
                  <p [attr.id]="descId" class="m-0 mt-0.5 text-caption text-fg-secondary">{{ description() }}</p>
                }
              </div>
            </div>
            @if (closeLabel() && modalType() !== "alert") {
              <button
                type="button"
                [attr.aria-label]="closeLabel()"
                (click)="close()"
                class="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md text-fg-tertiary transition-colors hover:bg-subtle hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-none"
              >
                <fast-icon [icon]="closeIcon" className="size-4.5" />
              </button>
            }
          </div>
          <div
            data-slot="body"
            [attr.class]="
              cn('min-h-0 flex-1 overflow-y-auto px-7 pt-6 pb-7 text-body', globalSlots()?.body, slotClasses().body)
            "
          >
            <ng-content />
          </div>
          <div
            data-slot="footer"
            [attr.class]="
              cn(
                'flex items-center justify-end gap-2 border-t border-line bg-faint px-6.5 py-4 empty:hidden',
                globalSlots()?.footer,
                slotClasses().footer
              )
            "
          >
            <ng-content select="[slot=actions]" />
          </div>
        </div>
      </div>
    }
  `,
})
export class FastDialogComponent {
  private readonly doc = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly theme = inject(FastUiThemeService);
  private readonly ids = inject(FastIdService);
  private readonly overlayStack = inject(FastOverlayStackService);
  protected readonly cn = cn;
  protected readonly closeIcon = X;
  private readonly overlayId = this.ids.next("fast-dlg");
  protected readonly titleId = `${this.overlayId}-t`;
  protected readonly descId = `${this.overlayId}-d`;

  private readonly dialogEl = viewChild<ElementRef<HTMLDivElement>>("dialogEl");
  private openerEl: HTMLElement | null = null;

  readonly open = model<boolean>(false);
  readonly title = input.required<string>();
  readonly eyebrow = input<string | undefined>(undefined);
  readonly description = input<string | undefined>(undefined);
  readonly icon = input<FastIconNode | FastIconName | null | undefined>(null);
  readonly closeLabel = input<string | undefined>("Close dialog");
  readonly modalType = input<"modal" | "alert">("modal");
  readonly size = input<"narrow" | "default" | "wide">("default");
  /** Optional slot-level Tailwind class overrides (`backdrop`, `panel`, `header`, `body`, `footer`). */
  readonly slotClasses = input<Partial<Record<"backdrop" | "panel" | "header" | "body" | "footer", string>>>({});
  readonly className = input<string>("");

  protected readonly globalSlots = computed(() => this.theme.defaults().slotClasses?.dialog);
  protected readonly stackZIndex = computed(() => this.overlayStack.zIndexOf(this.overlayId, 1100));

  protected readonly dialogClass = computed(() =>
    cn(
      "fast-popup-enter box-border flex max-h-[min(940px,calc(100dvh-40px))] w-full flex-col overflow-hidden rounded-xl border border-line-strong bg-surface text-fg shadow-modal outline-none",
      this.size() === "narrow" ? "max-w-120" : this.size() === "wide" ? "max-w-235" : "max-w-200",
      this.globalSlots()?.panel,
      this.slotClasses().panel,
      this.className(),
    ),
  );

  constructor() {
    effect((onCleanup) => {
      if (!this.open() || !isPlatformBrowser(this.platformId)) return;
      untracked(() => this.overlayStack.push(this.overlayId));
      this.openerEl = this.doc.activeElement as HTMLElement | null;
      const release = acquireScrollLock(this.doc);

      focusSoon(() => {
        const dlg = this.dialogEl()?.nativeElement;
        if (!dlg) return null;
        return (
          findFirstField(dlg) ??
          dlg.querySelector<HTMLElement>("button, [href], [tabindex]:not([tabindex='-1'])") ??
          dlg
        );
      });

      const onKeyDown = (event: KeyboardEvent) => {
        if (
          event.key === "Escape" &&
          !event.defaultPrevented &&
          this.modalType() !== "alert" &&
          this.overlayStack.isTop(this.overlayId)
        ) {
          event.preventDefault();
          this.close();
        }
      };
      this.doc.addEventListener("keydown", onKeyDown);

      onCleanup(() => {
        this.doc.removeEventListener("keydown", onKeyDown);
        release();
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
    if (this.modalType() !== "alert" && event.target === event.currentTarget) this.close();
  }
}

/**
 * Sliding side/edge sheet drawer with CDK focus trap, first-field initial focus, body scroll lock,
 * opener focus restoration, `hideTitle` navigation mode, optional pointer/keyboard edge resizing,
 * stacked overlay Escape handling, and correct inner-edge borders for all 4 sides.
 */
@Component({
  selector: "fast-drawer",
  imports: [A11yModule, FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (open()) {
      <div
        data-slot="backdrop"
        [style.z-index]="stackZIndex()"
        [attr.class]="backdropClass()"
        (click)="onBackdropClick($event)"
      >
        <div
          #panelEl
          cdkTrapFocus
          tabindex="-1"
          data-slot="panel"
          role="dialog"
          aria-modal="true"
          [attr.aria-labelledby]="titleId"
          [attr.aria-describedby]="!hideTitle() && description() ? descId : null"
          [attr.data-resizing]="resizing() ? '' : null"
          [style.width.px]="isHorizontal() ? customSize() : null"
          [style.height.px]="!isHorizontal() ? customSize() : null"
          [attr.class]="panelClass()"
          (click)="$event.stopPropagation()"
        >
          @if (resizable()) {
            <div
              role="separator"
              tabindex="0"
              data-slot="resize-handle"
              [attr.aria-label]="resizeLabel()"
              [attr.aria-orientation]="isHorizontal() ? 'vertical' : 'horizontal'"
              [attr.aria-valuemin]="minSize()"
              [attr.aria-valuemax]="maxSize()"
              [attr.aria-valuenow]="currentSizeValue()"
              (pointerdown)="onResizeStart($event)"
              (keydown)="onResizeKeydown($event)"
              [attr.class]="resizeHandleClass()"
            ></div>
          }
          @if (hideTitle()) {
            <h2 [attr.id]="titleId" class="sr-only">{{ title() }}</h2>
          } @else {
            <div
              data-slot="header"
              [attr.class]="
                cn(
                  'flex min-h-14.5 items-center justify-between gap-3 border-b border-line px-4.5 py-3.5',
                  globalSlots()?.header,
                  slotClasses().header
                )
              "
            >
              <div class="flex min-w-0 items-center gap-2.5">
                @if (icon()) {
                  <fast-icon [icon]="icon()" className="size-4.5 shrink-0 text-primary-active" />
                }
                <div class="min-w-0">
                  <h2 [attr.id]="titleId" class="m-0 text-body-lg font-semibold text-fg">{{ title() }}</h2>
                  @if (description()) {
                    <p [attr.id]="descId" class="m-0 mt-0.5 text-caption text-fg-secondary">{{ description() }}</p>
                  }
                </div>
              </div>
              @if (closeLabel()) {
                <button
                  type="button"
                  [attr.aria-label]="closeLabel()"
                  (click)="close()"
                  class="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-fg-tertiary transition-colors hover:bg-subtle hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
                >
                  <fast-icon [icon]="closeIcon" className="size-4.5" />
                </button>
              }
            </div>
          }
          <div data-slot="body" [attr.class]="bodyClass()">
            <ng-content />
          </div>
          <div
            data-slot="footer"
            [attr.class]="
              cn(
                'flex items-center justify-end gap-2 border-t border-line bg-faint px-5 py-3.5 empty:hidden',
                globalSlots()?.footer,
                slotClasses().footer
              )
            "
          >
            <ng-content select="[slot=actions]" />
          </div>
        </div>
      </div>
    }
  `,
})
export class FastDrawerComponent {
  private readonly doc = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly theme = inject(FastUiThemeService);
  private readonly ids = inject(FastIdService);
  private readonly overlayStack = inject(FastOverlayStackService);
  protected readonly cn = cn;
  protected readonly closeIcon = X;
  private readonly overlayId = this.ids.next("fast-drw");
  protected readonly titleId = `${this.overlayId}-t`;
  protected readonly descId = `${this.overlayId}-d`;

  private readonly panelEl = viewChild<ElementRef<HTMLDivElement>>("panelEl");
  private openerEl: HTMLElement | null = null;
  private stopDrag: (() => void) | null = null;

  protected readonly customSize = signal<number | null>(null);
  protected readonly resizing = signal(false);

  readonly open = model<boolean>(false);
  readonly title = input.required<string>();
  readonly hideTitle = input(false, { transform: booleanAttribute });
  readonly description = input<string | undefined>(undefined);
  readonly icon = input<FastIconNode | FastIconName | null | undefined>(null);
  readonly side = input<DrawerSide>("end");
  readonly size = input<"narrow" | "default" | "wide">("default");
  readonly padding = input<DrawerPadding>("default");
  readonly closeLabel = input<string | undefined>("Close drawer");
  /** Enables pointer & keyboard edge resizing along the drawer's inner border. */
  readonly resizable = input(false, { transform: booleanAttribute });
  /** Minimum drawer width/height in pixels when `resizable` is enabled. */
  readonly minSize = input<number>(240);
  /** Maximum drawer width/height in pixels when `resizable` is enabled. */
  readonly maxSize = input<number>(960);
  /** Accessible label for the edge resize separator handle. */
  readonly resizeLabel = input<string>("Resize drawer");
  /** Optional slot-level Tailwind class overrides (`backdrop`, `panel`, `header`, `body`, `footer`). */
  readonly slotClasses = input<Partial<Record<"backdrop" | "panel" | "header" | "body" | "footer", string>>>({});
  readonly className = input<string>("");

  /** Emits the new clamped pixel dimension whenever the user resizes the drawer. */
  readonly resized = output<number>();

  protected readonly globalSlots = computed(() => this.theme.defaults().slotClasses?.drawer);
  protected readonly stackZIndex = computed(() => this.overlayStack.zIndexOf(this.overlayId, 1100));
  protected readonly isHorizontal = computed(() => this.side() === "start" || this.side() === "end");

  protected readonly currentSizeValue = computed(() => {
    const manual = this.customSize();
    if (manual !== null) return Math.round(manual);
    const defaultPx = this.size() === "narrow" ? 320 : this.size() === "wide" ? 640 : 448;
    return Math.min(this.maxSize(), Math.max(this.minSize(), defaultPx));
  });

  protected readonly backdropClass = computed(() =>
    cn(
      "fixed inset-0 z-1100 flex bg-scrim backdrop-blur-[2px]",
      this.side() === "end"
        ? "justify-end"
        : this.side() === "start"
          ? "justify-start"
          : this.side() === "top"
            ? "items-start"
            : "items-end",
      this.globalSlots()?.backdrop,
      this.slotClasses().backdrop,
    ),
  );

  protected readonly panelClass = computed(() => {
    const s = this.side();
    const horizontal = s === "start" || s === "end";
    const borderEdge = s === "start" ? "border-e" : s === "end" ? "border-s" : s === "top" ? "border-b" : "border-t";
    const width =
      this.customSize() !== null
        ? "max-w-[95vw]"
        : this.size() === "narrow"
          ? "max-w-80"
          : this.size() === "wide"
            ? "max-w-160"
            : "max-w-md";
    return cn(
      "fast-popup-enter relative flex flex-col border-line bg-surface text-fg shadow-lg outline-none",
      borderEdge,
      horizontal
        ? cn("h-full w-[min(100%,85vw)]", width)
        : this.customSize() !== null
          ? "max-h-[95dvh] w-full"
          : "max-h-[80dvh] w-full",
      this.globalSlots()?.panel,
      this.slotClasses().panel,
      this.className(),
    );
  });

  protected readonly resizeHandleClass = computed(() => {
    const s = this.side();
    const pos =
      s === "end"
        ? "inset-y-0 inset-s-0 w-2 cursor-ew-resize"
        : s === "start"
          ? "inset-y-0 inset-e-0 w-2 cursor-ew-resize"
          : s === "top"
            ? "inset-x-0 bottom-0 h-2 cursor-ns-resize"
            : "inset-x-0 top-0 h-2 cursor-ns-resize";
    return cn(
      "absolute z-10 touch-none transition-colors select-none hover:bg-primary/25 focus-visible:bg-primary/40 focus-visible:outline-none",
      pos,
    );
  });

  protected readonly bodyClass = computed(() =>
    cn(
      "min-h-0 flex-1 overflow-y-auto",
      this.padding() === "none" ? "p-0" : this.padding() === "large" ? "p-6" : "p-5",
      this.globalSlots()?.body,
      this.slotClasses().body,
    ),
  );

  constructor() {
    this.destroyRef.onDestroy(() => this.stopDrag?.());

    effect((onCleanup) => {
      if (!this.open() || !isPlatformBrowser(this.platformId)) return;
      untracked(() => this.overlayStack.push(this.overlayId));
      this.openerEl = this.doc.activeElement as HTMLElement | null;
      const release = acquireScrollLock(this.doc);

      focusSoon(() => {
        const panel = this.panelEl()?.nativeElement;
        if (!panel) return null;
        return (
          findFirstField(panel) ??
          panel.querySelector<HTMLElement>("button, [href], [tabindex]:not([tabindex='-1'])") ??
          panel
        );
      });

      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape" && !event.defaultPrevented && this.overlayStack.isTop(this.overlayId)) {
          event.preventDefault();
          this.close();
        }
      };
      this.doc.addEventListener("keydown", onKeyDown);

      onCleanup(() => {
        this.stopDrag?.();
        this.doc.removeEventListener("keydown", onKeyDown);
        release();
        untracked(() => this.overlayStack.remove(this.overlayId));
        if (this.openerEl) {
          const prev = this.openerEl;
          this.openerEl = null;
          restoreFocus(prev);
        }
      });
    });
  }

  private clampSize(px: number): number {
    return Math.round(Math.min(this.maxSize(), Math.max(this.minSize(), px)));
  }

  protected onResizeStart(event: PointerEvent): void {
    if (!this.resizable() || !isPlatformBrowser(this.platformId)) return;
    const panel = this.panelEl()?.nativeElement;
    if (!panel) return;
    event.preventDefault();
    const rect = panel.getBoundingClientRect();
    const startDim = this.isHorizontal()
      ? rect.width || this.currentSizeValue()
      : rect.height || this.currentSizeValue();
    const startX = event.clientX;
    const startY = event.clientY;
    const side = this.side();
    const isRtl = this.doc.documentElement.dir === "rtl";

    this.resizing.set(true);
    const onMove = (e: PointerEvent) => {
      let delta = 0;
      if (side === "end") delta = isRtl ? e.clientX - startX : startX - e.clientX;
      else if (side === "start") delta = isRtl ? startX - e.clientX : e.clientX - startX;
      else if (side === "bottom") delta = startY - e.clientY;
      else delta = e.clientY - startY;
      const next = this.clampSize(startDim + delta);
      this.customSize.set(next);
      this.resized.emit(next);
    };
    const cleanup = () => {
      this.resizing.set(false);
      this.doc.removeEventListener("pointermove", onMove);
      this.doc.removeEventListener("pointerup", cleanup);
      this.doc.removeEventListener("pointercancel", cleanup);
      this.stopDrag = null;
    };
    this.stopDrag?.();
    this.stopDrag = cleanup;
    this.doc.addEventListener("pointermove", onMove);
    this.doc.addEventListener("pointerup", cleanup);
    this.doc.addEventListener("pointercancel", cleanup);
  }

  protected onResizeKeydown(event: KeyboardEvent): void {
    if (!this.resizable()) return;
    const step = event.shiftKey ? 48 : 16;
    const current = this.currentSizeValue();
    const side = this.side();
    const isRtl = isPlatformBrowser(this.platformId) && this.doc.documentElement.dir === "rtl";
    let next: number | null = null;

    if (event.key === "Home") next = this.minSize();
    else if (event.key === "End") next = this.maxSize();
    else if (side === "end" && event.key === "ArrowLeft") next = current + (isRtl ? -step : step);
    else if (side === "end" && event.key === "ArrowRight") next = current + (isRtl ? step : -step);
    else if (side === "start" && event.key === "ArrowRight") next = current + (isRtl ? -step : step);
    else if (side === "start" && event.key === "ArrowLeft") next = current + (isRtl ? step : -step);
    else if (side === "bottom" && event.key === "ArrowUp") next = current + step;
    else if (side === "bottom" && event.key === "ArrowDown") next = current - step;
    else if (side === "top" && event.key === "ArrowDown") next = current + step;
    else if (side === "top" && event.key === "ArrowUp") next = current - step;

    if (next !== null) {
      event.preventDefault();
      const clamped = this.clampSize(next);
      this.customSize.set(clamped);
      this.resized.emit(clamped);
    }
  }

  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.close();
  }

  protected close(): void {
    this.open.set(false);
    if (this.openerEl) {
      const prev = this.openerEl;
      this.openerEl = null;
      restoreFocus(prev);
    }
  }
}

/**
 * Keyboard-navigable search-and-run command palette dialog (`Ctrl/Cmd + K`) with full WAI-ARIA combobox semantics,
 * duplicate-ID-safe index tracking, `Home`/`End`, `<fast-kbd>` shortcuts, query reset on close, and focus restoration.
 */
@Component({
  selector: "fast-command-palette",
  imports: [A11yModule, FastIconComponent, FastKbdComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (open()) {
      <div
        data-slot="backdrop"
        [style.z-index]="stackZIndex()"
        class="fixed inset-0 z-1100 flex items-start justify-center bg-scrim p-4 pt-[12vh] backdrop-blur-[2px]"
        (click)="close()"
      >
        <div
          cdkTrapFocus
          role="dialog"
          aria-modal="true"
          [attr.aria-label]="labels().title"
          [attr.class]="
            cn(
              'fast-popup-enter flex max-h-[min(30rem,76vh)] w-[min(36rem,92vw)] flex-col overflow-hidden rounded-lg border border-line bg-surface text-fg shadow-modal outline-none',
              className()
            )
          "
          (click)="$event.stopPropagation()"
        >
          <div class="flex h-12 items-center gap-2.5 border-b border-line px-4">
            <fast-icon [icon]="searchIcon" className="size-4.5 text-fg-tertiary" />
            <input
              #searchInput
              type="text"
              role="combobox"
              autocomplete="off"
              spellcheck="false"
              [attr.aria-expanded]="flatEntries().length > 0"
              [attr.aria-controls]="listboxId"
              aria-autocomplete="list"
              [attr.aria-activedescendant]="activeEntryId()"
              [attr.placeholder]="labels().placeholder"
              [attr.aria-label]="labels().placeholder"
              [value]="query()"
              (input)="onQuery($event)"
              (keydown)="onKeydown($event)"
              class="min-w-0 flex-1 border-0 bg-transparent text-body text-fg outline-none placeholder:text-fg-tertiary"
            />
          </div>

          @if (indexedGroups().length === 0) {
            <div role="status" class="p-6 text-center text-body-sm text-fg-secondary">{{ labels().noResults }}</div>
          } @else {
            <div
              [attr.id]="listboxId"
              role="listbox"
              [attr.aria-label]="labels().title"
              class="min-h-0 flex-1 overflow-y-auto p-2"
            >
              @for (group of indexedGroups(); track group.id; let gIdx = $index) {
                <div
                  role="group"
                  [attr.aria-labelledby]="group.label ? groupLabelId(gIdx) : null"
                  class="mb-2 last:mb-0"
                >
                  @if (group.label) {
                    <div
                      [attr.id]="groupLabelId(gIdx)"
                      class="px-2.5 py-1 text-caption font-semibold text-fg-secondary"
                    >
                      {{ group.label }}
                    </div>
                  }
                  @for (entry of group.entries; track entry.flatIndex) {
                    <button
                      type="button"
                      role="option"
                      tabindex="-1"
                      [attr.id]="optionId(entry.flatIndex)"
                      [attr.aria-selected]="activeIndex() === entry.flatIndex"
                      [attr.aria-disabled]="entry.item.disabled ? 'true' : null"
                      [attr.data-highlighted]="activeIndex() === entry.flatIndex ? '' : null"
                      [attr.data-disabled]="entry.item.disabled ? '' : null"
                      (mousedown)="$event.preventDefault()"
                      (mouseenter)="!entry.item.disabled && activeIndex.set(entry.flatIndex)"
                      (click)="runItem(entry.item)"
                      class="flex w-full cursor-pointer items-center justify-between gap-2 rounded-sm px-2.5 py-2 text-start text-body-sm text-fg-body outline-none data-disabled:cursor-not-allowed data-disabled:text-fg-disabled data-highlighted:bg-primary-light data-highlighted:text-primary-text"
                    >
                      <span class="flex min-w-0 items-center gap-2">
                        @if (entry.item.icon) {
                          <fast-icon [icon]="entry.item.icon" className="size-4 shrink-0" />
                        }
                        <span class="truncate">{{ entry.item.label }}</span>
                      </span>
                      @if (entry.item.shortcut) {
                        <fast-kbd>{{ entry.item.shortcut }}</fast-kbd>
                      }
                    </button>
                  }
                </div>
              }
            </div>
          }
        </div>
      </div>
    }
  `,
})
export class FastCommandPaletteComponent {
  private readonly doc = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly ids = inject(FastIdService);
  private readonly overlayStack = inject(FastOverlayStackService);
  protected readonly cn = cn;
  protected readonly searchIcon = Search;
  private readonly overlayId = this.ids.next("fast-cmd");
  protected readonly listboxId = `${this.overlayId}-lb`;
  protected readonly stackZIndex = computed(() => this.overlayStack.zIndexOf(this.overlayId, 1100));

  private readonly searchInput = viewChild<ElementRef<HTMLInputElement>>("searchInput");
  private openerEl: HTMLElement | null = null;

  protected readonly query = signal("");
  protected readonly activeIndex = signal<number>(0);

  readonly open = model<boolean>(false);
  readonly groups = input<readonly CommandGroup[]>([]);
  readonly labels = input<CommandPaletteLabels>({
    title: "Command palette",
    placeholder: "Type a command or search...",
    noResults: "No matching commands",
  });
  readonly className = input<string>("");

  protected readonly indexedGroups = computed(() => {
    const words = this.query().toLowerCase().split(/\s+/).filter(Boolean);
    let idx = 0;
    const out: { id: string; label?: string | undefined; entries: { item: CommandItem; flatIndex: number }[] }[] = [];
    for (const g of this.groups()) {
      const matched = g.items.filter((item) => {
        if (words.length === 0) return true;
        const hay = [item.label, ...(item.keywords ?? [])].join(" ").toLowerCase();
        return words.every((w) => hay.includes(w));
      });
      if (matched.length > 0) {
        out.push({
          id: g.id,
          label: g.label,
          entries: matched.map((item) => ({ item, flatIndex: idx++ })),
        });
      }
    }
    return out;
  });

  protected readonly flatEntries = computed(() => this.indexedGroups().flatMap((g) => g.entries));

  protected readonly activeEntryId = computed(() => {
    const idx = this.activeIndex();
    const entry = this.flatEntries()[idx];
    return entry && !entry.item.disabled ? this.optionId(idx) : null;
  });

  constructor() {
    effect((onCleanup) => {
      if (!this.open() || !isPlatformBrowser(this.platformId)) return;
      untracked(() => this.overlayStack.push(this.overlayId));
      this.openerEl = this.doc.activeElement as HTMLElement | null;
      untracked(() => {
        this.query.set("");
        const first = this.flatEntries().findIndex((e) => !e.item.disabled);
        this.activeIndex.set(first === -1 ? 0 : first);
      });
      const release = acquireScrollLock(this.doc);
      focusSoon(() => this.searchInput()?.nativeElement);

      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape" && !event.defaultPrevented && this.overlayStack.isTop(this.overlayId)) {
          event.preventDefault();
          this.close();
        }
      };
      this.doc.addEventListener("keydown", onKeyDown);

      onCleanup(() => {
        this.doc.removeEventListener("keydown", onKeyDown);
        release();
        untracked(() => this.overlayStack.remove(this.overlayId));
        if (this.openerEl) {
          const prev = this.openerEl;
          this.openerEl = null;
          restoreFocus(prev);
        }
      });
    });

    effect(() => {
      if (!this.open()) return;
      const entries = this.flatEntries();
      const idx = untracked(() => this.activeIndex());
      if (entries.length === 0) {
        if (idx !== 0) this.activeIndex.set(0);
      } else if (idx < 0 || idx >= entries.length || entries[idx]?.item.disabled) {
        const first = entries.findIndex((e) => !e.item.disabled);
        this.activeIndex.set(first === -1 ? 0 : first);
      }
    });

    effect(() => {
      if (!this.open() || !isPlatformBrowser(this.platformId)) return;
      const activeId = this.activeEntryId();
      if (!activeId) return;
      this.doc.getElementById(activeId)?.scrollIntoView?.({ block: "nearest" });
    });
  }

  protected groupLabelId(gIdx: number): string {
    return `${this.listboxId}-g-${gIdx}`;
  }

  protected optionId(flatIndex: number): string {
    return `${this.listboxId}-o-${flatIndex}`;
  }

  protected onQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    const first = this.flatEntries().findIndex((e) => !e.item.disabled);
    this.activeIndex.set(first === -1 ? 0 : first);
  }

  protected onKeydown(event: KeyboardEvent): void {
    const entries = this.flatEntries();
    if (event.key === "Escape") {
      event.preventDefault();
      this.close();
      return;
    }
    if (entries.length === 0) return;

    const move = (delta: 1 | -1) => {
      const start = this.activeIndex();
      for (let step = 1; step <= entries.length; step++) {
        const next = (start + step * delta + entries.length) % entries.length;
        if (!entries[next]!.item.disabled) {
          this.activeIndex.set(next);
          return;
        }
      }
    };

    if (event.key === "ArrowDown") {
      event.preventDefault();
      move(1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      move(-1);
    } else if (event.key === "Home") {
      event.preventDefault();
      const first = entries.findIndex((e) => !e.item.disabled);
      if (first !== -1) this.activeIndex.set(first);
    } else if (event.key === "End") {
      event.preventDefault();
      for (let i = entries.length - 1; i >= 0; i--) {
        if (!entries[i]!.item.disabled) {
          this.activeIndex.set(i);
          break;
        }
      }
    } else if (event.key === "Enter") {
      const active = entries[this.activeIndex()];
      if (active && !active.item.disabled) {
        event.preventDefault();
        this.runItem(active.item);
      }
    }
  }

  protected close(): void {
    this.open.set(false);
    this.query.set("");
    if (this.openerEl) {
      const prev = this.openerEl;
      this.openerEl = null;
      restoreFocus(prev);
    }
  }

  protected runItem(item: CommandItem): void {
    if (item.disabled) return;
    this.close();
    item.onSelect();
  }
}

/**
 * Step-by-step guided product tour highlighting the active target element with a non-blocking spotlight cutout
 * and a viewport-clamped floating step card, with focus management and document Escape support.
 */
@Component({
  selector: "fast-tour",
  imports: [FastButtonComponent, FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (open() && activeStep(); as step) {
      @if (targetRect(); as rect) {
        <!-- Non-blocking spotlight cutout around target element -->
        <div
          aria-hidden="true"
          class="pointer-events-none fixed z-1200 rounded-md transition-[top,left,width,height] duration-200 ease-standard motion-reduce:transition-none"
          [style.top.px]="rect.top - 4"
          [style.left.px]="rect.left - 4"
          [style.width.px]="rect.width + 8"
          [style.height.px]="rect.height + 8"
          style="box-shadow: 0 0 0 2px var(--fast-primary), 0 0 0 9999px var(--fast-scrim);"
        ></div>
      } @else {
        <div aria-hidden="true" class="pointer-events-none fixed inset-0 z-1200 bg-scrim"></div>
      }

      <div
        role="dialog"
        aria-modal="false"
        [attr.aria-labelledby]="headingId"
        [style.top.px]="cardPos().top"
        [style.left.px]="cardPos().left"
        [attr.class]="
          cn(
            'fast-popup-enter fixed z-1210 w-[min(20rem,calc(100vw-2rem))] rounded-xl border border-line bg-surface p-4 text-fg shadow-modal outline-none',
            className()
          )
        "
      >
        <div class="flex items-start justify-between gap-2">
          <h3 #headingEl [attr.id]="headingId" tabindex="-1" class="m-0 text-body font-semibold text-fg outline-none">
            {{ step.title }}
          </h3>
          <button
            type="button"
            [attr.aria-label]="labels().close ?? labels().skip"
            (click)="close()"
            class="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-sm text-fg-tertiary hover:bg-subtle hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
          >
            <fast-icon [icon]="closeIcon" className="size-4" />
          </button>
        </div>
        <p class="m-0 mt-1.5 text-body-sm text-fg-secondary">{{ step.description }}</p>
        <div class="mt-4 flex items-center justify-between gap-2">
          <span class="text-caption font-medium text-fg-tertiary tabular-nums">
            {{ progressText() }}
          </span>
          <div class="flex items-center gap-2">
            @if (currentStep() > 0) {
              <fast-button variant="secondary" size="small" (clicked)="goStep(currentStep() - 1)">
                {{ labels().previous }}
              </fast-button>
            }
            @if (currentStep() < steps().length - 1) {
              <fast-button variant="primary" size="small" (clicked)="goStep(currentStep() + 1)">
                {{ labels().next }}
              </fast-button>
            } @else {
              <fast-button variant="primary" size="small" (clicked)="finish()">
                {{ labels().finish }}
              </fast-button>
            }
          </div>
        </div>
      </div>
    }
  `,
})
export class FastTourComponent {
  private readonly doc = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly ids = inject(FastIdService);
  private readonly overlayStack = inject(FastOverlayStackService);
  protected readonly cn = cn;
  protected readonly closeIcon = X;
  private readonly overlayId = this.ids.next("fast-tour");
  protected readonly headingId = `${this.overlayId}-h`;

  private readonly headingEl = viewChild<ElementRef<HTMLHeadingElement>>("headingEl");
  private openerEl: HTMLElement | null = null;
  protected readonly targetRect = signal<{ top: number; left: number; width: number; height: number } | null>(null);
  private readonly viewport = signal<{ w: number; h: number }>({ w: 1024, h: 768 });

  readonly open = model<boolean>(false);
  readonly steps = input<readonly TourStep[]>([]);
  readonly currentStep = model<number>(0);
  readonly labels = input<TourLabels>({
    previous: "Previous",
    next: "Next",
    finish: "Finish",
    skip: "Skip",
    close: "Close tour",
  });
  readonly className = input<string>("");

  readonly finished = output<void>();

  protected readonly activeStep = computed(() => this.steps()[this.currentStep()]);
  protected readonly progressText = computed(() => {
    const stepNum = this.currentStep() + 1;
    const total = this.steps().length;
    const fn = this.labels().progress;
    return fn ? fn(stepNum, total) : `${stepNum} / ${total}`;
  });

  protected readonly cardPos = computed(() => {
    const { w: vw, h: vh } = this.viewport();
    const cardW = Math.min(320, vw - 32);
    const cardH = 180;
    const rect = this.targetRect();
    if (!rect) {
      return { left: Math.max(16, (vw - cardW) / 2), top: Math.max(16, (vh - cardH) / 2) };
    }
    const left = Math.min(Math.max(12, rect.left + rect.width / 2 - cardW / 2), vw - cardW - 12);
    const below = rect.top + rect.height + 14;
    const top = below + cardH <= vh - 12 ? below : Math.max(12, rect.top - cardH - 14);
    return { left, top };
  });

  constructor() {
    effect((onCleanup) => {
      if (!this.open() || !isPlatformBrowser(this.platformId)) return;
      untracked(() => this.overlayStack.push(this.overlayId));
      this.openerEl = this.doc.activeElement as HTMLElement | null;
      this.viewport.set({ w: window.innerWidth, h: window.innerHeight });

      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape" && !event.defaultPrevented && this.overlayStack.isTop(this.overlayId)) {
          event.preventDefault();
          this.close();
        }
      };
      this.doc.addEventListener("keydown", onKeyDown);

      onCleanup(() => {
        this.doc.removeEventListener("keydown", onKeyDown);
        untracked(() => this.overlayStack.remove(this.overlayId));
        if (this.openerEl) {
          const prev = this.openerEl;
          this.openerEl = null;
          restoreFocus(prev);
        }
      });
    });

    effect((onCleanup) => {
      const isOpen = this.open();
      const step = this.activeStep();
      if (!isOpen || !step || !isPlatformBrowser(this.platformId)) {
        this.targetRect.set(null);
        return;
      }

      const resolveEl = (): HTMLElement | null => {
        if (step.target) return step.target();
        if (step.targetSelector) return this.doc.querySelector<HTMLElement>(step.targetSelector);
        return null;
      };

      const target = resolveEl();
      try {
        target?.scrollIntoView?.({ block: "center", behavior: "smooth" });
      } catch {
        // Ignore environments with non-standard scrollIntoView.
      }

      const measure = () => {
        this.viewport.set({ w: window.innerWidth, h: window.innerHeight });
        const el = resolveEl();
        if (!el) {
          this.targetRect.set(null);
          return;
        }
        const r = el.getBoundingClientRect();
        this.targetRect.set({ top: r.top, left: r.left, width: r.width, height: r.height });
      };
      measure();

      window.addEventListener("resize", measure);
      window.addEventListener("scroll", measure, true);
      const ro = typeof ResizeObserver === "function" && target ? new ResizeObserver(measure) : null;
      if (ro && target) ro.observe(target);

      focusSoon(() => this.headingEl()?.nativeElement);

      onCleanup(() => {
        window.removeEventListener("resize", measure);
        window.removeEventListener("scroll", measure, true);
        ro?.disconnect();
      });
    });
  }

  protected goStep(index: number): void {
    this.currentStep.set(index);
  }

  protected close(): void {
    this.open.set(false);
    if (this.openerEl) {
      const prev = this.openerEl;
      this.openerEl = null;
      restoreFocus(prev);
    }
  }

  protected finish(): void {
    this.close();
    this.finished.emit();
  }
}
