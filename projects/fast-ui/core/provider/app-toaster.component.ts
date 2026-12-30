import { DOCUMENT, isPlatformBrowser } from "@angular/common";
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  PLATFORM_ID,
  viewChild,
} from "@angular/core";
import {
  ɵIconBell as Bell,
  ɵIconCheck as Check,
  ɵIconLoaderCircle as LoaderCircle,
  ɵIconShield as Shield,
  ɵIconX as X,
} from "../icons/lucide-nodes";
import { FastIconComponent } from "../icons/icon.component";
import type { FastIconNode } from "../icons/icons";
import { cn } from "../utils/cn";
import { focusSoon, restoreFocus } from "../utils/first-field";
import { FastUiThemeService } from "./design-system.service";
import {
  ENGLISH_TOAST_LABELS,
  FastToastService,
  type ToastIntent,
  type ToastLabels,
  type ToastLabelsInput,
} from "./toast.service";

const ICONS: Record<ToastIntent, FastIconNode> = {
  success: Check,
  warning: Shield,
  error: X,
  info: Bell,
  loading: LoaderCircle,
};

const TONES: Record<ToastIntent, { border: string; tile: string; bar: string }> = {
  success: { border: "border-success-border", tile: "bg-success-wash text-success-text", bar: "bg-success-solid" },
  warning: { border: "border-warning-border", tile: "bg-warning-wash text-warning-text", bar: "bg-warning-solid" },
  error: { border: "border-error-border", tile: "bg-error-wash text-destructive", bar: "bg-error-solid" },
  info: { border: "border-info-border", tile: "bg-info-tint text-info-text", bar: "bg-info-solid" },
  loading: { border: "border-info-border", tile: "bg-info-tint text-info-text", bar: "bg-info-solid" },
};

const BRAND_TONE = {
  border: "border-primary/40",
  tile: "bg-primary-light text-primary-text",
  bar: "bg-primary",
} as const;

/**
 * Renders the application toast stack powered by `FastToastService`, with `F6` keyboard jump + focus restoration,
 * hover & focus-within life-bar pausing, swipe-to-dismiss, and custom timeout animation duration.
 */
@Component({
  selector: "fast-app-toaster",
  imports: [FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div
      #viewportEl
      role="region"
      tabindex="-1"
      [attr.aria-label]="resolvedLabels().region"
      class="fixed inset-e-5 top-21 z-1300 m-0 box-border flex w-[min(360px,calc(100vw-28px))] flex-col gap-2.5 p-0 outline-none"
      (keydown.escape)="onEscape()"
    >
      @for (toast of toastService.toasts(); track toast.id) {
        <div
          [attr.role]="toast.priority === 'high' ? 'alert' : 'status'"
          [attr.aria-live]="toast.priority === 'high' ? 'assertive' : 'polite'"
          [attr.data-toast-id]="toast.id"
          [attr.data-intent]="toast.intent"
          [attr.data-paused]="toast.paused ? '' : null"
          [attr.class]="toastClass(toast.intent, toast.tone)"
          (mouseenter)="onToastMouseEnter(toast.id)"
          (mouseleave)="onToastMouseLeave(toast.id)"
          (focusin)="onToastFocusIn(toast.id)"
          (focusout)="onToastFocusOut(toast.id, $event)"
          (pointerdown)="onSwipeStart(toast.id, $event)"
          (pointerup)="onSwipeEnd(toast.id, $event)"
          (pointercancel)="onSwipeCancel($event)"
        >
          <span [attr.class]="tileClass(toast.intent, toast.tone)">
            <fast-icon
              [icon]="iconFor(toast.intent)"
              [strokeWidth]="2"
              [className]="
                toast.intent === 'loading' ? 'size-4.25 animate-spin motion-reduce:animate-none' : 'size-4.25'
              "
            />
          </span>
          <div class="flex min-w-0 flex-col gap-1 pt-px">
            <div class="m-0 text-body-sm font-semibold text-fg">{{ resolvedLabels().titles[toast.intent] }}</div>
            <div class="m-0 text-caption leading-[1.45] font-normal text-fg-secondary">{{ toast.message }}</div>
          </div>
          <button
            type="button"
            [attr.aria-label]="resolvedLabels().dismiss"
            (click)="dismissToast(toast.id)"
            class="absolute inset-e-2.25 top-2.5 inline-flex size-6.25 items-center justify-center rounded-[7px] border-0 bg-transparent p-0 text-fg-tertiary transition-colors duration-150 ease-standard hover:bg-subtle hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
          >
            <fast-icon [icon]="closeIcon" className="size-3.25" />
          </button>
          @if (toast.timeoutMs > 0) {
            @for (k of [toast.updateKey]; track k) {
              <i
                aria-hidden="true"
                [attr.data-key]="k"
                [style.animationDuration.ms]="toast.timeoutMs"
                [attr.class]="barClass(toast.intent, toast.tone)"
              ></i>
            }
          }
        </div>
      }
    </div>
  `,
})
export class FastAppToasterComponent {
  protected readonly toastService = inject(FastToastService);
  private readonly themeService = inject(FastUiThemeService);
  private readonly doc = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly closeIcon = X;

  private readonly viewportEl = viewChild<ElementRef<HTMLDivElement>>("viewportEl");
  private returnFocusEl: HTMLElement | null = null;
  private swipeState: { id: string; pointerId: number; startX: number } | null = null;
  private readonly hoveredIds = new Set<string>();
  private readonly focusedIds = new Set<string>();

  readonly labels = input<ToastLabelsInput | undefined>(undefined);

  protected readonly resolvedLabels = computed<ToastLabels>(() => {
    const globalToast = this.themeService.labels().toast;
    const inputLabels = this.labels();
    return {
      titles: { ...ENGLISH_TOAST_LABELS.titles, ...globalToast?.titles, ...inputLabels?.titles },
      dismiss: inputLabels?.dismiss ?? globalToast?.dismiss ?? ENGLISH_TOAST_LABELS.dismiss,
      region: inputLabels?.region ?? globalToast?.region ?? ENGLISH_TOAST_LABELS.region,
    };
  });

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key !== "F6" || this.toastService.toasts().length === 0) return;
        const viewport = this.viewportEl()?.nativeElement;
        if (!viewport) return;
        event.preventDefault();
        if (viewport.contains(this.doc.activeElement)) {
          restoreFocus(this.returnFocusEl);
          this.returnFocusEl = null;
        } else {
          this.returnFocusEl = this.doc.activeElement as HTMLElement | null;
          const firstBtn = viewport.querySelector<HTMLElement>("button");
          (firstBtn ?? viewport).focus();
        }
      };
      this.doc.addEventListener("keydown", onKeyDown);
      this.destroyRef.onDestroy(() => this.doc.removeEventListener("keydown", onKeyDown));
    }
  }

  protected iconFor(intent: ToastIntent): FastIconNode {
    return ICONS[intent];
  }

  protected onToastMouseEnter(id: string): void {
    this.hoveredIds.add(id);
    this.toastService.pause(id);
  }

  protected onToastMouseLeave(id: string): void {
    this.hoveredIds.delete(id);
    if (!this.focusedIds.has(id)) this.toastService.resume(id);
  }

  protected onToastFocusIn(id: string): void {
    this.focusedIds.add(id);
    this.toastService.pause(id);
  }

  protected onToastFocusOut(id: string, event: FocusEvent): void {
    const target = event.currentTarget as HTMLElement | null;
    if (target?.contains(event.relatedTarget as Node | null)) return;
    this.focusedIds.delete(id);
    if (!this.hoveredIds.has(id)) this.toastService.resume(id);
  }

  protected onSwipeStart(id: string, event: PointerEvent): void {
    this.swipeState = { id, pointerId: event.pointerId, startX: event.clientX };
  }

  protected onSwipeEnd(id: string, event: PointerEvent): void {
    if (!this.swipeState || this.swipeState.id !== id || this.swipeState.pointerId !== event.pointerId) return;
    const dx = event.clientX - this.swipeState.startX;
    this.swipeState = null;
    const isRtl = this.doc.documentElement.dir === "rtl";
    if ((isRtl && dx < -56) || (!isRtl && dx > 56)) {
      this.dismissToast(id);
    }
  }

  protected onSwipeCancel(event: PointerEvent): void {
    if (this.swipeState && this.swipeState.pointerId === event.pointerId) {
      this.swipeState = null;
    }
  }

  protected onEscape(): void {
    const list = this.toastService.toasts();
    if (list.length === 0) return;
    const active = this.doc.activeElement as HTMLElement | null;
    const focusedToastId = active?.closest<HTMLElement>("[data-toast-id]")?.getAttribute("data-toast-id");
    const targetId = focusedToastId && list.some((t) => t.id === focusedToastId) ? focusedToastId : list[0]!.id;
    this.dismissToast(targetId);
  }

  protected dismissToast(id: string): void {
    const viewport = this.viewportEl()?.nativeElement;
    const hadFocus = Boolean(viewport && viewport.contains(this.doc.activeElement));
    this.hoveredIds.delete(id);
    this.focusedIds.delete(id);
    if (this.swipeState?.id === id) this.swipeState = null;
    this.toastService.dismiss(id);
    const remaining = this.toastService.toasts().length;
    if (remaining <= 0) {
      if (this.returnFocusEl) {
        restoreFocus(this.returnFocusEl);
        this.returnFocusEl = null;
      }
    } else if (hadFocus) {
      focusSoon(
        () => this.viewportEl()?.nativeElement.querySelector<HTMLElement>("button") ?? this.viewportEl()?.nativeElement,
      );
    }
  }

  protected toastClass(intent: ToastIntent, tone: "intent" | "brand"): string {
    const palette = tone === "brand" ? BRAND_TONE : TONES[intent];
    return cn(
      "fast-popup-enter group/toast relative box-border flex min-h-18.5 items-start gap-2.75 overflow-hidden rounded-lg border bg-surface py-3.25 ps-3.25 pe-9.5 text-fg shadow-lg transition-[opacity,translate,scale] duration-250 ease-standard motion-reduce:transition-none",
      palette.border,
    );
  }

  protected tileClass(intent: ToastIntent, tone: "intent" | "brand"): string {
    const palette = tone === "brand" ? BRAND_TONE : TONES[intent];
    return cn("inline-flex size-8.5 shrink-0 items-center justify-center rounded-[9px]", palette.tile);
  }

  protected barClass(intent: ToastIntent, tone: "intent" | "brand"): string {
    const palette = tone === "brand" ? BRAND_TONE : TONES[intent];
    return cn(
      "absolute inset-x-0 bottom-0 h-0.75 origin-left animate-toast-life group-focus-within/toast:[animation-play-state:paused] group-hover/toast:[animation-play-state:paused] motion-reduce:animate-none rtl:origin-right",
      palette.bar,
    );
  }
}
