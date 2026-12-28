import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  input,
  output,
} from "@angular/core";
import { cva } from "class-variance-authority";
import { FastIconComponent } from "../../icons/icon.component";
import type { FastIconName, FastIconNode } from "../../icons/icons";
import { cn } from "../../utils/cn";

export type ButtonVariant = "primary" | "secondary" | "outline" | "tertiary" | "subtle" | "destructive" | "icon";
export type ButtonSize = "small" | "medium" | "large";

const buttonVariants = /* @__PURE__ */ cva(
  [
    "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md border border-transparent font-semibold whitespace-nowrap select-none",
    "transition-[color,background-color,border-color,box-shadow,translate] duration-200 ease-standard motion-reduce:transition-none",
    "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page focus-visible:outline-none",
    "disabled:cursor-not-allowed disabled:shadow-none disabled:not-data-loading:opacity-48",
    "aria-disabled:cursor-not-allowed aria-disabled:shadow-none aria-disabled:not-data-loading:opacity-48",
    "data-loading:cursor-progress",
  ],
  {
    variants: {
      variant: {
        primary: [
          "bg-primary text-on-primary shadow-primary",
          "not-disabled:not-aria-disabled:hover:-translate-y-px not-disabled:not-aria-disabled:hover:bg-primary-hover",
          "not-disabled:not-aria-disabled:active:translate-y-0 not-disabled:not-aria-disabled:active:bg-primary-active",
        ],
        secondary: [
          "border-line bg-surface text-fg-body",
          "not-disabled:not-aria-disabled:hover:border-primary not-disabled:not-aria-disabled:hover:text-primary-text",
          "not-disabled:not-aria-disabled:active:bg-primary-pale",
        ],
        outline: [
          "border-primary text-primary-text",
          "not-disabled:not-aria-disabled:hover:bg-primary-light not-disabled:not-aria-disabled:active:bg-primary-light",
        ],
        tertiary: [
          "text-primary-text",
          "not-disabled:not-aria-disabled:hover:text-primary-text-hover not-disabled:not-aria-disabled:hover:underline not-disabled:not-aria-disabled:active:text-primary-text-pressed",
        ],
        subtle: [
          "text-fg-secondary",
          "not-disabled:not-aria-disabled:hover:bg-subtle not-disabled:not-aria-disabled:hover:text-fg not-disabled:not-aria-disabled:active:bg-pressed",
        ],
        destructive: [
          "bg-destructive text-on-destructive",
          "not-disabled:not-aria-disabled:hover:bg-destructive-hover not-disabled:not-aria-disabled:active:bg-destructive-active",
        ],
        icon: [
          "text-fg-tertiary",
          "not-disabled:not-aria-disabled:hover:bg-primary-light not-disabled:not-aria-disabled:hover:text-primary-text not-disabled:not-aria-disabled:active:bg-primary-light",
        ],
      },
      size: {
        small: "h-7.5 px-3 text-caption [&_svg]:size-3.75",
        medium: "h-10.5 px-4 text-body-sm [&_svg]:size-4.25",
        large: "h-12 px-5 text-body [&_svg]:size-4.5",
      },
      iconOnly: {
        true: "px-0",
        false: "",
      },
      fullWidth: {
        true: "w-full",
        false: "",
      },
    },
    compoundVariants: [
      { variant: "tertiary", size: "small", className: "px-2" },
      { iconOnly: true, size: "small", className: "w-7.5" },
      { iconOnly: true, size: "medium", className: "w-10.5" },
      { iconOnly: true, size: "large", className: "w-12" },
    ],
    defaultVariants: {
      variant: "primary",
      size: "medium",
      iconOnly: false,
      fullWidth: false,
    },
  },
);

/**
 * Primary action button mirroring `@primecoderin/fast-ui-react`'s `Button` with 7 visual variants,
 * 3 sizes, focus-preserving loading & `disabledFocusable` states (`aria-busy`/`aria-disabled`), icon slots, and RTL layout.
 */
@Component({
  selector: "fast-button",
  imports: [FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <button
      [attr.id]="id() ?? null"
      [attr.type]="type()"
      [attr.title]="title() ?? null"
      [disabled]="nativeDisabled()"
      [attr.aria-disabled]="ariaDisabled() ? 'true' : null"
      [attr.aria-busy]="loading() ? 'true' : null"
      [attr.aria-label]="ariaLabel() ?? null"
      [attr.aria-pressed]="ariaPressed() ?? null"
      [attr.aria-expanded]="ariaExpanded() ?? null"
      [attr.aria-controls]="ariaControls() ?? null"
      [attr.aria-haspopup]="ariaHaspopup() ?? null"
      [attr.data-loading]="loading() ? '' : null"
      [attr.data-disabled]="isEffectivelyDisabled() || loading() ? '' : null"
      [attr.data-variant]="variant()"
      [attr.class]="buttonClass()"
      (click)="handleClick($event)"
    >
      @if (iconPosition() === "start") {
        @if (loading()) {
          <svg aria-hidden="true" viewBox="0 0 24 24" class="size-3.5 shrink-0 animate-spin motion-reduce:animate-none">
            <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-opacity="0.25" stroke-width="3" />
            <path d="M12 3a9 9 0 0 1 9 9" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="3" />
          </svg>
        } @else if (icon()) {
          <fast-icon [icon]="icon()" />
        }
      }
      <ng-content />
      @if (iconPosition() === "end") {
        @if (loading()) {
          <svg aria-hidden="true" viewBox="0 0 24 24" class="size-3.5 shrink-0 animate-spin motion-reduce:animate-none">
            <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-opacity="0.25" stroke-width="3" />
            <path d="M12 3a9 9 0 0 1 9 9" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="3" />
          </svg>
        } @else if (icon()) {
          <fast-icon [icon]="icon()" />
        }
      }
      @if (trailingIcon() && !loading()) {
        <fast-icon [icon]="trailingIcon()" />
      }
    </button>
  `,
})
export class FastButtonComponent {
  readonly variant = input<ButtonVariant>("primary");
  readonly size = input<ButtonSize>("medium");
  readonly type = input<"button" | "submit" | "reset">("button");
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly disabledFocusable = input(false, { transform: booleanAttribute });
  /** Shows a loading spinner and sets `aria-busy="true"` while keeping the button focusable. */
  readonly loading = input(false, { transform: booleanAttribute });
  readonly iconOnly = input(false, { transform: booleanAttribute });
  readonly iconPosition = input<"start" | "end">("start");
  readonly fullWidth = input(false, { transform: booleanAttribute });
  readonly icon = input<FastIconNode | FastIconName | null | undefined>(null);
  readonly trailingIcon = input<FastIconNode | FastIconName | null | undefined>(null);
  readonly id = input<string | undefined>(undefined);
  readonly title = input<string | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly ariaPressed = input<boolean | undefined>(undefined, { alias: "aria-pressed" });
  readonly ariaExpanded = input<boolean | undefined>(undefined, { alias: "aria-expanded" });
  readonly ariaControls = input<string | undefined>(undefined, { alias: "aria-controls" });
  readonly ariaHaspopup = input<string | undefined>(undefined, { alias: "aria-haspopup" });
  readonly className = input<string>("");

  readonly clicked = output<MouseEvent>();

  protected readonly isEffectivelyDisabled = computed(() => this.disabled() || this.disabledFocusable());
  protected readonly nativeDisabled = computed(() => this.disabled() && !this.disabledFocusable() && !this.loading());
  protected readonly ariaDisabled = computed(() => this.loading() || this.disabledFocusable());

  protected readonly buttonClass = computed(() =>
    cn(
      buttonVariants({
        variant: this.variant(),
        size: this.size(),
        iconOnly: this.variant() === "icon" || this.iconOnly(),
        fullWidth: this.fullWidth(),
      }),
      this.className(),
    ),
  );

  protected handleClick(event: MouseEvent): void {
    if (this.isEffectivelyDisabled() || this.loading()) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    this.clicked.emit(event);
  }
}

/**
 * Attribute directive applying Fast UI button styling directly to native `<a fastButton>` or `<button fastButton>`
 * elements so they compose cleanly with Angular's native `[routerLink]` and `routerLinkActive`.
 */
@Directive({
  selector: "a[fastButton], button[fastButton]",
  host: {
    "[attr.class]": "hostClass()",
    "[attr.data-variant]": "variant()",
    "[attr.aria-disabled]": "disabled() ? 'true' : null",
    "[attr.data-disabled]": "disabled() ? '' : null",
    "(click)": "onClick($event)",
  },
})
export class FastButtonDirective {
  readonly variant = input<ButtonVariant>("primary");
  readonly size = input<ButtonSize>("medium");
  readonly iconOnly = input(false, { transform: booleanAttribute });
  readonly fullWidth = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly className = input<string>("");

  protected readonly hostClass = computed(() =>
    cn(
      buttonVariants({
        variant: this.variant(),
        size: this.size(),
        iconOnly: this.variant() === "icon" || this.iconOnly(),
        fullWidth: this.fullWidth(),
      }),
      "no-underline",
      this.className(),
    ),
  );

  protected onClick(event: Event): void {
    if (this.disabled()) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }
}
