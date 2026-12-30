import { OverlayModule } from "@angular/cdk/overlay";
import { DOCUMENT, isPlatformBrowser } from "@angular/common";
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  forwardRef,
  inject,
  InjectionToken,
  input,
  model,
  output,
  PLATFORM_ID,
  signal,
  untracked,
  viewChild,
  type Signal,
  type WritableSignal,
  booleanAttribute,
} from "@angular/core";
import { ɵIconCheck as Check, ɵIconChevronRight as ChevronRight } from "@primecoderin/fast-ui-angular/core";
import {
  FastIconComponent,
  FastIdService,
  FastOverlayStackService,
  FastRouterBridgeService,
  type FastIconName,
  type FastIconNode,
  type FastRouterLink,
  type FastRouterLinkActiveOptions,
} from "@primecoderin/fast-ui-angular/core";
import { FastUiThemeService } from "@primecoderin/fast-ui-angular/core";
import { cn } from "@primecoderin/fast-ui-angular/core";
import { focusSoon, moveFocusInList, restoreFocus } from "@primecoderin/fast-ui-angular/core";
import { placementPositions, SUBMENU_POSITIONS, type OverlayPlacement } from "@primecoderin/fast-ui-angular/core";
import { popup } from "@primecoderin/fast-ui-angular/core";

export interface FastMenuController {
  close(restore?: boolean): void;
  open?: Signal<boolean>;
  size?: Signal<"default" | "large">;
}

export const FAST_MENU_CONTROLLER = /* @__PURE__ */ new InjectionToken<FastMenuController>("FAST_MENU_CONTROLLER");
export const FAST_MENU_RADIO_GROUP = /* @__PURE__ */ new InjectionToken<{
  value: WritableSignal<string>;
  select(val: string): void;
}>("FAST_MENU_RADIO_GROUP");

const FIRST_ENABLED_MENU_ITEM_SELECTOR =
  '[role="menuitem"]:not(:disabled):not([aria-disabled="true"]), [role="menuitemcheckbox"]:not(:disabled):not([aria-disabled="true"]), [role="menuitemradio"]:not(:disabled):not([aria-disabled="true"])';

function handleMenuKeyboard(menuEl: HTMLElement | undefined, event: KeyboardEvent): void {
  if (!menuEl) return;
  const items = Array.from(
    menuEl.querySelectorAll<HTMLElement>('[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]'),
  ).filter((el) => el.closest('[role="menu"]') === menuEl);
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
  } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const ch = event.key.toLowerCase();
    for (let step = 1; step <= items.length; step++) {
      const candidate = items[(Math.max(0, idx) + step) % items.length]!;
      const label = (candidate.textContent ?? "").trim().toLowerCase();
      if (
        label.startsWith(ch) &&
        !candidate.hasAttribute("disabled") &&
        candidate.getAttribute("aria-disabled") !== "true"
      ) {
        candidate.focus();
        break;
      }
    }
  }
}

/**
 * Dropdown action menu portaled via CDK Overlay with collision flipping, click-outside & Escape dismissal,
 * full Arrow/Home/End/typeahead keyboard navigation, `size="default"|"large"`, and focus restoration.
 */
@Component({
  selector: "fast-menu",
  imports: [OverlayModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  providers: [
    {
      provide: FAST_MENU_CONTROLLER,
      useExisting: forwardRef(() => FastMenuComponent),
    },
  ],
  template: `
    <span
      #triggerWrap
      cdkOverlayOrigin
      #origin="cdkOverlayOrigin"
      [attr.data-open]="open() ? '' : null"
      class="inline-flex"
    >
      <span class="inline-flex" (click)="toggle()" (keydown.arrowdown)="$event.preventDefault(); openAndFocus()">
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
        #menuEl
        role="menu"
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.class]="cn(popup.popup, 'min-w-43.5', className())"
        (keydown)="onMenuKeydown($event)"
      >
        <ng-content />
      </div>
    </ng-template>
  `,
})
export class FastMenuComponent implements FastMenuController {
  private readonly ids = inject(FastIdService);
  private readonly overlayStack = inject(FastOverlayStackService);
  protected readonly cn = cn;
  protected readonly popup = popup;
  private readonly overlayId = this.ids.next("fast-menu");

  private readonly triggerWrap = viewChild<ElementRef<HTMLSpanElement>>("triggerWrap");
  private readonly menuEl = viewChild<ElementRef<HTMLDivElement>>("menuEl");

  readonly open = model<boolean>(false);
  readonly placement = input<OverlayPlacement>("bottom-start");
  readonly size = input<"default" | "large">("default");
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  protected readonly positions = computed(() => placementPositions(this.placement(), 4));

  constructor() {
    effect((onCleanup) => {
      const isOpen = this.open();
      const trigger = this.triggerWrap()?.nativeElement.querySelector<HTMLElement>(
        "button, [role='button'], [tabindex]",
      );
      if (trigger) {
        trigger.setAttribute("aria-haspopup", "menu");
        trigger.setAttribute("aria-expanded", String(isOpen));
      }
      if (!isOpen) return;
      untracked(() => this.overlayStack.push(this.overlayId));
      onCleanup(() => untracked(() => this.overlayStack.remove(this.overlayId)));
    });
  }

  protected openAndFocus(): void {
    this.open.set(true);
    focusSoon(() => this.menuEl()?.nativeElement.querySelector<HTMLElement>(FIRST_ENABLED_MENU_ITEM_SELECTOR));
  }

  protected toggle(): void {
    if (this.open()) this.close(false);
    else this.openAndFocus();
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

  protected onMenuKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape" && !event.defaultPrevented && this.overlayStack.isTop(this.overlayId)) {
      event.preventDefault();
      this.close(true);
      return;
    }
    handleMenuKeyboard(this.menuEl()?.nativeElement, event);
  }

  close(restore = true): void {
    if (!this.open()) return;
    this.open.set(false);
    if (restore) {
      const trigger =
        this.triggerWrap()?.nativeElement.querySelector<HTMLElement>("button, [href], [tabindex]") ??
        this.triggerWrap()?.nativeElement;
      restoreFocus(trigger);
    }
  }
}

/** Single actionable menu entry (`role="menuitem"`) with visible focus indicator and `tone="danger"`/`destructive`. */
@Component({
  selector: "fast-menu-item",
  imports: [FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <button
      type="button"
      role="menuitem"
      [attr.aria-disabled]="disabled() ? 'true' : null"
      [attr.data-disabled]="disabled() ? '' : null"
      (click)="onSelect()"
      [attr.class]="itemClass()"
    >
      @if (icon()) {
        <fast-icon [icon]="icon()" className="size-3.75 shrink-0" />
      }
      <span class="min-w-0 flex-1 truncate text-start"><ng-content /></span>
      @if (shortcut()) {
        <span class="ms-2 font-mono text-micro text-fg-tertiary">{{ shortcut() }}</span>
      }
    </button>
  `,
})
export class FastMenuItemComponent {
  private readonly menu = inject(FAST_MENU_CONTROLLER, { optional: true });

  readonly disabled = input(false, { transform: booleanAttribute });
  readonly destructive = input(false, { transform: booleanAttribute });
  readonly tone = input<"default" | "danger" | "destructive" | "error">("default");
  readonly icon = input<FastIconNode | FastIconName | null | undefined>(null);
  readonly shortcut = input<string | undefined>(undefined);
  readonly className = input<string>("");

  readonly selected = output<void>();

  protected readonly isDanger = computed(
    () => this.destructive() || this.tone() === "danger" || this.tone() === "destructive" || this.tone() === "error",
  );
  protected readonly isLarge = computed(() => this.menu?.size?.() === "large");

  protected readonly itemClass = computed(() =>
    cn(
      popup.item,
      "w-full",
      this.isLarge() && "min-h-10 text-body-lg",
      this.isDanger() &&
        "text-destructive hover:bg-error-wash hover:text-error-text focus-visible:bg-error-wash focus-visible:text-error-text data-highlighted:bg-error-wash data-highlighted:text-error-text dark:text-error-text",
      this.className(),
    ),
  );

  protected onSelect(): void {
    if (this.disabled()) return;
    this.selected.emit();
    this.menu?.close(true);
  }
}

/** Toggleable checkbox menu item (`role="menuitemcheckbox"`) with trailing checkmark and teal checked tint. */
@Component({
  selector: "fast-menu-checkbox-item",
  imports: [FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <button
      type="button"
      role="menuitemcheckbox"
      [attr.aria-checked]="checked()"
      [attr.aria-disabled]="disabled() ? 'true' : null"
      [attr.data-checked]="checked() ? '' : null"
      [attr.data-disabled]="disabled() ? '' : null"
      (click)="toggle()"
      [attr.class]="
        cn(
          popup.item,
          'w-full justify-between text-start data-checked:bg-primary-light data-checked:text-primary-text',
          isLarge() && 'min-h-10 text-body-lg',
          className()
        )
      "
    >
      <span class="min-w-0 flex-1 truncate"><ng-content /></span>
      <span [attr.class]="popup.indicator">
        @if (checked()) {
          <fast-icon [icon]="checkIcon" className="size-4" />
        }
      </span>
    </button>
  `,
})
export class FastMenuCheckboxItemComponent {
  private readonly menu = inject(FAST_MENU_CONTROLLER, { optional: true });
  protected readonly cn = cn;
  protected readonly popup = popup;
  protected readonly checkIcon = Check;

  readonly checked = model<boolean>(false);
  readonly closeOnClick = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly className = input<string>("");

  protected readonly isLarge = computed(() => this.menu?.size?.() === "large");

  protected toggle(): void {
    if (this.disabled()) return;
    this.checked.set(!this.checked());
    if (this.closeOnClick()) this.menu?.close(true);
  }
}

/** Mutually exclusive radio group inside a menu with accessible `aria-label`. */
@Component({
  selector: "fast-menu-radio-group",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  providers: [
    {
      provide: FAST_MENU_RADIO_GROUP,
      useExisting: forwardRef(() => FastMenuRadioGroupComponent),
    },
  ],
  template: `
    <div role="group" [attr.aria-label]="ariaLabel() ?? null">
      <ng-content />
    </div>
  `,
})
export class FastMenuRadioGroupComponent {
  readonly value = model<string>("");
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });

  select(val: string): void {
    this.value.set(val);
  }
}

/** Radio option inside `FastMenuRadioGroupComponent` (`role="menuitemradio"`) with trailing checkmark and teal tint. */
@Component({
  selector: "fast-menu-radio-item",
  imports: [FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <button
      type="button"
      role="menuitemradio"
      [attr.aria-checked]="isSelected()"
      [attr.aria-disabled]="disabled() ? 'true' : null"
      [attr.data-checked]="isSelected() ? '' : null"
      [attr.data-disabled]="disabled() ? '' : null"
      (click)="select()"
      [attr.class]="
        cn(
          popup.item,
          'w-full justify-between text-start data-checked:bg-primary-light data-checked:text-primary-text',
          isLarge() && 'min-h-10 text-body-lg',
          className()
        )
      "
    >
      <span class="min-w-0 flex-1 truncate"><ng-content /></span>
      <span [attr.class]="popup.indicator">
        @if (isSelected()) {
          <fast-icon [icon]="checkIcon" className="size-4" />
        }
      </span>
    </button>
  `,
})
export class FastMenuRadioItemComponent {
  protected readonly cn = cn;
  protected readonly popup = popup;
  protected readonly checkIcon = Check;
  private readonly group = inject(FAST_MENU_RADIO_GROUP, { optional: true });
  private readonly menu = inject(FAST_MENU_CONTROLLER, { optional: true });

  readonly value = input.required<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly className = input<string>("");

  protected readonly isSelected = computed(() => this.group?.value() === this.value());
  protected readonly isLarge = computed(() => this.menu?.size?.() === "large");

  protected select(): void {
    if (this.disabled()) return;
    this.group?.select(this.value());
    this.menu?.close(true);
  }
}

/** Labelled section grouping related menu items with `aria-labelledby`. */
@Component({
  selector: "fast-menu-group",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div role="group" [attr.aria-labelledby]="label() ? headingId : null" [attr.class]="className()">
      @if (label()) {
        <div [attr.id]="headingId" class="px-2.5 pt-1.5 pb-1 text-caption font-semibold text-fg-secondary">
          {{ label() }}
        </div>
      }
      <ng-content />
    </div>
  `,
})
export class FastMenuGroupComponent {
  protected readonly headingId = inject(FastIdService).next("fast-mg");
  readonly label = input<string | undefined>(undefined);
  readonly className = input<string>("");
}

/** Horizontal separator line between menu sections. */
@Component({
  selector: "fast-menu-separator",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `<div role="separator" aria-orientation="horizontal" [attr.class]="popup.separator"></div>`,
})
export class FastMenuSeparatorComponent {
  protected readonly popup = popup;
}

/**
 * Nested submenu trigger and CDK-portaled flyout panel (never clipped by parent menu `overflow-y-auto`),
 * supporting hover-bridge cancellation, RTL-aware ArrowRight/ArrowLeft open/close, and scoped Escape dismissal.
 */
@Component({
  selector: "fast-menu-submenu",
  imports: [OverlayModule, FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <button
      #triggerBtn
      cdkOverlayOrigin
      #origin="cdkOverlayOrigin"
      type="button"
      role="menuitem"
      aria-haspopup="menu"
      [attr.aria-expanded]="subOpen()"
      [attr.aria-disabled]="disabled() ? 'true' : null"
      [attr.data-popup-open]="subOpen() ? '' : null"
      [attr.data-disabled]="disabled() ? '' : null"
      (mouseenter)="openHover()"
      (mouseleave)="scheduleClose()"
      (click)="toggle()"
      (keydown)="onTriggerKeydown($event)"
      [attr.class]="
        cn(
          popup.item,
          'w-full justify-between text-start data-popup-open:bg-primary-light data-popup-open:text-primary-text',
          className()
        )
      "
    >
      <span class="flex items-center gap-2 truncate">
        @if (icon()) {
          <fast-icon [icon]="icon()" className="size-3.75 shrink-0" />
        }
        <span class="truncate">{{ label() }}</span>
      </span>
      <fast-icon [icon]="chevronRight" className="size-4 text-fg-secondary rtl:rotate-180" />
    </button>

    <ng-template
      cdkConnectedOverlay
      [cdkConnectedOverlayOrigin]="origin"
      [cdkConnectedOverlayOpen]="subOpen() && !disabled()"
      [cdkConnectedOverlayPositions]="positions"
      [cdkConnectedOverlayViewportMargin]="8"
      [cdkConnectedOverlayPush]="true"
      [cdkConnectedOverlayDisableClose]="true"
      (detach)="subOpen.set(false)"
      (overlayKeydown)="onOverlayKeydown($event)"
    >
      <div
        #subMenuEl
        role="menu"
        [attr.aria-label]="label()"
        (mouseenter)="cancelClose()"
        (mouseleave)="scheduleClose()"
        (keydown)="onSubmenuKeydown($event)"
        [attr.class]="cn(popup.popup, 'min-w-43.5')"
      >
        <ng-content />
      </div>
    </ng-template>
  `,
})
export class FastMenuSubmenuComponent {
  private readonly theme = inject(FastUiThemeService);
  private readonly ids = inject(FastIdService);
  private readonly overlayStack = inject(FastOverlayStackService);
  private readonly parentMenu = inject(FAST_MENU_CONTROLLER, { optional: true });
  private readonly destroyRef = inject(DestroyRef);
  protected readonly cn = cn;
  protected readonly popup = popup;
  protected readonly chevronRight = ChevronRight;
  protected readonly positions = SUBMENU_POSITIONS;
  private readonly overlayId = this.ids.next("fast-sub");

  private readonly triggerBtn = viewChild<ElementRef<HTMLButtonElement>>("triggerBtn");
  private readonly subMenuEl = viewChild<ElementRef<HTMLDivElement>>("subMenuEl");
  protected readonly subOpen = signal(false);
  private closeTimer: ReturnType<typeof setTimeout> | null = null;

  readonly label = input.required<string>();
  readonly icon = input<FastIconNode | FastIconName | null | undefined>(null);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly className = input<string>("");

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.cancelClose();
      this.overlayStack.remove(this.overlayId);
    });
    effect(() => {
      if (this.parentMenu?.open && !this.parentMenu.open()) {
        this.cancelClose();
        if (untracked(() => this.subOpen())) this.subOpen.set(false);
      }
    });
    effect((onCleanup) => {
      if (!this.subOpen() || this.disabled()) return;
      untracked(() => this.overlayStack.push(this.overlayId));
      onCleanup(() => untracked(() => this.overlayStack.remove(this.overlayId)));
    });
  }

  protected cancelClose(): void {
    if (this.closeTimer !== null) {
      clearTimeout(this.closeTimer);
      this.closeTimer = null;
    }
  }

  protected openHover(): void {
    if (this.disabled()) return;
    this.cancelClose();
    this.subOpen.set(true);
  }

  protected scheduleClose(): void {
    this.cancelClose();
    this.closeTimer = setTimeout(() => this.subOpen.set(false), 120);
  }

  protected toggle(): void {
    if (this.disabled()) return;
    const next = !this.subOpen();
    this.subOpen.set(next);
    if (next) {
      focusSoon(() => this.subMenuEl()?.nativeElement.querySelector<HTMLElement>(FIRST_ENABLED_MENU_ITEM_SELECTOR));
    }
  }

  protected onTriggerKeydown(event: KeyboardEvent): void {
    const openKey = this.theme.direction() === "rtl" ? "ArrowLeft" : "ArrowRight";
    if (event.key === openKey && !this.disabled()) {
      event.preventDefault();
      event.stopPropagation();
      this.subOpen.set(true);
      focusSoon(() => this.subMenuEl()?.nativeElement.querySelector<HTMLElement>(FIRST_ENABLED_MENU_ITEM_SELECTOR));
    }
  }

  protected onOverlayKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape" && !event.defaultPrevented) {
      event.preventDefault();
      event.stopPropagation();
      this.subOpen.set(false);
      restoreFocus(this.triggerBtn()?.nativeElement);
    }
  }

  protected onSubmenuKeydown(event: KeyboardEvent): void {
    const closeKey = this.theme.direction() === "rtl" ? "ArrowRight" : "ArrowLeft";
    if (event.key === "Escape" || event.key === closeKey) {
      event.preventDefault();
      event.stopPropagation();
      this.subOpen.set(false);
      restoreFocus(this.triggerBtn()?.nativeElement);
      return;
    }
    handleMenuKeyboard(this.subMenuEl()?.nativeElement, event);
  }
}

/** Hyperlink item inside a menu (`<a>` with `role="menuitem"`), supporting native `[href]` or SPA `[routerLink]`. */
@Component({
  selector: "fast-menu-link-item",
  imports: [FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <a
      role="menuitem"
      [attr.href]="disabled() ? null : resolvedHref()"
      [attr.target]="external() ? '_blank' : null"
      [attr.rel]="external() ? 'noopener noreferrer' : null"
      [attr.aria-current]="isRouteActive() ? 'page' : null"
      [attr.aria-disabled]="disabled() ? 'true' : null"
      [attr.data-disabled]="disabled() ? '' : null"
      (click)="onClick($event)"
      [attr.class]="cn(popup.item, 'w-full no-underline', isLarge() && 'min-h-10 text-body-lg', className())"
    >
      @if (icon()) {
        <fast-icon [icon]="icon()" className="size-3.75 shrink-0" />
      }
      <span class="truncate"><ng-content /></span>
    </a>
  `,
})
export class FastMenuLinkItemComponent {
  protected readonly cn = cn;
  protected readonly popup = popup;
  private readonly menu = inject(FAST_MENU_CONTROLLER, { optional: true });
  private readonly routerBridge = inject(FastRouterBridgeService);

  readonly href = input<string | undefined>(undefined);
  readonly routerLink = input<FastRouterLink | null | undefined>(undefined);
  readonly queryParams = input<Record<string, unknown> | null | undefined>(undefined);
  readonly fragment = input<string | undefined>(undefined);
  readonly routerLinkActiveOptions = input<FastRouterLinkActiveOptions | undefined>(undefined);
  readonly external = input(false, { transform: booleanAttribute });
  readonly icon = input<FastIconNode | FastIconName | null | undefined>(null);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly className = input<string>("");

  protected readonly isLarge = computed(() => this.menu?.size?.() === "large");
  protected readonly resolvedHref = computed(() =>
    this.routerBridge.resolveHref(this.routerLink(), this.href(), {
      queryParams: this.queryParams(),
      fragment: this.fragment(),
    }),
  );
  protected readonly isRouteActive = computed(() =>
    this.routerBridge.isActive(this.routerLink(), this.routerLinkActiveOptions(), {
      queryParams: this.queryParams(),
      fragment: this.fragment(),
    }),
  );

  protected onClick(event: MouseEvent): void {
    if (this.disabled()) {
      event.preventDefault();
      return;
    }
    if (!this.external()) {
      this.routerBridge.handleClick(event, this.routerLink(), {
        queryParams: this.queryParams(),
        fragment: this.fragment(),
      });
    }
    this.menu?.close(true);
  }
}

/**
 * Right-click and keyboard (`Shift+F10` / `ContextMenu`) context menu with viewport-clamped positioning,
 * document-level outside-click & Escape dismissal, full Arrow/Home/End keyboard navigation, and focus restoration.
 */
@Component({
  selector: "fast-context-menu",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  providers: [
    {
      provide: FAST_MENU_CONTROLLER,
      useExisting: forwardRef(() => FastContextMenuComponent),
    },
  ],
  template: `
    <div
      #areaEl
      role="group"
      tabindex="0"
      [attr.aria-label]="ariaLabel() ?? null"
      (contextmenu)="onContextMenu($event)"
      (keydown)="onAreaKeydown($event)"
      [attr.class]="cn('outline-none focus-visible:ring-2 focus-visible:ring-focus', className())"
    >
      <ng-content />
      @if (open()) {
        <div
          #menuEl
          role="menu"
          [attr.aria-label]="ariaLabel() ?? 'Context menu'"
          [style.left.px]="coords().x"
          [style.top.px]="coords().y"
          (click)="$event.stopPropagation()"
          (keydown)="onMenuKeydown($event)"
          [attr.class]="cn(popup.popup, 'fixed z-1200 min-w-43.5')"
        >
          <ng-content select="[slot=menu]" />
        </div>
      }
    </div>
  `,
})
export class FastContextMenuComponent implements FastMenuController {
  private readonly doc = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly ids = inject(FastIdService);
  private readonly overlayStack = inject(FastOverlayStackService);
  protected readonly cn = cn;
  protected readonly popup = popup;
  private readonly overlayId = this.ids.next("fast-ctx");

  private readonly areaEl = viewChild<ElementRef<HTMLDivElement>>("areaEl");
  private readonly menuEl = viewChild<ElementRef<HTMLDivElement>>("menuEl");
  protected readonly coords = signal({ x: 0, y: 0 });

  readonly open = model<boolean>(false);
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  constructor() {
    effect((onCleanup) => {
      if (!this.open() || !isPlatformBrowser(this.platformId)) return;
      untracked(() => this.overlayStack.push(this.overlayId));

      focusSoon(() => {
        const menu = this.menuEl()?.nativeElement;
        if (menu) {
          // Clamp menu inside viewport once measured.
          const rect = menu.getBoundingClientRect();
          const cur = this.coords();
          const clampedX = Math.max(8, Math.min(cur.x, window.innerWidth - rect.width - 8));
          const clampedY = Math.max(8, Math.min(cur.y, window.innerHeight - rect.height - 8));
          if (clampedX !== cur.x || clampedY !== cur.y) {
            this.coords.set({ x: clampedX, y: clampedY });
          }
          return menu.querySelector<HTMLElement>(FIRST_ENABLED_MENU_ITEM_SELECTOR) ?? menu;
        }
        return null;
      });

      const onPointerDown = (event: Event) => {
        const target = event.target as Node | null;
        if (target && this.menuEl()?.nativeElement.contains(target)) return;
        // Keep the context menu mounted when interacting with a portaled submenu inside .cdk-overlay-container.
        if (target instanceof Element && target.closest(".cdk-overlay-container")) return;
        this.close(false);
      };
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape" && !event.defaultPrevented && this.overlayStack.isTop(this.overlayId)) {
          event.preventDefault();
          this.close(true);
        }
      };

      this.doc.addEventListener("pointerdown", onPointerDown, true);
      this.doc.addEventListener("keydown", onKeyDown);

      onCleanup(() => {
        this.doc.removeEventListener("pointerdown", onPointerDown, true);
        this.doc.removeEventListener("keydown", onKeyDown);
        untracked(() => this.overlayStack.remove(this.overlayId));
      });
    });
  }

  protected onContextMenu(event: MouseEvent): void {
    event.preventDefault();
    this.coords.set({ x: event.clientX, y: event.clientY });
    this.open.set(true);
  }

  protected onAreaKeydown(event: KeyboardEvent): void {
    if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10")) {
      event.preventDefault();
      const rect = this.areaEl()?.nativeElement.getBoundingClientRect();
      this.coords.set({
        x: rect ? Math.round(rect.left + rect.width / 2) : 100,
        y: rect ? Math.round(rect.top + rect.height / 2) : 100,
      });
      this.open.set(true);
    }
  }

  protected onMenuKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape" && !event.defaultPrevented && this.overlayStack.isTop(this.overlayId)) {
      event.preventDefault();
      this.close(true);
      return;
    }
    handleMenuKeyboard(this.menuEl()?.nativeElement, event);
  }

  close(restore = true): void {
    if (!this.open()) return;
    this.open.set(false);
    if (restore) restoreFocus(this.areaEl()?.nativeElement);
  }
}
