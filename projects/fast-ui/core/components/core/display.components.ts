import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  input,
  output,
  signal,
  viewChild,
} from "@angular/core";
import {
  ɵIconCircleAlert as CircleAlert,
  ɵIconCircleCheck as CircleCheck,
  ɵIconImageOff as ImageOff,
  ɵIconInfo as Info,
  ɵIconTriangleAlert as TriangleAlert,
  ɵIconUserRound as UserRound,
  ɵIconX as X,
} from "../../icons/lucide-nodes";
import { FastIconComponent } from "../../icons/icon.component";
import type { FastIconName, FastIconNode } from "../../icons/icons";
import type { ToneName } from "../../types/tone";
import { cn } from "../../utils/cn";
import { focusSoon } from "../../utils/first-field";

export type TextStyleName =
  | "display"
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "body-lg"
  | "body"
  | "body-sm"
  | "button"
  | "label"
  | "caption"
  | "tiny"
  | "micro"
  | "title"
  | "section"
  | "figure";

export type TypographyTone =
  "default" | "body" | "secondary" | "tertiary" | "primary" | "brand" | "disabled" | "error" | "success" | "inverted";
export type IconTileTone = "brand" | "accent" | "sky" | ToneName;
export type StatusTone = ToneName | "danger" | "destructive";
export type AvatarSize = "small" | "medium" | "large" | "xlarge";
export type ImageFit = "cover" | "contain" | "fill" | "none" | "scale-down";
export type ImageRadius = "none" | "sm" | "md" | "lg" | "xl" | "pill";
export type IndicatorTone = "brand" | "error" | "success" | "warning" | "info" | "neutral" | "pending" | "reserved";
export type IndicatorPosition = "top-end" | "top-start" | "bottom-end" | "bottom-start";

export interface TagGroupItem {
  id: string;
  label: string;
  tone?: ToneName | "brand" | undefined;
}

export interface TagGroupLabels {
  remove?: string | ((label: string) => string) | undefined;
  clearAll?: string | undefined;
  overflow?: ((count: number) => string) | undefined;
}

export interface AvatarGroupItem {
  id?: string | undefined;
  name: string;
  src?: string | undefined;
  alt?: string | undefined;
  tone?: "soft" | "solid" | undefined;
}

/** Extracts up to two uppercase initials from a person's display name (UTF-16 surrogate safe, matching React). */
export const getInitials = (name: string): string => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  const first = Array.from(parts[0]!)[0] ?? "";
  if (parts.length === 1) return first.toUpperCase();
  const last = Array.from(parts[parts.length - 1]!)[0] ?? "";
  return `${first}${last}`.toUpperCase();
};

const TEXT_STYLES: Record<TextStyleName, string> = {
  display: "text-display",
  h1: "text-h1",
  h2: "text-h2",
  h3: "text-h3",
  h4: "text-h4",
  "body-lg": "text-body-lg font-normal",
  body: "text-body font-normal",
  "body-sm": "text-body-sm font-normal",
  button: "text-button",
  label: "text-caption font-semibold",
  caption: "text-caption",
  tiny: "text-tiny",
  micro: "text-micro",
  title: "text-title",
  section: "text-section",
  figure: "text-figure",
};

const TEXT_TONES: Record<TypographyTone, string> = {
  default: "text-fg",
  body: "text-fg-body",
  secondary: "text-fg-secondary",
  tertiary: "text-fg-tertiary",
  primary: "text-primary-text",
  brand: "text-primary-text",
  disabled: "text-fg-disabled",
  error: "text-error-text",
  success: "text-success-text",
  inverted: "text-fg-inverted",
};

/** Renders text in one of the foundation's type scale roles and semantic tones. */
@Component({
  selector: "fast-typography",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @switch (tag()) {
      @case ("h1") {
        <h1 [attr.class]="textClass()"><ng-content /></h1>
      }
      @case ("h2") {
        <h2 [attr.class]="textClass()"><ng-content /></h2>
      }
      @case ("h3") {
        <h3 [attr.class]="textClass()"><ng-content /></h3>
      }
      @case ("h4") {
        <h4 [attr.class]="textClass()"><ng-content /></h4>
      }
      @case ("span") {
        <span [attr.class]="textClass()"><ng-content /></span>
      }
      @case ("label") {
        <label [attr.class]="textClass()"><ng-content /></label>
      }
      @case ("div") {
        <div [attr.class]="textClass()"><ng-content /></div>
      }
      @default {
        <p [attr.class]="textClass()"><ng-content /></p>
      }
    }
  `,
})
export class FastTypographyComponent {
  readonly variant = input<TextStyleName>("body");
  readonly tone = input<TypographyTone>("default");
  readonly tag = input<"p" | "span" | "div" | "label" | "h1" | "h2" | "h3" | "h4">("p", { alias: "as" });
  readonly truncate = input(false, { transform: booleanAttribute });
  readonly className = input<string>("");

  protected readonly textClass = computed(() =>
    cn("m-0", TEXT_STYLES[this.variant()], TEXT_TONES[this.tone()], this.truncate() && "truncate", this.className()),
  );
}

const TAG_TONES: Record<ToneName | "brand" | "accent" | "sky" | "danger" | "destructive", string> = {
  brand: "bg-primary-light text-primary-text border-primary/25",
  accent: "bg-warning-tint text-warning-text border-warning-border",
  sky: "bg-info-tint text-info-text border-info-border",
  success: "bg-success-tint text-success-text border-success-border",
  warning: "bg-warning-tint text-warning-text border-warning-border",
  error: "bg-error-tint text-error-text border-error-border",
  danger: "bg-error-tint text-error-text border-error-border",
  destructive: "bg-error-tint text-error-text border-error-border",
  info: "bg-info-tint text-info-text border-info-border",
  neutral: "bg-neutral-tint text-neutral-text border-neutral-border",
  pending: "bg-pending-tint text-pending-text border-pending-border",
  reserved: "bg-reserved-tint text-reserved-text border-reserved-border",
};

/** Compact pill tag for categories, filters, and metadata. */
@Component({
  selector: "fast-tag",
  imports: [FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <span [attr.class]="tagClass()">
      @if (icon()) {
        <fast-icon [icon]="icon()" className="size-3.25 shrink-0" />
      }
      <ng-content />
      @if (removable()) {
        <button
          type="button"
          [attr.aria-label]="removeLabel()"
          (click)="removed.emit()"
          class="ms-0.5 inline-flex size-4 cursor-pointer items-center justify-center rounded-full hover:bg-pressed focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
        >
          <fast-icon [icon]="closeIcon" className="size-3" />
        </button>
      }
    </span>
  `,
})
export class FastTagComponent {
  protected readonly closeIcon = X;

  readonly tone = input<ToneName | "brand" | "danger" | "destructive">("neutral");
  readonly size = input<"small" | "medium" | "large">("medium");
  readonly strong = input(false, { transform: booleanAttribute });
  readonly removable = input(false, { transform: booleanAttribute });
  readonly removeLabel = input<string>("Remove");
  readonly icon = input<FastIconNode | FastIconName | null | undefined>(null);
  readonly className = input<string>("");

  readonly removed = output<void>();

  protected readonly tagClass = computed(() =>
    cn(
      "inline-flex items-center gap-1 rounded-pill border whitespace-nowrap",
      TAG_TONES[this.tone()],
      this.size() === "small"
        ? "px-2 py-0.5 text-micro"
        : this.size() === "large"
          ? "px-3 py-1 text-body-sm"
          : "px-2.5 py-0.75 text-caption",
      this.strong() ? "font-semibold" : "font-medium",
      this.className(),
    ),
  );
}

/** Collection of tags in a semantic `<ul>` list with overflow collapse (`+N`), Clear All, and focus restoration. */
@Component({
  selector: "fast-tag-group",
  imports: [FastTagComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (items().length > 0) {
      <ul
        #listEl
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.class]="cn('m-0 flex list-none flex-wrap items-center gap-1.5 p-0', className())"
      >
        @for (item of visibleItems(); track item.id; let i = $index) {
          <li>
            <fast-tag
              [tone]="item.tone ?? 'neutral'"
              [size]="size()"
              [removable]="removable()"
              [removeLabel]="removeLabelFor(item.label)"
              (removed)="onRemove(item.id, i)"
            >
              {{ item.label }}
            </fast-tag>
          </li>
        }
        @if (overflowCount() > 0) {
          <li>
            <fast-tag tone="neutral" [size]="size()" [strong]="true">
              {{ overflowText() }}
            </fast-tag>
          </li>
        }
        @if (labels().clearAll) {
          <li>
            <button
              type="button"
              (click)="clearAll.emit()"
              class="cursor-pointer rounded-sm px-2 py-1 text-caption font-medium text-primary-text hover:underline focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
            >
              {{ labels().clearAll }}
            </button>
          </li>
        }
      </ul>
    }
  `,
})
export class FastTagGroupComponent {
  protected readonly cn = cn;
  private readonly listEl = viewChild<ElementRef<HTMLUListElement>>("listEl");

  readonly items = input<readonly TagGroupItem[]>([]);
  readonly maxVisible = input<number | undefined>(undefined);
  readonly size = input<"small" | "medium">("medium");
  readonly removable = input(false, { transform: booleanAttribute });
  readonly labels = input<TagGroupLabels>({});
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  readonly itemRemove = output<string>();
  readonly clearAll = output<void>();

  protected readonly visibleItems = computed(() => {
    const max = this.maxVisible();
    const list = this.items();
    return max !== undefined && max < list.length ? list.slice(0, max) : list;
  });

  protected readonly overflowCount = computed(() => Math.max(0, this.items().length - this.visibleItems().length));

  protected readonly overflowText = computed(() => {
    const count = this.overflowCount();
    const formatter = this.labels().overflow;
    return formatter ? formatter(count) : `+${count}`;
  });

  protected removeLabelFor(label: string): string {
    const rm = this.labels().remove;
    if (typeof rm === "function") return rm(label);
    return rm ? `${rm} ${label}` : `Remove ${label}`;
  }

  protected onRemove(id: string, index: number): void {
    this.itemRemove.emit(id);
    focusSoon(() => {
      const buttons = Array.from(this.listEl()?.nativeElement.querySelectorAll<HTMLElement>("button") ?? []);
      return buttons[Math.min(index, buttons.length - 1)] ?? null;
    });
  }
}

const BADGE_DOT: Record<StatusTone, string> = {
  success: "bg-success-solid ring-3 ring-success-solid/15",
  warning: "bg-warning-solid ring-3 ring-warning-solid/15",
  error: "bg-error-solid ring-3 ring-error-solid/15",
  danger: "bg-error-solid ring-3 ring-error-solid/15",
  destructive: "bg-error-solid ring-3 ring-error-solid/15",
  info: "bg-info-solid ring-3 ring-info-solid/15",
  neutral: "bg-neutral-solid ring-3 ring-neutral-solid/15",
  pending: "bg-pending-solid ring-3 ring-pending-solid/15",
  reserved: "bg-reserved-solid ring-3 ring-reserved-solid/15",
};

/** Status pill with halo semantic colour dot; accepts either `[label]` or projected `<ng-content />`. */
@Component({
  selector: "fast-status-badge",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <span [attr.class]="badgeClass()">
      @if (dot()) {
        <span aria-hidden="true" [attr.class]="cn('size-1.75 shrink-0 rounded-full', dotClass())"></span>
      }
      @if (label()) {
        <span>{{ label() }}</span>
      } @else {
        <ng-content />
      }
    </span>
  `,
})
export class FastStatusBadgeComponent {
  protected readonly cn = cn;

  readonly tone = input<StatusTone>("neutral");
  /** Optional text label; omit to project content directly via `<fast-status-badge>Active</fast-status-badge>`. */
  readonly label = input<string | undefined>(undefined);
  readonly dot = input(true, { transform: booleanAttribute });
  readonly size = input<"small" | "medium">("medium");
  readonly className = input<string>("");

  protected readonly dotClass = computed(() => BADGE_DOT[this.tone()]);
  protected readonly badgeClass = computed(() =>
    cn(
      "inline-flex items-center justify-center gap-1.5 rounded-pill border font-medium whitespace-nowrap",
      TAG_TONES[this.tone()],
      this.size() === "small" ? "px-2 py-0.5 text-micro" : "min-w-18.5 px-2.5 py-0.75 text-caption",
      this.className(),
    ),
  );
}

/** Tinted rounded square container holding a decorative foundation icon (`aria-hidden="true"`). */
@Component({
  selector: "fast-icon-tile",
  imports: [FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <span aria-hidden="true" [attr.class]="tileClass()">
      @if (icon()) {
        <fast-icon [icon]="icon()" />
      }
      <ng-content />
    </span>
  `,
})
export class FastIconTileComponent {
  readonly icon = input<FastIconNode | FastIconName | null | undefined>(null);
  readonly tone = input<IconTileTone>("brand");
  readonly size = input<"small" | "medium" | "large">("medium");
  readonly className = input<string>("");

  protected readonly tileClass = computed(() =>
    cn(
      "inline-flex shrink-0 items-center justify-center border",
      TAG_TONES[this.tone()],
      this.size() === "small"
        ? "size-8 rounded-md text-body"
        : this.size() === "large"
          ? "size-10.5 rounded-lg text-h4"
          : "size-9.5 rounded-tile text-h4",
      this.className(),
    ),
  );
}

const STATE_ICONS: Record<ToneName | "danger" | "destructive", FastIconNode> = {
  success: CircleCheck,
  warning: TriangleAlert,
  error: CircleAlert,
  danger: CircleAlert,
  destructive: CircleAlert,
  info: Info,
  neutral: Info,
  pending: Info,
  reserved: Info,
};

/** Circular semantic state icon disc for results, empty states, notifications, and dialogs. */
@Component({
  selector: "fast-state-icon",
  imports: [FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <span aria-hidden="true" [attr.class]="discClass()">
      <fast-icon [icon]="resolvedIcon()" />
    </span>
  `,
})
export class FastStateIconComponent {
  readonly tone = input<ToneName | "danger" | "destructive">("info");
  readonly size = input<"small" | "medium" | "large">("medium");
  readonly icon = input<FastIconNode | FastIconName | null | undefined>(null);
  readonly className = input<string>("");

  protected readonly resolvedIcon = computed(() => this.icon() ?? STATE_ICONS[this.tone()]);

  protected readonly discClass = computed(() =>
    cn(
      "inline-flex shrink-0 items-center justify-center rounded-full border",
      TAG_TONES[this.tone()],
      this.size() === "small"
        ? "size-10 text-body-lg"
        : this.size() === "large"
          ? "size-16 text-h2"
          : "size-12 text-h3",
      this.className(),
    ),
  );
}

const AVATAR_SIZES: Record<AvatarSize, string> = {
  small: "size-7 text-micro",
  medium: "size-9 text-caption",
  large: "size-11 text-body-sm",
  xlarge: "size-14 text-body",
};

const AVATAR_OVERLAP: Record<AvatarSize, string> = {
  small: "-ms-1.5",
  medium: "-ms-2",
  large: "-ms-2.5",
  xlarge: "-ms-3",
};

/** User avatar showing an image with automatic fallback to initials or `<UserRound />` icon. */
@Component({
  selector: "fast-avatar",
  imports: [FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <span
      [attr.role]="resolvedLabel() ? 'img' : null"
      [attr.aria-label]="resolvedLabel()"
      [attr.aria-hidden]="resolvedLabel() ? null : 'true'"
      [attr.class]="avatarClass()"
    >
      @if (src() && !imageFailed()) {
        <img
          [src]="src()!"
          [alt]="resolvedLabel() ?? ''"
          (error)="imageFailed.set(true)"
          class="size-full object-cover"
        />
      } @else if (initials()) {
        <span aria-hidden="true">{{ initials() }}</span>
      } @else {
        <fast-icon [icon]="userIcon" className="size-1/2" />
      }
    </span>
  `,
})
export class FastAvatarComponent {
  protected readonly userIcon = UserRound;
  protected readonly imageFailed = signal(false);

  readonly src = input<string | undefined>(undefined);
  readonly alt = input<string | undefined>(undefined);
  readonly name = input<string>("");
  readonly size = input<AvatarSize>("medium");
  readonly tone = input<"soft" | "solid">("soft");
  readonly shape = input<"circle" | "rounded">("circle");
  readonly className = input<string>("");

  protected readonly initials = computed(() => getInitials(this.name()));
  protected readonly resolvedLabel = computed(() => {
    const label = (this.alt() ?? this.name()).trim();
    return label || null;
  });

  protected readonly avatarClass = computed(() =>
    cn(
      "inline-flex shrink-0 items-center justify-center overflow-hidden font-semibold select-none",
      this.tone() === "solid" ? "bg-primary text-on-primary" : "border border-line bg-primary-light text-primary-text",
      AVATAR_SIZES[this.size()],
      this.shape() === "circle" ? "rounded-full" : "rounded-md",
      this.className(),
    ),
  );

  constructor() {
    effect(() => {
      this.src();
      this.imageFailed.set(false);
    });
  }
}

/** Overlapping row of avatars with size-scaled logical RTL margins and a `tabular-nums` `+N` counter. */
@Component({
  selector: "fast-avatar-group",
  imports: [FastAvatarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div
      [attr.class]="cn('inline-flex items-center', className())"
      [attr.role]="ariaLabel() ? 'group' : null"
      [attr.aria-label]="ariaLabel() ?? null"
    >
      @for (item of visibleItems(); track item.id ?? item.name + $index; let i = $index) {
        <fast-avatar
          [name]="item.name"
          [src]="item.src"
          [alt]="item.alt"
          [tone]="item.tone ?? tone()"
          [size]="size()"
          [className]="cn('ring-2 ring-surface', i > 0 && overlapClass())"
        />
      }
      @if (overflowCount() > 0) {
        <span
          [attr.class]="
            cn(
              'inline-flex shrink-0 items-center justify-center rounded-full bg-muted font-semibold text-fg-secondary tabular-nums ring-2 ring-surface',
              visibleItems().length > 0 && overlapClass(),
              sizeClass()
            )
          "
        >
          <span aria-hidden="true">+{{ overflowCount() }}</span>
          <span class="sr-only">{{ overflowText() }}</span>
        </span>
      }
    </div>
  `,
})
export class FastAvatarGroupComponent {
  protected readonly cn = cn;

  readonly items = input<readonly AvatarGroupItem[]>([]);
  readonly max = input<number>(4);
  readonly size = input<AvatarSize>("medium");
  readonly tone = input<"soft" | "solid">("soft");
  readonly overflowLabel = input<string | ((count: number) => string) | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  protected readonly visibleItems = computed(() => this.items().slice(0, Math.max(0, this.max())));
  protected readonly overflowCount = computed(() => Math.max(0, this.items().length - this.visibleItems().length));
  protected readonly sizeClass = computed(() => AVATAR_SIZES[this.size()]);
  protected readonly overlapClass = computed(() => AVATAR_OVERLAP[this.size()]);
  protected readonly overflowText = computed(() => {
    const count = this.overflowCount();
    const label = this.overflowLabel();
    if (typeof label === "function") return label(count);
    return label ?? `+${count}`;
  });
}

const IMAGE_RADIUS: Record<ImageRadius, string> = {
  none: "rounded-none",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  xl: "rounded-xl",
  pill: "rounded-pill",
};

const IMAGE_FIT: Record<ImageFit, string> = {
  cover: "object-cover",
  contain: "object-contain",
  fill: "object-fill",
  none: "object-none",
  "scale-down": "object-scale-down",
};

/** Responsive image frame with cached-load detection, `src`-change reset, `<ImageOff />` fallback, and ratio support. */
@Component({
  selector: "fast-image",
  imports: [FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div
      [attr.data-status]="status()"
      [attr.class]="cn('relative inline-flex overflow-hidden bg-subtle align-middle', radiusClass(), className())"
      [style.aspectRatio]="safeRatio()"
    >
      @if (!errored() && src()) {
        <img
          #imgEl
          [src]="src()"
          [alt]="alt()"
          [attr.loading]="loading() ?? null"
          (load)="loaded.set(true)"
          (error)="errored.set(true)"
          [attr.class]="
            cn(
              'block size-full transition-opacity duration-200 motion-reduce:transition-none',
              fitClass(),
              loaded() ? 'opacity-100' : 'opacity-0'
            )
          "
        />
      }
      @if (errored() || !src()) {
        <div
          role="img"
          [attr.aria-label]="alt()"
          class="flex size-full flex-col items-center justify-center gap-1 p-3 text-center text-caption text-fg-tertiary"
        >
          <fast-icon [icon]="brokenIcon" className="size-5 opacity-70" />
          @if (fallbackText()) {
            <span>{{ fallbackText() }}</span>
          }
        </div>
      }
    </div>
  `,
})
export class FastImageComponent {
  protected readonly cn = cn;
  protected readonly brokenIcon = ImageOff;
  protected readonly loaded = signal(false);
  protected readonly errored = signal(false);
  private readonly imgEl = viewChild<ElementRef<HTMLImageElement>>("imgEl");

  readonly src = input.required<string>();
  readonly alt = input.required<string>();
  readonly ratio = input<number | undefined>(undefined);
  readonly fit = input<ImageFit>("cover");
  readonly radius = input<ImageRadius>("md");
  readonly loading = input<"eager" | "lazy" | undefined>(undefined);
  readonly fallbackText = input<string | undefined>(undefined);
  readonly className = input<string>("");

  protected readonly safeRatio = computed(() => {
    const r = this.ratio();
    return r !== undefined && Number.isFinite(r) && r > 0 ? r : null;
  });
  protected readonly status = computed(() =>
    this.errored() || !this.src() ? "error" : this.loaded() ? "loaded" : "loading",
  );
  protected readonly radiusClass = computed(() => IMAGE_RADIUS[this.radius()]);
  protected readonly fitClass = computed(() => IMAGE_FIT[this.fit()]);

  constructor() {
    effect(() => {
      this.src();
      this.loaded.set(false);
      this.errored.set(false);
    });
    effect(() => {
      const el = this.imgEl()?.nativeElement;
      if (el && el.complete && el.naturalWidth > 0) {
        this.loaded.set(true);
      }
    });
  }
}

const INDICATOR_DOT_TONES: Record<IndicatorTone, string> = {
  brand: "bg-primary",
  error: "bg-error-solid",
  success: "bg-success-solid",
  warning: "bg-warning-solid",
  info: "bg-info-solid",
  neutral: "bg-neutral-solid",
  pending: "bg-pending-solid",
  reserved: "bg-reserved-solid",
};

/** WCAG AA contrast-verified count badge tokens (avoids low-contrast white-on-green/grey). */
const INDICATOR_BADGE_TONES: Record<IndicatorTone, string> = {
  brand: "bg-primary text-on-primary",
  error: "bg-error-solid text-on-destructive",
  success: "bg-success-tint text-success-text border border-success-border",
  warning: "bg-warning-tint text-warning-text border border-warning-border",
  info: "bg-info-tint text-info-text border border-info-border",
  neutral: "bg-neutral-tint text-neutral-text border border-neutral-border",
  pending: "bg-pending-tint text-pending-text border border-pending-border",
  reserved: "bg-reserved-tint text-reserved-text border border-reserved-border",
};

const INDICATOR_POS: Record<IndicatorPosition, string> = {
  "top-end": "-top-1 -inset-e-1",
  "top-start": "-top-1 -inset-s-1",
  "bottom-end": "-bottom-1 -inset-e-1",
  "bottom-start": "-bottom-1 -inset-s-1",
};

/** Status dot or WCAG AA count badge anchored on a logical corner of any child element. */
@Component({
  selector: "fast-indicator",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <span [attr.class]="cn('relative inline-flex', className())">
      <ng-content />
      @if (!hidden()) {
        <span aria-hidden="true" [attr.class]="badgeClass()">
          @if (!isDot()) {
            {{ formattedCount() }}
          }
        </span>
        @if (ariaLabel()) {
          <span class="sr-only">{{ ariaLabel() }}</span>
        }
      }
    </span>
  `,
})
export class FastIndicatorComponent {
  protected readonly cn = cn;

  readonly count = input<number | undefined>(undefined);
  readonly max = input<number>(99);
  readonly dot = input(false, { transform: booleanAttribute });
  readonly tone = input<IndicatorTone>("error");
  readonly position = input<IndicatorPosition>("top-end");
  readonly pulse = input(false, { transform: booleanAttribute });
  readonly hidden = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  protected readonly isDot = computed(() => this.dot() || this.count() === undefined);

  protected readonly formattedCount = computed(() => {
    const val = this.count() ?? 0;
    const cap = this.max();
    return val > cap ? `${cap}+` : String(val);
  });

  protected readonly badgeClass = computed(() =>
    cn(
      "pointer-events-none absolute z-1 inline-flex items-center justify-center rounded-pill font-bold ring-2 ring-surface",
      this.isDot() ? INDICATOR_DOT_TONES[this.tone()] : INDICATOR_BADGE_TONES[this.tone()],
      INDICATOR_POS[this.position()],
      this.isDot() ? "size-2.5" : "h-4.5 min-w-4.5 px-1 text-micro leading-none tabular-nums",
      this.pulse() && this.isDot() && "animate-pulse motion-reduce:animate-none",
    ),
  );
}
