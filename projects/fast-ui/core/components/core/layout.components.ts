import { A11yModule } from "@angular/cdk/a11y";
import { DOCUMENT, isPlatformBrowser, NgTemplateOutlet } from "@angular/common";
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  model,
  PLATFORM_ID,
  signal,
  TemplateRef,
  viewChild,
} from "@angular/core";
import {
  ɵIconChevronDown as ChevronDown,
  ɵIconChevronRight as ChevronRight,
  ɵIconMenu as Menu,
  ɵIconX as X,
} from "../../icons/lucide-nodes";
import { dividerRange, normalizeSizes, reconcileSizes, resizeSizes, sameIds } from "../../helpers/panel-sizes";
import { FastIconComponent } from "../../icons/icon.component";
import { FastUiThemeService } from "../../provider/design-system.service";
import { cn } from "../../utils/cn";
import { acquireScrollLock, focusSoon, moveFocusInList, restoreFocus } from "../../utils/first-field";
import { FastIdService } from "../../utils/id-generator";
import {
  ALIGN,
  GAP,
  JUSTIFY,
  type LayoutAlign,
  type LayoutElement,
  type LayoutGap,
  type LayoutJustify,
} from "../../utils/layout";

export interface AccordionItem {
  id: string;
  title: string;
  content?: string | undefined;
  contentTemplate?: TemplateRef<unknown> | undefined;
  disabled?: boolean | undefined;
}

export interface AppShellLabels {
  openNav: string;
  closeNav: string;
  navigation?: string | undefined;
  skipToContent?: string | undefined;
}

export interface ResizablePanel {
  id: string;
  defaultSize?: number | undefined;
  initialSize?: number | undefined;
  minSize?: number | undefined;
  maxSize?: number | undefined;
  label?: string | undefined;
  content?: string | undefined;
  template?: TemplateRef<unknown> | undefined;
}

export interface ResizablePanelsLabels {
  resizeHandle: string | ((index: number) => string);
}

/** Flex container stacking children vertically or horizontally with design-system spacing tokens. */
@Component({
  selector: "fast-stack",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @switch (tag()) {
      @case ("section") {
        <section [attr.class]="stackClass()"><ng-content /></section>
      }
      @case ("nav") {
        <nav [attr.class]="stackClass()"><ng-content /></nav>
      }
      @case ("ul") {
        <ul [attr.class]="cn('m-0 list-none p-0', stackClass())">
          <ng-content />
        </ul>
      }
      @case ("ol") {
        <ol [attr.class]="cn('m-0 list-none p-0', stackClass())">
          <ng-content />
        </ol>
      }
      @case ("header") {
        <header [attr.class]="stackClass()"><ng-content /></header>
      }
      @case ("footer") {
        <footer [attr.class]="stackClass()"><ng-content /></footer>
      }
      @case ("main") {
        <main [attr.class]="stackClass()"><ng-content /></main>
      }
      @default {
        <div [attr.class]="stackClass()"><ng-content /></div>
      }
    }
  `,
})
export class FastStackComponent {
  protected readonly cn = cn;

  readonly direction = input<"vertical" | "horizontal">("vertical");
  readonly gap = input<LayoutGap>(4);
  readonly align = input<LayoutAlign | undefined>(undefined);
  readonly justify = input<LayoutJustify>("start");
  readonly wrap = input(false, { transform: booleanAttribute });
  readonly tag = input<LayoutElement>("div", { alias: "as" });
  readonly className = input<string>("");

  protected readonly isRow = computed(() => this.direction() === "horizontal");

  protected readonly stackClass = computed(() => {
    const resolvedAlign = this.align() ?? (this.isRow() ? "center" : "stretch");
    return cn(
      "flex min-w-0",
      this.isRow() ? "flex-row" : "flex-col",
      GAP[this.gap()],
      ALIGN[resolvedAlign],
      JUSTIFY[this.justify()],
      this.wrap() && "flex-wrap",
      this.className(),
    );
  });
}

const GRID_COLS: Record<1 | 2 | 3 | 4 | 5 | 6 | 12, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
  5: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-5",
  6: "grid-cols-1 sm:grid-cols-3 lg:grid-cols-6",
  12: "grid-cols-12",
};

/** Responsive CSS Grid layout container using the design system's spacing scale. */
@Component({
  selector: "fast-grid",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @switch (tag()) {
      @case ("section") {
        <section [attr.class]="gridClass()" [style.gridTemplateColumns]="autoTemplate()"><ng-content /></section>
      }
      @case ("ul") {
        <ul [attr.class]="cn('m-0 list-none p-0', gridClass())" [style.gridTemplateColumns]="autoTemplate()">
          <ng-content />
        </ul>
      }
      @case ("ol") {
        <ol [attr.class]="cn('m-0 list-none p-0', gridClass())" [style.gridTemplateColumns]="autoTemplate()">
          <ng-content />
        </ol>
      }
      @default {
        <div [attr.class]="gridClass()" [style.gridTemplateColumns]="autoTemplate()"><ng-content /></div>
      }
    }
  `,
})
export class FastGridComponent {
  protected readonly cn = cn;

  readonly columns = input<1 | 2 | 3 | 4 | 5 | 6 | 12 | "auto">(2);
  readonly gap = input<LayoutGap>(4);
  readonly minColumnWidth = input<string | undefined>(undefined);
  readonly tag = input<LayoutElement>("div", { alias: "as" });
  readonly className = input<string>("");

  protected readonly autoTemplate = computed(() => {
    const min = this.minColumnWidth();
    if (min) return `repeat(auto-fit, minmax(min(${min}, 100%), 1fr))`;
    return this.columns() === "auto" ? "repeat(auto-fit, minmax(min(240px, 100%), 1fr))" : null;
  });

  protected readonly gridClass = computed(() => {
    const cols = this.columns();
    const useAuto = this.minColumnWidth() !== undefined || cols === "auto";
    return cn(
      "grid min-w-0",
      useAuto ? "" : GRID_COLS[cols as 1 | 2 | 3 | 4 | 5 | 6 | 12],
      GAP[this.gap()],
      this.className(),
    );
  });
}

/** Centred maximum-width page container (`narrow`, `default`, `wide`, `full`). */
@Component({
  selector: "fast-container",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @switch (tag()) {
      @case ("section") {
        <section [attr.class]="containerClass()"><ng-content /></section>
      }
      @case ("main") {
        <main [attr.class]="containerClass()"><ng-content /></main>
      }
      @case ("header") {
        <header [attr.class]="containerClass()"><ng-content /></header>
      }
      @case ("footer") {
        <footer [attr.class]="containerClass()"><ng-content /></footer>
      }
      @case ("nav") {
        <nav [attr.class]="containerClass()"><ng-content /></nav>
      }
      @default {
        <div [attr.class]="containerClass()"><ng-content /></div>
      }
    }
  `,
})
export class FastContainerComponent {
  readonly size = input<"narrow" | "default" | "wide" | "full">("default");
  readonly tag = input<LayoutElement>("div", { alias: "as" });
  readonly className = input<string>("");

  protected readonly containerClass = computed(() =>
    cn(
      "mx-auto w-full min-w-0 px-4 md:px-6",
      this.size() === "narrow"
        ? "max-w-180"
        : this.size() === "wide"
          ? "max-w-360"
          : this.size() === "full"
            ? "max-w-none"
            : "max-w-(--fast-container-max)",
      this.className(),
    ),
  );
}

/** Visual or semantic horizontal/vertical divider with optional centred label and tone. */
@Component({
  selector: "fast-separator",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (label() && orientation() === "horizontal") {
      <div
        [attr.role]="decorative() ? 'none' : 'separator'"
        [attr.aria-orientation]="decorative() ? null : 'horizontal'"
        [attr.class]="cn('flex items-center gap-3 text-caption text-fg-tertiary', className())"
      >
        <span [attr.class]="cn('h-px flex-1', lineBg())"></span>
        <span>{{ label() }}</span>
        <span [attr.class]="cn('h-px flex-1', lineBg())"></span>
      </div>
    } @else {
      <div
        [attr.role]="decorative() ? 'none' : 'separator'"
        [attr.aria-orientation]="decorative() ? null : orientation()"
        [attr.class]="
          cn(
            orientation() === 'horizontal' ? 'h-px w-full' : 'w-px shrink-0 self-stretch min-h-4',
            lineBg(),
            className()
          )
        "
      ></div>
    }
  `,
})
export class FastSeparatorComponent {
  protected readonly cn = cn;

  readonly orientation = input<"horizontal" | "vertical">("horizontal");
  readonly tone = input<"default" | "strong">("default");
  readonly decorative = input(true, { transform: booleanAttribute });
  readonly label = input<string | undefined>(undefined);
  readonly className = input<string>("");

  protected readonly lineBg = computed(() => (this.tone() === "strong" ? "bg-line-strong" : "bg-line"));
}

/** Styled scrollable viewport container with slim custom scrollbars and keyboard-focusable region semantics. */
@Component({
  selector: "fast-scroll-area",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div
      [attr.role]="ariaLabel() ? 'region' : null"
      [attr.aria-label]="ariaLabel() ?? null"
      [attr.class]="scrollClass()"
      [style.maxHeight]="maxHeight() ?? null"
      tabindex="0"
    >
      <ng-content />
    </div>
  `,
})
export class FastScrollAreaComponent {
  readonly orientation = input<"vertical" | "horizontal" | "both">("vertical");
  readonly maxHeight = input<string | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  protected readonly scrollClass = computed(() =>
    cn(
      "fast-scroll-area min-w-0 focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none focus-visible:ring-inset",
      this.orientation() === "vertical"
        ? "overflow-x-hidden overflow-y-auto"
        : this.orientation() === "horizontal"
          ? "overflow-x-auto overflow-y-hidden"
          : "overflow-auto",
      this.className(),
    ),
  );
}

/** Locks projected media or embeds to a fixed positive numeric aspect ratio (e.g. `16 / 9`, `1`). */
@Component({
  selector: "fast-aspect-ratio",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div
      [attr.class]="
        cn(
          'relative w-full overflow-hidden [&>iframe]:size-full [&>iframe]:border-0 [&>img]:size-full [&>img]:object-cover [&>video]:size-full [&>video]:object-cover',
          className()
        )
      "
      [style.aspectRatio]="safeRatio()"
    >
      <ng-content />
    </div>
  `,
})
export class FastAspectRatioComponent {
  protected readonly cn = cn;

  readonly ratio = input<number>(16 / 9);
  readonly className = input<string>("");

  protected readonly safeRatio = computed(() => {
    const r = this.ratio();
    return Number.isFinite(r) && r > 0 ? r : 1;
  });
}

/**
 * Declarative child accordion section projected inside `<fast-accordion>`.
 * Use alongside or instead of `[items]` when accordion bodies contain rich Angular templates.
 */
@Component({
  selector: "fast-accordion-item",
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-template><ng-content /></ng-template>`,
})
export class FastAccordionItemComponent {
  readonly id = input.required<string>();
  readonly title = input.required<string>();
  readonly disabled = input(false, { transform: booleanAttribute });

  /** Projected panel template rendered by parent `FastAccordionComponent` when expanded. */
  readonly contentTemplate = viewChild.required(TemplateRef);
}

/**
 * Expandable/collapsible accordion supporting single or multiple open sections, smooth height transitions,
 * unique ARIA IDs, heading levels, and ArrowUp/ArrowDown/Home/End keyboard navigation.
 * Accepts either data-driven `[items]` or declarative `<fast-accordion-item>` children.
 */
@Component({
  selector: "fast-accordion",
  imports: [FastIconComponent, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div
      #rootEl
      data-slot="root"
      [attr.class]="
        cn(
          variant() === 'bordered'
            ? 'divide-y divide-line rounded-lg border border-line bg-surface'
            : 'divide-y divide-line border-b border-line',
          globalSlots()?.root,
          slotClasses().root,
          className()
        )
      "
      (keydown)="onKeydown($event)"
    >
      @for (item of resolvedItems(); track item.id; let i = $index) {
        <div data-slot="item" [attr.class]="cn(globalSlots()?.item, slotClasses().item) || null">
          <div role="heading" [attr.aria-level]="headingLevel()" class="m-0">
            <button
              type="button"
              data-slot="trigger"
              [disabled]="disabled() || (item.disabled ?? false)"
              [attr.aria-expanded]="isOpen(item.id)"
              [attr.aria-controls]="isOpen(item.id) ? panelId(i) : null"
              [attr.id]="triggerId(i)"
              [attr.data-accordion-trigger]="''"
              (click)="toggle(item)"
              [attr.class]="
                cn(
                  'flex w-full cursor-pointer items-center justify-between gap-3 py-3.5 text-start text-body-sm font-semibold text-fg transition-colors focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:text-fg-disabled',
                  variant() === 'bordered'
                    ? 'px-4 not-disabled:hover:bg-subtle'
                    : 'px-0 not-disabled:hover:text-primary-text',
                  globalSlots()?.trigger,
                  slotClasses().trigger
                )
              "
            >
              <span>{{ item.title }}</span>
              <fast-icon
                [icon]="chevronDown"
                [className]="
                  cn(
                    'size-4 shrink-0 text-fg-tertiary transition-transform duration-200 motion-reduce:transition-none',
                    isOpen(item.id) && 'rotate-180'
                  )
                "
              />
            </button>
          </div>
          <div
            [attr.class]="
              cn(
                'grid transition-[grid-template-rows,opacity] duration-200 ease-standard motion-reduce:transition-none',
                isOpen(item.id) ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
              )
            "
          >
            <div class="overflow-hidden">
              @if (isOpen(item.id)) {
                <div
                  role="region"
                  data-slot="content"
                  [attr.id]="panelId(i)"
                  [attr.aria-labelledby]="triggerId(i)"
                  [attr.class]="
                    cn(
                      'pb-4 text-body-sm text-fg-secondary',
                      variant() === 'bordered' ? 'px-4' : 'px-0',
                      globalSlots()?.content,
                      slotClasses().content
                    )
                  "
                >
                  @if (item.contentTemplate) {
                    <ng-container [ngTemplateOutlet]="item.contentTemplate" />
                  } @else {
                    {{ item.content }}
                  }
                </div>
              }
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class FastAccordionComponent {
  private readonly theme = inject(FastUiThemeService);
  private readonly ids = inject(FastIdService);
  protected readonly cn = cn;
  protected readonly chevronDown = ChevronDown;
  private readonly uid = this.ids.next("fast-acc");
  private readonly rootEl = viewChild<ElementRef<HTMLDivElement>>("rootEl");
  private readonly projectedItems = contentChildren(FastAccordionItemComponent);
  protected readonly globalSlots = computed(() => this.theme.defaults().slotClasses?.accordion);

  readonly items = input<readonly AccordionItem[]>([]);
  readonly value = model<string[]>([]);
  readonly multiple = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly headingLevel = input<2 | 3 | 4 | 5 | 6>(3);
  readonly variant = input<"flush" | "bordered">("flush");
  /** Optional slot-level Tailwind class overrides (`root`, `item`, `trigger`, `content`). */
  readonly slotClasses = input<Partial<Record<"root" | "item" | "trigger" | "content", string>>>({});
  readonly className = input<string>("");

  protected readonly resolvedItems = computed<readonly AccordionItem[]>(() => {
    const projected = this.projectedItems().map<AccordionItem>((item) => ({
      id: item.id(),
      title: item.title(),
      disabled: item.disabled(),
      contentTemplate: item.contentTemplate(),
    }));
    const fromInput = this.items();
    if (projected.length === 0) return fromInput;
    if (fromInput.length === 0) return projected;
    return [...fromInput, ...projected];
  });

  protected triggerId(index: number): string {
    return `${this.uid}-t-${index}`;
  }

  protected panelId(index: number): string {
    return `${this.uid}-p-${index}`;
  }

  protected isOpen(id: string): boolean {
    return this.value().includes(id);
  }

  protected toggle(item: AccordionItem): void {
    if (this.disabled() || item.disabled) return;
    const current = this.value();
    if (this.multiple()) {
      this.value.set(current.includes(item.id) ? current.filter((v) => v !== item.id) : [...current, item.id]);
    } else {
      this.value.set(current.includes(item.id) ? [] : [item.id]);
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    const target = event.target as HTMLElement | null;
    if (!target?.hasAttribute("data-accordion-trigger")) return;
    const root = this.rootEl()?.nativeElement;
    if (!root) return;
    const triggers = Array.from(root.querySelectorAll<HTMLElement>("[data-accordion-trigger]")).filter(
      (el) => el.closest("fast-accordion") === root.closest("fast-accordion"),
    );
    const idx = triggers.indexOf(target);
    if (idx === -1) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      moveFocusInList(triggers, idx, 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      moveFocusInList(triggers, idx, -1);
    } else if (event.key === "Home") {
      event.preventDefault();
      moveFocusInList(triggers, idx, "first");
    } else if (event.key === "End") {
      event.preventDefault();
      moveFocusInList(triggers, idx, "last");
    }
  }
}

/** Single disclosure block with RTL-mirrored leading chevron, `aria-controls`, and smooth height transition. */
@Component({
  selector: "fast-collapsible",
  imports: [FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div [attr.class]="cn('min-w-0', className())" [attr.data-open]="open() ? '' : null">
      <button
        type="button"
        [disabled]="disabled()"
        [attr.aria-expanded]="open()"
        [attr.aria-controls]="panelId"
        (click)="toggle()"
        class="inline-flex cursor-pointer items-center gap-2 rounded-sm py-1 text-start text-body-sm font-semibold text-fg transition-colors not-disabled:hover:text-primary-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-48"
      >
        <fast-icon
          [icon]="chevronRight"
          [className]="
            cn(
              'size-4 shrink-0 text-fg-secondary transition-transform duration-200 motion-reduce:transition-none',
              open() ? 'rotate-90' : 'rtl:rotate-180'
            )
          "
        />
        <span>{{ triggerLabel() }}</span>
      </button>
      <div
        [attr.id]="panelId"
        [attr.class]="
          cn(
            'grid transition-[grid-template-rows,opacity] duration-200 ease-standard motion-reduce:transition-none',
            open() ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          )
        "
      >
        <div class="overflow-hidden">
          @if (open()) {
            <div class="pt-2">
              <ng-content />
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class FastCollapsibleComponent {
  private readonly ids = inject(FastIdService);
  protected readonly cn = cn;
  protected readonly chevronRight = ChevronRight;
  protected readonly panelId = this.ids.next("fast-collapsible");

  readonly open = model<boolean>(false);
  readonly triggerLabel = input.required<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly className = input<string>("");

  protected toggle(): void {
    if (!this.disabled()) this.open.set(!this.open());
  }
}

/**
 * Application layout frame with skip-to-content link, sticky header, collapsible desktop sidebar,
 * and an accessible mobile drawer overlay with focus trap, Escape dismissal, and wide-viewport auto-close.
 */
@Component({
  selector: "fast-app-shell",
  imports: [A11yModule, FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div
      data-slot="root"
      [attr.class]="
        cn('flex min-h-dvh flex-col bg-canvas text-fg', globalSlots()?.root, slotClasses().root, className())
      "
    >
      @if (labels().skipToContent) {
        <a
          [attr.href]="'#' + mainId"
          class="sr-only focus:not-sr-only focus:fixed focus:inset-s-4 focus:top-4 focus:z-1300 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-body-sm focus:font-semibold focus:text-on-primary focus:shadow-md"
        >
          {{ labels().skipToContent }}
        </a>
      }
      <header
        data-slot="header"
        [attr.class]="
          cn(
            'sticky top-0 z-(--fast-z-sticky) flex h-(--fast-size-header) items-center gap-3 border-b border-line bg-surface px-4',
            globalSlots()?.header,
            slotClasses().header
          )
        "
      >
        <button
          #menuToggleBtn
          type="button"
          [attr.aria-label]="sidebarOpen() ? labels().closeNav : labels().openNav"
          [attr.aria-expanded]="sidebarOpen()"
          (click)="sidebarOpen.set(!sidebarOpen())"
          class="inline-flex size-9 items-center justify-center rounded-md text-fg-secondary hover:bg-subtle hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none md:hidden"
        >
          <fast-icon [icon]="sidebarOpen() ? closeIcon : menuIcon" className="size-5" />
        </button>
        <div class="flex min-w-0 flex-1 items-center gap-3">
          <ng-content select="[slot=header]" />
        </div>
      </header>

      <div class="flex min-h-0 flex-1">
        <!-- Desktop sticky sidebar -->
        <aside
          data-slot="sidenav"
          [attr.class]="
            cn(
              'sticky top-(--fast-size-header) hidden h-[calc(100dvh-var(--fast-size-header))] shrink-0 overflow-y-auto border-e border-line bg-surface transition-[width] duration-200 ease-standard motion-reduce:transition-none md:block',
              navCollapsed() ? 'w-(--fast-size-sidenav-collapsed)' : 'w-(--fast-size-sidenav)',
              globalSlots()?.sidenav,
              slotClasses().sidenav
            )
          "
        >
          <ng-content select="[slot=sidenav],[slot=sidebar]" />
        </aside>

        <!-- Mobile overlay drawer -->
        @if (sidebarOpen()) {
          <div
            class="fixed inset-0 z-1150 flex bg-scrim backdrop-blur-[2px] md:hidden"
            (click)="onBackdropClick($event)"
            (keydown.escape)="closeDrawer()"
          >
            <div
              role="dialog"
              aria-modal="true"
              [attr.aria-label]="labels().navigation ?? labels().openNav"
              cdkTrapFocus
              [cdkTrapFocusAutoCapture]="true"
              class="flex h-full w-[min(320px,85vw)] flex-col overflow-y-auto border-e border-line bg-surface p-3 shadow-lg outline-none"
            >
              <div class="mb-2 flex justify-end">
                <button
                  type="button"
                  [attr.aria-label]="labels().closeNav"
                  (click)="closeDrawer()"
                  class="inline-flex size-8 items-center justify-center rounded-md text-fg-secondary hover:bg-subtle hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
                >
                  <fast-icon [icon]="closeIcon" className="size-4" />
                </button>
              </div>
              <ng-content select="[slot=sidenav-mobile]" />
            </div>
          </div>
        }

        <main
          data-slot="main"
          [attr.id]="mainId"
          tabindex="-1"
          [attr.class]="cn('min-w-0 flex-1 outline-none', globalSlots()?.main, slotClasses().main)"
        >
          <ng-content />
        </main>
      </div>
    </div>
  `,
})
export class FastAppShellComponent {
  private readonly doc = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly theme = inject(FastUiThemeService);
  private readonly ids = inject(FastIdService);

  protected readonly cn = cn;
  protected readonly menuIcon = Menu;
  protected readonly closeIcon = X;
  protected readonly mainId = this.ids.next("fast-shell-main");
  protected readonly globalSlots = computed(() => this.theme.defaults().slotClasses?.appShell);
  private readonly isDesktop = signal(
    isPlatformBrowser(this.platformId) && typeof window.matchMedia === "function"
      ? window.matchMedia("(min-width: 768px)").matches
      : false,
  );

  private readonly menuToggleBtn = viewChild<ElementRef<HTMLButtonElement>>("menuToggleBtn");

  readonly sidebarOpen = model<boolean>(false);
  readonly navCollapsed = input(false, { transform: booleanAttribute });
  readonly labels = input<AppShellLabels>({ openNav: "Open navigation", closeNav: "Close navigation" });
  /** Optional slot-level Tailwind class overrides (`root`, `header`, `sidenav`, `main`). */
  readonly slotClasses = input<Partial<Record<"root" | "header" | "sidenav" | "main", string>>>({});
  readonly className = input<string>("");

  constructor() {
    if (isPlatformBrowser(this.platformId) && typeof window.matchMedia === "function") {
      const media = window.matchMedia("(min-width: 768px)");
      const onChange = (event: MediaQueryListEvent) => {
        this.isDesktop.set(event.matches);
        if (event.matches && this.sidebarOpen()) this.sidebarOpen.set(false);
      };
      media.addEventListener("change", onChange);
      this.destroyRef.onDestroy(() => media.removeEventListener("change", onChange));
    }

    effect((onCleanup) => {
      if (this.sidebarOpen() && !this.isDesktop()) {
        const release = acquireScrollLock(this.doc);
        onCleanup(() => release());
      }
    });
  }

  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.closeDrawer();
  }

  protected closeDrawer(): void {
    this.sidebarOpen.set(false);
    restoreFocus(this.menuToggleBtn()?.nativeElement);
  }
}

/**
 * Pointer- and keyboard-resizable split pane layout backed by `panel-sizes.ts`,
 * with RTL drag & arrow inversion, `Home`/`End`, and per-panel templates/content.
 */
@Component({
  selector: "fast-resizable-panels",
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div
      #containerEl
      role="group"
      [attr.aria-label]="ariaLabel() ?? null"
      [attr.class]="
        cn(
          'flex min-h-48 w-full overflow-hidden rounded-lg border border-line bg-surface',
          orientation() === 'vertical' ? 'flex-col' : 'flex-row',
          className()
        )
      "
    >
      @for (panel of panels(); track panel.id; let i = $index) {
        <div
          class="min-h-0 min-w-0 overflow-auto p-4"
          [style.flexBasis.%]="panelSize(i)"
          style="flex-grow: 0; flex-shrink: 0;"
        >
          @if (panel.label) {
            <div class="mb-2 text-caption font-semibold text-fg-secondary">{{ panel.label }}</div>
          }
          @if (panel.template) {
            <ng-container [ngTemplateOutlet]="panel.template" />
          } @else if (panel.content) {
            <div class="text-body-sm text-fg-body">{{ panel.content }}</div>
          } @else if (i === 0) {
            <ng-content />
          }
        </div>
        @if (i < panels().length - 1) {
          <div
            role="separator"
            tabindex="0"
            [attr.aria-label]="dividerLabel(i)"
            [attr.aria-orientation]="orientation() === 'horizontal' ? 'vertical' : 'horizontal'"
            [attr.aria-valuenow]="Math.round(panelSize(i))"
            [attr.aria-valuemin]="Math.round(rangeFor(i).min)"
            [attr.aria-valuemax]="Math.round(rangeFor(i).max)"
            (keydown)="onHandleKeydown(i, $event)"
            (pointerdown)="onPointerDown(i, $event)"
            (pointermove)="onPointerMove($event)"
            (pointerup)="onPointerUp($event)"
            (pointercancel)="onPointerUp($event)"
            [attr.class]="dividerClass()"
          ></div>
        }
      }
    </div>
  `,
})
export class FastResizablePanelsComponent {
  private readonly theme = inject(FastUiThemeService);
  protected readonly cn = cn;
  protected readonly Math = Math;
  private readonly containerEl = viewChild<ElementRef<HTMLDivElement>>("containerEl");

  readonly panels = input<readonly ResizablePanel[]>([]);
  readonly orientation = input<"horizontal" | "vertical">("horizontal");
  readonly sizes = model<number[]>([]);
  readonly labels = input<ResizablePanelsLabels>({ resizeHandle: "Resize panels" });
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly className = input<string>("");

  private trackedIds: string[] = [];
  private trackedSizes: number[] = [];
  private drag: { index: number; pointerId: number; startPos: number; startSizes: number[]; totalPx: number } | null =
    null;

  private readonly minimums = computed(() => this.panels().map((p) => p.minSize ?? 10));
  private readonly maximums = computed(() => this.panels().map((p) => p.maxSize ?? 100));

  protected readonly dividerClass = computed(() =>
    cn(
      "relative shrink-0 touch-none bg-line transition-colors hover:bg-primary focus-visible:bg-primary focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none",
      this.orientation() === "horizontal"
        ? "w-px cursor-col-resize before:absolute before:-inset-x-1.5 before:inset-y-0 before:content-['']"
        : "h-px cursor-row-resize before:absolute before:inset-x-0 before:-inset-y-1.5 before:content-['']",
    ),
  );

  protected readonly resolvedSizes = computed<number[]>(() => {
    const list = this.panels();
    if (list.length === 0) return [];
    const provided = this.sizes();
    if (provided.length === list.length) return provided;
    if (this.trackedIds.length > 0 && !sameIds(this.trackedIds, list)) {
      return reconcileSizes({ ids: this.trackedIds, sizes: this.trackedSizes }, list);
    }
    return normalizeSizes(
      list.length,
      list.map((p) => p.defaultSize ?? p.initialSize),
    );
  });

  constructor() {
    effect(() => {
      const list = this.panels();
      const s = this.resolvedSizes();
      this.trackedIds = list.map((p) => p.id);
      this.trackedSizes = [...s];
    });
  }

  protected panelSize(index: number): number {
    return this.resolvedSizes()[index] ?? 50;
  }

  protected rangeFor(index: number): { min: number; max: number } {
    return dividerRange(this.resolvedSizes(), index, this.minimums(), this.maximums());
  }

  protected dividerLabel(index: number): string {
    const handle = this.labels().resizeHandle;
    return typeof handle === "function" ? handle(index) : handle;
  }

  protected onPointerDown(index: number, event: PointerEvent): void {
    if (event.button !== 0 || this.drag !== null) return;
    const container = this.containerEl()?.nativeElement;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const totalPx = this.orientation() === "horizontal" ? rect.width : rect.height;
    if (totalPx <= 0) return;
    const target = event.currentTarget as HTMLElement;
    target.setPointerCapture?.(event.pointerId);
    this.drag = {
      index,
      pointerId: event.pointerId,
      startPos: this.orientation() === "horizontal" ? event.clientX : event.clientY,
      startSizes: [...this.resolvedSizes()],
      totalPx,
    };
  }

  protected onPointerMove(event: PointerEvent): void {
    if (!this.drag || event.pointerId !== this.drag.pointerId) return;
    const pos = this.orientation() === "horizontal" ? event.clientX : event.clientY;
    const sign = this.orientation() === "horizontal" && this.theme.direction() === "rtl" ? -1 : 1;
    const deltaPct = (((pos - this.drag.startPos) * sign) / this.drag.totalPx) * 100;
    this.sizes.set(resizeSizes(this.drag.startSizes, this.drag.index, deltaPct, this.minimums(), this.maximums()));
  }

  protected onPointerUp(event: PointerEvent): void {
    if (!this.drag || event.pointerId !== this.drag.pointerId) return;
    this.drag = null;
  }

  protected onHandleKeydown(index: number, event: KeyboardEvent): void {
    const step = event.shiftKey ? 10 : 1;
    const isHorizontal = this.orientation() === "horizontal";
    const forward = isHorizontal && this.theme.direction() === "rtl" ? -1 : 1;
    const current = this.resolvedSizes();
    const mins = this.minimums();

    let delta: number | null = null;
    if (isHorizontal && event.key === "ArrowRight") delta = step * forward;
    else if (isHorizontal && event.key === "ArrowLeft") delta = -step * forward;
    else if (!isHorizontal && event.key === "ArrowDown") delta = step;
    else if (!isHorizontal && event.key === "ArrowUp") delta = -step;
    else if (event.key === "Home") delta = -(current[index] ?? 0);
    else if (event.key === "End") delta = 100;

    if (delta === null) return;
    event.preventDefault();
    this.sizes.set(resizeSizes(current, index, delta, mins, this.maximums()));
  }
}
