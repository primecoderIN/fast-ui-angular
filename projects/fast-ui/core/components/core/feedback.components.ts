import { isPlatformBrowser } from "@angular/common";
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  forwardRef,
  inject,
  input,
  output,
  PLATFORM_ID,
  signal,
  viewChild,
} from "@angular/core";
import {
  ArrowDown,
  ArrowUp,
  Check,
  CircleAlert,
  CircleCheck,
  Copy,
  Info,
  Lock,
  Search,
  SearchX,
  TriangleAlert,
  X,
} from "lucide";
import { encode } from "uqr";
import { circleStroke, clampProgress } from "../../helpers/progress-math";
import { qrPath } from "../../helpers/qr-path";
import { FastIconComponent } from "../../icons/icon.component";
import type { FastIconName, FastIconNode } from "../../icons/icons";
import type { ToneName } from "../../types/tone";
import { cn } from "../../utils/cn";
import { focusSoon } from "../../utils/first-field";
import { FastButtonComponent } from "../button/button.component";
import { FastIconTileComponent, FastStateIconComponent } from "./display.components";

export type AlertTone = "success" | "warning" | "error" | "info" | "neutral";
export type ProgressTone = "brand" | "primary" | "success" | "warning" | "error";
export type ProgressCircleSize = "small" | "medium" | "large";
export type ResultStatus = "success" | "error" | "warning" | "info" | "not-found" | "forbidden";
export type CardVariant = "default" | "subtle" | "outlined" | "elevated" | "standard" | "info" | "action";
export type CardPadding = "none" | "small" | "medium" | "large";
export type StatTrend = "up" | "down" | "flat";
export type StatSentiment = "positive" | "negative" | "neutral";
export type StatGroupVariant = "cards" | "divided" | "strip";

export interface NotificationAction {
  label: string;
  onClick?: (() => void) | undefined;
}

export interface NotificationItem {
  id: string;
  title: string;
  description?: string | undefined;
  timestamp?: string | undefined;
  read?: boolean | undefined;
  unread?: boolean | undefined;
  tone?: AlertTone | undefined;
  action?: NotificationAction | undefined;
}

export interface NotificationListLabels {
  markRead: string;
  dismiss: string;
  empty: string;
  list?: string | undefined;
  unread?: string | undefined;
}

export interface CodeSnippetLabels {
  copy: string;
  copied: string;
}

const ALERT_STYLES: Record<AlertTone, { wrap: string; iconColor: string; icon: FastIconNode }> = {
  success: {
    wrap: "border-success-border bg-success-wash text-success-text",
    iconColor: "text-success-solid",
    icon: CircleCheck,
  },
  warning: {
    wrap: "border-warning-border bg-warning-wash text-warning-text",
    iconColor: "text-warning-solid",
    icon: TriangleAlert,
  },
  error: {
    wrap: "border-error-border bg-error-wash text-error-text",
    iconColor: "text-error-solid",
    icon: CircleAlert,
  },
  info: {
    wrap: "border-info-border bg-info-wash text-info-text",
    iconColor: "text-info-solid",
    icon: Info,
  },
  neutral: {
    wrap: "border-neutral-border bg-neutral-wash text-neutral-text",
    iconColor: "text-neutral-solid",
    icon: Info,
  },
};

/** Contextual banner alert with optional title, description, inline action, and dismiss control. */
@Component({
  selector: "fast-alert",
  imports: [FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div [attr.role]="tone() === 'error' ? 'alert' : 'status'" [attr.class]="alertClass()">
      <fast-icon [icon]="toneConfig().icon" [className]="cn('mt-0.5 size-4.5 shrink-0', toneConfig().iconColor)" />
      <div class="min-w-0 flex-1">
        @if (title()) {
          <div class="text-body-sm font-semibold text-fg">{{ title() }}</div>
        }
        @if (description()) {
          <div class="mt-0.5 text-caption text-fg-secondary">{{ description() }}</div>
        }
        <ng-content />
      </div>
      @if (actionLabel()) {
        <button
          type="button"
          (click)="actionClick.emit()"
          class="shrink-0 cursor-pointer rounded-sm px-2 py-1 text-caption font-semibold text-current underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
        >
          {{ actionLabel() }}
        </button>
      }
      @if (dismissible()) {
        <button
          type="button"
          [attr.aria-label]="dismissLabel()"
          (click)="dismissed.emit()"
          class="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-sm text-fg-tertiary hover:bg-subtle hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
        >
          <fast-icon [icon]="closeIcon" className="size-4" />
        </button>
      }
    </div>
  `,
})
export class FastAlertComponent {
  protected readonly cn = cn;
  protected readonly closeIcon = X;

  readonly tone = input<AlertTone>("info");
  readonly title = input<string | undefined>(undefined);
  readonly description = input<string | undefined>(undefined);
  readonly actionLabel = input<string | undefined>(undefined);
  readonly dismissible = input<boolean>(false);
  readonly dismissLabel = input<string>("Dismiss");
  readonly className = input<string>("");

  readonly actionClick = output<void>();
  readonly dismissed = output<void>();

  protected readonly toneConfig = computed(() => ALERT_STYLES[this.tone()]);
  protected readonly alertClass = computed(() =>
    cn("flex items-start gap-3 rounded-lg border p-4", this.toneConfig().wrap, this.className()),
  );
}

const SPINNER_SIZES: Record<"tiny" | "small" | "medium" | "large", string> = {
  tiny: "size-3.5",
  small: "size-4",
  medium: "size-5",
  large: "size-8",
};

/** Crisp SVG arc spinner with delayed screen-reader live-region announcement and reduced-motion support. */
@Component({
  selector: "fast-spinner",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <span
      [attr.role]="label() ? 'status' : null"
      [attr.aria-hidden]="label() ? null : 'true'"
      [attr.class]="cn('inline-flex items-center justify-center', className())"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        [attr.class]="
          cn(
            'shrink-0 animate-spin motion-reduce:animate-none',
            sizeClass(),
            inherit() ? 'text-current' : 'text-primary'
          )
        "
      >
        <circle
          cx="12"
          cy="12"
          r="9"
          fill="none"
          [attr.stroke]="inherit() ? 'currentColor' : 'var(--fast-line)'"
          [attr.stroke-opacity]="inherit() ? '0.25' : '1'"
          stroke-width="2.5"
        />
        <path d="M12 3a9 9 0 0 1 9 9" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2.5" />
      </svg>
      @if (label()) {
        <span class="sr-only">{{ announced() ? label() : "" }}</span>
      }
    </span>
  `,
})
export class FastSpinnerComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly cn = cn;
  protected readonly announced = signal(false);

  readonly size = input<"tiny" | "small" | "medium" | "large">("medium");
  readonly inherit = input<boolean>(false);
  readonly label = input<string | undefined>("Loading");
  readonly className = input<string>("");

  protected readonly sizeClass = computed(() => SPINNER_SIZES[this.size()]);

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      const id = setTimeout(() => this.announced.set(true), 100);
      this.destroyRef.onDestroy(() => clearTimeout(id));
    } else {
      this.announced.set(true);
    }
  }
}

const PROGRESS_TONES: Record<ProgressTone, { fill: string; track: string }> = {
  brand: { fill: "bg-primary", track: "bg-primary-light" },
  primary: { fill: "bg-primary", track: "bg-primary-light" },
  success: { fill: "bg-success-solid", track: "bg-success-tint" },
  warning: { fill: "bg-warning-solid", track: "bg-warning-tint" },
  error: { fill: "bg-error-solid", track: "bg-error-tint" },
};

/** Linear determinate or indeterminate progress indicator with tone-tinted track and reduced-motion support. */
@Component({
  selector: "fast-progress-bar",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div [attr.class]="cn('w-full', className())">
      @if (showLabel() || displayValue()) {
        <div class="mb-1 flex items-center justify-between text-caption text-fg-secondary">
          <span>{{ ariaLabel() ?? "" }}</span>
          @if (displayValue() || clamped()) {
            <span class="font-semibold text-fg tabular-nums">{{
              displayValue() ?? Math.round(clamped()!.percent) + "%"
            }}</span>
          }
        </div>
      }
      <div
        role="progressbar"
        [attr.aria-label]="ariaLabel() ?? 'Progress'"
        [attr.aria-valuemin]="clamped() ? 0 : null"
        [attr.aria-valuemax]="clamped() ? clamped()!.max : null"
        [attr.aria-valuenow]="clamped() ? clamped()!.value : null"
        [attr.aria-valuetext]="valueText() ?? null"
        [attr.class]="trackClass()"
      >
        @if (clamped()) {
          <div
            [attr.class]="
              cn(
                'h-full rounded-pill transition-[width] duration-200 ease-standard motion-reduce:transition-none',
                fillClass()
              )
            "
            [style.width.%]="clamped()!.percent"
          ></div>
        } @else {
          <div
            [attr.class]="
              cn(
                'absolute inset-y-0 inset-s-[-40%] w-2/5 animate-slide rounded-pill motion-reduce:inset-s-0 motion-reduce:w-full motion-reduce:animate-none motion-reduce:opacity-60',
                fillClass()
              )
            "
          ></div>
        }
      </div>
    </div>
  `,
})
export class FastProgressBarComponent {
  protected readonly cn = cn;
  protected readonly Math = Math;

  readonly value = input<number | null | undefined>(undefined);
  readonly max = input<number>(100);
  readonly tone = input<ProgressTone>("brand");
  readonly size = input<"thin" | "small" | "medium" | "large">("medium");
  readonly showLabel = input<boolean>(false);
  readonly displayValue = input<string | undefined>(undefined);
  readonly valueText = input<string | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  protected readonly clamped = computed(() => {
    const val = this.value();
    return val === undefined || val === null ? null : clampProgress(val, this.max());
  });
  protected readonly fillClass = computed(() => PROGRESS_TONES[this.tone()].fill);
  protected readonly trackClass = computed(() =>
    cn(
      "relative w-full overflow-hidden rounded-pill",
      PROGRESS_TONES[this.tone()].track,
      this.size() === "thin"
        ? "h-0.5"
        : this.size() === "small"
          ? "h-1.5"
          : this.size() === "large"
            ? "h-2.5"
            : "h-1.5",
    ),
  );
}

const CIRCLE_STROKE_TONE: Record<ProgressTone, { stroke: string; track: string }> = {
  brand: { stroke: "stroke-primary", track: "stroke-primary-light" },
  primary: { stroke: "stroke-primary", track: "stroke-primary-light" },
  success: { stroke: "stroke-success-solid", track: "stroke-success-tint" },
  warning: { stroke: "stroke-warning-solid", track: "stroke-warning-tint" },
  error: { stroke: "stroke-error-solid", track: "stroke-error-tint" },
};

const CIRCLE_DIMS: Record<ProgressCircleSize, number> = { small: 40, medium: 64, large: 96 };

/** Circular SVG progress ring supporting determinate percentage, centre slot, or indeterminate spinning mode. */
@Component({
  selector: "fast-progress-circle",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div
      role="progressbar"
      [attr.aria-label]="ariaLabel() ?? 'Progress'"
      [attr.aria-valuemin]="clamped() ? 0 : null"
      [attr.aria-valuemax]="clamped() ? clamped()!.max : null"
      [attr.aria-valuenow]="clamped() ? clamped()!.value : null"
      [attr.aria-valuetext]="valueText() ?? null"
      [attr.class]="cn('relative inline-flex items-center justify-center', className())"
      [style.width.px]="dim()"
      [style.height.px]="dim()"
    >
      <svg
        aria-hidden="true"
        [attr.width]="dim()"
        [attr.height]="dim()"
        viewBox="0 0 64 64"
        [attr.class]="clamped() ? '-rotate-90' : 'animate-spin motion-reduce:animate-none'"
      >
        <circle
          cx="32"
          cy="32"
          [attr.r]="radius()"
          fill="none"
          [attr.class]="tonePalette().track"
          [attr.stroke-width]="strokeWidth()"
        />
        <circle
          cx="32"
          cy="32"
          [attr.r]="radius()"
          fill="none"
          stroke-linecap="round"
          [attr.class]="
            cn(
              tonePalette().stroke,
              'transition-[stroke-dashoffset] duration-250 ease-standard motion-reduce:transition-none'
            )
          "
          [attr.stroke-width]="strokeWidth()"
          [attr.stroke-dasharray]="stroke().circumference"
          [attr.stroke-dashoffset]="stroke().offset"
        />
      </svg>
      <span class="absolute flex items-center justify-center text-caption font-semibold text-fg tabular-nums">
        <ng-content />
        @if (showLabel() && clamped()) {
          <span>{{ Math.round(clamped()!.percent) }}%</span>
        }
      </span>
    </div>
  `,
})
export class FastProgressCircleComponent {
  protected readonly cn = cn;
  protected readonly Math = Math;

  readonly value = input<number | null | undefined>(undefined);
  readonly max = input<number>(100);
  readonly tone = input<ProgressTone>("brand");
  readonly size = input<ProgressCircleSize>("medium");
  readonly strokeWidth = input<number>(5);
  readonly showLabel = input<boolean>(true);
  readonly valueText = input<string | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  protected readonly dim = computed(() => CIRCLE_DIMS[this.size()]);
  protected readonly radius = computed(() => (64 - this.strokeWidth()) / 2);
  protected readonly clamped = computed(() => {
    const val = this.value();
    return val === undefined || val === null ? null : clampProgress(val, this.max());
  });
  protected readonly stroke = computed(() => circleStroke(this.clamped()?.percent ?? 28, this.radius()));
  protected readonly tonePalette = computed(() => CIRCLE_STROKE_TONE[this.tone()]);
}

/** Single pulsing skeleton placeholder block. */
@Component({
  selector: "fast-skeleton-item",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div
      aria-hidden="true"
      [style.width]="width() ?? null"
      [style.height]="height() ?? null"
      [attr.class]="
        cn(
          'animate-pulse bg-muted motion-reduce:animate-none',
          shape() === 'circle' ? 'rounded-full' : shape() === 'pill' ? 'rounded-pill' : 'rounded-md',
          className()
        )
      "
    ></div>
  `,
})
export class FastSkeletonItemComponent {
  protected readonly cn = cn;

  readonly shape = input<"rect" | "circle" | "pill">("rect");
  readonly width = input<string | undefined>(undefined);
  readonly height = input<string | undefined>("1rem");
  readonly className = input<string>("");
}

/** Multi-line text skeleton block announcing loading via `role="progressbar" aria-busy="true"`. */
@Component({
  selector: "fast-skeleton-text",
  imports: [FastSkeletonItemComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div
      role="progressbar"
      aria-busy="true"
      [attr.aria-label]="label()"
      [attr.class]="cn('flex flex-col gap-2', className())"
    >
      @for (idx of indices(); track idx; let last = $last) {
        <fast-skeleton-item height="0.875rem" [width]="last && lines() > 1 ? '60%' : '100%'" />
      }
    </div>
  `,
})
export class FastSkeletonTextComponent {
  protected readonly cn = cn;

  readonly lines = input<number>(3);
  readonly label = input<string>("Loading content");
  readonly className = input<string>("");

  protected readonly indices = computed(() => Array.from({ length: Math.max(1, this.lines()) }, (_, i) => i));
}

/** Card-shaped skeleton loader announcing loading via `role="progressbar" aria-busy="true"`. */
@Component({
  selector: "fast-skeleton-card",
  imports: [FastSkeletonItemComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div
      role="progressbar"
      aria-busy="true"
      [attr.aria-label]="label()"
      [attr.class]="cn('rounded-lg border border-line bg-surface p-4', className())"
    >
      @if (hasMedia()) {
        <fast-skeleton-item height="8rem" className="mb-4 w-full" />
      }
      <fast-skeleton-item height="1.25rem" width="55%" className="mb-3" />
      <div class="flex flex-col gap-2">
        @for (idx of indices(); track idx; let last = $last) {
          <fast-skeleton-item height="0.875rem" [width]="last && lines() > 1 ? '60%' : '100%'" />
        }
      </div>
    </div>
  `,
})
export class FastSkeletonCardComponent {
  protected readonly cn = cn;

  readonly hasMedia = input<boolean>(false);
  readonly lines = input<number>(3);
  readonly label = input<string>("Loading card");
  readonly className = input<string>("");

  protected readonly indices = computed(() => Array.from({ length: Math.max(1, this.lines()) }, (_, i) => i));
}

/** Tabular skeleton loader announcing loading via `role="progressbar" aria-busy="true"`. */
@Component({
  selector: "fast-skeleton-table",
  imports: [FastSkeletonItemComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div
      role="progressbar"
      aria-busy="true"
      [attr.aria-label]="label()"
      [attr.class]="cn('overflow-hidden rounded-lg border border-line bg-surface', className())"
    >
      <div
        class="grid gap-3 border-b border-line bg-faint p-3"
        [style.gridTemplateColumns]="'repeat(' + columns() + ', minmax(0, 1fr))'"
      >
        @for (c of colIndices(); track c) {
          <fast-skeleton-item height="0.75rem" width="70%" />
        }
      </div>
      @for (r of rowIndices(); track r) {
        <div
          class="grid gap-3 border-b border-line-subtle p-3 last:border-b-0"
          [style.gridTemplateColumns]="'repeat(' + columns() + ', minmax(0, 1fr))'"
        >
          @for (c of colIndices(); track c) {
            <fast-skeleton-item height="0.875rem" />
          }
        </div>
      }
    </div>
  `,
})
export class FastSkeletonTableComponent {
  protected readonly cn = cn;

  readonly rows = input<number>(5);
  readonly columns = input<number>(4);
  readonly label = input<string>("Loading table");
  readonly className = input<string>("");

  protected readonly rowIndices = computed(() => Array.from({ length: Math.max(1, this.rows()) }, (_, i) => i));
  protected readonly colIndices = computed(() => Array.from({ length: Math.max(1, this.columns()) }, (_, i) => i));
}

/** Empty collection placeholder with semantic icon, optional live-region announcement, and action slot. */
@Component({
  selector: "fast-empty-state",
  imports: [FastStateIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div
      [attr.role]="announce() === 'assertive' ? 'alert' : announce() === 'polite' ? 'status' : null"
      [attr.class]="
        cn(
          'flex flex-col items-center justify-center rounded-lg border border-dashed border-line bg-faint text-center',
          compact() || variant() === 'inline' ? 'p-6' : 'p-10',
          className()
        )
      "
    >
      <fast-state-icon
        [tone]="tone()"
        [icon]="icon() ?? defaultIcon"
        [size]="compact() || variant() === 'inline' ? 'small' : 'medium'"
        className="mb-3"
      />
      <p class="m-0 text-body font-bold text-fg">{{ title() }}</p>
      @if (description()) {
        <p class="m-0 mt-1.5 max-w-md text-body-sm text-fg-secondary">{{ description() }}</p>
      }
      <div class="mt-4 flex flex-wrap items-center justify-center gap-2 empty:hidden">
        <ng-content />
      </div>
    </div>
  `,
})
export class FastEmptyStateComponent {
  protected readonly cn = cn;
  protected readonly defaultIcon = Search;

  readonly title = input.required<string>();
  readonly description = input<string | undefined>(undefined);
  readonly icon = input<FastIconNode | FastIconName | null | undefined>(null);
  readonly tone = input<ToneName>("neutral");
  readonly variant = input<"page" | "inline">("page");
  readonly announce = input<"none" | "polite" | "assertive">("none");
  readonly compact = input<boolean>(false);
  readonly className = input<string>("");
}

/** Full-section outcome display (`success`, `error`, `warning`, `info`, `not-found`, `forbidden`). */
@Component({
  selector: "fast-result",
  imports: [FastStateIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div
      [attr.data-status]="status()"
      [attr.role]="announce() === 'assertive' ? 'alert' : announce() === 'polite' ? 'status' : null"
      [attr.class]="
        cn(
          'flex flex-col items-center justify-center rounded-xl border border-line bg-surface p-8 text-center',
          className()
        )
      "
    >
      <fast-state-icon [tone]="stateTone()" [icon]="icon() ?? statusIcon()" size="large" />
      @switch (headingLevel()) {
        @case ("h1") {
          <h1 class="m-0 mt-4 text-h2 text-fg">{{ title() }}</h1>
        }
        @case ("h3") {
          <h3 class="m-0 mt-4 text-h3 text-fg">{{ title() }}</h3>
        }
        @default {
          <h2 class="m-0 mt-4 text-h2 text-fg">{{ title() }}</h2>
        }
      }
      @if (description()) {
        <p class="m-0 mt-2 max-w-md text-body text-fg-secondary">{{ description() }}</p>
      }
      <div class="mt-6 flex flex-wrap items-center justify-center gap-2 empty:hidden">
        <ng-content />
      </div>
    </div>
  `,
})
export class FastResultComponent {
  protected readonly cn = cn;

  readonly status = input<ResultStatus>("info");
  readonly title = input.required<string>();
  readonly description = input<string | undefined>(undefined);
  readonly icon = input<FastIconNode | FastIconName | null | undefined>(null);
  readonly headingLevel = input<"h1" | "h2" | "h3">("h2");
  readonly announce = input<"none" | "polite" | "assertive">("none");
  readonly className = input<string>("");

  protected readonly stateTone = computed<ToneName>(() => {
    const s = this.status();
    if (s === "not-found") return "neutral";
    if (s === "forbidden") return "error";
    return s;
  });

  protected readonly statusIcon = computed<FastIconNode | null>(() => {
    const s = this.status();
    if (s === "not-found") return SearchX;
    if (s === "forbidden") return Lock;
    return null;
  });
}

/** Translucent veil with centred spinner covering a region (`aria-busy` + `inert` + valid `rounded-[inherit]`). */
@Component({
  selector: "fast-loading-overlay",
  imports: [FastSpinnerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div
      [attr.aria-busy]="isBusy() ? 'true' : null"
      [attr.data-loading]="isBusy() ? '' : null"
      [attr.class]="cn('relative', className())"
    >
      <div [attr.inert]="isBusy() ? '' : null">
        <ng-content />
      </div>
      @if (isBusy()) {
        <div
          [attr.class]="
            cn(
              'absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 rounded-[inherit] bg-surface/85',
              blur() && 'backdrop-blur-[2px]'
            )
          "
        >
          <fast-spinner [label]="showLabel() ? undefined : label()" [size]="size()" />
          @if (showLabel() && label()) {
            <span role="status" class="text-caption font-medium text-fg-secondary">{{ label() }}</span>
          }
        </div>
      }
    </div>
  `,
})
export class FastLoadingOverlayComponent {
  protected readonly cn = cn;

  readonly visible = input<boolean>(false);
  readonly loading = input<boolean>(false);
  readonly label = input<string>("Loading");
  readonly showLabel = input<boolean>(true);
  readonly size = input<"small" | "medium" | "large">("large");
  readonly blur = input<boolean>(true);
  readonly className = input<string>("");

  protected readonly isBusy = computed(() => this.visible() || this.loading());
}

/** Persistent inbox-style notification list in a semantic `<ul>` with `StateIcon`, unread badges, and focus restoration. */
@Component({
  selector: "fast-notification-list",
  imports: [FastIconComponent, FastButtonComponent, FastStateIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div #rootEl [attr.class]="cn('overflow-hidden rounded-lg border border-line bg-surface', className())">
      @if (items().length === 0) {
        <div class="p-6 text-center text-body-sm text-fg-tertiary">{{ labels().empty }}</div>
      } @else {
        <ul
          [attr.aria-label]="labels().list ?? ariaLabel() ?? null"
          class="m-0 list-none divide-y divide-line-subtle p-0"
        >
          @for (item of items(); track item.id; let i = $index) {
            <li
              [attr.data-unread]="isUnread(item) ? '' : null"
              [attr.class]="
                cn(
                  'flex items-start gap-3 p-3.5 transition-colors hover:bg-surface-hover',
                  isUnread(item) && 'bg-primary-pale'
                )
              "
            >
              <fast-state-icon [tone]="item.tone ?? 'info'" size="small" />
              <div class="min-w-0 flex-1">
                <div class="flex items-baseline justify-between gap-2">
                  <span class="inline-flex items-center gap-1.5 text-body-sm font-semibold text-fg">
                    @if (isUnread(item)) {
                      <span aria-hidden="true" class="size-2 shrink-0 rounded-full bg-primary"></span>
                      <span class="sr-only">{{ labels().unread ?? "Unread" }}:</span>
                    }
                    {{ item.title }}
                  </span>
                  @if (item.timestamp) {
                    <span class="shrink-0 text-micro text-fg-tertiary">{{ item.timestamp }}</span>
                  }
                </div>
                @if (item.description) {
                  <p class="m-0 mt-0.5 text-caption text-fg-secondary">{{ item.description }}</p>
                }
                @if (item.action) {
                  <div class="mt-2">
                    <fast-button
                      variant="secondary"
                      size="small"
                      (clicked)="item.action!.onClick?.(); itemClick.emit(item)"
                    >
                      {{ item.action.label }}
                    </fast-button>
                  </div>
                }
              </div>
              <div class="flex shrink-0 items-center gap-1">
                @if (isUnread(item)) {
                  <button
                    type="button"
                    [attr.aria-label]="labels().markRead + ': ' + item.title"
                    (click)="onMarkRead(item.id, i)"
                    class="inline-flex size-7 cursor-pointer items-center justify-center rounded-sm text-fg-tertiary hover:bg-subtle hover:text-primary-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
                  >
                    <fast-icon [icon]="checkIcon" className="size-3.5" />
                  </button>
                }
                <button
                  type="button"
                  [attr.aria-label]="labels().dismiss + ': ' + item.title"
                  (click)="onDismiss(item.id, i)"
                  class="inline-flex size-7 cursor-pointer items-center justify-center rounded-sm text-fg-tertiary hover:bg-subtle hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
                >
                  <fast-icon [icon]="closeIcon" className="size-3.5" />
                </button>
              </div>
            </li>
          }
        </ul>
      }
    </div>
  `,
})
export class FastNotificationListComponent {
  protected readonly cn = cn;
  protected readonly checkIcon = Check;
  protected readonly closeIcon = X;
  private readonly rootEl = viewChild<ElementRef<HTMLDivElement>>("rootEl");

  readonly items = input<readonly NotificationItem[]>([]);
  readonly labels = input<NotificationListLabels>({
    markRead: "Mark as read",
    dismiss: "Dismiss notification",
    empty: "No notifications",
  });
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  readonly itemClick = output<NotificationItem>();
  readonly markRead = output<string>();
  readonly dismiss = output<string>();

  protected isUnread(item: NotificationItem): boolean {
    if (item.unread !== undefined) return item.unread;
    return !item.read;
  }

  protected onMarkRead(id: string, index: number): void {
    this.markRead.emit(id);
    this.restoreItemFocus(index);
  }

  protected onDismiss(id: string, index: number): void {
    this.dismiss.emit(id);
    this.restoreItemFocus(index);
  }

  private restoreItemFocus(index: number): void {
    focusSoon(() => {
      const rows = Array.from(this.rootEl()?.nativeElement.querySelectorAll<HTMLElement>("li") ?? []);
      const row = rows[Math.min(index, rows.length - 1)];
      return row?.querySelector<HTMLElement>("button") ?? null;
    });
  }
}

const CARD_VARIANTS: Record<CardVariant, string> = {
  default: "border-line bg-surface shadow-card",
  standard: "border-line bg-surface shadow-card",
  info: "border-line bg-surface",
  action: "border-line bg-surface shadow-action",
  subtle: "border-line-subtle bg-faint",
  outlined: "border-line-strong bg-surface",
  elevated: "border-line bg-surface shadow-md",
};

const CARD_PADDING: Record<CardPadding, string> = {
  none: "overflow-hidden p-0",
  small: "p-3",
  medium: "p-5",
  large: "p-6",
};

/** Surface container grouping related content with accessible interactive keyboard support (`role="button"`). */
@Component({
  selector: "fast-card",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div
      [attr.role]="interactive() ? 'button' : null"
      [attr.tabindex]="interactive() ? 0 : null"
      [attr.class]="cardClass()"
      (click)="onActivate($event)"
      (keydown.enter)="onKeyActivate($event)"
      (keydown.space)="onKeyActivate($event)"
    >
      <ng-content />
    </div>
  `,
})
export class FastCardComponent {
  readonly variant = input<CardVariant>("default");
  readonly padding = input<CardPadding>("medium");
  readonly interactive = input<boolean>(false);
  readonly className = input<string>("");

  readonly activated = output<Event>();

  protected readonly cardClass = computed(() =>
    cn(
      "flex flex-col gap-3 rounded-lg border text-fg",
      CARD_VARIANTS[this.variant()],
      CARD_PADDING[this.padding()],
      this.interactive() &&
        "cursor-pointer transition-[border-color,box-shadow] duration-150 hover:border-primary hover:shadow-md focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none",
      this.className(),
    ),
  );

  protected onActivate(event: MouseEvent): void {
    if (this.interactive()) this.activated.emit(event);
  }

  protected onKeyActivate(event: Event): void {
    if (!this.interactive()) return;
    event.preventDefault();
    this.activated.emit(event);
  }
}

/** KPI summary tile with decoupled trend direction vs sentiment, `<fast-icon-tile>`, and strip/card presentation. */
@Component({
  selector: "fast-stat",
  imports: [FastIconComponent, FastIconTileComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (isStrip()) {
      <div [attr.class]="cn('flex min-h-21.5 items-center gap-3.5 px-6 py-4.75', className())">
        <span class="text-figure whitespace-nowrap text-primary-large tabular-nums">{{ value() }}</span>
        <span class="flex min-w-0 flex-col">
          <span class="mb-1 text-body-sm font-semibold text-fg">{{ label() }}</span>
          @if (helperText()) {
            <span class="text-caption font-normal text-fg-tertiary">{{ helperText() }}</span>
          }
          @if (delta()) {
            <span
              [attr.class]="cn('mt-0.5 inline-flex items-center gap-0.5 text-tiny font-semibold', sentimentClass())"
            >
              @if (trend() === "up") {
                <fast-icon [icon]="arrowUp" className="size-3" />
              } @else if (trend() === "down") {
                <fast-icon [icon]="arrowDown" className="size-3" />
              }
              {{ delta() }}
            </span>
          }
        </span>
      </div>
    } @else {
      <div [attr.class]="cn('flex flex-col gap-1.5 rounded-lg border border-line bg-surface p-4', className())">
        <div class="flex items-center justify-between gap-2">
          <span class="text-caption font-medium text-fg-secondary">{{ label() }}</span>
          @if (icon()) {
            <fast-icon-tile [icon]="icon()" [tone]="tone()" size="small" />
          }
        </div>
        <div class="flex items-baseline gap-2">
          <span class="text-figure text-fg tabular-nums">{{ value() }}</span>
          @if (delta()) {
            <span [attr.class]="cn('inline-flex items-center gap-0.5 text-caption font-semibold', sentimentClass())">
              @if (trend() === "up") {
                <fast-icon [icon]="arrowUp" className="size-3.5" />
              } @else if (trend() === "down") {
                <fast-icon [icon]="arrowDown" className="size-3.5" />
              }
              {{ delta() }}
            </span>
          }
        </div>
        @if (helperText()) {
          <span class="text-caption text-fg-tertiary">{{ helperText() }}</span>
        }
      </div>
    }
  `,
})
export class FastStatComponent {
  private readonly group = inject<FastStatGroupComponent | null>(
    forwardRef(() => FastStatGroupComponent),
    { optional: true },
  );

  protected readonly cn = cn;
  protected readonly arrowUp = ArrowUp;
  protected readonly arrowDown = ArrowDown;
  protected readonly isStrip = computed(() => this.group?.variant() === "strip");

  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly delta = input<string | undefined>(undefined);
  readonly trend = input<StatTrend>("flat");
  readonly sentiment = input<StatSentiment | undefined>(undefined);
  readonly tone = input<"brand" | ToneName>("brand");
  readonly helperText = input<string | undefined>(undefined);
  readonly icon = input<FastIconNode | FastIconName | null | undefined>(null);
  readonly className = input<string>("");

  protected readonly sentimentClass = computed(() => {
    const s =
      this.sentiment() ?? (this.trend() === "up" ? "positive" : this.trend() === "down" ? "negative" : "neutral");
    return s === "positive" ? "text-success-text" : s === "negative" ? "text-error-text" : "text-fg-secondary";
  });
}

/** Responsive container arranging multiple `FastStatComponent` items. */
@Component({
  selector: "fast-stat-group",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div
      [attr.role]="ariaLabel() ? 'region' : null"
      [attr.aria-label]="ariaLabel() ?? null"
      [attr.class]="groupClass()"
    >
      <ng-content />
    </div>
  `,
})
export class FastStatGroupComponent {
  readonly variant = input<StatGroupVariant>("cards");
  readonly columns = input<2 | 3 | 4>(3);
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  protected readonly groupClass = computed(() =>
    cn(
      "grid gap-3",
      this.columns() === 2
        ? "grid-cols-1 sm:grid-cols-2"
        : this.columns() === 4
          ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
          : "grid-cols-1 sm:grid-cols-3",
      (this.variant() === "divided" || this.variant() === "strip") &&
        "gap-0 overflow-hidden rounded-lg border border-line bg-surface [&>fast-stat:not(:last-child)>div]:border-b [&>fast-stat:not(:last-child)>div]:border-line [&>fast-stat:not(:last-child)>div]:sm:border-e [&>fast-stat:not(:last-child)>div]:sm:border-b-0 [&>fast-stat>div]:rounded-none [&>fast-stat>div]:border-0",
      this.className(),
    ),
  );
}

/** Monospace code block or inline code chip with clipboard copy and proper timer cleanup. */
@Component({
  selector: "fast-code-snippet",
  imports: [FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (variant() === "inline") {
      <span
        [attr.class]="
          cn(
            'inline-flex items-center gap-1 rounded-sm border border-line bg-subtle px-1.5 py-0.5 font-mono text-caption text-fg',
            className()
          )
        "
      >
        <code [attr.data-language]="language() ?? null">{{ code() }}</code>
        @if (copyable()) {
          <button
            type="button"
            [attr.aria-label]="copied() ? labels().copied : labels().copy"
            (click)="copyCode()"
            class="inline-flex size-5 cursor-pointer items-center justify-center rounded-sm text-fg-secondary hover:bg-surface-hover hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
          >
            <fast-icon [icon]="copied() ? checkIcon : copyIcon" className="size-3.25" />
          </button>
          <span role="status" class="sr-only">{{ copied() ? labels().copied : "" }}</span>
        }
      </span>
    } @else {
      <div [attr.class]="cn('relative rounded-md border border-line bg-subtle', className())">
        <pre
          tabindex="0"
          [attr.class]="
            cn(
              'm-0 overflow-x-auto p-3 font-mono text-caption leading-[1.6] text-fg outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset',
              copyable() && 'pe-12'
            )
          "
        ><code [attr.data-language]="language() ?? null">{{ code() }}</code></pre>
        @if (copyable()) {
          <button
            type="button"
            [attr.aria-label]="copied() ? labels().copied : labels().copy"
            (click)="copyCode()"
            class="absolute inset-e-1.5 top-1.5 inline-flex size-7.5 cursor-pointer items-center justify-center rounded-md text-fg-secondary transition-colors hover:bg-surface-hover hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
          >
            <fast-icon [icon]="copied() ? checkIcon : copyIcon" className="size-4" />
          </button>
          <span role="status" class="sr-only">{{ copied() ? labels().copied : "" }}</span>
        }
      </div>
    }
  `,
})
export class FastCodeSnippetComponent {
  private readonly destroyRef = inject(DestroyRef);
  protected readonly cn = cn;
  protected readonly copyIcon = Copy;
  protected readonly checkIcon = Check;
  protected readonly copied = signal(false);
  private resetTimer: ReturnType<typeof setTimeout> | null = null;

  readonly code = input.required<string>();
  readonly variant = input<"block" | "inline">("block");
  readonly language = input<string | undefined>(undefined);
  readonly copyable = input<boolean>(true);
  readonly copiedDuration = input<number>(2000);
  readonly labels = input<CodeSnippetLabels>({ copy: "Copy", copied: "Copied" });
  readonly className = input<string>("");

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.resetTimer !== null) clearTimeout(this.resetTimer);
    });
  }

  protected async copyCode(): Promise<void> {
    if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) return;
    try {
      await navigator.clipboard.writeText(this.code());
      this.copied.set(true);
      if (this.resetTimer !== null) clearTimeout(this.resetTimer);
      this.resetTimer = setTimeout(() => {
        this.copied.set(false);
        this.resetTimer = null;
      }, this.copiedDuration());
    } catch {
      // Ignore denied clipboard permissions.
    }
  }
}

/** Keyboard key cap indicator (e.g. `Ctrl` + `K`). */
@Component({
  selector: "fast-kbd",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (keys() && keys()!.length > 0) {
      <span [attr.class]="cn('inline-flex items-center gap-1', className())">
        @for (key of keys()!; track $index) {
          <kbd
            class="inline-flex min-w-5 items-center justify-center rounded-sm border border-b-2 border-line bg-subtle px-1.5 py-0.5 font-mono text-tiny leading-[1.25] font-medium text-fg-body"
          >
            {{ key }}
          </kbd>
        }
      </span>
    } @else {
      <kbd
        [attr.class]="
          cn(
            'inline-flex min-w-5 items-center justify-center rounded-sm border border-b-2 border-line bg-subtle px-1.5 py-0.5 font-mono text-tiny leading-[1.25] font-medium text-fg-body',
            className()
          )
        "
      >
        <ng-content />
      </kbd>
    }
  `,
})
export class FastKbdComponent {
  protected readonly cn = cn;

  readonly keys = input<readonly string[] | undefined>(undefined);
  readonly className = input<string>("");
}

const LEVEL_TO_ECC: Record<"low" | "medium" | "quartile" | "high", "L" | "M" | "Q" | "H"> = {
  low: "L",
  medium: "M",
  quartile: "Q",
  high: "H",
};

/**
 * Crisp SVG QR code rendered via `uqr` with scanner-safe default black-on-white contrast (never inverted in dark mode),
 * explicit single quiet zone (`border: 0`), safe empty-string guard, and `try/catch` overflow protection.
 */
@Component({
  selector: "fast-qr-code",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (encoded(); as qr) {
      <svg
        role="img"
        [attr.aria-label]="ariaLabel() ?? value()"
        [attr.width]="size()"
        [attr.height]="size()"
        [attr.viewBox]="'0 0 ' + qr.viewBox + ' ' + qr.viewBox"
        shape-rendering="crispEdges"
        [attr.class]="cn('inline-block', className())"
      >
        <rect x="0" y="0" [attr.width]="qr.viewBox" [attr.height]="qr.viewBox" [attr.fill]="background()" />
        <path [attr.d]="qr.path" [attr.fill]="foreground()" />
      </svg>
    }
  `,
})
export class FastQrCodeComponent {
  protected readonly cn = cn;

  readonly value = input.required<string>();
  readonly size = input<number>(160);
  readonly margin = input<number>(4);
  readonly ecc = input<"L" | "M" | "Q" | "H">("M");
  readonly level = input<"low" | "medium" | "quartile" | "high" | undefined>(undefined);
  readonly foreground = input<string>("#000000");
  readonly background = input<string>("#ffffff");
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  protected readonly encoded = computed<{ viewBox: number; path: string } | null>(() => {
    const text = this.value();
    if (!text) return null;
    try {
      const resolvedEcc = this.level() ? LEVEL_TO_ECC[this.level()!] : this.ecc();
      const result = encode(text, { ecc: resolvedEcc, border: 0 });
      const qz = Math.max(0, this.margin());
      return {
        viewBox: result.data.length + qz * 2,
        path: qrPath(result.data, qz),
      };
    } catch {
      return null;
    }
  });
}
