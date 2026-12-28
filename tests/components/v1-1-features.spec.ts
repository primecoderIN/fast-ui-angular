import "@angular/compiler";
import { TestbedHarnessEnvironment } from "@angular/cdk/testing/testbed";
import { Component, InjectionToken, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { BrowserTestingModule, platformBrowserTesting } from "@angular/platform-browser/testing";
import { Zap } from "lucide";
import { Subject } from "rxjs";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  FastAlertComponent,
  FastButtonComponent as CoreButtonComponent,
  FastButtonDirective,
  FastIconComponent,
  FastLinkComponent,
  FastLinkDirective,
  FastStatusBadgeComponent as CoreStatusBadgeComponent,
  FastTagComponent,
  provideFastUiIcons,
  provideFastUiRouter,
  type FastRouterLike,
} from "@primecoderin/fast-ui-angular/core";
import { FastMessageBubbleComponent as AiBubbleComponent } from "@primecoderin/fast-ui-angular/ai";
import { FastHighlightDirective as SubHighlightDirective } from "@primecoderin/fast-ui-angular/directives";
import {
  FastNavigationMenuComponent,
  FastPaginationComponent,
  FastSideNavComponent,
  type NavigationMenuItem,
  type SideNavSection,
} from "@primecoderin/fast-ui-angular/navigation";
import {
  FastMenuComponent,
  FastMenuItemComponent,
  FastPopconfirmComponent,
} from "@primecoderin/fast-ui-angular/overlays";
import { FastFormDateInputFieldComponent } from "@primecoderin/fast-ui-angular/pickers-forms";
import { FastQrCodeComponent } from "@primecoderin/fast-ui-angular/qr-code";
import {
  dataTableToCsv,
  evaluatePasswordStrength,
  FastAccordionComponent,
  FastAccordionItemComponent,
  FastAffixComponent,
  FastAutoFocusDirective,
  FastBackToTopComponent,
  FastBreadcrumbsComponent,
  FastButtonComponent,
  FastCodeBlockComponent,
  FastColumnComponent,
  FastCurrencyFieldComponent,
  FastDataTableComponent,
  FastDateInputComponent,
  FastDateRangePickerComponent,
  FastHighlightDirective,
  FastImageLightboxComponent,
  FastKeyFilterDirective,
  FastMessageBubbleComponent,
  FastMessageScrollerComponent,
  FastNumberFieldComponent,
  FastOtpInputComponent,
  FastPasswordFieldComponent,
  FastRadioGroupFieldComponent,
  FastRatingComponent,
  FastReorderListComponent,
  FastSensitiveDirective,
  FastSliderComponent,
  FastStatusBadgeComponent,
  FastStepperComponent,
  FastTabComponent,
  FastTabsComponent,
  FastTextFieldComponent,
  FastToastService,
  FastTooltipComponent,
  FastTraceComponent,
  FastTreeTableComponent,
  FastVirtualListComponent,
  FastWatermarkComponent,
  type DataTableColumn,
  type DataTableSort,
  type DateRangePreset,
  type LightboxImage,
  type ReorderItem,
  type TraceStep,
  type TreeTableNode,
} from "@primecoderin/fast-ui-angular";
import {
  FastFormCurrencyFieldComponent,
  FastFormNumberFieldComponent,
  FastFormPasswordFieldComponent,
  FastFormRatingFieldComponent,
} from "@primecoderin/fast-ui-angular/forms";
import {
  FastBreadcrumbHarness,
  FastCurrencyFieldHarness,
  FastDateInputHarness,
  FastNumberFieldHarness,
  FastOtpInputHarness,
  FastPaginationHarness,
  FastPasswordFieldHarness,
  FastRadioGroupFieldHarness,
  FastRatingHarness,
  FastSliderHarness,
  FastStepperHarness,
  FastTooltipHarness,
  FastTreeTableHarness,
} from "@primecoderin/fast-ui-angular/testing";

beforeAll(() => {
  try {
    TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
  } catch {
    // Already initialized.
  }
});

beforeEach(() => {
  TestBed.resetTestingModule();
});

describe("v1.1 API polish, Signal Forms readiness & declarative children", () => {
  it("supports bare booleanAttribute inputs (loading, disabled, readonly, required), status-badge projection, FastToastService, and (touch) output", () => {
    @Component({
      imports: [
        FastButtonComponent,
        FastStatusBadgeComponent,
        FastTextFieldComponent,
        FastNumberFieldComponent,
        FastOtpInputComponent,
        FastRatingComponent,
        FastSliderComponent,
      ],
      template: `
        <fast-button loading disabled>Save</fast-button>
        <fast-status-badge tone="success">Active</fast-status-badge>
        <fast-text-field label="Email" required readonly (touch)="touchedCount.set(touchedCount() + 1)" />
        <fast-number-field readonly [value]="42" prefix="$" suffix="USD" />
        <fast-otp-input [length]="6" [groupSize]="3" readonly />
        <fast-rating readonly [value]="4" />
        <fast-slider [value]="50" [step]="25" showTicks />
      `,
    })
    class HostComponent {
      readonly touchedCount = signal(0);
    }

    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const btn = el.querySelector("fast-button button") as HTMLButtonElement;
    expect(btn.getAttribute("aria-busy")).toBe("true");
    expect(btn.getAttribute("data-loading")).toBe("");

    expect(el.querySelector("fast-status-badge")?.textContent?.trim()).toBe("Active");

    const textInput = el.querySelector("fast-text-field input") as HTMLInputElement;
    expect(textInput.readOnly).toBe(true);
    expect(textInput.getAttribute("aria-required")).toBe("true");
    textInput.dispatchEvent(new FocusEvent("blur"));
    expect(fixture.componentInstance.touchedCount()).toBe(1);

    expect(el.querySelector("fast-number-field")?.textContent).toContain("$");
    expect(el.querySelector("fast-number-field")?.textContent).toContain("USD");
    expect((el.querySelector("fast-number-field input") as HTMLInputElement).readOnly).toBe(true);

    expect(el.querySelector("fast-otp-input")?.textContent).toContain("–");
    expect(el.querySelector('fast-rating [role="img"]')).not.toBeNull();

    const toast = TestBed.inject(FastToastService);
    const id = toast.success("Saved!");
    expect(toast.toasts().some((t) => t.id === id)).toBe(true);
    toast.clearAll();
  });

  it("forwards aria-required through /forms wrappers onto inner controls", () => {
    @Component({
      imports: [
        ReactiveFormsModule,
        FastFormNumberFieldComponent,
        FastFormRatingFieldComponent,
        FastFormPasswordFieldComponent,
        FastFormCurrencyFieldComponent,
      ],
      template: `
        <fast-form-number-field [control]="numCtrl" label="Seats" required />
        <fast-form-rating-field [control]="rateCtrl" label="Score" required />
        <fast-form-password-field [control]="pwdCtrl" label="Secret" required />
        <fast-form-currency-field [control]="curCtrl" label="Price" currency="USD" required />
      `,
    })
    class FormsHostComponent {
      readonly numCtrl = new FormControl<number | null>(5, [Validators.required]);
      readonly rateCtrl = new FormControl<number>(3, { nonNullable: true, validators: [Validators.required] });
      readonly pwdCtrl = new FormControl<string>("FastUi#2026", { nonNullable: true });
      readonly curCtrl = new FormControl<number | null>(99.5);
    }

    const fixture = TestBed.createComponent(FormsHostComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('fast-number-field input[role="spinbutton"]')?.getAttribute("aria-required")).toBe("true");
    expect(el.querySelector('fast-rating [role="radiogroup"]')?.getAttribute("aria-required")).toBe("true");
    expect(el.querySelector("fast-password-field input")?.getAttribute("aria-required")).toBe("true");
    expect(el.querySelector("fast-currency-field input")?.getAttribute("aria-required")).toBe("true");
  });

  it("renders declarative <fast-tab>, <fast-accordion-item>, and <fast-column> with enterprise DataTable features", () => {
    interface Row extends Record<string, unknown> {
      id: string;
      name: string;
      team: string;
      score: number;
    }

    @Component({
      imports: [
        FastTabsComponent,
        FastTabComponent,
        FastAccordionComponent,
        FastAccordionItemComponent,
        FastDataTableComponent,
        FastColumnComponent,
      ],
      template: `
        <fast-tabs [(value)]="tab" aria-label="Sections">
          <fast-tab id="a" label="Alpha"><span data-test="panel-a">Body A</span></fast-tab>
          <fast-tab id="b" label="Beta"><span data-test="panel-b">Body B</span></fast-tab>
        </fast-tabs>

        <fast-accordion [(value)]="openAcc">
          <fast-accordion-item id="s1" title="First">Content 1</fast-accordion-item>
          <fast-accordion-item id="s2" title="Second">Content 2</fast-accordion-item>
        </fast-accordion>

        <fast-data-table
          [rows]="rows"
          filterable
          multiSort
          exportable
          [(filterQuery)]="query"
          [(sorts)]="sorts"
          aria-label="Scores"
        >
          <fast-column key="name" header="Name" sortable filterable pinned="start">
            <ng-template let-row
              ><strong data-test="custom-name">{{ row.name }}</strong></ng-template
            >
          </fast-column>
          <fast-column key="team" header="Team" sortable filterable />
          <fast-column key="score" header="Score" sortable align="end" />
        </fast-data-table>
      `,
    })
    class DeclarativeHostComponent {
      readonly tab = signal("a");
      readonly openAcc = signal<string[]>(["s1"]);
      readonly query = signal("");
      readonly sorts = signal<readonly DataTableSort[]>([]);
      readonly rows: readonly Row[] = [
        { id: "1", name: "Alice", team: "Core", score: 90 },
        { id: "2", name: "Bob", team: "Core", score: 80 },
        { id: "3", name: "Cara", team: "Design", score: 95 },
      ];
    }

    const fixture = TestBed.createComponent(DeclarativeHostComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('[data-test="panel-a"]')?.textContent).toBe("Body A");
    fixture.componentInstance.tab.set("b");
    fixture.detectChanges();
    expect(el.querySelector('[data-test="panel-b"]')?.textContent).toBe("Body B");

    expect(el.querySelector("fast-accordion")?.textContent).toContain("Content 1");

    expect(el.querySelectorAll('[data-test="custom-name"]').length).toBe(3);
    fixture.componentInstance.query.set("Design");
    fixture.detectChanges();
    expect(el.querySelectorAll('[data-test="custom-name"]').length).toBe(1);
    expect(el.querySelector('[data-test="custom-name"]')?.textContent).toBe("Cara");

    const csv = dataTableToCsv(
      [
        { key: "name", header: "Name" },
        { key: "score", header: "Score" },
      ],
      [{ name: 'Alice, "Staff"', score: 90 }],
    );
    expect(csv).toBe('Name,Score\r\n"Alice, ""Staff""",90');
  });
});

describe("v1.1 Phase B & Phase C enterprise components, directives & CDK harnesses", () => {
  it("renders TreeTable, VirtualList, PasswordField, CurrencyField, DateRange presets, and ImageLightbox", async () => {
    const pwdEval = evaluatePasswordStrength("FastUi#2026");
    expect(pwdEval.score).toBe(4);
    expect(pwdEval.level).toBe("strong");

    @Component({
      imports: [
        FastTreeTableComponent,
        FastVirtualListComponent,
        FastPasswordFieldComponent,
        FastCurrencyFieldComponent,
        FastDateRangePickerComponent,
        FastImageLightboxComponent,
      ],
      template: `
        <fast-tree-table
          [nodes]="treeNodes"
          [columns]="treeCols"
          [(expandedIds)]="expanded"
          selectable
          aria-label="Org"
        />
        <fast-virtual-list [items]="virtualItems" [itemHeight]="40" [height]="200" aria-label="Logs" />
        <fast-password-field [(value)]="pwd" label="Password" />
        <fast-currency-field [(value)]="amount" currency="USD" locale="en-US" label="Budget" />
        <fast-date-range-picker [(value)]="range" [presets]="presets" aria-label="Period" />
        <fast-image-lightbox [(open)]="lightboxOpen" [images]="images" />
      `,
    })
    class EnterpriseHostComponent {
      readonly treeCols: readonly DataTableColumn<{ name: string }>[] = [{ key: "name", header: "Name" }];
      readonly treeNodes: readonly TreeTableNode<{ name: string }>[] = [
        { id: "r1", data: { name: "Root" }, children: [{ id: "c1", data: { name: "Child" } }] },
      ];
      readonly expanded = signal<string[]>([]);
      readonly virtualItems = Array.from({ length: 5000 }, (_, i) => `Row ${i + 1}`);
      readonly pwd = signal("");
      readonly amount = signal<number | null>(1500.5);
      readonly range = signal({ start: "", end: "" });
      readonly presets: readonly DateRangePreset[] = [
        { label: "Q1", range: { start: "2026-01-01", end: "2026-03-31" } },
      ];
      readonly lightboxOpen = signal(true);
      readonly images: readonly LightboxImage[] = [
        { src: "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", alt: "Sample" },
      ];
    }

    const fixture = TestBed.createComponent(EnterpriseHostComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const el = fixture.nativeElement as HTMLElement;

    const treeHarness = await loader.getHarness(FastTreeTableHarness);
    expect(await treeHarness.getVisibleRowCount()).toBe(1);
    await treeHarness.toggleExpandAt(0);
    expect(await treeHarness.getVisibleRowCount()).toBe(2);

    expect(el.querySelectorAll('fast-virtual-list [role="listitem"]').length).toBeLessThan(30);

    const pwdHarness = await loader.getHarness(FastPasswordFieldHarness);
    await pwdHarness.setValue("FastUi#2026");
    expect(fixture.componentInstance.pwd()).toBe("FastUi#2026");
    expect(await pwdHarness.isRevealed()).toBe(false);
    await pwdHarness.toggleReveal();
    expect(await pwdHarness.isRevealed()).toBe(true);

    const curHarness = await loader.getHarness(FastCurrencyFieldHarness);
    expect(await curHarness.getValue()).toBe("1,500.50");

    expect(el.querySelector('fast-image-lightbox [role="dialog"]')).not.toBeNull();
  });

  it("renders AI Chat UI, Admin components, utility directives, and new CDK harnesses", async () => {
    @Component({
      imports: [
        FastMessageBubbleComponent,
        FastMessageScrollerComponent,
        FastCodeBlockComponent,
        FastTraceComponent,
        FastReorderListComponent,
        FastWatermarkComponent,
        FastAffixComponent,
        FastBackToTopComponent,
        FastAutoFocusDirective,
        FastSensitiveDirective,
        FastHighlightDirective,
        FastKeyFilterDirective,
        FastNumberFieldComponent,
        FastOtpInputComponent,
        FastRatingComponent,
      ],
      template: `
        <fast-message-scroller aria-label="Chat">
          <fast-message-bubble role="assistant" author="Bot" streaming>Hello</fast-message-bubble>
        </fast-message-scroller>
        <fast-code-block
          filename="demo.ts"
          language="ts"
          [code]="'const x = 1;
const y = 2;'"
          [highlightLines]="[2]"
        />
        <fast-trace title="Steps" [steps]="steps" />
        <fast-reorder-list [(items)]="reorderItems" aria-label="Queue" />
        <fast-watermark text="CONFIDENTIAL"><div>Secret doc</div></fast-watermark>
        <fast-affix><div>Sticky</div></fast-affix>
        <fast-back-to-top position="static" alwaysVisible />

        <span data-test="sensitive" [fastSensitive]="true" revealOnClick>$12,345</span>
        <p data-test="highlight" fastHighlight="Angular" fastHighlightText="Fast UI Angular 22"></p>
        <input data-test="keyfilter" [fastAutoFocus]="false" fastKeyFilter="int" />

        <fast-number-field [(value)]="numVal" />
        <fast-otp-input [(value)]="otpVal" [length]="4" />
        <fast-rating [(value)]="ratingVal" />
      `,
    })
    class PhaseCHostComponent {
      readonly steps: readonly TraceStep[] = [{ id: "1", title: "Fetch", status: "success", duration: "12ms" }];
      readonly reorderItems = signal<readonly ReorderItem[]>([
        { id: "a", label: "First" },
        { id: "b", label: "Second" },
      ]);
      readonly numVal = signal<number | null>(10);
      readonly otpVal = signal("");
      readonly ratingVal = signal(2);
    }

    const fixture = TestBed.createComponent(PhaseCHostComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector("fast-message-bubble")?.textContent).toContain("Hello");
    expect(el.querySelector("fast-code-block")?.textContent).toContain("demo.ts");
    expect(el.querySelector("fast-trace")?.textContent).toContain("Fetch");
    expect(el.querySelector("fast-watermark svg pattern")).not.toBeNull();
    expect(el.querySelector("fast-back-to-top button")).not.toBeNull();

    // Reorder list move down
    const moveDownBtn = el.querySelector('button[aria-label="Move down: First"]') as HTMLButtonElement;
    moveDownBtn.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.reorderItems().map((x) => x.id)).toEqual(["b", "a"]);

    // Utility directives
    const sens = el.querySelector('[data-test="sensitive"]') as HTMLElement;
    expect(sens.getAttribute("data-sensitive")).toBe("");
    sens.click();
    fixture.detectChanges();
    expect(sens.getAttribute("data-sensitive")).toBeNull();

    const hl = el.querySelector('[data-test="highlight"] mark');
    expect(hl?.textContent).toBe("Angular");

    const kf = el.querySelector('[data-test="keyfilter"]') as HTMLInputElement;
    const blocked = new KeyboardEvent("keydown", { key: "a", cancelable: true });
    kf.dispatchEvent(blocked);
    expect(blocked.defaultPrevented).toBe(true);
    const allowed = new KeyboardEvent("keydown", { key: "7", cancelable: true });
    kf.dispatchEvent(allowed);
    expect(allowed.defaultPrevented).toBe(false);

    // New CDK harnesses
    const numHarness = await loader.getHarness(FastNumberFieldHarness);
    await numHarness.increment();
    expect(fixture.componentInstance.numVal()).toBe(11);

    const otpHarness = await loader.getHarness(FastOtpInputHarness);
    expect(await otpHarness.getSlotCount()).toBe(4);
    await otpHarness.enterCode("9876");
    expect(fixture.componentInstance.otpVal()).toBe("9876");

    const ratingHarness = await loader.getHarness(FastRatingHarness);
    await ratingHarness.rate(5);
    expect(await ratingHarness.getValue()).toBe(5);
  });

  it("drives all remaining 6 new CDK harnesses and tests enterprise edge cases (multi-sort, virtual windowing, lightbox keyboard, CVA currency)", async () => {
    @Component({
      imports: [
        ReactiveFormsModule,
        FastBreadcrumbsComponent,
        FastDataTableComponent,
        FastColumnComponent,
        FastDateInputComponent,
        FastFormCurrencyFieldComponent,
        FastImageLightboxComponent,
        FastRadioGroupFieldComponent,
        FastSliderComponent,
        FastStepperComponent,
        FastTooltipComponent,
        FastTreeTableComponent,
        FastVirtualListComponent,
      ],
      template: `
        <fast-radio-group-field label="Plan" [options]="plans" [(value)]="plan" />
        <fast-slider [(value)]="sliderVal" [min]="0" [max]="100" [showTicks]="true" aria-label="Quota" />
        <fast-date-input [(value)]="dateVal" aria-label="Start date" />
        <fast-breadcrumbs [items]="crumbs" />
        <fast-stepper [steps]="steps" [activeStep]="1" />
        <fast-tooltip content="Enterprise tooltip">
          <button type="button">Hover me</button>
        </fast-tooltip>

        <fast-form-currency-field label="Contract" [control]="contractCtrl" currency="USD" locale="en-US" />

        <fast-data-table
          [rows]="manyRows"
          [virtualHeight]="160"
          [rowHeight]="40"
          multiSort
          [(sorts)]="sorts"
          aria-label="Virtualized scores"
        >
          <fast-column key="team" header="Team" sortable />
          <fast-column key="score" header="Score" sortable align="end" />
        </fast-data-table>

        <fast-tree-table
          [nodes]="treeNodes"
          [columns]="treeCols"
          [(expandedIds)]="treeExpanded"
          selectable
          [(selectedIds)]="treeSelected"
          aria-label="Selectable org"
        />

        <fast-virtual-list [items]="virtualItems" [itemHeight]="40" [height]="200" aria-label="Scrolled logs" />

        <fast-image-lightbox [(open)]="lightboxOpen" [(activeIndex)]="lightboxIndex" [images]="images" />
      `,
    })
    class EdgeCasesHostComponent {
      readonly plans = [
        { value: "team", label: "Team" },
        { value: "ent", label: "Enterprise" },
      ];
      readonly plan = signal("team");
      readonly sliderVal = signal<number | readonly number[]>(45);
      readonly dateVal = signal("2026-12-27");
      readonly crumbs = [{ label: "Home" }, { label: "Billing" }];
      readonly steps = [
        { id: "1", label: "Account" },
        { id: "2", label: "Review" },
      ];
      readonly contractCtrl = new FormControl<number | null>(2500);
      readonly manyRows = Array.from({ length: 500 }, (_, i) => ({
        id: `r-${i}`,
        team: i % 2 === 0 ? "Alpha" : "Beta",
        score: 500 - i,
      }));
      readonly sorts = signal<readonly DataTableSort[]>([]);
      readonly treeCols: readonly DataTableColumn<{ name: string }>[] = [{ key: "name", header: "Name" }];
      readonly treeNodes: readonly TreeTableNode<{ name: string }>[] = [
        { id: "root", data: { name: "HQ" }, children: [{ id: "child", data: { name: "EU" } }] },
      ];
      readonly treeExpanded = signal<string[]>(["root"]);
      readonly treeSelected = signal<string[]>([]);
      readonly virtualItems = Array.from({ length: 2000 }, (_, i) => `Log #${i + 1}`);
      readonly lightboxOpen = signal(true);
      readonly lightboxIndex = signal(0);
      readonly images: readonly LightboxImage[] = [
        { src: "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", alt: "First" },
        { src: "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", alt: "Second" },
      ];
    }

    const fixture = TestBed.createComponent(EdgeCasesHostComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const el = fixture.nativeElement as HTMLElement;

    // 1. Remaining 6 CDK harnesses (completes 26/26 coverage across tier1-dx + v1-1-features)
    const radioHarness = await loader.getHarness(FastRadioGroupFieldHarness);
    expect(await radioHarness.getSelectedValue()).toBe("team");
    await radioHarness.selectByLabel("Enterprise");
    expect(fixture.componentInstance.plan()).toBe("ent");

    const sliderHarness = await loader.getHarness(FastSliderHarness);
    expect(await sliderHarness.getValues()).toEqual([45]);
    expect(await sliderHarness.isDisabled()).toBe(false);

    const dateHarness = await loader.getHarness(FastDateInputHarness);
    expect((await dateHarness.getSegmentTexts()).length).toBeGreaterThanOrEqual(3);

    const crumbHarness = await loader.getHarness(FastBreadcrumbHarness);
    expect(await crumbHarness.getItemTexts()).toContain("Billing");

    const stepperHarness = await loader.getHarness(FastStepperHarness);
    expect(await stepperHarness.getStepCount()).toBe(2);
    expect(await stepperHarness.getCurrentStepText()).toContain("Review");

    const tipHarness = await loader.getHarness(FastTooltipHarness);
    await tipHarness.show();
    fixture.detectChanges();
    await tipHarness.hide();

    // 2. CurrencyField CVA FormControl round-trip
    const curHarness = await loader.getHarness(FastCurrencyFieldHarness);
    expect(await curHarness.getValue()).toBe("2,500.00");
    await curHarness.setValue("9876.5");
    fixture.detectChanges();
    expect(fixture.componentInstance.contractCtrl.value).toBe(9876.5);
    expect(await curHarness.getValue()).toBe("9,876.50");

    // 3. DataTable virtual row windowing (500 rows -> renders < 25 DOM rows) + Shift+Click multi-sort
    const dataRows = el.querySelectorAll("fast-data-table tbody tr:not([aria-hidden])");
    expect(dataRows.length).toBeGreaterThan(0);
    expect(dataRows.length).toBeLessThan(25);
    const teamSortBtn = el.querySelector("fast-data-table thead th:nth-child(1) button") as HTMLButtonElement;
    const scoreSortBtn = el.querySelector("fast-data-table thead th:nth-child(2) button") as HTMLButtonElement;
    teamSortBtn.click();
    fixture.detectChanges();
    scoreSortBtn.dispatchEvent(new MouseEvent("click", { bubbles: true, shiftKey: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.sorts().map((s) => s.key)).toEqual(["team", "score"]);

    // 4. TreeTable selection checkbox
    const treeCheck = el.querySelector('fast-tree-table tbody button[role="checkbox"]') as HTMLButtonElement;
    treeCheck.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.treeSelected()).toContain("root");

    // 5. VirtualList scroll shifts window cleanly
    const vList = el.querySelector("fast-virtual-list > div") as HTMLElement;
    expect(vList.textContent).toContain("Log #1");
    Object.defineProperty(vList, "scrollTop", { value: 2000, writable: true, configurable: true });
    vList.dispatchEvent(new Event("scroll"));
    fixture.detectChanges();
    expect(vList.textContent).toContain("Log #51");

    // 6. ImageLightbox keyboard navigation (ArrowRight -> image 2, Escape -> close)
    const lbDialog = el.querySelector('fast-image-lightbox [role="dialog"]') as HTMLElement;
    expect(lbDialog).not.toBeNull();
    lbDialog.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.lightboxIndex()).toBe(1);
    lbDialog.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.lightboxOpen()).toBe(false);
  });

  it("supports granular APF sub-entry imports and opt-in tree-shakable provideFastUiIcons()", () => {
    @Component({
      imports: [CoreButtonComponent, FastIconComponent, AiBubbleComponent, SubHighlightDirective],
      template: `
        <fast-button variant="primary" [icon]="zapIcon">Direct node</fast-button>
        <fast-icon data-test="named-icon" icon="bolt" />
        <fast-message-bubble role="assistant">Granular AI entry</fast-message-bubble>
        <p data-test="sub-hl" fastHighlight="APF" fastHighlightText="Granular APF entry"></p>
      `,
    })
    class GranularEntryHostComponent {
      readonly zapIcon = Zap;
    }

    TestBed.configureTestingModule({
      providers: [provideFastUiIcons({ bolt: Zap })],
    });
    const fixture = TestBed.createComponent(GranularEntryHostComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    // Direct icon node renders <svg>
    expect(el.querySelector("fast-button svg")).not.toBeNull();
    // Named string icon resolved via opt-in provideFastUiIcons()
    expect(el.querySelector('[data-test="named-icon"] svg')).not.toBeNull();
    // Host role attribute stripped from <fast-message-bubble> for WCAG AA compliance
    expect(el.querySelector("fast-message-bubble")?.getAttribute("role")).toBeNull();
    // Granular /directives entry renders <mark>
    expect(el.querySelector('[data-test="sub-hl"] mark')?.textContent).toBe("APF");
  });

  it("supports Angular RouterLink integration, a[fastLink]/a[fastButton], CDK pagination pageSize, avatarSrc/slot=actions on message-bubble, unified tones, and /pickers-forms + /qr-code entries", async () => {
    const events$ = new Subject<unknown>();
    const navigated: string[] = [];
    let currentUrl = "/reports/monthly";
    const MOCK_ROUTER = new InjectionToken<FastRouterLike>("MOCK_ROUTER");
    const mockRouter: FastRouterLike = {
      get url() {
        return currentUrl;
      },
      events: events$,
      createUrlTree(commands) {
        return commands
          .map(String)
          .join("/")
          .replace(/\/{2,}/g, "/");
      },
      serializeUrl(tree) {
        return String(tree);
      },
      navigate(commands) {
        const next = commands
          .map(String)
          .join("/")
          .replace(/\/{2,}/g, "/");
        navigated.push(next);
        currentUrl = next;
        events$.next({ url: next });
        return Promise.resolve(true);
      },
      navigateByUrl(tree) {
        const next = String(tree);
        navigated.push(next);
        currentUrl = next;
        events$.next({ url: next });
        return Promise.resolve(true);
      },
      isActive(tree, matchOptions) {
        const target = String(tree);
        const exact = typeof matchOptions === "boolean" ? matchOptions : matchOptions.paths === "exact";
        return exact ? currentUrl === target : currentUrl.startsWith(target);
      },
    };

    @Component({
      imports: [
        ReactiveFormsModule,
        FastLinkComponent,
        FastLinkDirective,
        FastButtonDirective,
        FastSideNavComponent,
        FastNavigationMenuComponent,
        FastPaginationComponent,
        AiBubbleComponent,
        FastAlertComponent,
        FastTagComponent,
        CoreStatusBadgeComponent,
        FastMenuComponent,
        FastMenuItemComponent,
        FastPopconfirmComponent,
        FastFormDateInputFieldComponent,
        FastQrCodeComponent,
      ],
      template: `
        <fast-link
          data-test="spa-link"
          [routerLink]="['/reports', 'monthly']"
          [routerLinkActiveOptions]="{ exact: true }"
        >
          Monthly
        </fast-link>
        <a data-test="link-dir" fastLink variant="nav" href="/docs">Docs</a>
        <a data-test="btn-dir" fastButton variant="primary" size="small" href="/new">New</a>

        <fast-side-nav [sections]="sections" aria-label="App nav" />
        <fast-navigation-menu [items]="topNav" aria-label="Top nav" />

        <fast-pagination [totalItems]="120" [(pageSize)]="pageSize" [pageSizeOptions]="[10, 20, 50]" />

        <fast-message-bubble
          align="end"
          author="Alex"
          avatarSrc="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
        >
          Hello team!
          <button slot="actions" type="button" data-test="bubble-action">Reply</button>
        </fast-message-bubble>

        <fast-alert tone="danger" title="Danger alert" />
        <fast-tag tone="destructive">Destructive tag</fast-tag>
        <fast-status-badge tone="danger" label="Failed" />
        <fast-popconfirm title="Delete?" confirmLabel="Yes" cancelLabel="No" tone="error">
          <button slot="trigger" type="button">Delete</button>
        </fast-popconfirm>
        <fast-menu [open]="true">
          <button slot="trigger" type="button">Menu</button>
          <fast-menu-item tone="error">Remove</fast-menu-item>
        </fast-menu>

        <fast-form-date-input-field label="Start" [control]="dateCtrl" />
        <fast-qr-code value="https://fast-ui.dev" [size]="96" />
      `,
    })
    class HardeningHostComponent {
      readonly pageSize = signal(20);
      readonly dateCtrl = new FormControl("2026-12-27", { nonNullable: true });
      readonly sections: readonly SideNavSection[] = [
        {
          id: "main",
          label: "Workspace",
          items: [
            { id: "home", label: "Home", routerLink: "/home", routerLinkActiveOptions: { exact: true } },
            {
              id: "reports",
              label: "Reports",
              children: [{ id: "monthly", label: "Monthly", routerLink: ["/reports", "monthly"] }],
            },
          ],
        },
      ];
      readonly topNav: readonly NavigationMenuItem[] = [{ id: "reports", label: "Reports", routerLink: "/reports" }];
    }

    TestBed.configureTestingModule({
      providers: [{ provide: MOCK_ROUTER, useValue: mockRouter }, provideFastUiRouter(MOCK_ROUTER)],
    });
    const fixture = TestBed.createComponent(HardeningHostComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const el = fixture.nativeElement as HTMLElement;

    // 1. RouterLink active matching, href serialization, auto-expanded SideNav group, and SPA primary click vs Ctrl+click
    const spaLink = el.querySelector('[data-test="spa-link"] a') as HTMLAnchorElement;
    expect(spaLink.getAttribute("href")).toBe("/reports/monthly");
    expect(spaLink.getAttribute("aria-current")).toBe("page");

    const sideNavMonthly = el.querySelector('fast-side-nav a[href="/reports/monthly"]') as HTMLAnchorElement;
    expect(sideNavMonthly).not.toBeNull();
    expect(sideNavMonthly.getAttribute("aria-current")).toBe("page");

    const homeAnchor = el.querySelector('fast-side-nav a[href="/home"]') as HTMLAnchorElement;
    const ctrlClick = new MouseEvent("click", { bubbles: true, cancelable: true, ctrlKey: true, button: 0 });
    homeAnchor.dispatchEvent(ctrlClick);
    expect(ctrlClick.defaultPrevented).toBe(false);

    const primaryClick = new MouseEvent("click", { bubbles: true, cancelable: true, button: 0 });
    homeAnchor.dispatchEvent(primaryClick);
    fixture.detectChanges();
    expect(primaryClick.defaultPrevented).toBe(true);
    expect(navigated).toContain("/home");
    expect(homeAnchor.getAttribute("aria-current")).toBe("page");

    // 2. Attribute directives a[fastLink] and a[fastButton]
    expect(el.querySelector('[data-test="link-dir"]')?.className).toContain("font-medium");
    expect(el.querySelector('[data-test="btn-dir"]')?.className).toContain("bg-primary");

    // 3. CDK-portaled pagination pageSize selector (zero native <select>)
    expect(el.querySelector("fast-pagination select")).toBeNull();
    const pagHarness = await loader.getHarness(FastPaginationHarness);
    expect(await pagHarness.getPageSize()).toBe(20);
    await pagHarness.selectPageSize(50);
    expect(fixture.componentInstance.pageSize()).toBe(50);

    // 4. MessageBubble avatarSrc, align="end", and canonical slot="actions"
    expect(el.querySelector("fast-message-bubble fast-avatar img")).not.toBeNull();
    expect(el.querySelector('fast-message-bubble [data-align="end"]')).not.toBeNull();
    expect(el.querySelector('fast-message-bubble [data-test="bubble-action"]')).not.toBeNull();

    // 5. Unified danger/destructive/error tones
    expect(el.querySelector('fast-alert [role="alert"]')).not.toBeNull();
    expect(el.querySelector("fast-tag")?.textContent).toContain("Destructive tag");
    expect(el.querySelector("fast-status-badge")?.textContent).toContain("Failed");

    // 6. Granular /pickers-forms & /qr-code components mounted cleanly
    expect(el.querySelector("fast-form-date-input-field fast-date-input")).not.toBeNull();
    expect(el.querySelector("fast-qr-code svg path")).not.toBeNull();
  });
});
