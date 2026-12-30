import { ChangeDetectionStrategy, Component, computed, effect, inject, input, output, signal } from "@angular/core";
import { ArrowLeft, BookOpen, Check, Moon, Palette, Sun } from "lucide";
import {
  FastButtonComponent,
  FastContainerComponent,
  FastEmptyStateComponent,
  FastIconComponent,
  FastSearchInputComponent,
  FastTagComponent,
  type TextDirection,
  type ThemeMode,
} from "@primecoderin/fast-ui-angular";
import {
  BRAND_PRESETS,
  PACKAGE_VERSION,
  PLAYGROUND_SECTIONS,
  STORYBOOK_URL,
  TOTAL_COMPONENTS,
  TOTAL_SIGNALS,
  type BrandPreset,
} from "./data";
import { SitePlaygroundFilterService } from "./playground-filter.service";
import { SiteAdvancedSectionsComponent } from "./sections/advanced-sections.component";
import { SiteCoreSectionsComponent } from "./sections/core-sections.component";
import { SiteEnterpriseAiSectionComponent } from "./sections/enterprise-ai-section.component";
import { SiteFormsSignalsSectionsComponent } from "./sections/forms-signals-sections.component";

@Component({
  selector: "site-playground-page",
  imports: [
    FastButtonComponent,
    FastContainerComponent,
    FastEmptyStateComponent,
    FastIconComponent,
    FastSearchInputComponent,
    FastTagComponent,
    SiteCoreSectionsComponent,
    SiteAdvancedSectionsComponent,
    SiteEnterpriseAiSectionComponent,
    SiteFormsSignalsSectionsComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen bg-page text-fg">
      <a
        href="#playground-main"
        class="sr-only focus:not-sr-only focus:fixed focus:inset-s-4 focus:top-4 focus:z-200 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-body-sm focus:font-semibold focus:text-on-primary focus:shadow-md"
      >
        Skip to playground
      </a>

      <!-- Sticky two-row header (matches fast-ui-react PlaygroundPage) -->
      <header class="sticky top-0 z-100 border-b border-line bg-surface/95 shadow-sm backdrop-blur-md">
        <fast-container size="wide" className="flex flex-wrap items-center justify-between gap-3 py-3">
          <div class="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              (click)="goHome.emit()"
              class="inline-flex items-center gap-1.5 rounded-sm px-2 py-1.5 text-caption font-semibold text-fg-secondary transition-colors hover:bg-subtle hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
            >
              <fast-icon [icon]="arrowLeftIcon" className="size-3.5 rtl:rotate-180" />
              Home
            </button>
            <span aria-hidden="true" class="h-4 w-px bg-line"></span>
            <svg aria-hidden="true" viewBox="0 0 32 32" class="size-8 shrink-0 rounded-md shadow-sm">
              <rect width="32" height="32" rx="8" fill="#101d27" />
              <path d="M9 9h14v4.5H13.5v3.5h8v4.5h-8V25H9V9z" fill="var(--fast-primary)" />
              <circle cx="22.5" cy="22.5" r="2.5" fill="var(--fast-accent)" />
            </svg>
            <div class="flex min-w-0 items-center gap-2">
              <span class="truncate text-body font-bold tracking-[-0.02em] text-fg">Full Playground</span>
              <fast-tag tone="brand" size="small" [strong]="true" className="hidden sm:inline-flex">
                v{{ version }}
              </fast-tag>
              <fast-tag tone="neutral" size="small" className="hidden md:inline-flex">
                {{ totalComponents }} components · {{ totalSignals }} signals
              </fast-tag>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <button
              type="button"
              [attr.aria-label]="
                direction() === 'ltr' ? 'LTR — switch text direction to RTL' : 'RTL — switch text direction to LTR'
              "
              (click)="directionChange.emit(direction() === 'ltr' ? 'rtl' : 'ltr')"
              class="inline-flex h-9 items-center rounded-md border border-line bg-surface px-2.5 text-caption font-semibold text-fg-body transition-colors hover:border-primary hover:text-primary-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
            >
              {{ direction().toUpperCase() }}
            </button>

            <button
              type="button"
              [attr.aria-label]="'Switch to ' + (themeMode() === 'dark' ? 'light' : 'dark') + ' mode'"
              (click)="themeModeChange.emit(themeMode() === 'dark' ? 'light' : 'dark')"
              class="inline-flex size-9 items-center justify-center rounded-md border border-line bg-surface text-fg-body transition-colors hover:border-primary hover:text-primary-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
            >
              <fast-icon [icon]="themeMode() === 'dark' ? sunIcon : moonIcon" className="size-4" />
            </button>

            <a
              [attr.href]="storybookUrl"
              class="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3 text-caption font-semibold text-on-primary no-underline shadow-primary transition-colors hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
            >
              <fast-icon [icon]="bookIcon" className="size-3.5" />
              Storybook
            </a>
          </div>
        </fast-container>

        <!-- Runtime brand & search bar -->
        <div class="border-t border-line-subtle bg-faint/90">
          <fast-container
            size="wide"
            className="flex flex-col gap-3 py-2.5 lg:flex-row lg:items-center lg:justify-between"
          >
            <div class="flex flex-wrap items-center gap-1.5" role="group" aria-label="Tenant brand presets">
              <span class="me-1 inline-flex items-center gap-1.5 text-caption font-semibold text-fg-secondary">
                <fast-icon [icon]="paletteIcon" className="size-3.5 text-primary-text" />
                Brand:
              </span>
              @for (preset of presets; track preset.id) {
                <button
                  type="button"
                  [attr.aria-pressed]="preset.id === brand().id"
                  (click)="brandChange.emit(preset)"
                  [attr.class]="
                    preset.id === brand().id
                      ? 'inline-flex items-center gap-1.5 rounded-pill border border-primary bg-primary-light px-2.5 py-1 text-caption font-semibold text-primary-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none'
                      : 'inline-flex items-center gap-1.5 rounded-pill border border-line bg-surface px-2.5 py-1 text-caption font-medium text-fg-body hover:border-line-strong hover:bg-subtle focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none'
                  "
                >
                  <span
                    aria-hidden="true"
                    class="inline-flex size-3 items-center justify-center rounded-full"
                    [style.backgroundColor]="preset.swatch"
                  >
                    @if (preset.id === brand().id) {
                      <fast-icon
                        [icon]="checkIcon"
                        className="size-2"
                        [style.color]="preset.branding?.onPrimary ?? '#111827'"
                      />
                    }
                  </span>
                  {{ preset.label }}
                </button>
              }
            </div>

            <div class="flex items-center gap-3 lg:w-80">
              <fast-search-input
                aria-label="Filter components and signals by name"
                clearLabel="Clear filter"
                [placeholder]="
                  'Filter ' + totalComponents + ' components & ' + totalSignals + ' signals (e.g. TreeTable, Slider)...'
                "
                size="small"
                [(value)]="query"
                className="w-full"
              />
            </div>
          </fast-container>
        </div>
      </header>

      <fast-container size="wide" className="py-6 lg:py-8">
        <div class="grid grid-cols-1 gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
          <!-- Desktop sticky left sidebar (exact 240px sidebar matching fast-ui-react) -->
          <aside aria-label="Component categories" class="hidden lg:block">
            <div class="sticky top-32 flex flex-col gap-1">
              <button
                type="button"
                [attr.aria-current]="activeCategory() === 'all' ? 'page' : null"
                (click)="activeCategory.set('all')"
                [attr.class]="
                  activeCategory() === 'all'
                    ? 'flex items-center justify-between rounded-md bg-primary-light px-3 py-2 text-start text-body-sm font-semibold text-primary-text'
                    : 'flex items-center justify-between rounded-md px-3 py-2 text-start text-body-sm font-medium text-fg-secondary hover:bg-subtle hover:text-fg'
                "
              >
                <span>All Categories</span>
                <span class="text-micro tabular-nums">{{ totalItems }}</span>
              </button>

              @for (section of sections; track section.id) {
                <button
                  type="button"
                  [attr.aria-current]="activeCategory() === section.id ? 'page' : null"
                  (click)="activeCategory.set(section.id)"
                  [attr.class]="
                    activeCategory() === section.id
                      ? 'flex items-center justify-between rounded-md bg-primary-light px-3 py-2 text-start text-body-sm font-semibold text-primary-text'
                      : 'flex items-center justify-between rounded-md px-3 py-2 text-start text-body-sm font-medium text-fg-secondary hover:bg-subtle hover:text-fg'
                  "
                >
                  <span class="truncate">{{ section.shortTitle }}</span>
                  <span class="ms-2 shrink-0 text-micro tabular-nums">{{ section.items.length }}</span>
                </button>
              }
            </div>
          </aside>

          <!-- Main playground content -->
          <main id="playground-main" class="min-w-0">
            <div class="mb-6 flex flex-col gap-2">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <h1 class="m-0 text-h2 text-fg">
                  All {{ totalComponents }} Components &amp; {{ totalSignals }} Signals — Interactive Playground
                </h1>
                <fast-tag tone="brand" size="small">
                  Showing {{ matchedCount() }} item{{ matchedCount() === 1 ? "" : "s" }}
                </fast-tag>
              </div>
              <p class="m-0 text-body text-fg-secondary">
                Every component and signal utility across all 16 granular APF sub-entries (
                <code class="font-mono text-fg">/core</code>, <code class="font-mono text-fg">/inputs</code>,
                <code class="font-mono text-fg">/pickers</code>, <code class="font-mono text-fg">/overlays</code>,
                <code class="font-mono text-fg">/data</code>, <code class="font-mono text-fg">/navigation</code>,
                <code class="font-mono text-fg">/ai</code>, <code class="font-mono text-fg">/directives</code>,
                <code class="font-mono text-fg">/qr-code</code>, <code class="font-mono text-fg">/forms</code>,
                <code class="font-mono text-fg">/pickers-forms</code>, <code class="font-mono text-fg">/charts</code>,
                <code class="font-mono text-fg">/editor</code>, <code class="font-mono text-fg">/editor-forms</code>,
                <code class="font-mono text-fg">/signals</code>, <code class="font-mono text-fg">/testing</code>)
                running live under one <code class="font-mono text-fg">&lt;fast-design-system-provider&gt;</code>.
              </p>
            </div>

            <!-- Mobile / tablet category switcher -->
            <div class="mb-6 flex gap-2 overflow-x-auto pb-2 lg:hidden" role="navigation" aria-label="Categories">
              <fast-button
                [variant]="activeCategory() === 'all' ? 'primary' : 'secondary'"
                size="small"
                (clicked)="activeCategory.set('all')"
              >
                All ({{ totalItems }})
              </fast-button>
              @for (section of sections; track section.id) {
                <fast-button
                  [variant]="activeCategory() === section.id ? 'primary' : 'secondary'"
                  size="small"
                  (clicked)="activeCategory.set(section.id)"
                >
                  {{ section.shortTitle }} ({{ section.items.length }})
                </fast-button>
              }
            </div>

            @if (visibleSections().length === 0) {
              <fast-empty-state
                [title]="emptyTitle()"
                description="Try another component name, entry (/forms, /charts, /editor, /signals), or clear the filter."
              >
                <fast-button variant="secondary" size="small" (clicked)="resetFilters()">Reset filters</fast-button>
              </fast-empty-state>
            } @else {
              <div class="flex flex-col gap-10">
                @for (sec of visibleSections(); track sec.id) {
                  <section [attr.id]="'pg-' + sec.id" class="flex flex-col gap-4">
                    <div class="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-2.5">
                      <div>
                        <h2 class="m-0 text-h3 text-fg">{{ sec.title }}</h2>
                        <p class="m-0 mt-0.5 text-caption text-fg-secondary">{{ sec.description }}</p>
                      </div>
                      <fast-tag tone="neutral" size="small">
                        {{ sec.items.length }} {{ sec.id === "signals" ? "signals" : "components" }} ·
                        {{ sec.entryLabel }}
                      </fast-tag>
                    </div>

                    @if (
                      sec.id === "buttons-actions" ||
                      sec.id === "forms-plain" ||
                      sec.id === "dates-time" ||
                      sec.id === "feedback-display"
                    ) {
                      <site-core-sections [sectionId]="sec.id" />
                    } @else if (
                      sec.id === "data-tables" ||
                      sec.id === "overlays-menus" ||
                      sec.id === "layout-navigation" ||
                      sec.id === "charts" ||
                      sec.id === "editor"
                    ) {
                      <site-advanced-sections [sectionId]="sec.id" />
                    } @else if (sec.id === "enterprise-ai") {
                      <site-enterprise-ai-section />
                    } @else {
                      <site-forms-signals-sections [sectionId]="sec.id" />
                    }
                  </section>
                }
              </div>
            }
          </main>
        </div>
      </fast-container>
    </div>
  `,
})
export class SitePlaygroundPageComponent {
  protected readonly arrowLeftIcon = ArrowLeft;
  protected readonly bookIcon = BookOpen;
  protected readonly sunIcon = Sun;
  protected readonly moonIcon = Moon;
  protected readonly paletteIcon = Palette;
  protected readonly checkIcon = Check;
  protected readonly version = PACKAGE_VERSION;
  protected readonly storybookUrl = STORYBOOK_URL;
  protected readonly presets = BRAND_PRESETS;
  protected readonly sections = PLAYGROUND_SECTIONS;
  protected readonly totalComponents = TOTAL_COMPONENTS;
  protected readonly totalSignals = TOTAL_SIGNALS;
  protected readonly totalItems = TOTAL_COMPONENTS + TOTAL_SIGNALS;

  readonly themeMode = input.required<ThemeMode>();
  readonly direction = input.required<TextDirection>();
  readonly brand = input.required<BrandPreset>();
  readonly initialCategory = input<string>("all");
  readonly initialQuery = input<string>("");

  readonly themeModeChange = output<ThemeMode>();
  readonly directionChange = output<TextDirection>();
  readonly brandChange = output<BrandPreset>();
  readonly goHome = output<void>();

  private readonly filterService = inject(SitePlaygroundFilterService);

  protected readonly activeCategory = signal<string>("all");
  protected readonly query = signal<string>("");

  constructor() {
    effect(() => {
      this.activeCategory.set(this.initialCategory() || "all");
    });
    effect(() => {
      this.query.set(this.initialQuery() || "");
    });
    effect(() => {
      this.filterService.query.set(this.query());
    });
  }

  protected readonly emptyTitle = computed(() => `No components match "${this.query()}"`);

  private matchesQuery(text: string, rawQuery: string): boolean {
    const q = rawQuery.trim().toLowerCase();
    if (!q) return true;
    if (text.toLowerCase().includes(q)) return true;
    const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
    const nq = norm(q);
    const nt = norm(text);
    if (nq.length > 0 && nt.includes(nq)) return true;
    const stem = nq.replace(/^fast/, "").replace(/(component|directive|service|harness)$/, "");
    return stem.length >= 2 && nt.includes(stem);
  }

  protected readonly visibleSections = computed(() => {
    const cat = this.activeCategory();
    const q = this.query().trim().toLowerCase();
    return this.sections.filter((s) => {
      if (cat !== "all" && s.id !== cat) return false;
      if (!q) return true;
      return (
        this.matchesQuery(s.title, q) ||
        this.matchesQuery(s.description, q) ||
        this.matchesQuery(s.entryLabel, q) ||
        s.items.some((item) => this.matchesQuery(item, q))
      );
    });
  });

  protected readonly matchedCount = computed(() => {
    const q = this.query().trim().toLowerCase();
    const cat = this.activeCategory();
    if (!q) {
      if (cat === "all") return this.totalItems;
      return this.sections.find((s) => s.id === cat)?.items.length ?? 0;
    }
    return this.visibleSections().reduce(
      (sum, section) =>
        sum + section.items.filter((name) => this.matchesQuery(name, q) || this.matchesQuery(section.title, q)).length,
      0,
    );
  });

  protected resetFilters(): void {
    this.query.set("");
    this.activeCategory.set("all");
  }
}
