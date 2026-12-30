import { A11yModule } from "@angular/cdk/a11y";
import { Overlay, type OverlayRef } from "@angular/cdk/overlay";
import { ComponentPortal } from "@angular/cdk/portal";
import { DOCUMENT, isPlatformBrowser, NgComponentOutlet } from "@angular/common";
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  EnvironmentInjector,
  inject,
  Injectable,
  InjectionToken,
  Injector,
  PLATFORM_ID,
  signal,
  viewChild,
  type Signal,
  type Type,
} from "@angular/core";
import { ɵIconX as X } from "@primecoderin/fast-ui-angular/core";
import { FastIconComponent, FastIdService, FastOverlayStackService } from "@primecoderin/fast-ui-angular/core";
import type { FastIconName, FastIconNode } from "@primecoderin/fast-ui-angular/core";
import { FastUiThemeService } from "@primecoderin/fast-ui-angular/core";
import { cn } from "@primecoderin/fast-ui-angular/core";
import { acquireScrollLock, findFirstField, focusSoon, restoreFocus } from "@primecoderin/fast-ui-angular/core";
import { FastButtonComponent } from "@primecoderin/fast-ui-angular/core";
import { FastIconTileComponent } from "@primecoderin/fast-ui-angular/core";
import type { Subscription } from "rxjs";
import type { DrawerSide } from "./modals.components";

/** Injection token carrying typed payload data inside a programmatically opened dialog or drawer component. */
export const FAST_DIALOG_DATA = /* @__PURE__ */ new InjectionToken<unknown>("FAST_DIALOG_DATA");

/** Injection token supplying the active `FastDialogRef` inside a programmatically opened dialog or drawer component. */
export const FAST_DIALOG_REF = /* @__PURE__ */ new InjectionToken<FastDialogRef<unknown>>("FAST_DIALOG_REF");

/** Handle returned by `FastDialogService.open(...)` and `FastDrawerService.open(...)`. */
export class FastDialogRef<R = unknown> {
  private readonly _closed = signal(false);
  private readonly _result = signal<R | undefined>(undefined);
  private resolveClosed!: (value: R | undefined) => void;
  private readonly closedPromise: Promise<R | undefined>;
  private readonly disposeFn: () => void;

  /** Signal turning `true` once the overlay closes. */
  readonly closed: Signal<boolean> = this._closed.asReadonly();
  /** Signal holding the close result once dismissed. */
  readonly result: Signal<R | undefined> = this._result.asReadonly();

  constructor(disposeFn: () => void) {
    this.disposeFn = disposeFn;
    this.closedPromise = new Promise<R | undefined>((resolve) => {
      this.resolveClosed = resolve;
    });
  }

  /** Closes the dialog or drawer and resolves `afterClosed()` with `result`. */
  close(result?: R): void {
    if (this._closed()) return;
    this._closed.set(true);
    this._result.set(result);
    this.disposeFn();
    this.resolveClosed(result);
  }

  /** Promise resolving with the close result (or `undefined` when dismissed via Escape or backdrop). */
  afterClosed(): Promise<R | undefined> {
    return this.closedPromise;
  }
}

/** Configuration for `FastDialogService.open(...)`. */
export interface FastDialogConfig<D = unknown> {
  title: string;
  eyebrow?: string | undefined;
  description?: string | undefined;
  icon?: FastIconNode | FastIconName | null | undefined;
  size?: "narrow" | "default" | "wide" | undefined;
  modalType?: "modal" | "alert" | undefined;
  closeLabel?: string | undefined;
  disableClose?: boolean | undefined;
  data?: D | undefined;
  className?: string | undefined;
}

/** Configuration for `FastDrawerService.open(...)`. */
export interface FastDrawerConfig<D = unknown> {
  title: string;
  description?: string | undefined;
  side?: DrawerSide | undefined;
  size?: "narrow" | "default" | "wide" | undefined;
  closeLabel?: string | undefined;
  disableClose?: boolean | undefined;
  data?: D | undefined;
  className?: string | undefined;
}

/** Options for `FastConfirmService.confirm(...)`. */
export interface FastConfirmOptions {
  title: string;
  description?: string | undefined;
  confirmLabel?: string | undefined;
  cancelLabel?: string | undefined;
  dismissLabel?: string | undefined;
  tone?: "default" | "destructive" | "danger" | "error" | undefined;
  disableClose?: boolean | undefined;
}

interface DialogHostData {
  component: Type<unknown>;
  injector: Injector;
  config: FastDialogConfig<unknown>;
  ref: FastDialogRef<unknown>;
}

interface DrawerHostData {
  component: Type<unknown>;
  injector: Injector;
  config: FastDrawerConfig<unknown>;
  ref: FastDialogRef<unknown>;
}

const DIALOG_HOST_DATA = /* @__PURE__ */ new InjectionToken<DialogHostData>("FAST_DIALOG_HOST_DATA");
const DRAWER_HOST_DATA = /* @__PURE__ */ new InjectionToken<DrawerHostData>("FAST_DRAWER_HOST_DATA");

@Component({
  selector: "fast-programmatic-dialog-shell",
  imports: [A11yModule, NgComponentOutlet, FastIconComponent, FastIconTileComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div
      #panelEl
      cdkTrapFocus
      tabindex="-1"
      [attr.role]="data.config.modalType === 'alert' ? 'alertdialog' : 'dialog'"
      aria-modal="true"
      [attr.aria-labelledby]="titleId"
      [attr.aria-describedby]="data.config.description ? descId : null"
      [attr.class]="panelClass()"
    >
      <div class="flex min-h-20 items-center justify-between gap-3.5 border-b border-line px-6.5 py-5">
        <div class="flex min-w-0 items-center gap-3.5">
          @if (data.config.icon) {
            <fast-icon-tile [icon]="data.config.icon" tone="brand" size="large" />
          }
          <div class="min-w-0">
            @if (data.config.eyebrow) {
              <div class="text-caption font-semibold tracking-[0.08em] text-primary-text uppercase">
                {{ data.config.eyebrow }}
              </div>
            }
            <h2 [attr.id]="titleId" class="m-0 text-dialog-title text-fg">{{ data.config.title }}</h2>
            @if (data.config.description) {
              <p [attr.id]="descId" class="m-0 mt-0.5 text-caption text-fg-secondary">
                {{ data.config.description }}
              </p>
            }
          </div>
        </div>
        @if (!data.config.disableClose && data.config.modalType !== "alert") {
          <button
            type="button"
            [attr.aria-label]="data.config.closeLabel ?? 'Close dialog'"
            (click)="data.ref.close(undefined)"
            class="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md text-fg-tertiary transition-colors hover:bg-subtle hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-none"
          >
            <fast-icon [icon]="closeIcon" className="size-4.5" />
          </button>
        }
      </div>
      <div class="min-h-0 flex-1 overflow-y-auto px-7 pt-6 pb-7 text-body">
        <ng-container *ngComponentOutlet="data.component; injector: data.injector" />
      </div>
    </div>
  `,
})
class ProgrammaticDialogShellComponent {
  protected readonly data = inject(DIALOG_HOST_DATA);
  private readonly ids = inject(FastIdService);
  protected readonly closeIcon = X;
  private readonly uid = this.ids.next("fast-pdlg");
  protected readonly titleId = `${this.uid}-t`;
  protected readonly descId = `${this.uid}-d`;
  readonly panelEl = viewChild<ElementRef<HTMLDivElement>>("panelEl");

  protected readonly panelClass = computed(() =>
    cn(
      "fast-popup-enter box-border flex max-h-[min(940px,calc(100dvh-40px))] w-[min(92vw,560px)] flex-col overflow-hidden rounded-xl border border-line-strong bg-surface text-fg shadow-modal outline-none",
      this.data.config.size === "narrow" && "w-[min(92vw,420px)]",
      this.data.config.size === "wide" && "w-[min(92vw,760px)]",
      this.data.config.className,
    ),
  );
}

@Component({
  selector: "fast-programmatic-drawer-shell",
  imports: [A11yModule, NgComponentOutlet, FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div
      #panelEl
      cdkTrapFocus
      tabindex="-1"
      role="dialog"
      aria-modal="true"
      [attr.aria-labelledby]="titleId"
      [attr.aria-describedby]="data.config.description ? descId : null"
      [attr.class]="panelClass()"
    >
      <div class="flex min-h-18 items-center justify-between gap-3 border-b border-line px-6 py-4">
        <div class="min-w-0">
          <h2 [attr.id]="titleId" class="m-0 text-h4 text-fg">{{ data.config.title }}</h2>
          @if (data.config.description) {
            <p [attr.id]="descId" class="m-0 mt-0.5 text-caption text-fg-secondary">{{ data.config.description }}</p>
          }
        </div>
        @if (!data.config.disableClose) {
          <button
            type="button"
            [attr.aria-label]="data.config.closeLabel ?? 'Close drawer'"
            (click)="data.ref.close(undefined)"
            class="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md text-fg-tertiary transition-colors hover:bg-subtle hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
          >
            <fast-icon [icon]="closeIcon" className="size-4.5" />
          </button>
        }
      </div>
      <div class="min-h-0 flex-1 overflow-y-auto px-6 py-5 text-body">
        <ng-container *ngComponentOutlet="data.component; injector: data.injector" />
      </div>
    </div>
  `,
})
class ProgrammaticDrawerShellComponent {
  protected readonly data = inject(DRAWER_HOST_DATA);
  private readonly ids = inject(FastIdService);
  protected readonly closeIcon = X;
  private readonly uid = this.ids.next("fast-pdrw");
  protected readonly titleId = `${this.uid}-t`;
  protected readonly descId = `${this.uid}-d`;
  readonly panelEl = viewChild<ElementRef<HTMLDivElement>>("panelEl");

  protected readonly panelClass = computed(() => {
    const side = this.data.config.side ?? "end";
    const size = this.data.config.size ?? "default";
    const isHorizontal = side === "start" || side === "end";
    return cn(
      "fast-popup-enter box-border flex flex-col overflow-hidden border-line-strong bg-surface text-fg shadow-modal outline-none",
      isHorizontal
        ? cn(
            "h-dvh max-w-[92vw]",
            side === "end" ? "border-s" : "border-e",
            size === "narrow" ? "w-80" : size === "wide" ? "w-140" : "w-105",
          )
        : cn(
            "max-h-[85dvh] w-screen",
            side === "bottom" ? "border-t" : "border-b",
            size === "narrow" ? "h-64" : size === "wide" ? "h-120" : "h-88",
          ),
      this.data.config.className,
    );
  });
}

@Component({
  selector: "fast-confirm-body",
  imports: [FastButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col gap-5">
      @if (options.description) {
        <p class="m-0 text-body-sm text-fg-secondary">{{ options.description }}</p>
      }
      <div class="flex items-center justify-end gap-2 pt-1">
        <fast-button variant="secondary" (clicked)="ref.close(false)">{{ cancelText }}</fast-button>
        <fast-button
          [variant]="
            options.tone === 'destructive' || options.tone === 'danger' || options.tone === 'error'
              ? 'destructive'
              : 'primary'
          "
          (clicked)="ref.close(true)"
        >
          {{ confirmText }}
        </fast-button>
      </div>
    </div>
  `,
})
class ConfirmBodyComponent {
  protected readonly options = inject(FAST_DIALOG_DATA) as FastConfirmOptions;
  protected readonly ref = inject(FAST_DIALOG_REF) as FastDialogRef<boolean>;
  private readonly theme = inject(FastUiThemeService);

  protected readonly confirmText = this.options.confirmLabel ?? this.theme.labels().confirm?.confirm ?? "Confirm";
  protected readonly cancelText = this.options.cancelLabel ?? this.theme.labels().confirm?.cancel ?? "Cancel";
}

/**
 * Programmatic dialog service built on `@angular/cdk/overlay`.
 * Opens any standalone Angular component inside a focus-trapped, scroll-locked modal dialog and returns a typed `FastDialogRef<R>`.
 */
@Injectable({ providedIn: "root" })
export class FastDialogService {
  private readonly overlay = inject(Overlay);
  private readonly envInjector = inject(EnvironmentInjector);
  private readonly doc = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly theme = inject(FastUiThemeService);
  private readonly ids = inject(FastIdService);
  private readonly overlayStack = inject(FastOverlayStackService);
  private readonly openRefs = new Set<FastDialogRef<unknown>>();

  /** Opens `component` inside a centered modal dialog and returns a `FastDialogRef<R>`. */
  open<T, D = unknown, R = unknown>(component: Type<T>, config: FastDialogConfig<D>): FastDialogRef<R> {
    if (!isPlatformBrowser(this.platformId)) {
      const ssrRef = new FastDialogRef<R>(() => undefined);
      ssrRef.close(undefined);
      return ssrRef;
    }

    const overlayId = this.ids.next("fast-sdlg");
    const opener = this.doc.activeElement as HTMLElement | null;
    const releaseScroll = acquireScrollLock(this.doc);
    this.overlayStack.push(overlayId);
    const positionStrategy = this.overlay.position().global().centerHorizontally().centerVertically();
    const overlayRef: OverlayRef = this.overlay.create({
      hasBackdrop: true,
      backdropClass: "fast-cdk-backdrop-dark",
      positionStrategy,
      direction: this.theme.direction(),
      disposeOnNavigation: true,
    });

    let backdropSub: Subscription | null = null;
    let keydownSub: Subscription | null = null;
    let detachSub: Subscription | null = null;
    let cleaned = false;

    const cleanup = (): void => {
      if (cleaned) return;
      cleaned = true;
      this.openRefs.delete(dialogRef as FastDialogRef<unknown>);
      backdropSub?.unsubscribe();
      keydownSub?.unsubscribe();
      detachSub?.unsubscribe();
      overlayRef.dispose();
      releaseScroll();
      this.overlayStack.remove(overlayId);
      restoreFocus(opener);
    };

    const dialogRef = new FastDialogRef<R>(cleanup);
    this.openRefs.add(dialogRef as FastDialogRef<unknown>);

    const canDismiss = !config.disableClose && config.modalType !== "alert";
    backdropSub = overlayRef.backdropClick().subscribe(() => {
      if (canDismiss) dialogRef.close(undefined);
    });
    keydownSub = overlayRef.keydownEvents().subscribe((event) => {
      if (
        event.key === "Escape" &&
        !event.defaultPrevented &&
        !config.disableClose &&
        this.overlayStack.isTop(overlayId)
      ) {
        event.preventDefault();
        dialogRef.close(undefined);
      }
    });
    detachSub = overlayRef.detachments().subscribe(() => {
      dialogRef.close(undefined);
    });

    const contentInjector = Injector.create({
      parent: this.envInjector,
      providers: [
        { provide: FAST_DIALOG_DATA, useValue: config.data },
        { provide: FAST_DIALOG_REF, useValue: dialogRef },
      ],
    });

    const shellInjector = Injector.create({
      parent: this.envInjector,
      providers: [
        {
          provide: DIALOG_HOST_DATA,
          useValue: {
            component,
            injector: contentInjector,
            config,
            ref: dialogRef as FastDialogRef<unknown>,
          } satisfies DialogHostData,
        },
      ],
    });

    const compRef = overlayRef.attach(new ComponentPortal(ProgrammaticDialogShellComponent, null, shellInjector));
    compRef.changeDetectorRef.detectChanges();

    if (!dialogRef.closed()) {
      focusSoon(() => {
        if (dialogRef.closed()) return;
        const panel = compRef.instance.panelEl()?.nativeElement;
        if (!panel) return;
        (findFirstField(panel) ?? panel).focus();
      });
    }

    return dialogRef;
  }

  /** Closes every open programmatic dialog. */
  closeAll(): void {
    for (const ref of [...this.openRefs]) ref.close(undefined);
  }
}

/**
 * Programmatic drawer service built on `@angular/cdk/overlay`.
 * Opens any standalone Angular component in a logical-edge (`start`/`end`/`top`/`bottom`) focus-trapped slide-over panel.
 */
@Injectable({ providedIn: "root" })
export class FastDrawerService {
  private readonly overlay = inject(Overlay);
  private readonly envInjector = inject(EnvironmentInjector);
  private readonly doc = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly theme = inject(FastUiThemeService);
  private readonly ids = inject(FastIdService);
  private readonly overlayStack = inject(FastOverlayStackService);
  private readonly openRefs = new Set<FastDialogRef<unknown>>();

  /** Opens `component` inside a side drawer and returns a `FastDialogRef<R>`. */
  open<T, D = unknown, R = unknown>(component: Type<T>, config: FastDrawerConfig<D>): FastDialogRef<R> {
    if (!isPlatformBrowser(this.platformId)) {
      const ssrRef = new FastDialogRef<R>(() => undefined);
      ssrRef.close(undefined);
      return ssrRef;
    }

    const overlayId = this.ids.next("fast-sdrw");
    const opener = this.doc.activeElement as HTMLElement | null;
    const releaseScroll = acquireScrollLock(this.doc);
    this.overlayStack.push(overlayId);
    const dir = this.theme.direction();
    const side = config.side ?? "end";

    const pos = this.overlay.position().global();
    if (side === "top") pos.top("0").centerHorizontally();
    else if (side === "bottom") pos.bottom("0").centerHorizontally();
    else if ((side === "end" && dir === "ltr") || (side === "start" && dir === "rtl")) pos.right("0").top("0");
    else pos.left("0").top("0");

    const overlayRef: OverlayRef = this.overlay.create({
      hasBackdrop: true,
      backdropClass: "fast-cdk-backdrop-dark",
      positionStrategy: pos,
      direction: dir,
      disposeOnNavigation: true,
    });

    let backdropSub: Subscription | null = null;
    let keydownSub: Subscription | null = null;
    let detachSub: Subscription | null = null;
    let cleaned = false;

    const cleanup = (): void => {
      if (cleaned) return;
      cleaned = true;
      this.openRefs.delete(drawerRef as FastDialogRef<unknown>);
      backdropSub?.unsubscribe();
      keydownSub?.unsubscribe();
      detachSub?.unsubscribe();
      overlayRef.dispose();
      releaseScroll();
      this.overlayStack.remove(overlayId);
      restoreFocus(opener);
    };

    const drawerRef = new FastDialogRef<R>(cleanup);
    this.openRefs.add(drawerRef as FastDialogRef<unknown>);

    backdropSub = overlayRef.backdropClick().subscribe(() => {
      if (!config.disableClose) drawerRef.close(undefined);
    });
    keydownSub = overlayRef.keydownEvents().subscribe((event) => {
      if (
        event.key === "Escape" &&
        !event.defaultPrevented &&
        !config.disableClose &&
        this.overlayStack.isTop(overlayId)
      ) {
        event.preventDefault();
        drawerRef.close(undefined);
      }
    });
    detachSub = overlayRef.detachments().subscribe(() => {
      drawerRef.close(undefined);
    });

    const contentInjector = Injector.create({
      parent: this.envInjector,
      providers: [
        { provide: FAST_DIALOG_DATA, useValue: config.data },
        { provide: FAST_DIALOG_REF, useValue: drawerRef },
      ],
    });

    const shellInjector = Injector.create({
      parent: this.envInjector,
      providers: [
        {
          provide: DRAWER_HOST_DATA,
          useValue: {
            component,
            injector: contentInjector,
            config,
            ref: drawerRef as FastDialogRef<unknown>,
          } satisfies DrawerHostData,
        },
      ],
    });

    const compRef = overlayRef.attach(new ComponentPortal(ProgrammaticDrawerShellComponent, null, shellInjector));
    compRef.changeDetectorRef.detectChanges();

    if (!drawerRef.closed()) {
      focusSoon(() => {
        if (drawerRef.closed()) return;
        const panel = compRef.instance.panelEl()?.nativeElement;
        if (!panel) return;
        (findFirstField(panel) ?? panel).focus();
      });
    }

    return drawerRef;
  }

  /** Closes every open programmatic drawer. */
  closeAll(): void {
    for (const ref of [...this.openRefs]) ref.close(undefined);
  }
}

/**
 * One-line programmatic confirmation service built on `FastDialogService`.
 * Opens an accessible `alertdialog` and resolves `true` on confirm or `false` on cancel/Escape.
 */
@Injectable({ providedIn: "root" })
export class FastConfirmService {
  private readonly dialog = inject(FastDialogService);
  private readonly theme = inject(FastUiThemeService);

  /** Opens a confirmation alert dialog and resolves `true` when confirmed, `false` otherwise. */
  async confirm(options: FastConfirmOptions): Promise<boolean> {
    const ref = this.dialog.open<ConfirmBodyComponent, FastConfirmOptions, boolean>(ConfirmBodyComponent, {
      title: options.title,
      size: "narrow",
      modalType: "alert",
      closeLabel: options.dismissLabel ?? this.theme.labels().confirm?.dismiss,
      disableClose: options.disableClose,
      data: options,
    });
    return (await ref.afterClosed()) === true;
  }
}
