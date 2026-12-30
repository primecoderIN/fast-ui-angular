import { Overlay, OverlayModule, type OverlayRef } from "@angular/cdk/overlay";
import { ComponentPortal } from "@angular/cdk/portal";
import { DOCUMENT, isPlatformBrowser } from "@angular/common";
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  Injectable,
  input,
  model,
  output,
  PLATFORM_ID,
  signal,
  untracked,
  viewChild,
} from "@angular/core";
import {
  ɵIconTriangleAlert as AlertTriangle,
  ɵIconInfo as Info,
  ɵIconX as X,
} from "@primecoderin/fast-ui-angular/core";
import { FastIconComponent, FastIdService, FastOverlayStackService } from "@primecoderin/fast-ui-angular/core";
import { cn } from "@primecoderin/fast-ui-angular/core";
import { focusSoon, restoreFocus } from "@primecoderin/fast-ui-angular/core";
import {
  placementPositions,
  sideAlignPositions,
  type OverlayAlign,
  type OverlayPlacement,
  type OverlaySide,
} from "@primecoderin/fast-ui-angular/core";
import { popup } from "@primecoderin/fast-ui-angular/core";
import { FastButtonComponent } from "@primecoderin/fast-ui-angular/core";

export type PopoverPlacement = OverlayPlacement;
export type PopconfirmTone = "warning" | "destructive" | "danger" | "error" | "info";

function appendDescribedBy(el: HTMLElement, id: string): void {
  const existing = (el.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean);
  if (!existing.includes(id)) {
    el.setAttribute("aria-describedby", [...existing, id].join(" "));
  }
}

function removeDescribedBy(el: HTMLElement, id: string): void {
  const remaining = (el.getAttribute("aria-describedby") ?? "")
    .split(/\s+/)
    .filter((token) => token !== "" && token !== id);
  if (remaining.length > 0) el.setAttribute("aria-describedby", remaining.join(" "));
  else el.removeAttribute("aria-describedby");
}

/** Shared warmup service so hovering adjacent tooltips opens instantly without repeating delay. */
@Injectable({ providedIn: "root" })
class FastTooltipWarmupService {
  private lastClosedAt = 0;
  private readonly activeCount = signal(0);

  isWarm(): boolean {
    return this.activeCount() > 0 || Date.now() - this.lastClosedAt < 300;
  }

  markOpen(): void {
    this.activeCount.update((c) => c + 1);
  }

  markClosed(): void {
    this.activeCount.update((c) => Math.max(0, c - 1));
    this.lastClosedAt = Date.now();
  }
}

/**
 * Anchored floating panel portaled via CDK Overlay with collision flipping, click-outside & Escape dismissal,
 * focus entry into the panel, and focus restoration to the trigger on close.
 */
@Component({
  selector: "fast-popover",
  imports: [OverlayModule, FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <span #triggerWrap cdkOverlayOrigin #origin="cdkOverlayOrigin" class="inline-flex">
      <span (click)="toggle()" class="inline-flex">
        <ng-content select="[slot=trigger]" />
      </span>
    </span>

    <ng-template
      cdkConnectedOverlay
      [cdkConnectedOverlayOrigin]="origin"
      [cdkConnectedOverlayOpen]="open()"
      [cdkConnectedOverlayPositions]="positions()"
      [cdkConnectedOverlayViewportMargin]="8"
      [cdkConnectedOverlayPush]="true"
      [cdkConnectedOverlayDisableClose]="true"
      (detach)="onDetach()"
      (overlayOutsideClick)="onOutsideClick($event)"
      (overlayKeydown)="onOverlayKeydown($event)"
    >
      <div
        #panelEl
        role="dialog"
        tabindex="-1"
        [attr.aria-label]="ariaLabel() ?? title() ?? 'Popover'"
        [attr.class]="cn(popup.popup, 'min-w-56 p-3.5 outline-none', className())"
      >
        @if (title() || closeLabel()) {
          <div class="mb-2 flex items-center justify-between gap-2">
            @if (title()) {
              <div class="text-body-sm font-semibold text-fg">{{ title() }}</div>
            }
            @if (closeLabel()) {
              <button
                type="button"
                [attr.aria-label]="closeLabel()"
                (click)="close(true)"
                class="inline-flex size-6 cursor-pointer items-center justify-center rounded-sm text-fg-tertiary hover:bg-subtle hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
              >
                <fast-icon [icon]="closeIcon" className="size-3.5" />
              </button>
            }
          </div>
        }
        <ng-content />
      </div>
    </ng-template>
  `,
})
export class FastPopoverComponent {
  private readonly ids = inject(FastIdService);
  private readonly overlayStack = inject(FastOverlayStackService);
  protected readonly cn = cn;
  protected readonly popup = popup;
  protected readonly closeIcon = X;
  private readonly overlayId = this.ids.next("fast-pop");

  private readonly triggerWrap = viewChild<ElementRef<HTMLSpanElement>>("triggerWrap");
  private readonly panelEl = viewChild<ElementRef<HTMLDivElement>>("panelEl");

  readonly open = model<boolean>(false);
  readonly placement = input<PopoverPlacement>("bottom-start");
  readonly title = input<string | undefined>(undefined);
  readonly closeLabel = input<string | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  protected readonly positions = computed(() => placementPositions(this.placement(), 6));

  constructor() {
    effect((onCleanup) => {
      if (!this.open()) return;
      untracked(() => this.overlayStack.push(this.overlayId));
      onCleanup(() => untracked(() => this.overlayStack.remove(this.overlayId)));
    });
  }

  protected toggle(): void {
    const next = !this.open();
    this.open.set(next);
    if (next) {
      focusSoon(() => {
        const panel = this.panelEl()?.nativeElement;
        return panel?.querySelector<HTMLElement>("input, button, [href], [tabindex]:not([tabindex='-1'])") ?? panel;
      });
    }
  }

  protected close(restore: boolean): void {
    this.open.set(false);
    if (restore) {
      const trigger =
        this.triggerWrap()?.nativeElement.querySelector<HTMLElement>("button, [href], [tabindex]") ??
        this.triggerWrap()?.nativeElement;
      restoreFocus(trigger);
    }
  }

  protected onOutsideClick(event: MouseEvent): void {
    if (this.triggerWrap()?.nativeElement.contains(event.target as Node)) return;
    this.close(false);
  }

  protected onOverlayKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape" && !event.defaultPrevented && this.overlayStack.isTop(this.overlayId)) {
      event.preventDefault();
      this.close(true);
    }
  }

  protected onDetach(): void {
    if (this.open()) this.open.set(false);
  }
}

/**
 * Rich preview popover portaled via CDK Overlay with hover-bridge delay cancellation, `role="dialog"`,
 * Escape dismissal, keyboard Enter/Space toggle, and `DestroyRef` timer cleanup.
 */
@Component({
  selector: "fast-hover-popover",
  imports: [OverlayModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <span
      #triggerWrap
      cdkOverlayOrigin
      #origin="cdkOverlayOrigin"
      class="inline-flex"
      (mouseenter)="scheduleOpen()"
      (mouseleave)="scheduleClose()"
      (keydown)="onTriggerKeydown($event)"
    >
      <ng-content select="[slot=trigger]" />
    </span>

    <ng-template
      cdkConnectedOverlay
      [cdkConnectedOverlayOrigin]="origin"
      [cdkConnectedOverlayOpen]="open()"
      [cdkConnectedOverlayPositions]="positions()"
      [cdkConnectedOverlayViewportMargin]="8"
      [cdkConnectedOverlayPush]="true"
      [cdkConnectedOverlayDisableClose]="true"
      (detach)="onOutsideClick()"
      (overlayOutsideClick)="onOutsideClick()"
      (overlayKeydown)="onOverlayKeydown($event)"
    >
      <div
        role="dialog"
        [attr.aria-label]="ariaLabel() ?? 'Preview'"
        (mouseenter)="cancelClose()"
        (mouseleave)="scheduleClose()"
        [attr.class]="cn(popup.popup, 'min-w-56 rounded-lg p-3', className())"
      >
        <ng-content />
      </div>
    </ng-template>
  `,
})
export class FastHoverPopoverComponent {
  private readonly destroyRef = inject(DestroyRef);
  protected readonly cn = cn;
  protected readonly popup = popup;
  private timer: ReturnType<typeof setTimeout> | null = null;

  readonly open = model<boolean>(false);
  readonly openDelayMs = input<number>(100);
  readonly closeDelayMs = input<number>(150);
  readonly placement = input<PopoverPlacement>("bottom-start");
  readonly side = input<OverlaySide | undefined>(undefined);
  readonly align = input<OverlayAlign>("center");
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  protected readonly positions = computed(() =>
    this.side() ? sideAlignPositions(this.side()!, this.align(), 4) : placementPositions(this.placement(), 4),
  );

  constructor() {
    this.destroyRef.onDestroy(() => this.clearTimer());
  }

  private clearTimer(): void {
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  protected cancelClose(): void {
    this.clearTimer();
  }

  protected scheduleOpen(): void {
    this.clearTimer();
    this.timer = setTimeout(() => this.open.set(true), this.openDelayMs());
  }

  protected scheduleClose(): void {
    this.clearTimer();
    this.timer = setTimeout(() => this.open.set(false), this.closeDelayMs());
  }

  protected onOutsideClick(): void {
    this.clearTimer();
    this.open.set(false);
  }

  protected onTriggerKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape") {
      this.clearTimer();
      this.open.set(false);
    } else if (event.key === "Enter" || event.key === " ") {
      const target = event.target as HTMLElement | null;
      if (target?.closest("a[href], button, input, textarea, select")) return;
      event.preventDefault();
      this.clearTimer();
      this.open.set(!this.open());
    }
  }

  protected onOverlayKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape") {
      event.preventDefault();
      this.clearTimer();
      this.open.set(false);
    }
  }
}

/**
 * Compact CDK-portaled confirmation bubble with initial focus on Cancel (safe against accidental Enter),
 * click-outside & Escape dismissal locked during async loading, and Promise-safe confirmation handling.
 */
@Component({
  selector: "fast-popconfirm",
  imports: [OverlayModule, FastButtonComponent, FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <span #triggerWrap cdkOverlayOrigin #origin="cdkOverlayOrigin" class="inline-flex">
      <span (click)="toggle()" class="inline-flex">
        <ng-content select="[slot=trigger]" />
      </span>
    </span>

    <ng-template
      cdkConnectedOverlay
      [cdkConnectedOverlayOrigin]="origin"
      [cdkConnectedOverlayOpen]="open() && !disabled()"
      [cdkConnectedOverlayPositions]="positions()"
      [cdkConnectedOverlayViewportMargin]="8"
      [cdkConnectedOverlayPush]="true"
      [cdkConnectedOverlayDisableClose]="true"
      (detach)="onDetach()"
      (overlayOutsideClick)="onOutsideClick($event)"
      (overlayKeydown)="onOverlayKeydown($event)"
    >
      <div
        #panelEl
        role="alertdialog"
        [attr.data-tone]="tone()"
        [attr.aria-labelledby]="titleId"
        [attr.aria-describedby]="description() ? descId : null"
        [attr.class]="cn(popup.popup, 'w-72 max-w-[calc(100vw-2rem)] p-3.5 text-start', className())"
      >
        <div class="flex items-start gap-2.5">
          <fast-icon
            [icon]="tone() === 'info' ? infoIcon : warnIcon"
            [className]="
              cn(
                'mt-0.5 size-4.5 shrink-0',
                isDanger() ? 'text-error-solid' : tone() === 'warning' ? 'text-warning-solid' : 'text-info-solid'
              )
            "
          />
          <div class="min-w-0 flex-1">
            <div [attr.id]="titleId" class="text-body-sm font-semibold text-fg">{{ title() }}</div>
            @if (description()) {
              <p [attr.id]="descId" class="m-0 mt-1 text-caption text-fg-secondary">{{ description() }}</p>
            }
          </div>
        </div>
        <div class="mt-3.5 flex items-center justify-end gap-2">
          <fast-button
            data-popconfirm-cancel=""
            variant="secondary"
            size="small"
            [disabled]="isBusy()"
            (clicked)="cancel()"
          >
            {{ cancelLabel() }}
          </fast-button>
          <fast-button
            [variant]="isDanger() ? 'destructive' : 'primary'"
            size="small"
            [loading]="isBusy()"
            (clicked)="confirm()"
          >
            {{ confirmLabel() }}
          </fast-button>
        </div>
      </div>
    </ng-template>
  `,
})
export class FastPopconfirmComponent {
  private readonly ids = inject(FastIdService);
  private readonly overlayStack = inject(FastOverlayStackService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly cn = cn;
  protected readonly popup = popup;
  protected readonly warnIcon = AlertTriangle;
  protected readonly infoIcon = Info;
  private readonly overlayId = this.ids.next("fast-pc");
  protected readonly titleId = `${this.overlayId}-t`;
  protected readonly descId = `${this.overlayId}-d`;

  private readonly triggerWrap = viewChild<ElementRef<HTMLSpanElement>>("triggerWrap");
  private readonly panelEl = viewChild<ElementRef<HTMLDivElement>>("panelEl");
  private readonly internalPending = signal(false);
  private closeTimer: ReturnType<typeof setTimeout> | null = null;
  private awaitingLoadingClose = false;

  readonly open = model<boolean>(false);
  readonly title = input.required<string>();
  readonly description = input<string | undefined>(undefined);
  readonly tone = input<PopconfirmTone>("warning");
  readonly confirmLabel = input.required<string>();
  readonly cancelLabel = input.required<string>();
  readonly placement = input<PopoverPlacement>("top-center");
  readonly side = input<OverlaySide | undefined>(undefined);
  readonly align = input<OverlayAlign>("center");
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly onConfirmAction = input<(() => void | Promise<void>) | undefined>(undefined);
  readonly className = input<string>("");

  readonly confirmed = output<void>();
  readonly cancelled = output<void>();

  protected readonly isDanger = computed(
    () => this.tone() === "destructive" || this.tone() === "danger" || this.tone() === "error",
  );
  protected readonly isBusy = computed(() => this.loading() || this.internalPending());
  protected readonly positions = computed(() =>
    this.side() ? sideAlignPositions(this.side()!, this.align(), 8) : placementPositions(this.placement(), 8),
  );

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.closeTimer !== null) {
        clearTimeout(this.closeTimer);
        this.closeTimer = null;
      }
    });
    effect((onCleanup) => {
      if (!this.open() || this.disabled()) return;
      untracked(() => this.overlayStack.push(this.overlayId));
      onCleanup(() => untracked(() => this.overlayStack.remove(this.overlayId)));
    });
    effect(() => {
      const busy = this.loading();
      if (!busy && this.awaitingLoadingClose) {
        this.awaitingLoadingClose = false;
        if (untracked(() => this.open())) this.close(true);
      }
    });
  }

  protected toggle(): void {
    if (this.disabled()) return;
    const next = !this.open();
    this.open.set(next);
    if (next) {
      focusSoon(() => this.panelEl()?.nativeElement.querySelector<HTMLElement>("[data-popconfirm-cancel] button"));
    }
  }

  private close(restore: boolean): void {
    this.awaitingLoadingClose = false;
    if (this.closeTimer !== null) {
      clearTimeout(this.closeTimer);
      this.closeTimer = null;
    }
    this.open.set(false);
    if (restore) {
      const trigger =
        this.triggerWrap()?.nativeElement.querySelector<HTMLElement>("button, [href], [tabindex]") ??
        this.triggerWrap()?.nativeElement;
      restoreFocus(trigger);
    }
  }

  protected async confirm(): Promise<void> {
    if (this.isBusy()) return;
    const action = this.onConfirmAction();
    if (action) {
      this.internalPending.set(true);
      try {
        await action();
        this.close(true);
      } catch {
        // Stay open if confirmation rejects so caller can report error.
      } finally {
        this.internalPending.set(false);
      }
      return;
    }
    this.confirmed.emit();
    if (this.closeTimer !== null) clearTimeout(this.closeTimer);
    this.closeTimer = setTimeout(() => {
      this.closeTimer = null;
      if (!this.open()) return;
      if (this.isBusy()) {
        this.awaitingLoadingClose = true;
      } else {
        this.close(true);
      }
    }, 0);
  }

  protected cancel(): void {
    if (this.isBusy()) return;
    this.close(true);
    this.cancelled.emit();
  }

  protected onOutsideClick(event: MouseEvent): void {
    if (this.isBusy()) return;
    if (this.triggerWrap()?.nativeElement.contains(event.target as Node)) return;
    this.close(false);
    this.cancelled.emit();
  }

  protected onOverlayKeydown(event: KeyboardEvent): void {
    if (
      event.key === "Escape" &&
      !event.defaultPrevented &&
      !this.isBusy() &&
      this.overlayStack.isTop(this.overlayId)
    ) {
      event.preventDefault();
      this.cancel();
    }
  }

  protected onDetach(): void {
    if (!this.isBusy() && this.open()) this.open.set(false);
  }
}

/**
 * Accessible hover/focus tooltip portaled via CDK Overlay (eliminates RTL centering & overflow clipping),
 * with `aria-describedby`, hoverable WCAG 1.4.13 content, shared group warmup, and timer cleanup.
 */
@Component({
  selector: "fast-tooltip",
  imports: [OverlayModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <span
      #triggerWrap
      cdkOverlayOrigin
      #origin="cdkOverlayOrigin"
      class="inline-flex"
      (mouseenter)="scheduleShow()"
      (mouseleave)="scheduleHide()"
      (focusin)="showImmediate()"
      (focusout)="hideImmediate()"
      (keydown.escape)="hideImmediate()"
    >
      <ng-content />
    </span>

    <ng-template
      cdkConnectedOverlay
      [cdkConnectedOverlayOrigin]="origin"
      [cdkConnectedOverlayOpen]="isVisible()"
      [cdkConnectedOverlayPositions]="positions()"
      [cdkConnectedOverlayViewportMargin]="8"
      [cdkConnectedOverlayPush]="true"
      [cdkConnectedOverlayDisableClose]="true"
      (detach)="hideImmediate()"
    >
      <span
        role="tooltip"
        [attr.id]="tooltipId"
        (mouseenter)="cancelHide()"
        (mouseleave)="scheduleHide()"
        [attr.class]="
          cn(
            'fast-popup-enter block w-max max-w-70 rounded-sm bg-fg px-2 py-1.5 text-caption font-medium text-surface shadow-md',
            className()
          )
        "
      >
        {{ content() }}
      </span>
    </ng-template>
  `,
})
export class FastTooltipComponent {
  private readonly doc = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly warmup = inject(FastTooltipWarmupService);
  protected readonly cn = cn;
  protected readonly tooltipId = inject(FastIdService).next("fast-tip");
  private readonly triggerWrap = viewChild<ElementRef<HTMLSpanElement>>("triggerWrap");
  private describedTarget: HTMLElement | null = null;
  protected readonly visible = signal(false);
  private timer: ReturnType<typeof setTimeout> | null = null;
  private hideTimer: ReturnType<typeof setTimeout> | null = null;

  readonly content = input.required<string>();
  readonly placement = input<"top" | "bottom" | "start" | "end">("top");
  readonly side = input<OverlaySide | undefined>(undefined);
  readonly delayMs = input<number>(400);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly className = input<string>("");

  protected readonly isVisible = computed(() => this.visible() && !this.disabled() && Boolean(this.content()));

  protected readonly positions = computed(() => {
    const s = this.side();
    if (s) return sideAlignPositions(s, "center", 8);
    const p = this.placement();
    const mapped: OverlaySide = p === "start" ? "inline-start" : p === "end" ? "inline-end" : p;
    return sideAlignPositions(mapped, "center", 8);
  });

  constructor() {
    effect(() => {
      if ((this.disabled() || !this.content()) && untracked(() => this.visible())) {
        this.hideImmediate();
      }
    });

    effect((onCleanup) => {
      if (!this.isVisible() || !isPlatformBrowser(this.platformId)) return;
      const wrap = this.triggerWrap()?.nativeElement;
      const target =
        wrap?.querySelector<HTMLElement>("button, a[href], input, textarea, select, [tabindex]:not([tabindex='-1'])") ??
        wrap ??
        null;
      if (target) {
        this.describedTarget = target;
        appendDescribedBy(target, this.tooltipId);
      }

      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          event.preventDefault();
          this.hideImmediate();
        }
      };
      this.doc.addEventListener("keydown", onKeyDown);

      onCleanup(() => {
        this.doc.removeEventListener("keydown", onKeyDown);
        if (this.describedTarget) {
          removeDescribedBy(this.describedTarget, this.tooltipId);
          this.describedTarget = null;
        }
      });
    });

    this.destroyRef.onDestroy(() => {
      this.clearTimers();
      if (this.describedTarget) {
        removeDescribedBy(this.describedTarget, this.tooltipId);
        this.describedTarget = null;
      }
      if (this.visible()) this.warmup.markClosed();
    });
  }

  private clearTimers(): void {
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    if (this.hideTimer !== null) {
      clearTimeout(this.hideTimer);
      this.hideTimer = null;
    }
  }

  protected cancelHide(): void {
    if (this.hideTimer !== null) {
      clearTimeout(this.hideTimer);
      this.hideTimer = null;
    }
  }

  protected scheduleShow(): void {
    if (this.disabled()) return;
    this.clearTimers();
    const delay = this.warmup.isWarm() ? 0 : this.delayMs();
    if (delay <= 0) {
      this.showImmediate();
    } else {
      this.timer = setTimeout(() => this.showImmediate(), delay);
    }
  }

  protected showImmediate(): void {
    if (this.disabled()) return;
    this.clearTimers();
    if (!this.visible()) {
      this.visible.set(true);
      this.warmup.markOpen();
    }
  }

  protected scheduleHide(): void {
    this.clearTimers();
    this.hideTimer = setTimeout(() => this.hideImmediate(), 80);
  }

  protected hideImmediate(): void {
    this.clearTimers();
    if (this.visible()) {
      this.visible.set(false);
      this.warmup.markClosed();
    }
  }
}

@Component({
  selector: "fast-tooltip-panel-internal",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <span
      role="tooltip"
      [attr.id]="tooltipId()"
      (mouseenter)="onMouseEnter()"
      (mouseleave)="onMouseLeave()"
      [attr.class]="
        cn(
          'fast-popup-enter block w-max max-w-70 rounded-sm bg-fg px-2 py-1.5 text-caption font-medium text-surface shadow-md',
          className()
        )
      "
    >
      {{ content() }}
    </span>
  `,
})
class FastTooltipPanelComponent {
  protected readonly cn = cn;
  readonly tooltipId = signal("");
  readonly content = signal("");
  readonly className = signal("");
  onMouseEnter: () => void = () => {};
  onMouseLeave: () => void = () => {};
}

/**
 * Attribute directive attaching an accessible, hoverable (WCAG 1.4.13) CDK-portaled tooltip
 * directly to any native element or Fast UI component (`<fast-button fastTooltip="Save">`).
 * Shares warmup timing with `<fast-tooltip>`, handles `display: contents` hosts cleanly,
 * wires `aria-describedby`, and dismisses on Escape or focus leave.
 */
@Directive({
  selector: "[fastTooltip]",
  host: {
    "(mouseenter)": "scheduleShow()",
    "(mouseleave)": "scheduleHide()",
    "(focusin)": "showImmediate()",
    "(focusout)": "hideImmediate()",
    "(keydown.escape)": "hideImmediate()",
  },
})
export class FastTooltipDirective {
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly doc = inject(DOCUMENT);
  private readonly overlay = inject(Overlay);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly warmup = inject(FastTooltipWarmupService);

  private readonly tooltipId = inject(FastIdService).next("fast-tip");
  private overlayRef: OverlayRef | null = null;
  private panelRef: FastTooltipPanelComponent | null = null;
  private activeAnchor: HTMLElement | null = null;
  private removeDocEscape: (() => void) | null = null;
  private visible = false;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private hideTimer: ReturnType<typeof setTimeout> | null = null;

  /** Tooltip text content. */
  readonly content = input.required<string>({ alias: "fastTooltip" });
  /** Preferred tooltip placement (`top`, `bottom`, `start`, `end`). */
  readonly placement = input<"top" | "bottom" | "start" | "end">("top", { alias: "fastTooltipPlacement" });
  /** Delay in milliseconds before opening on hover (skipped while another tooltip is warm). */
  readonly delayMs = input<number>(400, { alias: "fastTooltipDelay" });
  /** Disables tooltip opening when `true`. */
  readonly disabled = input(false, { alias: "fastTooltipDisabled", transform: booleanAttribute });
  /** Extra utility classes merged onto the floating tooltip panel. */
  readonly className = input<string>("", { alias: "fastTooltipClass" });

  constructor() {
    effect(() => {
      const text = this.content();
      const cls = this.className();
      const off = this.disabled();
      if (off || !text) {
        this.hideImmediate();
        return;
      }
      if (this.panelRef) {
        this.panelRef.content.set(text);
        this.panelRef.className.set(cls);
      }
    });

    this.destroyRef.onDestroy(() => {
      this.hideImmediate();
      this.overlayRef?.dispose();
      this.overlayRef = null;
    });
  }

  private resolveAnchor(): HTMLElement {
    const host = this.elementRef.nativeElement;
    if (
      typeof getComputedStyle === "function" &&
      getComputedStyle(host).display === "contents" &&
      host.firstElementChild instanceof HTMLElement
    ) {
      return host.firstElementChild;
    }
    return host;
  }

  private clearTimers(): void {
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    if (this.hideTimer !== null) {
      clearTimeout(this.hideTimer);
      this.hideTimer = null;
    }
  }

  private cancelHide(): void {
    if (this.hideTimer !== null) {
      clearTimeout(this.hideTimer);
      this.hideTimer = null;
    }
  }

  protected scheduleShow(): void {
    if (!isPlatformBrowser(this.platformId) || this.disabled() || !this.content()) return;
    this.clearTimers();
    const delay = this.warmup.isWarm() ? 0 : this.delayMs();
    if (delay <= 0) {
      this.showImmediate();
    } else {
      this.timer = setTimeout(() => this.showImmediate(), delay);
    }
  }

  protected showImmediate(): void {
    if (!isPlatformBrowser(this.platformId) || this.disabled() || !this.content()) return;
    this.clearTimers();
    if (this.visible) return;

    const anchor = this.resolveAnchor();
    const p = this.placement();
    const mapped: OverlaySide = p === "start" ? "inline-start" : p === "end" ? "inline-end" : p;
    const positionStrategy = this.overlay
      .position()
      .flexibleConnectedTo(anchor)
      .withPositions(sideAlignPositions(mapped, "center", 8))
      .withViewportMargin(8)
      .withPush(true);

    if (this.overlayRef) {
      this.overlayRef.dispose();
    }
    this.overlayRef = this.overlay.create({
      positionStrategy,
      scrollStrategy: this.overlay.scrollStrategies.reposition(),
      hasBackdrop: false,
    });
    const compRef = this.overlayRef.attach(new ComponentPortal(FastTooltipPanelComponent));
    compRef.instance.tooltipId.set(this.tooltipId);
    compRef.instance.content.set(this.content());
    compRef.instance.className.set(this.className());
    compRef.instance.onMouseEnter = () => this.cancelHide();
    compRef.instance.onMouseLeave = () => this.scheduleHide();
    compRef.changeDetectorRef.detectChanges();
    this.panelRef = compRef.instance;

    this.activeAnchor = anchor;
    appendDescribedBy(anchor, this.tooltipId);
    const onDocEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        this.hideImmediate();
      }
    };
    this.doc.addEventListener("keydown", onDocEscape);
    this.removeDocEscape = () => this.doc.removeEventListener("keydown", onDocEscape);
    this.visible = true;
    this.warmup.markOpen();
  }

  protected scheduleHide(): void {
    this.clearTimers();
    this.hideTimer = setTimeout(() => this.hideImmediate(), 80);
  }

  protected hideImmediate(): void {
    this.clearTimers();
    if (!this.visible) return;
    this.removeDocEscape?.();
    this.removeDocEscape = null;
    if (this.activeAnchor) {
      removeDescribedBy(this.activeAnchor, this.tooltipId);
    }
    this.activeAnchor = null;
    this.panelRef = null;
    this.overlayRef?.detach();
    this.visible = false;
    this.warmup.markClosed();
  }
}
