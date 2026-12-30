import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
  type TemplateRef,
} from "@angular/core";
import { Bell, Check, Keyboard, Palette, SlidersHorizontal, Sparkles } from "lucide";
import {
  FastAlertComponent,
  FastAvatarComponent,
  FastButtonComponent,
  FastCardComponent,
  FastCodeSnippetComponent,
  FastConfirmService,
  FastDataTableComponent,
  FastDialogComponent,
  FastIconComponent,
  FastIconTileComponent,
  FastKbdComponent,
  FastProgressBarComponent,
  FastRatingComponent,
  FastSegmentedControlComponent,
  FastSelectFieldComponent,
  FastSliderComponent,
  FastStatusBadgeComponent,
  FastSwitchFieldComponent,
  FastTabsComponent,
  FastTagComponent,
  FastTextFieldComponent,
  FastUiThemeService,
  type DataTableColumn,
  type DataTableSort,
  type StatusTone,
  type TextDirection,
  type ThemeMode,
  type UiDensity,
} from "@primecoderin/fast-ui-angular";
import { FastAreaChartComponent } from "@primecoderin/fast-ui-angular/charts";
import { injectAppToast } from "@primecoderin/fast-ui-angular/signals";
import { BRAND_PRESETS, PLAYGROUND_CHART_DATA, type BrandPreset } from "./data";

interface ReleaseRow extends Record<string, unknown> {
  id: string;
  tenant: string;
  owner: string;
  screens: number;
  status: string;
  tone: StatusTone;
}

const RELEASE_ROWS: readonly ReleaseRow[] = [
  { id: "acme", tenant: "Acme Billing", owner: "Maya Lin", screens: 48, status: "Active", tone: "success" },
  { id: "north", tenant: "Northwind Ops", owner: "Omar Farouk", screens: 36, status: "In review", tone: "info" },
  { id: "sol", tenant: "Solstice CRM", owner: "Priya Nair", screens: 62, status: "Pending", tone: "pending" },
  { id: "kestrel", tenant: "Kestrel Risk", owner: "Lucas Meyer", screens: 29, status: "Alert", tone: "warning" },
];

@Component({
  selector: "site-mini-playground",
  imports: [
    FastAlertComponent,
    FastAreaChartComponent,
    FastAvatarComponent,
    FastButtonComponent,
    FastCardComponent,
    FastCodeSnippetComponent,
    FastDataTableComponent,
    FastDialogComponent,
    FastIconComponent,
    FastIconTileComponent,
    FastKbdComponent,
    FastProgressBarComponent,
    FastRatingComponent,
    FastSegmentedControlComponent,
    FastSelectFieldComponent,
    FastSliderComponent,
    FastStatusBadgeComponent,
    FastSwitchFieldComponent,
    FastTabsComponent,
    FastTagComponent,
    FastTextFieldComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col gap-5">
      <!-- Live theme, direction, and tenant branding bar -->
      <fast-card padding="medium" className="gap-4 bg-surface shadow-card">
        <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div class="flex flex-wrap items-center gap-3">
            <fast-icon-tile [icon]="paletteIcon" tone="brand" size="medium" />
            <div>
              <h3 class="m-0 text-body font-semibold text-fg">Live Runtime Controls</h3>
              <p class="m-0 text-caption text-fg-secondary">
                Every switch updates the entire page through
                <code class="font-mono text-fg">&lt;fast-design-system-provider&gt;</code> — no rebuild.
              </p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <fast-segmented-control
              aria-label="Color theme"
              [value]="themeMode()"
              (valueChange)="themeModeChange.emit($event === 'dark' ? 'dark' : 'light')"
              [items]="themeItems"
            />
            <fast-segmented-control
              aria-label="Text direction"
              [value]="direction()"
              (valueChange)="directionChange.emit($event === 'rtl' ? 'rtl' : 'ltr')"
              [items]="dirItems"
            />
            <fast-segmented-control
              aria-label="UI density"
              [value]="themeService.density()"
              (valueChange)="setDensity($event)"
              [items]="densityItems"
            />
          </div>
        </div>

        <div class="flex flex-col gap-3 border-t border-line-subtle pt-4">
          <div class="flex flex-wrap items-center gap-2" role="group" aria-label="Tenant brand presets">
            <span class="me-1 text-caption font-semibold text-fg-secondary">Tenant brand:</span>
            @for (preset of presets; track preset.id) {
              <button
                type="button"
                [attr.aria-pressed]="preset.id === brand().id"
                (click)="brandChange.emit(preset)"
                [attr.class]="
                  preset.id === brand().id
                    ? 'inline-flex items-center gap-2 rounded-pill border border-primary bg-primary-light px-3 py-1.5 text-caption font-semibold text-primary-text transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none'
                    : 'inline-flex items-center gap-2 rounded-pill border border-line bg-surface px-3 py-1.5 text-caption font-medium text-fg-body transition-colors duration-150 hover:border-line-strong hover:bg-subtle focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none'
                "
              >
                <span
                  aria-hidden="true"
                  class="inline-flex size-3.5 items-center justify-center rounded-full"
                  [style.backgroundColor]="preset.swatch"
                >
                  @if (preset.id === brand().id) {
                    <fast-icon
                      [icon]="checkIcon"
                      className="size-2.5"
                      [style.color]="preset.branding?.onPrimary ?? '#111827'"
                    />
                  }
                </span>
                {{ preset.label }}
              </button>
            }
          </div>
          <div class="min-w-0">
            <fast-code-snippet [code]="brand().snippet" language="ts" [labels]="copyLabels" />
          </div>
        </div>
      </fast-card>

      <!-- Interactive showcase grid (exact 5 / 7 split matching fast-ui-react) -->
      <div class="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <!-- Column 1: Form & Overlay controls -->
        <fast-card padding="large" className="min-w-0 gap-4 shadow-card lg:col-span-5">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2.5">
              <fast-icon-tile [icon]="slidersIcon" tone="brand" size="small" />
              <h3 class="m-0 text-body font-semibold text-fg">Forms, Sliders &amp; Overlays</h3>
            </div>
            <fast-tag tone="brand" size="small" [strong]="true">Interactive</fast-tag>
          </div>

          <fast-text-field
            label="Workspace slug"
            [(value)]="workspaceName"
            placeholder="my-design-system"
            [errorMessage]="nameError()"
            [successMessage]="nameSuccess()"
            hint="Try clearing to under 3 characters to preview inline validation."
          />

          <fast-select-field label="Primary role" [(value)]="role" [options]="roleOptions" />

          <div class="rounded-md border border-line-subtle bg-faint px-3.5 py-2.5">
            <fast-switch-field label="Enforce WCAG AA contrast &amp; CDK focus traps" [(checked)]="strictA11y" />
          </div>

          <div class="flex flex-col gap-1.5">
            <div class="flex items-center justify-between text-caption">
              <span class="font-semibold text-fg-body">Rollout percentage</span>
              <span class="font-mono font-semibold text-primary-text tabular-nums">{{ densityNumber() }}%</span>
            </div>
            <fast-slider aria-label="Rollout percentage" [(value)]="density" [min]="0" [max]="100" [step]="1" />
          </div>

          <div
            class="flex items-center justify-between gap-3 rounded-md border border-line-subtle bg-faint px-3.5 py-2.5"
          >
            <span class="text-caption font-semibold text-fg-body">Developer experience</span>
            <fast-rating aria-label="Developer experience rating" [(value)]="rating" [max]="5" />
          </div>

          <div class="mt-auto flex flex-wrap items-center gap-2.5 pt-2">
            <fast-button variant="primary" size="medium" [icon]="bellIcon" (clicked)="fireToast()">
              Trigger Toast
            </fast-button>
            <fast-button variant="subtle" size="medium" (clicked)="firePromiseToast()"> Promise Toast </fast-button>
            <fast-button variant="secondary" size="medium" (clicked)="dialogOpen.set(true)"> Open Dialog </fast-button>
            <fast-button variant="outline" size="medium" (clicked)="openConfirmService()">
              Confirm Service
            </fast-button>
          </div>
          <div
            [attr.data-theme]="themeMode() === 'dark' ? 'light' : 'dark'"
            class="flex items-center justify-between gap-2 rounded-md border border-line bg-surface px-3 py-2 text-fg"
          >
            <span class="text-caption font-medium text-fg-secondary">
              Subtree
              <code class="font-mono text-fg">data-theme="{{ themeMode() === "dark" ? "light" : "dark" }}"</code>
            </span>
            <fast-status-badge tone="info" size="small" label="Scoped surface" [dot]="true" />
          </div>
        </fast-card>

        <!-- Column 2: Charts + DataTable + Tabs -->
        <div class="flex min-w-0 flex-col gap-5 lg:col-span-7">
          <fast-card padding="large" className="min-w-0 gap-4 shadow-card">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2.5">
                <fast-icon-tile [icon]="sparklesIcon" tone="info" size="small" />
                <div>
                  <h3 class="m-0 text-body font-semibold text-fg">Theme-Reactive Charts &amp; Tables</h3>
                  <p class="m-0 text-caption text-fg-secondary">
                    Series 1 follows <code class="font-mono text-fg">--fast-primary-large</code>; screen readers receive
                    an <code class="font-mono text-fg">sr-only</code> table.
                  </p>
                </div>
              </div>
              <fast-tag tone="neutral" size="small">/charts + DataTable</fast-tag>
            </div>

            <fast-area-chart
              [data]="chartData"
              xKey="month"
              [height]="188"
              [series]="chartSeries"
              [showLegend]="true"
              aria-label="Monthly active accounts and revenue trend"
            />

            <ng-template #tenantCell let-row>
              <div class="flex items-center gap-2.5">
                <fast-avatar [name]="row.owner" size="small" />
                <div class="min-w-0">
                  <div class="truncate font-semibold text-fg">{{ row.tenant }}</div>
                  <div class="truncate text-tiny text-fg-tertiary">{{ row.owner }}</div>
                </div>
              </div>
            </ng-template>

            <ng-template #screensCell let-row>
              <span class="font-semibold tabular-nums">{{ row.screens }}</span>
            </ng-template>

            <ng-template #statusCell let-row>
              <fast-status-badge [tone]="row.tone" [label]="row.status" size="small" [dot]="true" />
            </ng-template>

            <fast-data-table
              aria-label="Sample multi-tenant rollout table"
              [rows]="releaseRows"
              [columns]="tableColumns()"
              [(sort)]="tableSort"
            />
          </fast-card>

          <fast-card padding="medium" className="min-w-0 gap-3 shadow-card">
            <fast-tabs aria-label="Component preview tabs" [(value)]="showcaseTab" [items]="showcaseTabs">
              @if (showcaseTab() === "alerts") {
                <div class="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
                  <fast-alert
                    tone="success"
                    title="Zero runtime CSS-in-JS"
                    description="Static stylesheet with instant dark mode and tenant tokens."
                  />
                  <fast-alert
                    tone="info"
                    title="Logical RTL layout"
                    description="Flip LTR/RTL above to see spacing, icons, and tables mirror."
                  />
                </div>
              } @else if (showcaseTab() === "buttons") {
                <div class="flex flex-wrap items-center gap-2.5 py-1">
                  <fast-button variant="primary" size="small">Primary</fast-button>
                  <fast-button variant="secondary" size="small">Secondary</fast-button>
                  <fast-button variant="outline" size="small">Outline</fast-button>
                  <fast-button variant="subtle" size="small">Subtle</fast-button>
                  <fast-button variant="tertiary" size="small">Tertiary</fast-button>
                  <fast-button variant="destructive" size="small">Destructive</fast-button>
                  <fast-button variant="secondary" size="small" [loading]="true">Loading</fast-button>
                </div>
              } @else {
                <div class="flex flex-col gap-3 pt-1">
                  <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-caption text-fg-secondary">
                    <span class="inline-flex items-center gap-1.5"> <fast-kbd>Tab</fast-kbd> Move focus </span>
                    <span class="inline-flex items-center gap-1.5">
                      <fast-kbd>←</fast-kbd> <fast-kbd>→</fast-kbd> Switch tabs &amp; radios
                    </span>
                    <span class="inline-flex items-center gap-1.5"> <fast-kbd>Esc</fast-kbd> Close overlays </span>
                  </div>
                  <fast-progress-bar aria-label="Example indeterminate progress indicator" />
                </div>
              }
            </fast-tabs>
          </fast-card>
        </div>
      </div>

      <!-- Interactive Dialog demo -->
      <fast-dialog
        [(open)]="dialogOpen"
        size="narrow"
        eyebrow="ANGULAR CDK OVERLAY"
        title="Accessible Modal Dialog"
        description="Focus-trapped, Escape-dismissible, and driven by Angular Signals."
        closeLabel="Close dialog"
        [icon]="sparklesIcon"
      >
        <p class="m-0 text-body text-fg-body">
          Dialogs automatically follow the active <strong>{{ themeMode() }}</strong> theme,
          <strong>{{ direction().toUpperCase() }}</strong> direction, and <strong>{{ brand().label }}</strong> brand
          tokens — with zero Zone.js required.
        </p>
        <div slot="actions" class="flex items-center gap-2">
          <fast-button variant="secondary" (clicked)="dialogOpen.set(false)">Cancel</fast-button>
          <fast-button variant="primary" (clicked)="confirmDialog()">Confirm</fast-button>
        </div>
      </fast-dialog>
    </div>
  `,
})
export class SiteMiniPlaygroundComponent {
  private readonly toast = injectAppToast();
  private readonly tenantCellTpl = viewChild<TemplateRef<{ $implicit: ReleaseRow; row: ReleaseRow }>>("tenantCell");
  private readonly screensCellTpl = viewChild<TemplateRef<{ $implicit: ReleaseRow; row: ReleaseRow }>>("screensCell");
  private readonly statusCellTpl = viewChild<TemplateRef<{ $implicit: ReleaseRow; row: ReleaseRow }>>("statusCell");

  protected readonly paletteIcon = Palette;
  protected readonly checkIcon = Check;
  protected readonly bellIcon = Bell;
  protected readonly sparklesIcon = Sparkles;
  protected readonly slidersIcon = SlidersHorizontal;
  protected readonly presets = BRAND_PRESETS;
  protected readonly copyLabels = { copy: "Copy snippet", copied: "Copied" };
  protected readonly chartData = PLAYGROUND_CHART_DATA;
  protected readonly chartSeries = [
    { key: "active", label: "Active screens" },
    { key: "deployments", label: "Deployments" },
  ];
  protected readonly themeItems = [
    { value: "light", label: "Light" },
    { value: "dark", label: "Dark" },
  ];
  protected readonly dirItems = [
    { value: "ltr", label: "LTR" },
    { value: "rtl", label: "RTL" },
  ];
  protected readonly roleOptions = [
    { value: "admin", label: "Platform Admin" },
    { value: "design", label: "Design Systems Lead" },
    { value: "frontend", label: "Angular Engineer" },
  ];
  protected readonly showcaseTabs = [
    { id: "alerts", label: "Semantic Alerts" },
    { id: "buttons", label: "Button Variants" },
    { id: "keyboard", label: "Keyboard & Loading", icon: Keyboard },
  ];
  protected readonly releaseRows = RELEASE_ROWS;
  protected readonly tableColumns = computed<readonly DataTableColumn<ReleaseRow>[]>(() => [
    { key: "tenant", header: "Tenant", sortable: true, cellTemplate: this.tenantCellTpl() },
    { key: "screens", header: "Screens", sortable: true, align: "end", cellTemplate: this.screensCellTpl() },
    { key: "status", header: "Status", align: "end", cellTemplate: this.statusCellTpl() },
  ]);

  readonly themeMode = input.required<ThemeMode>();
  readonly direction = input.required<TextDirection>();
  readonly brand = input.required<BrandPreset>();

  readonly themeModeChange = output<ThemeMode>();
  readonly directionChange = output<TextDirection>();
  readonly brandChange = output<BrandPreset>();

  protected readonly workspaceName = signal("fast-ui-dashboard");
  protected readonly role = signal("design");
  protected readonly strictA11y = signal(true);
  protected readonly density = signal<number | readonly number[]>(72);
  protected readonly rating = signal(5);
  protected readonly dialogOpen = signal(false);
  protected readonly showcaseTab = signal("alerts");
  protected readonly tableSort = signal<DataTableSort | null>({ key: "screens", direction: "desc" });

  protected readonly densityNumber = computed(() => {
    const v = this.density();
    return Array.isArray(v) ? (v[0] ?? 0) : v;
  });
  protected readonly nameError = computed(() =>
    this.workspaceName().trim().length < 3 ? "Use at least 3 characters." : undefined,
  );
  protected readonly nameSuccess = computed(() => (this.nameError() ? undefined : "Valid workspace identifier"));

  protected fireToast(): void {
    const slug = this.workspaceName().trim() || "workspace";
    this.toast.success(`Saved "${slug}" with ${this.brand().label} branding (${this.densityNumber()}%).`, {
      tone: "brand",
    });
  }

  protected firePromiseToast(): void {
    void this.toast.promise(
      new Promise<string>((resolve) => setTimeout(() => resolve(this.brand().label), 700)),
      {
        loading: "Syncing tenant tokens...",
        success: (name) => `${name} tokens synced across all views.`,
        error: "Sync failed.",
      },
      { tone: "brand" },
    );
  }

  protected readonly themeService = inject(FastUiThemeService);
  private readonly confirmService = inject(FastConfirmService);
  protected readonly densityItems = [
    { value: "compact", label: "Compact" },
    { value: "comfortable", label: "Default" },
    { value: "spacious", label: "Spacious" },
  ];

  protected setDensity(next: string): void {
    const val: UiDensity = next === "compact" || next === "spacious" ? next : "comfortable";
    this.themeService.setDensity(val);
  }

  protected async openConfirmService(): Promise<void> {
    const confirmed = await this.confirmService.confirm({
      title: "Deploy tenant theme?",
      description: `Apply ${this.brand().label} across active sessions via FastConfirmService.`,
      confirmLabel: "Deploy now",
      cancelLabel: "Cancel",
    });
    if (confirmed) {
      this.toast.success("Confirmed via FastConfirmService!", { tone: "brand" });
    }
  }

  protected confirmDialog(): void {
    this.dialogOpen.set(false);
    this.toast.info("Dialog confirmed — focus returned to trigger button.", { tone: "brand" });
  }
}
