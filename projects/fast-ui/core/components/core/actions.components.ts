import { OverlayModule } from "@angular/cdk/overlay";
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  ElementRef,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from "@angular/core";
import {
  ɵIconCheck as Check,
  ɵIconChevronDown as ChevronDown,
  ɵIconExternalLink as ExternalLink,
  ɵIconX as X,
} from "../../icons/lucide-nodes";
import { FastIconComponent } from "../../icons/icon.component";
import type { FastIconName, FastIconNode } from "../../icons/icons";
import { FastUiThemeService } from "../../provider/design-system.service";
import {
  FastRouterBridgeService,
  type FastRouterLink,
  type FastRouterLinkActiveOptions,
} from "../../provider/router-bridge";
import { cn } from "../../utils/cn";
import type { SignalFormDisabledReason, SignalFormValidationError } from "../../utils/error-message";
import { focusSoon, moveFocusInList, restoreFocus } from "../../utils/first-field";
import { placementPositions, POPOVER_END_POSITIONS } from "../../utils/overlay-positions";
import * as popup from "../../utils/popup";
import { FastButtonComponent, type ButtonSize, type ButtonVariant } from "../button/button.component";

export interface SplitButtonItem {
  id: string;
  label: string;
  icon?: FastIconNode | FastIconName | undefined;
  disabled?: boolean | undefined;
  destructive?: boolean | undefined;
}

export interface ToggleGroupItem {
  value: string;
  label: string;
  icon?: FastIconNode | FastIconName | undefined;
  hideLabel?: boolean | undefined;
  disabled?: boolean | undefined;
}

export interface SegmentedItem {
  value: string;
  label: string;
  description?: string | undefined;
  icon?: FastIconNode | FastIconName | undefined;
  disabled?: boolean | undefined;
}

export interface ChipGroupItem {
  value: string;
  label: string;
  icon?: FastIconNode | FastIconName | undefined;
  disabled?: boolean | undefined;
}

/** Joins adjacent buttons into a horizontal or vertical action strip. */
@Component({
  selector: "fast-button-group",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div
      role="group"
      [attr.data-orientation]="orientation()"
      [attr.aria-label]="ariaLabel() ?? null"
      [attr.class]="groupClass()"
    >
      <ng-content />
    </div>
  `,
})
export class FastButtonGroupComponent {
  readonly orientation = input<"horizontal" | "vertical">("horizontal");
  readonly attached = input(true, { transform: booleanAttribute });
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  protected readonly groupClass = computed(() =>
    cn(
      "inline-flex",
      this.orientation() === "vertical" ? "flex-col" : "flex-row items-center",
      this.attached()
        ? this.orientation() === "vertical"
          ? "[&>button:not(:first-child)]:-mt-px [&>button:not(:first-child)]:rounded-t-none [&>button:not(:last-child)]:rounded-b-none [&>fast-button:not(:first-child)>button]:-mt-px [&>fast-button:not(:first-child)>button]:rounded-t-none [&>fast-button:not(:last-child)>button]:rounded-b-none [&>fast-button>button]:w-full [&>fast-button>button]:hover:z-1 [&>fast-button>button]:focus-visible:z-2"
          : "[&>button:not(:first-child)]:-ms-px [&>button:not(:first-child)]:rounded-s-none [&>button:not(:last-child)]:rounded-e-none [&>fast-button:not(:first-child)>button]:-ms-px [&>fast-button:not(:first-child)>button]:rounded-s-none [&>fast-button:not(:last-child)>button]:rounded-e-none [&>fast-button>button]:hover:z-1 [&>fast-button>button]:focus-visible:z-2"
        : "gap-2",
      this.className(),
    ),
  );
}

/** Primary action button paired with an attached CDK-portaled dropdown menu of secondary actions. */
@Component({
  selector: "fast-split-button",
  imports: [OverlayModule, FastButtonComponent, FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div cdkOverlayOrigin #origin="cdkOverlayOrigin" [attr.class]="cn('inline-flex items-stretch', className())">
      <fast-button
        [variant]="variant()"
        [size]="size()"
        [disabled]="disabled()"
        [loading]="loading()"
        [icon]="icon()"
        className="rounded-e-none"
        (clicked)="primaryClick.emit($event)"
      >
        {{ label() }}
      </fast-button>
      <button
        #triggerBtn
        type="button"
        [disabled]="disabled() || loading()"
        [attr.aria-label]="menuLabel()"
        [attr.aria-expanded]="menuOpen()"
        aria-haspopup="menu"
        (click)="toggleMenu()"
        (keydown.arrowdown)="$event.preventDefault(); openMenu()"
        [attr.class]="triggerClass()"
      >
        <fast-icon [icon]="chevronDown" className="size-4" />
      </button>

      <ng-template
        cdkConnectedOverlay
        [cdkConnectedOverlayOrigin]="origin"
        [cdkConnectedOverlayOpen]="menuOpen() && !disabled() && !loading()"
        [cdkConnectedOverlayPositions]="positions"
        [cdkConnectedOverlayViewportMargin]="8"
        [cdkConnectedOverlayPush]="true"
        (overlayOutsideClick)="onOutsideClick($event)"
        (overlayKeydown)="onOverlayKeydown($event)"
      >
        <div
          #menuEl
          role="menu"
          [attr.aria-label]="menuLabel()"
          [attr.class]="cn(popup.popup, 'min-w-44')"
          (keydown)="onMenuKeydown($event)"
        >
          @for (item of items(); track item.id) {
            <button
              type="button"
              role="menuitem"
              [disabled]="item.disabled ?? false"
              [attr.aria-disabled]="item.disabled ? 'true' : null"
              [attr.data-disabled]="item.disabled ? '' : null"
              (click)="selectItem(item)"
              [attr.class]="
                cn(
                  popup.item,
                  'w-full text-start',
                  item.destructive &&
                    'text-destructive dark:text-error-text hover:bg-error-wash hover:text-error-text focus-visible:bg-error-wash focus-visible:text-error-text'
                )
              "
            >
              @if (item.icon) {
                <fast-icon [icon]="item.icon" className="size-4 shrink-0" />
              }
              <span class="truncate">{{ item.label }}</span>
            </button>
          }
        </div>
      </ng-template>
    </div>
  `,
})
export class FastSplitButtonComponent {
  protected readonly cn = cn;
  protected readonly popup = popup;
  protected readonly chevronDown = ChevronDown;
  protected readonly positions = POPOVER_END_POSITIONS;

  private readonly triggerBtn = viewChild<ElementRef<HTMLButtonElement>>("triggerBtn");
  private readonly menuEl = viewChild<ElementRef<HTMLDivElement>>("menuEl");
  protected readonly menuOpen = signal(false);

  readonly label = input.required<string>();
  readonly items = input<readonly SplitButtonItem[]>([]);
  readonly variant = input<ButtonVariant>("primary");
  readonly size = input<ButtonSize>("medium");
  readonly icon = input<FastIconNode | FastIconName | null | undefined>(null);
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Shows a loading spinner and disables triggers. */
  readonly loading = input(false, { transform: booleanAttribute });
  readonly menuLabel = input<string>("More actions");
  readonly className = input<string>("");

  readonly primaryClick = output<MouseEvent>();
  readonly itemSelect = output<SplitButtonItem>();

  protected readonly triggerClass = computed(() => {
    const isPrimary = this.variant() === "primary";
    const isDestructive = this.variant() === "destructive";
    const height = this.size() === "small" ? "h-7.5 w-7.5" : this.size() === "large" ? "h-12 w-12" : "h-10.5 w-10.5";
    return cn(
      "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-e-md border-s transition-colors focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-48",
      height,
      isPrimary
        ? "border-on-primary/25 bg-primary text-on-primary shadow-primary not-disabled:hover:bg-primary-hover"
        : isDestructive
          ? "border-on-destructive/25 bg-destructive text-on-destructive not-disabled:hover:bg-destructive-hover"
          : "border border-line bg-surface text-fg-body not-disabled:hover:border-primary not-disabled:hover:text-primary-text",
    );
  });

  protected openMenu(): void {
    if (this.disabled() || this.loading()) return;
    this.menuOpen.set(true);
    focusSoon(() => this.menuEl()?.nativeElement.querySelector<HTMLElement>('[role="menuitem"]:not(:disabled)'));
  }

  protected toggleMenu(): void {
    if (this.menuOpen()) this.closeMenu(false);
    else this.openMenu();
  }

  protected closeMenu(restore = false): void {
    this.menuOpen.set(false);
    if (restore) restoreFocus(this.triggerBtn()?.nativeElement);
  }

  protected onOutsideClick(event: MouseEvent): void {
    if (this.triggerBtn()?.nativeElement.contains(event.target as Node)) return;
    this.closeMenu(false);
  }

  protected onOverlayKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape") {
      event.preventDefault();
      this.closeMenu(true);
    }
  }

  protected onMenuKeydown(event: KeyboardEvent): void {
    const items = Array.from(this.menuEl()?.nativeElement.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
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

  protected selectItem(item: SplitButtonItem): void {
    if (item.disabled) return;
    this.closeMenu(true);
    this.itemSelect.emit(item);
  }
}

/** Two-state button that stays pressed (`aria-pressed`). */
@Component({
  selector: "fast-toggle-button",
  imports: [FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <button
      type="button"
      [disabled]="disabled()"
      [attr.aria-pressed]="pressed()"
      [attr.aria-label]="ariaLabel() ?? null"
      [attr.data-pressed]="pressed() ? '' : null"
      [attr.class]="toggleClass()"
      (click)="toggle()"
    >
      @if (icon()) {
        <fast-icon [icon]="icon()" />
      }
      <ng-content />
    </button>
  `,
})
export class FastToggleButtonComponent {
  readonly pressed = model<boolean>(false);
  readonly size = input<"small" | "medium" | "large">("medium");
  readonly iconOnly = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly icon = input<FastIconNode | FastIconName | null | undefined>(null);
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  protected readonly toggleClass = computed(() =>
    cn(
      "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md border border-line bg-surface font-semibold whitespace-nowrap text-fg-body outline-none select-none",
      "transition-[color,background-color,border-color] duration-150 ease-standard motion-reduce:transition-none",
      "not-disabled:hover:border-primary not-disabled:hover:text-primary-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page",
      "data-pressed:border-primary data-pressed:bg-primary-light data-pressed:text-primary-text",
      "disabled:cursor-not-allowed disabled:opacity-48",
      this.size() === "small"
        ? this.iconOnly()
          ? "size-7.5 px-0 text-caption [&_svg]:size-3.75"
          : "h-7.5 px-3 text-caption [&_svg]:size-3.75"
        : this.size() === "large"
          ? this.iconOnly()
            ? "size-12 px-0 text-body [&_svg]:size-4.5"
            : "h-12 px-5 text-body [&_svg]:size-4.5"
          : this.iconOnly()
            ? "size-10.5 px-0 text-body-sm [&_svg]:size-4.25"
            : "h-10.5 px-4 text-body-sm [&_svg]:size-4.25",
      this.className(),
    ),
  );

  protected toggle(): void {
    if (!this.disabled()) this.pressed.set(!this.pressed());
  }
}

/** Group of joined toggle buttons supporting single or multiple active selections, icon-only items, and roving keyboard navigation. */
@Component({
  selector: "fast-toggle-group",
  imports: [FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div
      #groupEl
      role="group"
      [attr.aria-label]="ariaLabel() ?? null"
      (keydown)="onKeydown($event)"
      [attr.class]="cn('inline-flex', className())"
    >
      @for (item of items(); track item.value; let i = $index) {
        <button
          type="button"
          [disabled]="disabled() || (item.disabled ?? false)"
          [attr.tabindex]="isTabStop(i) ? 0 : -1"
          [attr.aria-label]="item.hideLabel ? item.label : null"
          [attr.aria-pressed]="isSelected(item.value)"
          [attr.data-pressed]="isSelected(item.value) ? '' : null"
          (click)="onToggle(item, i)"
          [attr.class]="itemClass(item)"
        >
          @if (item.icon) {
            <fast-icon [icon]="item.icon" />
          }
          @if (!item.hideLabel) {
            <span>{{ item.label }}</span>
          }
        </button>
      }
    </div>
  `,
})
export class FastToggleGroupComponent {
  private readonly theme = inject(FastUiThemeService);
  protected readonly cn = cn;
  private readonly groupEl = viewChild<ElementRef<HTMLDivElement>>("groupEl");
  private readonly activeIndex = signal(0);

  readonly items = input<readonly ToggleGroupItem[]>([]);
  readonly value = model<string[]>([]);
  readonly multiple = input(false, { transform: booleanAttribute });
  readonly size = input<"small" | "medium" | "large">("medium");
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  protected isTabStop(index: number): boolean {
    const list = this.items();
    const cur = this.activeIndex();
    if (cur >= 0 && cur < list.length && !list[cur]?.disabled) return index === cur;
    const firstEnabled = list.findIndex((item) => !item.disabled);
    return index === (firstEnabled === -1 ? 0 : firstEnabled);
  }

  protected itemClass(item: ToggleGroupItem): string {
    const iconOnly = item.hideLabel === true;
    const size = this.size();
    return cn(
      "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-none border border-line bg-surface font-semibold whitespace-nowrap text-fg-body outline-none select-none not-first:-ms-px first:rounded-s-md last:rounded-e-md",
      "transition-[color,background-color,border-color] duration-150 ease-standard motion-reduce:transition-none",
      "not-disabled:hover:z-1 not-disabled:hover:border-primary not-disabled:hover:text-primary-text focus-visible:z-2 focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page",
      "data-pressed:z-1 data-pressed:border-primary data-pressed:bg-primary-light data-pressed:text-primary-text",
      "disabled:cursor-not-allowed disabled:opacity-48",
      size === "small"
        ? iconOnly
          ? "size-7.5 px-0 text-caption [&_svg]:size-3.75"
          : "h-7.5 px-3 text-caption [&_svg]:size-3.75"
        : size === "large"
          ? iconOnly
            ? "size-12 px-0 text-body [&_svg]:size-4.5"
            : "h-12 px-5 text-body [&_svg]:size-4.5"
          : iconOnly
            ? "size-10.5 px-0 text-body-sm [&_svg]:size-4.25"
            : "h-10.5 px-4 text-body-sm [&_svg]:size-4.25",
    );
  }

  protected isSelected(val: string): boolean {
    return this.value().includes(val);
  }

  protected onToggle(item: ToggleGroupItem, index: number): void {
    if (this.disabled() || item.disabled) return;
    this.activeIndex.set(index);
    const current = this.value();
    if (this.multiple()) {
      this.value.set(current.includes(item.value) ? current.filter((v) => v !== item.value) : [...current, item.value]);
    } else {
      this.value.set(current.includes(item.value) ? [] : [item.value]);
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (this.disabled()) return;
    const buttons = Array.from(this.groupEl()?.nativeElement.querySelectorAll<HTMLElement>("button") ?? []);
    const idx = buttons.indexOf(event.target as HTMLElement);
    if (idx === -1) return;
    const forward: 1 | -1 = this.theme.direction() === "rtl" ? -1 : 1;
    let next = -1;
    if (event.key === "ArrowRight") next = moveFocusInList(buttons, idx, forward);
    else if (event.key === "ArrowLeft") next = moveFocusInList(buttons, idx, (forward * -1) as 1 | -1);
    else if (event.key === "Home") next = moveFocusInList(buttons, idx, "first");
    else if (event.key === "End") next = moveFocusInList(buttons, idx, "last");
    if (next !== -1) {
      event.preventDefault();
      this.activeIndex.set(next);
    }
  }
}

/** Mutually exclusive pill-style view/option switcher with roving tabindex and RTL-aware arrow navigation. */
@Component({
  selector: "fast-segmented-control",
  imports: [FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (!hidden()) {
      <div
        #groupEl
        role="radiogroup"
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.aria-invalid]="invalid() ? 'true' : null"
        [attr.aria-required]="required() ? 'true' : null"
        [attr.aria-readonly]="readonly() ? 'true' : null"
        [attr.data-invalid]="invalid() ? '' : null"
        (keydown)="onKeydown($event)"
        (focusout)="onFocusOut($event)"
        [attr.class]="
          cn(
            'inline-flex w-fit items-center rounded-md bg-subtle p-0.75',
            invalid() && 'ring-1 ring-error-solid',
            fullWidth() && 'flex w-full',
            className()
          )
        "
      >
        @for (item of items(); track item.value; let i = $index) {
          <button
            type="button"
            role="radio"
            [disabled]="disabled() || (item.disabled ?? false)"
            [attr.tabindex]="isTabStop(item.value, i) ? 0 : -1"
            [attr.aria-checked]="value() === item.value"
            [attr.aria-description]="item.description ?? null"
            [attr.data-selected]="value() === item.value ? '' : null"
            [attr.data-checked]="value() === item.value ? '' : null"
            (click)="select(item)"
            [attr.class]="segmentClass()"
          >
            @if (item.icon) {
              <fast-icon [icon]="item.icon" className="size-3.75" />
            }
            <span>{{ item.label }}</span>
          </button>
        }
      </div>
    }
  `,
})
export class FastSegmentedControlComponent {
  private readonly theme = inject(FastUiThemeService);
  protected readonly cn = cn;
  private readonly groupEl = viewChild<ElementRef<HTMLDivElement>>("groupEl");

  readonly items = input<readonly SegmentedItem[]>([]);
  readonly value = model<string>("");
  readonly size = input<"small" | "medium">("medium");
  readonly fullWidth = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");
  readonly blurred = output<void>();
  /** Angular 22 Signal Forms `hidden` state. */
  readonly hidden = input(false, { transform: booleanAttribute });
  /** Angular 22 Signal Forms `touched` state. */
  readonly touched = input(false, { transform: booleanAttribute });
  /** Angular 22 Signal Forms `dirty` state. */
  readonly dirty = input(false, { transform: booleanAttribute });
  /** Angular 22 Signal Forms validation errors. */
  readonly errors = input<readonly SignalFormValidationError[]>([]);
  /** Angular 22 Signal Forms disabled reasons. */
  readonly disabledReasons = input<readonly SignalFormDisabledReason[]>([]);
  /** Angular 22 Signal Forms `FormValueControl` touch signal emitted on blur. */
  readonly touch = output<void>();

  protected readonly segmentClass = computed(() =>
    cn(
      "box-border inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-sm border-0 bg-transparent font-medium text-fg-secondary outline-none select-none",
      "transition-[color,background-color,box-shadow] duration-150 ease-standard motion-reduce:transition-none",
      "not-disabled:hover:text-fg focus-visible:ring-2 focus-visible:ring-focus",
      "data-selected:bg-surface data-selected:text-primary-text data-selected:shadow-sm",
      "disabled:cursor-not-allowed disabled:opacity-48",
      this.fullWidth() ? "flex-1 px-1.5 py-1 text-center leading-[1.25] whitespace-normal" : "whitespace-nowrap",
      this.size() === "small" ? "min-h-7 px-2.5 text-caption" : "min-h-8.5 px-2.75 text-caption",
    ),
  );

  protected isTabStop(val: string, index: number): boolean {
    const list = this.items();
    const selIdx = list.findIndex((i) => i.value === this.value() && !i.disabled);
    if (selIdx !== -1) return index === selIdx;
    const first = list.findIndex((i) => !i.disabled);
    return index === (first === -1 ? 0 : first);
  }

  protected select(item: SegmentedItem): void {
    if (!this.disabled() && !this.readonly() && !item.disabled) this.value.set(item.value);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (this.disabled() || this.readonly()) return;
    const buttons = Array.from(this.groupEl()?.nativeElement.querySelectorAll<HTMLElement>('[role="radio"]') ?? []);
    const idx = buttons.indexOf(event.target as HTMLElement);
    if (idx === -1) return;
    const forward: 1 | -1 = this.theme.direction() === "rtl" ? -1 : 1;
    let next = -1;
    if (event.key === "ArrowRight") next = moveFocusInList(buttons, idx, forward);
    else if (event.key === "ArrowLeft") next = moveFocusInList(buttons, idx, (forward * -1) as 1 | -1);
    else if (event.key === "ArrowDown") next = moveFocusInList(buttons, idx, 1);
    else if (event.key === "ArrowUp") next = moveFocusInList(buttons, idx, -1);
    else if (event.key === "Home") next = moveFocusInList(buttons, idx, "first");
    else if (event.key === "End") next = moveFocusInList(buttons, idx, "last");
    if (next !== -1) {
      event.preventDefault();
      const targetItem = this.items()[next];
      if (targetItem && !targetItem.disabled) this.value.set(targetItem.value);
    }
  }

  protected onFocusOut(event: FocusEvent): void {
    if (!this.groupEl()?.nativeElement.contains(event.relatedTarget as Node | null)) {
      this.blurred.emit();
      this.touch.emit();
    }
  }
}

/** Selectable filter pill with optional icon, leading selection check, and remove button. */
@Component({
  selector: "fast-chip",
  imports: [FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <span [attr.class]="cn('inline-flex items-center', className())">
      <button
        type="button"
        [disabled]="disabled()"
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.aria-pressed]="checked()"
        [attr.data-checked]="checked() ? '' : null"
        [attr.data-pressed]="checked() ? '' : null"
        (click)="toggle()"
        [attr.class]="chipClass()"
      >
        @if (icon()) {
          <fast-icon [icon]="icon()" [className]="size() === 'small' ? 'size-3.5' : 'size-3.75'" />
        } @else if (checked() && showCheck()) {
          <fast-icon [icon]="checkIcon" [className]="size() === 'small' ? 'size-3.5' : 'size-3.75'" />
        }
        <ng-content />
      </button>
      @if (removable()) {
        <button
          type="button"
          [disabled]="disabled()"
          [attr.aria-label]="removeLabel()"
          (click)="removed.emit()"
          class="-ms-5.5 inline-flex size-4.5 items-center justify-center rounded-full text-fg-secondary hover:bg-pressed hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none disabled:opacity-48"
        >
          <fast-icon [icon]="closeIcon" className="size-3" />
        </button>
      }
    </span>
  `,
})
export class FastChipComponent {
  protected readonly cn = cn;
  protected readonly checkIcon = Check;
  protected readonly closeIcon = X;

  readonly checked = model<boolean>(false);
  readonly showCheck = input(true, { transform: booleanAttribute });
  readonly size = input<"small" | "medium">("medium");
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly icon = input<FastIconNode | FastIconName | null | undefined>(null);
  readonly removable = input(false, { transform: booleanAttribute });
  readonly removeLabel = input<string>("Remove");
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  readonly removed = output<void>();

  protected readonly chipClass = computed(() =>
    cn(
      "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-pill border border-line bg-surface font-medium whitespace-nowrap text-fg-body outline-none select-none",
      "transition-[color,background-color,border-color] duration-150 ease-standard motion-reduce:transition-none",
      "not-disabled:hover:border-primary not-disabled:hover:text-primary-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page",
      "data-checked:border-primary data-checked:bg-primary-light data-checked:text-primary-text",
      "disabled:cursor-not-allowed disabled:opacity-48",
      this.size() === "small" ? "h-7 px-2.5 text-caption" : "h-8.5 px-3.5 text-body-sm",
      this.removable() && "pe-7",
    ),
  );

  protected toggle(): void {
    if (!this.disabled() && !this.readonly()) this.checked.set(!this.checked());
  }
}

/** Group of selectable filter chips supporting single or multiple choice and keyboard arrow navigation. */
@Component({
  selector: "fast-chip-group",
  imports: [FastChipComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (!hidden()) {
      <div
        #groupEl
        role="group"
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.aria-labelledby]="ariaLabelledBy() ?? null"
        [attr.aria-describedby]="ariaDescribedBy() ?? null"
        [attr.aria-invalid]="invalid() ? 'true' : null"
        [attr.aria-required]="required() ? 'true' : null"
        [attr.data-invalid]="invalid() ? '' : null"
        (keydown)="onKeydown($event)"
        (focusout)="onFocusOut($event)"
        [attr.class]="cn('flex flex-wrap items-center gap-2', className())"
      >
        @for (item of items(); track item.value) {
          <fast-chip
            [checked]="isChecked(item.value)"
            [showCheck]="showCheck()"
            [size]="size()"
            [disabled]="disabled() || (item.disabled ?? false)"
            [readonly]="readonly()"
            [icon]="item.icon"
            (checkedChange)="onChipChange(item, $event)"
          >
            {{ item.label }}
          </fast-chip>
        }
      </div>
    }
  `,
})
export class FastChipGroupComponent {
  private readonly theme = inject(FastUiThemeService);
  protected readonly cn = cn;
  private readonly groupEl = viewChild<ElementRef<HTMLDivElement>>("groupEl");

  readonly items = input<readonly ChipGroupItem[]>([]);
  readonly value = model<string[]>([]);
  readonly multiple = input(true, { transform: booleanAttribute });
  readonly showCheck = input(true, { transform: booleanAttribute });
  readonly size = input<"small" | "medium">("medium");
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly ariaLabelledBy = input<string | undefined>(undefined, { alias: "aria-labelledby" });
  readonly ariaDescribedBy = input<string | undefined>(undefined, { alias: "aria-describedby" });
  readonly className = input<string>("");
  readonly blurred = output<void>();
  /** Angular 22 Signal Forms `hidden` state. */
  readonly hidden = input(false, { transform: booleanAttribute });
  /** Angular 22 Signal Forms `touched` state. */
  readonly touched = input(false, { transform: booleanAttribute });
  /** Angular 22 Signal Forms `dirty` state. */
  readonly dirty = input(false, { transform: booleanAttribute });
  /** Angular 22 Signal Forms validation errors. */
  readonly errors = input<readonly SignalFormValidationError[]>([]);
  /** Angular 22 Signal Forms disabled reasons. */
  readonly disabledReasons = input<readonly SignalFormDisabledReason[]>([]);
  /** Angular 22 Signal Forms `FormValueControl` touch signal emitted on blur. */
  readonly touch = output<void>();

  protected isChecked(val: string): boolean {
    return this.value().includes(val);
  }

  protected onChipChange(item: ChipGroupItem, next: boolean): void {
    if (this.disabled() || this.readonly() || item.disabled) return;
    const current = this.value();
    if (this.multiple()) {
      this.value.set(
        next
          ? current.includes(item.value)
            ? current
            : [...current, item.value]
          : current.filter((v) => v !== item.value),
      );
    } else {
      this.value.set(next ? [item.value] : []);
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (this.disabled()) return;
    const buttons = Array.from(this.groupEl()?.nativeElement.querySelectorAll<HTMLElement>("button") ?? []);
    const idx = buttons.indexOf(event.target as HTMLElement);
    if (idx === -1) return;
    const forward: 1 | -1 = this.theme.direction() === "rtl" ? -1 : 1;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      moveFocusInList(buttons, idx, forward);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveFocusInList(buttons, idx, (forward * -1) as 1 | -1);
    }
  }

  protected onFocusOut(event: FocusEvent): void {
    if (!this.groupEl()?.nativeElement.contains(event.relatedTarget as Node | null)) {
      this.blurred.emit();
      this.touch.emit();
    }
  }
}

const buildLinkClass = (
  variant: "default" | "subtle" | "nav" | "inherit",
  underline: "hover" | "always" | "none",
  className: string,
  extra?: string,
): string => {
  return cn(
    "inline font-medium underline-offset-2 transition-colors focus-visible:rounded-sm focus-visible:underline focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page focus-visible:outline-none aria-[current=page]:text-primary-text",
    variant === "default"
      ? "text-primary-text hover:text-primary-text-hover active:text-primary-text-pressed"
      : variant === "inherit"
        ? "text-current hover:opacity-80"
        : variant === "subtle"
          ? "text-fg-secondary hover:text-fg"
          : "text-fg hover:text-primary-text",
    underline === "always" ? "underline" : underline === "none" ? "no-underline" : "no-underline hover:underline",
    extra,
    className,
  );
};

/**
 * Styled navigation or inline hyperlink supporting native `[href]` as well as Angular SPA `[routerLink]`
 * (when connected via `provideFastUiRouter(Router)`), automatic `aria-current="page"`, and external indicators.
 */
@Component({
  selector: "fast-link",
  imports: [FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <a
      [attr.href]="resolvedHref()"
      [attr.target]="external() ? '_blank' : null"
      [attr.rel]="external() ? 'noopener noreferrer' : null"
      [attr.aria-label]="ariaLabel() ?? null"
      [attr.aria-current]="resolvedAriaCurrent()"
      [attr.data-active]="isRouteActive() ? '' : null"
      [attr.class]="linkClass()"
      (click)="onClick($event)"
    >
      <ng-content />
      @if (external() && showExternalIcon()) {
        <fast-icon [icon]="externalIcon" className="ms-1 inline size-3.5 align-text-bottom" />
      }
    </a>
  `,
})
export class FastLinkComponent {
  private readonly routerBridge = inject(FastRouterBridgeService);
  protected readonly externalIcon = ExternalLink;

  /** Native hyperlink URL. Optional when `[routerLink]` is provided. */
  readonly href = input<string | undefined>(undefined);
  /** Angular Router link commands (`"/settings"` or `["/users", id]`). Uses `provideFastUiRouter(Router)` for SPA navigation. */
  readonly routerLink = input<FastRouterLink | null | undefined>(undefined);
  /** Optional URL query parameters appended when `[routerLink]` is used. */
  readonly queryParams = input<Record<string, unknown> | null | undefined>(undefined);
  /** Optional URL fragment (`#section`) appended when `[routerLink]` is used. */
  readonly fragment = input<string | undefined>(undefined);
  /** Active-route matching options (`{ exact: true }` or Angular `IsActiveMatchOptions`). */
  readonly routerLinkActiveOptions = input<FastRouterLinkActiveOptions | undefined>(undefined);
  /** Extra classes applied while `[routerLink]` matches the current route. */
  readonly activeClassName = input<string>("");
  readonly external = input(false, { transform: booleanAttribute });
  readonly showExternalIcon = input(false, { transform: booleanAttribute });
  readonly variant = input<"default" | "subtle" | "nav" | "inherit">("default");
  readonly underline = input<"hover" | "always" | "none">("hover");
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly ariaCurrent = input<string | undefined>(undefined, { alias: "aria-current" });
  readonly className = input<string>("");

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

  protected readonly resolvedAriaCurrent = computed(() => this.ariaCurrent() ?? (this.isRouteActive() ? "page" : null));

  protected readonly linkClass = computed(() =>
    buildLinkClass(
      this.variant(),
      this.underline(),
      this.className(),
      this.isRouteActive() ? this.activeClassName() : undefined,
    ),
  );

  protected onClick(event: MouseEvent): void {
    if (this.external()) return;
    this.routerBridge.handleClick(event, this.routerLink(), {
      queryParams: this.queryParams(),
      fragment: this.fragment(),
    });
  }
}

/**
 * Attribute directive applying Fast UI link styling directly to native `<a fastLink>` elements
 * so they compose seamlessly with Angular's native `[routerLink]` and `routerLinkActive`.
 */
@Directive({
  selector: "a[fastLink]",
  host: {
    "[class]": "hostClass()",
  },
})
export class FastLinkDirective {
  readonly variant = input<"default" | "subtle" | "nav" | "inherit">("default");
  readonly underline = input<"hover" | "always" | "none">("hover");
  readonly className = input<string>("");

  protected readonly hostClass = computed(() => buildLinkClass(this.variant(), this.underline(), this.className()));
}

/** Prominent floating primary action button anchored to a logical corner, with optional speed-dial `actions` menu. */
@Component({
  selector: "fast-floating-action-button",
  imports: [OverlayModule, FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <button
      #triggerBtn
      cdkOverlayOrigin
      #origin="cdkOverlayOrigin"
      type="button"
      [disabled]="disabled()"
      [attr.aria-label]="ariaLabel() ?? label() ?? null"
      [attr.aria-expanded]="hasActions() ? menuOpen() : null"
      [attr.aria-haspopup]="hasActions() ? 'menu' : null"
      [attr.class]="fabClass()"
      (click)="onTriggerClick($event)"
    >
      @if (icon()) {
        <fast-icon [icon]="icon()" className="size-6" />
      }
      @if (label()) {
        <span class="text-body font-semibold">{{ label() }}</span>
      }
    </button>

    @if (hasActions()) {
      <ng-template
        cdkConnectedOverlay
        [cdkConnectedOverlayOrigin]="origin"
        [cdkConnectedOverlayOpen]="menuOpen() && !disabled()"
        [cdkConnectedOverlayPositions]="menuPositions()"
        [cdkConnectedOverlayViewportMargin]="8"
        [cdkConnectedOverlayPush]="true"
        [cdkConnectedOverlayDisableClose]="true"
        (detach)="menuOpen.set(false)"
        (overlayOutsideClick)="onOutsideClick($event)"
        (overlayKeydown)="onOverlayKeydown($event)"
      >
        <div
          #menuEl
          role="menu"
          [attr.aria-label]="ariaLabel() ?? label() ?? null"
          [attr.class]="cn(popup.popup, 'min-w-44')"
          (keydown)="onMenuKeydown($event)"
        >
          @for (item of actions()!; track item.id) {
            <button
              type="button"
              role="menuitem"
              [disabled]="item.disabled ?? false"
              [attr.data-disabled]="item.disabled ? '' : null"
              (click)="pickAction(item)"
              [attr.class]="
                cn(
                  popup.item,
                  'w-full text-start',
                  item.destructive && 'text-destructive dark:text-error-text hover:bg-error-wash hover:text-error-text'
                )
              "
            >
              @if (item.icon) {
                <fast-icon [icon]="item.icon" className="size-4 shrink-0" />
              }
              <span class="truncate">{{ item.label }}</span>
            </button>
          }
        </div>
      </ng-template>
    }
  `,
})
export class FastFloatingActionButtonComponent {
  protected readonly cn = cn;
  protected readonly popup = popup;

  private readonly triggerBtn = viewChild<ElementRef<HTMLButtonElement>>("triggerBtn");
  private readonly menuEl = viewChild<ElementRef<HTMLDivElement>>("menuEl");
  protected readonly menuOpen = signal(false);

  readonly icon = input<FastIconNode | FastIconName | null | undefined>(null);
  readonly label = input<string | undefined>(undefined);
  readonly actions = input<readonly SplitButtonItem[] | undefined>(undefined);
  readonly position = input<"bottom-end" | "bottom-start" | "static">("bottom-end");
  readonly size = input<"medium" | "large">("medium");
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  readonly clicked = output<MouseEvent>();
  readonly actionSelect = output<SplitButtonItem>();

  protected readonly hasActions = computed(() => (this.actions()?.length ?? 0) > 0);
  protected readonly menuPositions = computed(() =>
    placementPositions(this.position() === "bottom-start" ? "top-start" : "top-end", 8),
  );

  protected readonly fabClass = computed(() =>
    cn(
      "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-pill bg-primary whitespace-nowrap text-on-primary shadow-lg transition-[background-color,transform] duration-200 ease-standard motion-reduce:transition-none",
      "not-disabled:hover:-translate-y-0.5 not-disabled:hover:bg-primary-hover not-disabled:active:translate-y-0 not-disabled:active:bg-primary-active",
      "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-48",
      this.position() === "bottom-end" && "fixed inset-e-6 bottom-6 z-(--fast-z-sticky)",
      this.position() === "bottom-start" && "fixed inset-s-6 bottom-6 z-(--fast-z-sticky)",
      this.size() === "large"
        ? this.label()
          ? "h-14 min-w-14 px-5"
          : "size-14"
        : this.label()
          ? "h-12 min-w-12 px-4"
          : "size-12",
      this.className(),
    ),
  );

  protected onTriggerClick(event: MouseEvent): void {
    if (this.disabled()) return;
    if (this.hasActions()) {
      const next = !this.menuOpen();
      this.menuOpen.set(next);
      if (next) {
        focusSoon(() => this.menuEl()?.nativeElement.querySelector<HTMLElement>('[role="menuitem"]:not(:disabled)'));
      }
    } else {
      this.clicked.emit(event);
    }
  }

  protected onOutsideClick(event: MouseEvent): void {
    if (this.triggerBtn()?.nativeElement.contains(event.target as Node)) return;
    this.menuOpen.set(false);
  }

  protected onOverlayKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape") {
      event.preventDefault();
      this.menuOpen.set(false);
      restoreFocus(this.triggerBtn()?.nativeElement);
    }
  }

  protected onMenuKeydown(event: KeyboardEvent): void {
    const items = Array.from(this.menuEl()?.nativeElement.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
    const idx = items.indexOf(event.target as HTMLElement);
    if (event.key === "ArrowDown") {
      event.preventDefault();
      moveFocusInList(items, idx, 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      moveFocusInList(items, idx, -1);
    }
  }

  protected pickAction(item: SplitButtonItem): void {
    if (item.disabled) return;
    this.menuOpen.set(false);
    this.actionSelect.emit(item);
    restoreFocus(this.triggerBtn()?.nativeElement);
  }
}
