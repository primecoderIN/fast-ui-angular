import { ChangeDetectionStrategy, Component, input, signal } from "@angular/core";
import { FormControl, Validators } from "@angular/forms";
import { Bold, Copy, Home, Italic, Layers, Search, Settings, Trash2, Underline, Users } from "lucide";
import {
  FastAccordionComponent,
  FastAppShellComponent,
  FastBreadcrumbsComponent,
  FastButtonComponent,
  FastCardComponent,
  FastCarouselComponent,
  FastCodeSnippetComponent,
  FastCollapsibleComponent,
  FastCommandPaletteComponent,
  FastContainerComponent,
  FastContextMenuComponent,
  FastDataTableComponent,
  FastDescriptionListComponent,
  FastDialogComponent,
  FastDrawerComponent,
  FastGridComponent,
  FastHoverPopoverComponent,
  FastKbdComponent,
  FastListComponent,
  FastMenubarComponent,
  FastMenubarMenuComponent,
  FastMenuCheckboxItemComponent,
  FastMenuComponent,
  FastMenuGroupComponent,
  FastMenuItemComponent,
  FastMenuLinkItemComponent,
  FastMenuRadioGroupComponent,
  FastMenuRadioItemComponent,
  FastMenuSeparatorComponent,
  FastMenuSubmenuComponent,
  FastNavigationMenuComponent,
  FastPaginationComponent,
  FastPopconfirmComponent,
  FastPopoverComponent,
  FastQrCodeComponent,
  FastResizablePanelsComponent,
  FastScrollAreaComponent,
  FastSeparatorComponent,
  FastSideNavComponent,
  FastStackComponent,
  FastStatComponent,
  FastStatGroupComponent,
  FastStepperComponent,
  FastTableBodyComponent,
  FastTableCaptionComponent,
  FastTableCellComponent,
  FastTableComponent,
  FastTableFooterComponent,
  FastTableHeadComponent,
  FastTableHeaderCellComponent,
  FastTableRowComponent,
  FastTabsComponent,
  FastTimelineComponent,
  FastToolbarButtonComponent,
  FastToolbarComponent,
  FastToolbarSeparatorComponent,
  FastTooltipComponent,
  FastTourComponent,
  FastTransferListComponent,
  FastTreeViewComponent,
  type DataTableColumn,
  type DataTableSort,
} from "@primecoderin/fast-ui-angular";
import {
  FastAreaChartComponent,
  FastBarChartComponent,
  FastDonutChartComponent,
  FastGaugeChartComponent,
  FastLineChartComponent,
  FastSparklineComponent,
} from "@primecoderin/fast-ui-angular/charts";
import { FastRichTextEditorComponent } from "@primecoderin/fast-ui-angular/editor";
import { FastFormRichTextFieldComponent } from "@primecoderin/fast-ui-angular/editor-forms";
import { injectAppToast } from "@primecoderin/fast-ui-angular/signals";
import { PLAYGROUND_CHART_DATA } from "../data";
import { SiteDemoCardComponent } from "../demo-card.component";

interface MetricRow extends Record<string, unknown> {
  id: string;
  entry: string;
  components: number;
  peers: string;
}

@Component({
  selector: "site-advanced-sections",
  imports: [
    SiteDemoCardComponent,
    FastAccordionComponent,
    FastAppShellComponent,
    FastAreaChartComponent,
    FastBarChartComponent,
    FastBreadcrumbsComponent,
    FastButtonComponent,
    FastCardComponent,
    FastCarouselComponent,
    FastCodeSnippetComponent,
    FastCollapsibleComponent,
    FastCommandPaletteComponent,
    FastContainerComponent,
    FastContextMenuComponent,
    FastDataTableComponent,
    FastDescriptionListComponent,
    FastDialogComponent,
    FastDonutChartComponent,
    FastDrawerComponent,
    FastFormRichTextFieldComponent,
    FastGaugeChartComponent,
    FastGridComponent,
    FastHoverPopoverComponent,
    FastKbdComponent,
    FastLineChartComponent,
    FastListComponent,
    FastMenubarComponent,
    FastMenubarMenuComponent,
    FastMenuCheckboxItemComponent,
    FastMenuComponent,
    FastMenuGroupComponent,
    FastMenuItemComponent,
    FastMenuLinkItemComponent,
    FastMenuRadioGroupComponent,
    FastMenuRadioItemComponent,
    FastMenuSeparatorComponent,
    FastMenuSubmenuComponent,
    FastNavigationMenuComponent,
    FastPaginationComponent,
    FastPopconfirmComponent,
    FastPopoverComponent,
    FastQrCodeComponent,
    FastResizablePanelsComponent,
    FastRichTextEditorComponent,
    FastScrollAreaComponent,
    FastSeparatorComponent,
    FastSideNavComponent,
    FastSparklineComponent,
    FastStackComponent,
    FastStatComponent,
    FastStatGroupComponent,
    FastStepperComponent,
    FastTableBodyComponent,
    FastTableCaptionComponent,
    FastTableCellComponent,
    FastTableComponent,
    FastTableFooterComponent,
    FastTableHeadComponent,
    FastTableHeaderCellComponent,
    FastTableRowComponent,
    FastTabsComponent,
    FastTimelineComponent,
    FastToolbarButtonComponent,
    FastToolbarComponent,
    FastToolbarSeparatorComponent,
    FastTooltipComponent,
    FastTourComponent,
    FastTransferListComponent,
    FastTreeViewComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (sectionId() === "data-tables") {
      <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <site-demo-card
          title="DataTable & Semantic Table"
          description="Sortable, selectable, expandable DataTable + semantic Table primitives."
          [badges]="['fast-data-table', 'fast-table']"
          className="lg:col-span-2"
        >
          <fast-data-table
            [rows]="metricRows"
            [columns]="metricColumns"
            [(sort)]="sort"
            [selectable]="true"
            [(selectedKeys)]="selectedRows"
            [expandable]="true"
            [(expandedKeys)]="expandedRows"
            [expandedText]="expandRowText"
            aria-label="Package entries table"
          />
          <fast-table [striped]="true" [dense]="true" aria-label="Semantic summary">
            <fast-table-caption>Zero-dependency Angular APF bundle overview</fast-table-caption>
            <thead fastTableHead>
              <tr fastTableRow>
                <th fastTableHeaderCell>Layer</th>
                <th fastTableHeaderCell align="end">Count</th>
              </tr>
            </thead>
            <tbody fastTableBody>
              <tr fastTableRow>
                <td fastTableCell>Standalone Components</td>
                <td fastTableCell align="end" [numeric]="true">166</td>
              </tr>
              <tr fastTableRow>
                <td fastTableCell>Signal Primitives</td>
                <td fastTableCell align="end" [numeric]="true">29</td>
              </tr>
            </tbody>
            <tfoot fastTableFooter>
              <tr fastTableRow>
                <td fastTableCell>Design Tokens</td>
                <td fastTableCell align="end" [numeric]="true">161</td>
              </tr>
            </tfoot>
          </fast-table>
        </site-demo-card>

        <site-demo-card
          title="Stats, Card, DescriptionList & Timeline"
          description="KPI tiles, structured metadata grids, and activity logs."
          [badges]="['fast-stat-group', 'fast-description-list', 'fast-timeline']"
        >
          <fast-stat-group [columns]="2">
            <fast-stat label="Components" value="166" delta="+100% parity" trend="up" />
            <fast-stat label="Design Tokens" value="161" delta="WCAG AA" trend="flat" />
          </fast-stat-group>
          <fast-description-list [items]="descItems" [columns]="2" [divided]="true" />
          <fast-timeline [events]="timelineEvents" [compact]="true" />
        </site-demo-card>

        <site-demo-card
          title="List, TreeView, TransferList, Carousel, QR & CodeSnippet"
          description="Selectable lists, hierarchical trees, dual-pane transfers, QR codes & snippets."
          [badges]="['fast-list', 'fast-tree-view', 'fast-transfer-list', 'fast-carousel', 'fast-qr-code']"
        >
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <fast-list [items]="listItems" [(selectedId)]="selectedListId" [dense]="true" />
            <fast-tree-view [items]="treeItems" [(selectedId)]="selectedTreeId" [(expandedIds)]="expandedTreeIds" />
          </div>
          <fast-transfer-list [items]="transferItems" [(value)]="transferredIds" />
          <div class="grid grid-cols-1 items-center gap-3 sm:grid-cols-2">
            <ng-template #carouselSlideTpl let-slide>
              <div class="flex h-24 flex-col items-center justify-center gap-1 bg-primary-pale px-4 text-center">
                <span class="text-body-sm font-semibold text-primary-text">{{ slide.title }}</span>
                <span class="text-caption text-fg-secondary">{{ slide.caption }}</span>
              </div>
            </ng-template>
            <fast-carousel
              [slides]="carouselSlides"
              [slideTemplate]="carouselSlideTpl"
              [(activeIndex)]="carouselIdx"
              aria-label="Feature highlights carousel"
            />
            <div class="flex min-w-0 items-center gap-3">
              <fast-qr-code value="https://github.com/primecoderIN/fast-ui-angular" [size]="96" />
              <div class="flex min-w-0 flex-1 flex-col gap-2">
                <fast-kbd [keys]="['Ctrl', 'Shift', 'P']" />
                <fast-code-snippet code="npm i @primecoderin/fast-ui-angular" language="bash" />
              </div>
            </div>
          </div>
        </site-demo-card>
      </div>
    }

    @if (sectionId() === "overlays-menus") {
      <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <site-demo-card
          title="Dialog, Drawer, CommandPalette & Tour"
          description="Focus-trapped modal overlays and interactive onboarding steps."
          [badges]="['fast-dialog', 'fast-drawer', 'fast-command-palette', 'fast-tour']"
        >
          <div class="flex flex-wrap gap-2">
            <fast-button id="pg-tour-dialog" variant="primary" (clicked)="dialogOpen.set(true)"
              >Open Dialog</fast-button
            >
            <fast-button id="pg-tour-drawer" variant="secondary" (clicked)="drawerOpen.set(true)"
              >Open Drawer</fast-button
            >
            <fast-button variant="secondary" [icon]="searchIcon" (clicked)="paletteOpen.set(true)"
              >Command Palette</fast-button
            >
            <fast-button variant="subtle" (clicked)="tourOpen.set(true)">Start Tour</fast-button>
          </div>

          <fast-dialog
            [(open)]="dialogOpen"
            title="Confirm token release"
            description="Publishes theme JSON to all tenants."
          >
            <p class="m-0 text-body-sm text-fg-body">Every active tenant inherits updated spacing and colour ramps.</p>
            <div slot="actions" class="flex gap-2">
              <fast-button variant="secondary" (clicked)="dialogOpen.set(false)">Cancel</fast-button>
              <fast-button variant="primary" (clicked)="dialogOpen.set(false); notify('Released!')"
                >Release</fast-button
              >
            </div>
          </fast-dialog>

          <fast-drawer
            [(open)]="drawerOpen"
            title="Inspector Drawer"
            description="Slide-over panel supporting logical RTL sides."
          >
            <p class="m-0 text-body-sm text-fg-body">
              Use drawers for secondary detail forms without losing page scroll context.
            </p>
          </fast-drawer>

          <fast-command-palette [(open)]="paletteOpen" [groups]="paletteGroups" />
          <fast-tour [(open)]="tourOpen" [steps]="tourSteps" (finished)="notify('Tour completed!')" />
        </site-demo-card>

        <site-demo-card
          title="Popover, HoverPopover, Popconfirm, Tooltip, Menu & ContextMenu"
          description="Anchored overlays, action menus with checkboxes/radios/submenus, and right-click context menu."
          [badges]="['fast-popover', 'fast-popconfirm', 'fast-tooltip', 'fast-menu', 'fast-context-menu']"
        >
          <div class="flex flex-wrap items-center gap-2.5">
            <fast-popover [(open)]="popoverOpen" title="Quick settings">
              <fast-button slot="trigger" variant="secondary" size="small">Popover</fast-button>
              <p class="m-0 text-caption text-fg-secondary">Anchored panel with keyboard Escape dismissal.</p>
            </fast-popover>

            <fast-hover-popover>
              <fast-button slot="trigger" variant="outline" size="small">Hover card</fast-button>
              <p class="m-0 text-caption text-fg-secondary">Opens smoothly on pointer hover or focus.</p>
            </fast-hover-popover>

            <fast-popconfirm
              title="Delete snapshot?"
              description="This action cannot be undone."
              confirmLabel="Delete"
              cancelLabel="Keep"
              tone="warning"
              (confirmed)="notify('Snapshot deleted')"
            >
              <fast-button slot="trigger" variant="destructive" size="small">Popconfirm</fast-button>
            </fast-popconfirm>

            <fast-tooltip content="Keyboard & pointer accessible tooltip">
              <fast-button variant="subtle" size="small">Hover Tooltip</fast-button>
            </fast-tooltip>

            <fast-menu aria-label="Workspace actions">
              <fast-button slot="trigger" variant="secondary" size="small">Menu</fast-button>
              <fast-menu-group label="Actions">
                <fast-menu-item [icon]="copyIcon" shortcut="Ctrl+C" (selected)="notify('Copied')"
                  >Duplicate</fast-menu-item
                >
                <fast-menu-checkbox-item [(checked)]="menuChecked">Show grid</fast-menu-checkbox-item>
                <fast-menu-submenu label="Export as">
                  <fast-menu-item (selected)="notify('Exported JSON')">JSON tokens</fast-menu-item>
                  <fast-menu-item (selected)="notify('Exported CSS')">CSS variables</fast-menu-item>
                </fast-menu-submenu>
                <fast-menu-link-item href="https://angular.dev" [external]="true">Angular Docs</fast-menu-link-item>
              </fast-menu-group>
              <fast-menu-separator />
              <fast-menu-radio-group [(value)]="menuDensity">
                <fast-menu-radio-item value="compact">Compact</fast-menu-radio-item>
                <fast-menu-radio-item value="comfortable">Comfortable</fast-menu-radio-item>
              </fast-menu-radio-group>
              <fast-menu-separator />
              <fast-menu-item [icon]="trashIcon" [destructive]="true" (selected)="notify('Archived')"
                >Archive</fast-menu-item
              >
            </fast-menu>
          </div>

          <fast-context-menu>
            <div
              class="rounded-md border border-dashed border-line bg-faint p-4 text-center text-caption text-fg-secondary"
            >
              Right-click inside this box to open <code class="font-mono text-fg">&lt;fast-context-menu&gt;</code>
            </div>
            <div slot="menu">
              <fast-menu-item (selected)="notify('Inspected element')">Inspect tokens</fast-menu-item>
              <fast-menu-item (selected)="notify('Copied selector')">Copy selector</fast-menu-item>
            </div>
          </fast-context-menu>
        </site-demo-card>
      </div>
    }

    @if (sectionId() === "layout-navigation") {
      <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <site-demo-card
          title="Tabs, Accordion, Collapsible, Breadcrumbs, Pagination & Stepper"
          description="Navigation and progressive disclosure components."
          [badges]="[
            'fast-tabs',
            'fast-accordion',
            'fast-collapsible',
            'fast-breadcrumbs',
            'fast-pagination',
            'fast-stepper',
          ]"
        >
          <fast-breadcrumbs [items]="breadcrumbItems" />
          <fast-tabs [items]="navTabItems" [(value)]="navTab" />
          <fast-accordion [items]="accordionItems" />
          <fast-collapsible triggerLabel="Show advanced compiler options">
            <p class="m-0 text-caption text-fg-secondary">
              Strict templates, Ivy partial mode, and zoneless CD enabled.
            </p>
          </fast-collapsible>
          <fast-stepper [steps]="stepperSteps" [(activeStep)]="activeStep" [clickable]="true" />
          <fast-pagination
            [(page)]="page"
            [totalItems]="166"
            [(pageSize)]="pageSize"
            [pageSizeOptions]="[10, 20, 50]"
          />
        </site-demo-card>

        <site-demo-card
          title="Toolbar, Menubar, NavigationMenu, SideNav, Stack, Grid, ResizablePanels & AppShell"
          description="Application chrome, split panes, scroll areas, and spacing primitives."
          [badges]="[
            'fast-toolbar',
            'fast-menubar',
            'fast-navigation-menu',
            'fast-side-nav',
            'fast-resizable-panels',
            'fast-app-shell',
          ]"
        >
          <div class="flex flex-wrap items-center gap-3">
            <fast-toolbar aria-label="Editor toolbar">
              <fast-toolbar-button [icon]="boldIcon" [pressed]="true" aria-label="Bold" />
              <fast-toolbar-button [icon]="italicIcon" aria-label="Italic" />
              <fast-toolbar-separator />
              <fast-toolbar-button [icon]="underlineIcon" aria-label="Underline" />
            </fast-toolbar>
            <fast-menubar aria-label="App menu">
              <fast-menubar-menu label="File">
                <fast-menu-item (selected)="notify('New file')">New</fast-menu-item>
                <fast-menu-item (selected)="notify('Saved')">Save</fast-menu-item>
              </fast-menubar-menu>
              <fast-menubar-menu label="View">
                <fast-menu-item (selected)="notify('Toggled zoom')">Zoom 100%</fast-menu-item>
              </fast-menubar-menu>
            </fast-menubar>
          </div>
          <fast-navigation-menu [items]="navMenuItems" />
          <fast-separator label="Layout primitives" />
          <fast-stack direction="vertical" [gap]="2">
            <fast-container
              size="narrow"
              className="rounded-md border border-line bg-faint py-2 text-center text-caption"
              >Container</fast-container
            >
            <fast-grid [columns]="2" [gap]="2">
              <div class="rounded-md border border-line bg-faint p-2 text-center text-caption">Grid A</div>
              <div class="rounded-md border border-line bg-faint p-2 text-center text-caption">Grid B</div>
            </fast-grid>
          </fast-stack>
          <fast-resizable-panels [panels]="resizePanels" className="h-24" />
          <fast-scroll-area
            maxHeight="6rem"
            className="rounded-md border border-line p-2 text-caption text-fg-secondary"
          >
            <div class="space-y-1">
              <div>Scrollable row 1 — tokenized scrollbar</div>
              <div>Scrollable row 2 — works in dark &amp; RTL</div>
              <div>Scrollable row 3 — CSS logical overflow</div>
              <div>Scrollable row 4 — zero third-party dependency</div>
              <div>Scrollable row 5 — keyboard focusable</div>
            </div>
          </fast-scroll-area>
          <fast-app-shell className="h-44 overflow-hidden rounded-lg border border-line">
            <div slot="header" class="text-caption font-semibold text-fg">AppShell Header</div>
            <fast-side-nav slot="sidenav" [sections]="sideNavSections" [(activeId)]="sideNavActive" />
            <fast-card padding="small" variant="subtle">
              <span class="text-caption text-fg-secondary"
                >Active section: <strong>{{ sideNavActive() }}</strong></span
              >
            </fast-card>
          </fast-app-shell>
        </site-demo-card>
      </div>
    }

    @if (sectionId() === "charts") {
      <div class="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <site-demo-card
          title="LineChart"
          description="Multi-series smooth SVG lines + sr-only table."
          [badges]="['LineChart']"
          entry="/charts"
        >
          <fast-line-chart
            [data]="chartData"
            xKey="month"
            [series]="chartSeries"
            title="Monthly Growth"
            [showLegend]="true"
          />
        </site-demo-card>
        <site-demo-card
          title="AreaChart"
          description="Translucent SVG area chart responding to tenant brand."
          [badges]="['AreaChart']"
          entry="/charts"
        >
          <fast-area-chart
            [data]="chartData"
            xKey="month"
            [series]="chartSeries"
            title="Traffic & Signups"
            [showLegend]="true"
          />
        </site-demo-card>
        <site-demo-card
          title="BarChart"
          description="Grouped or stacked columns with hover readouts."
          [badges]="['BarChart']"
          entry="/charts"
        >
          <fast-bar-chart
            [data]="chartData"
            xKey="month"
            [series]="chartSeries"
            title="Conversions"
            [showLegend]="true"
          />
        </site-demo-card>
        <site-demo-card
          title="DonutChart"
          description="Ring segments with centered summary metric."
          [badges]="['DonutChart']"
          entry="/charts"
        >
          <fast-donut-chart [data]="donutData" centerLabel="Total" centerValue="166" [showLegend]="true" />
        </site-demo-card>
        <site-demo-card
          title="GaugeChart"
          description="Semicircular threshold gauge with ARIA meter semantics."
          [badges]="['GaugeChart']"
          entry="/charts"
        >
          <div class="flex justify-center">
            <fast-gauge-chart [value]="88" label="Accessibility Score" displayValue="88%" />
          </div>
        </site-demo-card>
        <site-demo-card
          title="Sparkline"
          description="Compact inline trendline for tables and KPI cards."
          [badges]="['Sparkline']"
          entry="/charts"
        >
          <div class="flex items-center gap-6 py-4">
            <fast-sparkline [values]="[12, 18, 15, 24, 21, 32, 41]" [width]="180" [height]="44" [fill]="true" />
            <fast-sparkline
              [values]="[40, 35, 38, 29, 26, 30, 22]"
              [width]="180"
              [height]="44"
              color="var(--fast-error-solid)"
            />
          </div>
        </site-demo-card>
      </div>
    }

    @if (sectionId() === "editor") {
      <div class="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <site-demo-card
          title="Standalone RichTextEditor (/editor)"
          description="TipTap-powered editor with accessible formatting toolbar and two-way signal model."
          [badges]="['RichTextEditor']"
          entry="/editor"
        >
          <fast-rich-text-editor [(value)]="standaloneHtml" aria-label="Standalone notes" />
          <fast-code-snippet [code]="standaloneHtml()" language="html" />
        </site-demo-card>

        <site-demo-card
          title="Reactive Forms RichTextField (/editor-forms)"
          description="Bound directly to Angular FormControl with validation messages."
          [badges]="['FormRichTextField']"
          entry="/editor-forms"
        >
          <fast-form-rich-text-field
            label="Release Notes"
            hint="Bound to Angular FormControl with Validators.required."
            [control]="editorControl"
            [required]="true"
          />
          <div class="flex items-center gap-2">
            <fast-button
              size="small"
              variant="secondary"
              (clicked)="editorControl.markAsTouched(); editorControl.updateValueAndValidity()"
            >
              Validate Control
            </fast-button>
            <span class="text-caption text-fg-secondary"
              >Valid: <strong>{{ editorControl.valid }}</strong></span
            >
          </div>
        </site-demo-card>
      </div>
    }
  `,
})
export class SiteAdvancedSectionsComponent {
  private readonly toast = injectAppToast();

  readonly sectionId = input.required<string>();

  protected readonly searchIcon = Search;
  protected readonly copyIcon = Copy;
  protected readonly trashIcon = Trash2;
  protected readonly boldIcon = Bold;
  protected readonly italicIcon = Italic;
  protected readonly underlineIcon = Underline;

  // Data display state
  protected readonly metricRows: readonly MetricRow[] = [
    { id: "main", entry: "@primecoderin/fast-ui-angular", components: 130, peers: "@angular/cdk" },
    { id: "forms", entry: "@primecoderin/fast-ui-angular/forms", components: 28, peers: "@angular/forms" },
    { id: "charts", entry: "@primecoderin/fast-ui-angular/charts", components: 6, peers: "None (Pure SVG)" },
    { id: "editor", entry: "@primecoderin/fast-ui-angular/editor", components: 2, peers: "@tiptap/*" },
  ];
  protected readonly metricColumns: readonly DataTableColumn<MetricRow>[] = [
    { key: "entry", header: "Entry", sortable: true },
    { key: "components", header: "Components", sortable: true, align: "end" },
    { key: "peers", header: "Optional Peer" },
  ];
  protected readonly sort = signal<DataTableSort | null>({ key: "components", direction: "desc" });
  protected readonly selectedRows = signal<string[]>(["main"]);
  protected readonly expandedRows = signal<string[]>([]);
  protected readonly expandRowText = (row: MetricRow) =>
    `APF secondary entry ${row.entry} ships ${row.components} standalone OnPush components.`;
  protected readonly descItems = [
    { term: "Angular", description: "19 – 22 (Zoneless & SSR)" },
    { term: "Styling", description: "Tailwind CSS 4 + 161 tokens" },
    { term: "Primitives", description: "Angular CDK A11y & Bidi" },
    { term: "AI Support", description: "MCP Server + llms.txt" },
  ];
  protected readonly timelineEvents = [
    { id: "t1", title: "161 design tokens generated", timestamp: "Phase 0", tone: "success" as const },
    { id: "t2", title: "166 standalone components built", timestamp: "Phases 2–5", tone: "info" as const },
    { id: "t3", title: "MCP catalog & docs verified", timestamp: "Phase 6", tone: "reserved" as const },
  ];
  protected readonly listItems = [
    { id: "l1", title: "Tokens & Theming", description: "161 CSS variables", meta: "Core" },
    { id: "l2", title: "Reactive Forms", description: "28 Form*Field wrappers", meta: "/forms" },
    { id: "l3", title: "Signals", description: "29 SSR-safe utilities", meta: "/signals" },
  ];
  protected readonly selectedListId = signal<string | null>("l1");
  protected readonly treeItems = [
    {
      id: "pkg",
      label: "projects/fast-ui",
      children: [
        { id: "src", label: "src/ (130 components)" },
        { id: "forms", label: "forms/ (28 components)" },
        { id: "signals", label: "signals/ (29 utilities)" },
      ],
    },
  ];
  protected readonly selectedTreeId = signal("src");
  protected readonly expandedTreeIds = signal<string[]>(["pkg"]);
  protected readonly transferItems = [
    { id: "dark", label: "Dark Mode" },
    { id: "rtl", label: "RTL Mirroring" },
    { id: "mcp", label: "MCP Server" },
    { id: "svg", label: "Pure SVG Charts" },
  ];
  protected readonly transferredIds = signal<string[]>(["dark", "rtl"]);
  protected readonly carouselSlides = [
    { title: "Slide 1 of 3 — Angular Signals", caption: "Native CSS scroll-snap track with reduced-motion support" },
    { title: "Slide 2 of 3 — CDK Overlays", caption: "Portaled popups, menus, and pickers with collision flip" },
    { title: "Slide 3 of 3 — Full RTL & Dark", caption: "161 design tokens mirroring across every layout" },
  ];
  protected readonly carouselIdx = signal(0);

  // Overlays state
  protected readonly dialogOpen = signal(false);
  protected readonly drawerOpen = signal(false);
  protected readonly paletteOpen = signal(false);
  protected readonly tourOpen = signal(false);
  protected readonly popoverOpen = signal(false);
  protected readonly menuChecked = signal(true);
  protected readonly menuDensity = signal("comfortable");
  protected readonly paletteGroups = [
    {
      id: "nav",
      heading: "Quick Actions",
      items: [
        { id: "c1", label: "Switch to Dark Mode", shortcut: "D", onSelect: () => this.notify("Triggered command") },
        {
          id: "c2",
          label: "Copy Install Command",
          shortcut: "I",
          onSelect: () => this.notify("Copied install command"),
        },
      ],
    },
  ];
  protected readonly tourSteps = [
    {
      id: "s1",
      targetSelector: "#pg-tour-dialog",
      title: "Welcome to fast-ui-angular",
      description: "All 166 components use Signals and Angular CDK with real target spotlights.",
    },
    {
      id: "s2",
      targetSelector: "#pg-tour-drawer",
      title: "Try Dark Mode & RTL",
      description: "Use the sticky top bar to switch theme, direction, and tenant brand live.",
    },
  ];

  // Layout & nav state
  protected readonly breadcrumbItems = [{ label: "Docs" }, { label: "Playground" }, { label: "Layout & Navigation" }];
  protected readonly navTabItems = [
    {
      id: "overview",
      label: "Overview",
      content: "Logical CSS utilities automatically flip start/end borders in RTL.",
    },
    { id: "a11y", label: "Keyboard", content: "ArrowRight, ArrowLeft, Home, and End navigate tabs seamlessly." },
  ];
  protected readonly navTab = signal("overview");
  protected readonly accordionItems = [
    {
      id: "a1",
      title: "Does it require Zone.js?",
      content: "No — every component uses Signals and OnPush, running cleanly with provideZonelessChangeDetection().",
    },
    {
      id: "a2",
      title: "Does it require Tailwind in consumer apps?",
      content: "No — import @primecoderin/fast-ui-angular/styles.css for a ready-made stylesheet.",
    },
  ];
  protected readonly stepperSteps = [
    { id: "1", label: "Install" },
    { id: "2", label: "Provide" },
    { id: "3", label: "Ship" },
  ];
  protected readonly activeStep = signal(1);
  protected readonly page = signal(2);
  protected readonly pageSize = signal(20);
  protected readonly navMenuItems = [
    { id: "docs", label: "Guides", href: "#quick-start", current: true },
    {
      id: "entries",
      label: "Entries",
      links: [
        { id: "e1", label: "Reactive Forms (/forms)", description: "28 typed FormControl fields", href: "#playground" },
        { id: "e2", label: "Signals (/signals)", description: "29 SSR-safe utilities", href: "#playground" },
      ],
    },
  ];
  protected readonly resizePanels = [
    { id: "left", defaultSize: 40, minSize: 20, content: "Left resizable pane (drag handle)" },
    { id: "right", defaultSize: 60, minSize: 20, content: "Right resizable pane" },
  ];
  protected readonly sideNavSections = [
    {
      id: "main",
      label: "Workspace",
      items: [
        { id: "home", label: "Overview", icon: Home },
        {
          id: "components",
          label: "Components",
          icon: Layers,
          badge: "166",
          children: [
            { id: "comp-inputs", label: "Inputs & Pickers" },
            { id: "comp-overlays", label: "Overlays & Menus" },
          ],
        },
        { id: "team", label: "Members", icon: Users },
        { id: "settings", label: "Settings", icon: Settings },
      ],
    },
  ];
  protected readonly sideNavActive = signal("comp-inputs");

  // Charts state
  protected readonly chartData = PLAYGROUND_CHART_DATA;
  protected readonly chartSeries = [
    { key: "active", label: "Active screens" },
    { key: "deployments", label: "Deployments" },
  ];
  protected readonly donutData = [
    { label: "Main", value: 130 },
    { label: "Forms", value: 28 },
    { label: "Charts", value: 6 },
    { label: "Editor", value: 2 },
  ];

  // Editor state
  protected readonly standaloneHtml = signal(
    "<h2>Angular + TipTap</h2><p>Edit this rich text with <strong>bold</strong>, <em>italic</em>, and lists.</p>",
  );
  protected readonly editorControl = new FormControl("<p>Shipped 166 standalone Angular components.</p>", {
    nonNullable: true,
    validators: [Validators.required],
  });

  protected notify(msg: string): void {
    this.toast.info(msg);
  }
}
