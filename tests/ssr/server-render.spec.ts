import "@angular/compiler";
import { Component, provideZonelessChangeDetection } from "@angular/core";
import { FormControl, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { bootstrapApplication } from "@angular/platform-browser";
import { provideServerRendering, renderApplication } from "@angular/platform-server";
import { describe, expect, it } from "vitest";
import {
  FastAccordionComponent,
  FastAccordionItemComponent,
  FastAffixComponent,
  FastAlertComponent,
  FastAutoFocusDirective,
  FastBackToTopComponent,
  FastButtonComponent,
  FastCardComponent,
  FastCarouselComponent,
  FastCodeBlockComponent,
  FastCodeSnippetComponent,
  FastColorPickerComponent,
  FastColumnComponent,
  FastCurrencyFieldComponent,
  FastDataTableComponent,
  FastDateInputComponent,
  FastDateRangePickerComponent,
  FastDateTimePickerComponent,
  FastDesignSystemProviderComponent,
  FastDialogComponent,
  FastHighlightDirective,
  FastImageLightboxComponent,
  FastKeyFilterDirective,
  FastMenuComponent,
  FastMenuItemComponent,
  FastMessageBubbleComponent,
  FastMessageScrollerComponent,
  FastMonthPickerComponent,
  FastPaginationComponent,
  FastPasswordFieldComponent,
  FastPopoverComponent,
  FastProgressBarComponent,
  FastQrCodeComponent,
  FastReorderListComponent,
  FastSelectFieldComponent,
  FastSensitiveDirective,
  FastSideNavComponent,
  FastSliderComponent,
  FastStatComponent,
  FastStatGroupComponent,
  FastTabComponent,
  FastTabsComponent,
  FastTextFieldComponent,
  FastTimeInputComponent,
  FastTooltipComponent,
  FastTraceComponent,
  FastTransferListComponent,
  FastTreeTableComponent,
  FastTreeViewComponent,
  FastVirtualListComponent,
  FastWatermarkComponent,
  FastYearPickerComponent,
  provideFastUi,
} from "@primecoderin/fast-ui-angular";
import {
  FastFormCurrencyFieldComponent,
  FastFormPasswordFieldComponent,
  FastFormSelectFieldComponent,
  FastFormTextFieldComponent,
} from "@primecoderin/fast-ui-angular/forms";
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
import {
  breakpointSignal,
  colorSchemeSignal,
  createDisclosure,
  hydratedSignal,
  injectTheme,
  localStorageSignal,
  onlineSignal,
  reducedMotionSignal,
  toggleSignal,
  viewportSizeSignal,
  windowScrollSignal,
} from "@primecoderin/fast-ui-angular/signals";

class SsrTestRootComponent {
  readonly options = [{ value: "pro", label: "Pro" }];
  readonly rows = [{ id: "1", name: "Tenant A" }];
  readonly cols = [{ key: "name", header: "Tenant" }];
  readonly chartData = [
    { m: "Jan", v: 100 },
    { m: "Feb", v: 200 },
  ];
  readonly chartSeries = [{ key: "v", label: "Active" }];
  readonly donutData = [
    { label: "A", value: 60 },
    { label: "B", value: 40 },
  ];
  readonly tabItems = [
    { id: "a", label: "Overview", content: "SSR Tab Body" },
    { id: "b", label: "Details" },
  ];
  readonly sideSections = [
    {
      id: "main",
      label: "Workspace",
      items: [{ id: "home", label: "Home", href: "#home" }],
    },
  ];
  readonly treeItems = [{ id: "r", label: "Root", children: [{ id: "c", label: "Leaf" }] }];
  readonly transferItems = [
    { id: "1", label: "Alpha" },
    { id: "2", label: "Beta" },
  ];
  readonly emailCtrl = new FormControl("ssr@example.com", { nonNullable: true });
  readonly editorCtrl = new FormControl("<p>SSR Form</p>", { nonNullable: true });
  readonly cvaGroup = new FormGroup({
    plan: new FormControl("pro", { nonNullable: true }),
    notes: new FormControl("<p>CVA Notes</p>", { nonNullable: true }),
    password: new FormControl("FastUi#2026", { nonNullable: true }),
    budget: new FormControl<number | null>(1250.5),
  });
  readonly treeTableNodes = [
    { id: "org-1", data: { name: "Platform" }, children: [{ id: "org-2", data: { name: "Core UI" } }] },
  ];
  readonly virtualItems = Array.from({ length: 200 }, (_, i) => `SSR Row ${i + 1}`);
  readonly lightboxImages = [
    { src: "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", alt: "Preview" },
  ];
  readonly traceSteps = [{ id: "s1", title: "SSR Tool Run", status: "success" as const, duration: "8ms" }];
  readonly reorderItems = [
    { id: "r1", label: "Deploy API" },
    { id: "r2", label: "Warm Cache" },
  ];

  readonly theme = injectTheme();
  readonly hydrated = hydratedSignal();
  readonly bp = breakpointSignal();
  readonly online = onlineSignal();
  readonly scheme = colorSchemeSignal();
  readonly rm = reducedMotionSignal();
  readonly vp = viewportSizeSignal();
  readonly scrollPos = windowScrollSignal()[0];
  readonly saved = localStorageSignal("ssr-key", "fallback");
  readonly mode = toggleSignal(["a", "b"] as const)[0];
  readonly disc = createDisclosure({ defaultOpen: false });
}

Component({
  selector: "ssr-test-root",
  imports: [
    ReactiveFormsModule,
    FastAccordionComponent,
    FastAccordionItemComponent,
    FastAffixComponent,
    FastAlertComponent,
    FastAreaChartComponent,
    FastAutoFocusDirective,
    FastBackToTopComponent,
    FastBarChartComponent,
    FastButtonComponent,
    FastCardComponent,
    FastCarouselComponent,
    FastCodeBlockComponent,
    FastCodeSnippetComponent,
    FastColorPickerComponent,
    FastColumnComponent,
    FastCurrencyFieldComponent,
    FastDataTableComponent,
    FastDateInputComponent,
    FastDateRangePickerComponent,
    FastDateTimePickerComponent,
    FastDesignSystemProviderComponent,
    FastDialogComponent,
    FastDonutChartComponent,
    FastFormCurrencyFieldComponent,
    FastFormPasswordFieldComponent,
    FastFormRichTextFieldComponent,
    FastFormSelectFieldComponent,
    FastFormTextFieldComponent,
    FastGaugeChartComponent,
    FastHighlightDirective,
    FastImageLightboxComponent,
    FastKeyFilterDirective,
    FastLineChartComponent,
    FastMenuComponent,
    FastMenuItemComponent,
    FastMessageBubbleComponent,
    FastMessageScrollerComponent,
    FastMonthPickerComponent,
    FastPaginationComponent,
    FastPasswordFieldComponent,
    FastPopoverComponent,
    FastProgressBarComponent,
    FastQrCodeComponent,
    FastReorderListComponent,
    FastRichTextEditorComponent,
    FastSelectFieldComponent,
    FastSensitiveDirective,
    FastSideNavComponent,
    FastSliderComponent,
    FastSparklineComponent,
    FastStatComponent,
    FastStatGroupComponent,
    FastTabComponent,
    FastTabsComponent,
    FastTextFieldComponent,
    FastTimeInputComponent,
    FastTooltipComponent,
    FastTraceComponent,
    FastTransferListComponent,
    FastTreeTableComponent,
    FastTreeViewComponent,
    FastVirtualListComponent,
    FastWatermarkComponent,
    FastYearPickerComponent,
  ],
  template: `
    <fast-design-system-provider themeMode="dark" direction="rtl">
      <fast-card>
        <fast-button variant="primary">SSR Primary</fast-button>
        <fast-text-field label="Workspace" value="SSR App" successMessage="Valid" hint="Helper" />
        <fast-select-field label="Plan" [options]="options" value="pro" />
        <fast-slider [value]="50" aria-label="Volume" />
        <fast-color-picker value="#00c5c1" aria-label="Accent" />
        <fast-date-time-picker mode="datetime" value="2026-12-25T14:30" aria-label="Event time" />
        <fast-date-input value="2026-12-25" aria-label="Date" />
        <fast-time-input value="14:30" aria-label="Time" />
        <fast-date-range-picker [value]="{ start: '2026-12-20', end: '2026-12-25' }" aria-label="Window" />
        <fast-month-picker value="2026-12" aria-label="Month" />
        <fast-year-picker [value]="2026" aria-label="Year" />
        <fast-dialog [open]="false" title="SSR Dialog" />
        <fast-popover title="SSR Popover">
          <fast-button slot="trigger">Open</fast-button>
          <span>Body</span>
        </fast-popover>
        <fast-tooltip content="SSR Tip"><fast-button>Hover</fast-button></fast-tooltip>
        <fast-menu>
          <fast-button slot="trigger">Menu</fast-button>
          <fast-menu-item>Action</fast-menu-item>
        </fast-menu>
        <fast-tabs [items]="tabItems" value="a" aria-label="SSR Tabs" />
        <fast-pagination [page]="1" [totalItems]="100" [pageSize]="20" />
        <fast-side-nav [sections]="sideSections" activeId="home" />
        <fast-tree-view [items]="treeItems" aria-label="Files" />
        <fast-carousel [totalSlides]="2" aria-label="Slides"><div>Slide 1</div></fast-carousel>
        <fast-transfer-list [items]="transferItems" [value]="['1']" aria-label="Shuttle" />
        <fast-alert tone="info" title="Server Rendered" description="Zero window references" />
        <fast-progress-bar [value]="60" [showLabel]="true" />
        <fast-stat-group variant="strip" [columns]="2">
          <fast-stat label="Components" value="184" />
          <fast-stat label="Signals" value="29" />
        </fast-stat-group>
        <fast-code-snippet code="npm i @primecoderin/fast-ui-angular" />
        <fast-qr-code value="https://fast-ui.dev" />
        <fast-data-table [rows]="rows" filterable multiSort exportable aria-label="SSR Enterprise Table">
          <fast-column key="name" header="Tenant" sortable filterable pinned="start" />
        </fast-data-table>
        <fast-tabs value="dec1" aria-label="SSR Declarative Tabs">
          <fast-tab id="dec1" label="First">Declarative Tab SSR</fast-tab>
        </fast-tabs>
        <fast-accordion [value]="['acc1']">
          <fast-accordion-item id="acc1" title="SSR Accordion">Declarative Accordion SSR</fast-accordion-item>
        </fast-accordion>
        <fast-tree-table [nodes]="treeTableNodes" [columns]="cols" aria-label="SSR Tree Table" />
        <fast-virtual-list [items]="virtualItems" [itemHeight]="36" [height]="180" aria-label="SSR Virtual List" />
        <fast-image-lightbox [open]="false" [images]="lightboxImages" />
        <fast-password-field label="SSR Password" value="FastUi#2026" />
        <fast-currency-field label="SSR Currency" [value]="1250.5" currency="USD" locale="en-US" />
        <fast-message-scroller aria-label="SSR Chat">
          <fast-message-bubble role="assistant" author="Assistant">SSR Chat Response</fast-message-bubble>
        </fast-message-scroller>
        <fast-code-block filename="ssr.ts" language="ts" code="export const ssr = true;" />
        <fast-trace title="SSR Agent Trace" [steps]="traceSteps" />
        <fast-reorder-list [items]="reorderItems" aria-label="SSR Queue" />
        <fast-watermark text="SSR WATERMARK"><span>Protected SSR</span></fast-watermark>
        <fast-affix><span>SSR Affix</span></fast-affix>
        <fast-back-to-top position="static" alwaysVisible />
        <span [fastSensitive]="true">Hidden SSR Secret</span>
        <p fastHighlight="SSR" fastHighlightText="Angular SSR Highlight"></p>
        <input [fastAutoFocus]="false" fastKeyFilter="int" aria-label="SSR KeyFilter" />
        <fast-form-text-field label="Form Email" [control]="emailCtrl" />
        <form [formGroup]="cvaGroup">
          <fast-form-select-field label="CVA Plan" formControlName="plan" [options]="options" />
          <fast-form-rich-text-field label="CVA Notes" formControlName="notes" />
          <fast-form-password-field label="CVA Password" formControlName="password" />
          <fast-form-currency-field label="CVA Budget" formControlName="budget" currency="USD" />
        </form>
        <fast-line-chart [data]="chartData" xKey="m" [series]="chartSeries" />
        <fast-area-chart [data]="chartData" xKey="m" [series]="chartSeries" [stacked]="true" />
        <fast-bar-chart [data]="chartData" xKey="m" [series]="chartSeries" />
        <fast-donut-chart [data]="donutData" />
        <fast-gauge-chart [value]="82" [showRange]="true" />
        <fast-sparkline [values]="[1, 3, 2, 5]" variant="area" />
        <fast-rich-text-editor value="<p>SSR Editor</p>" />
        <fast-form-rich-text-field label="Notes" [control]="editorCtrl" />
        <span data-testid="ssr-signals"
          >{{ hydrated() }}|{{ bp().current }}|{{ online() }}|{{ scheme() }}|{{ saved.value() }}|{{ mode() }}|{{
            scrollPos().y
          }}|{{ vp().width }}|{{ rm() }}|{{ disc.open() }}|{{ theme.direction() }}</span
        >
      </fast-card>
    </fast-design-system-provider>
  `,
})(SsrTestRootComponent);

describe("Angular Server-Side Rendering (@angular/platform-server)", () => {
  it("renders pickers, overlays, navigation, CVA forms, all 6 SVG charts, TipTap editor, and /signals cleanly in Node", async () => {
    const html = await renderApplication(
      (context) =>
        bootstrapApplication(
          SsrTestRootComponent,
          {
            providers: [
              provideZonelessChangeDetection(),
              provideServerRendering(),
              provideFastUi({ themeMode: "dark", direction: "rtl" }),
            ],
          },
          context,
        ),
      {
        document: "<!doctype html><html><head></head><body><ssr-test-root></ssr-test-root></body></html>",
        url: "/",
      },
    );

    expect(html).toContain("SSR Primary");
    expect(html).toContain('dir="rtl"');
    expect(html).toContain("Server Rendered");
    expect(html).toContain("Tenant A");
    expect(html).toContain("SSR Tab Body");
    expect(html).toContain("Declarative Tab SSR");
    expect(html).toContain("Declarative Accordion SSR");
    expect(html).toContain("Platform");
    expect(html).toContain("SSR Row 1");
    expect(html).toContain("SSR Chat Response");
    expect(html).toContain("ssr.ts");
    expect(html).toContain("SSR Tool Run");
    expect(html).toContain("Deploy API");
    expect(html).toContain("Protected SSR");
    expect(html).toContain("SSR Affix");
    expect(html).toContain("<mark");
    expect(html).toContain("Showing 1–20 of 100");
    expect(html).toContain("<svg");
    expect(html).toContain("sr-only");
    expect(html).toContain('role="toolbar"');
    // Hydrated must be false on server, storage must return fallback without throwing.
    expect(html).toContain("false|");
    expect(html).toContain("|fallback|a|0|0|false|false|rtl");
  });
});
