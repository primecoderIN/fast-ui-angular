import "@angular/compiler";
import { TestbedHarnessEnvironment } from "@angular/cdk/testing/testbed";
import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { BrowserTestingModule, platformBrowserTesting } from "@angular/platform-browser/testing";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  dataTableToCsv,
  evaluatePasswordStrength,
  FastAccordionComponent,
  FastAccordionItemComponent,
  FastAffixComponent,
  FastAutoFocusDirective,
  FastBackToTopComponent,
  FastButtonComponent,
  FastCodeBlockComponent,
  FastColumnComponent,
  FastCurrencyFieldComponent,
  FastDataTableComponent,
  FastDateRangePickerComponent,
  FastHighlightDirective,
  FastImageLightboxComponent,
  FastKeyFilterDirective,
  FastMessageBubbleComponent,
  FastMessageScrollerComponent,
  FastNumberFieldComponent,
  FastOtpInputComponent,
  FastPasswordFieldComponent,
  FastRatingComponent,
  FastReorderListComponent,
  FastSensitiveDirective,
  FastSliderComponent,
  FastStatusBadgeComponent,
  FastTabComponent,
  FastTabsComponent,
  FastTextFieldComponent,
  FastToastService,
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
  FastCurrencyFieldHarness,
  FastNumberFieldHarness,
  FastOtpInputHarness,
  FastPasswordFieldHarness,
  FastRatingHarness,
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
});
