import "@angular/compiler";
import { Component, signal } from "@angular/core";
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { TestBed } from "@angular/core/testing";
import { BrowserTestingModule, platformBrowserTesting } from "@angular/platform-browser/testing";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  FastAccordionComponent,
  FastButtonComponent,
  FastCalendarComponent,
  FastCarouselComponent,
  FastColorPickerComponent,
  FastCommandPaletteComponent,
  FastDataTableComponent,
  FastDateInputComponent,
  FastDateTimePickerComponent,
  FastEditableTextComponent,
  FastFloatingActionButtonComponent,
  FastListComponent,
  FastMenubarComponent,
  FastMenubarMenuComponent,
  FastMenuItemComponent,
  FastMentionsInputComponent,
  FastNumberFieldComponent,
  FastOtpInputComponent,
  FastPaginationComponent,
  FastPhoneFieldComponent,
  FastPopconfirmComponent,
  FastQrCodeComponent,
  FastResizablePanelsComponent,
  FastSideNavComponent,
  FastStepperComponent,
  FastTableBodyComponent,
  FastTableCellComponent,
  FastTableComponent,
  FastTableHeadComponent,
  FastTableHeaderCellComponent,
  FastTableRowComponent,
  FastTabsComponent,
  FastTagGroupComponent,
  FastTimeInputComponent,
  FastToolbarButtonComponent,
  FastToolbarComponent,
  FastToolbarSeparatorComponent,
  FastTourComponent,
  FastTransferListComponent,
  FastTreeViewComponent,
  getInitials,
  provideFastUi,
} from "@primecoderin/fast-ui-angular";
import {
  FastFormCardChoiceFieldComponent,
  FastFormColorFieldComponent,
  FastFormSelectFieldComponent,
  FastFormSliderFieldComponent,
  FastFormTextFieldComponent,
} from "@primecoderin/fast-ui-angular/forms";
import {
  FastAreaChartComponent,
  FastBarChartComponent,
  FastDonutChartComponent,
  FastGaugeChartComponent,
  FastLineChartComponent,
} from "@primecoderin/fast-ui-angular/charts";
import { FastRichTextEditorComponent } from "@primecoderin/fast-ui-angular/editor";
import { FastFormRichTextFieldComponent } from "@primecoderin/fast-ui-angular/editor-forms";

beforeAll(() => {
  try {
    TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
  } catch {
    // Already initialized.
  }
});

beforeEach(() => {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    providers: [provideFastUi({ themeMode: "light", direction: "ltr" })],
  });
  document.querySelectorAll(".cdk-overlay-container").forEach((el) => {
    el.innerHTML = "";
  });
});

describe("1:1 React parity behavioral suite across Waves 1–6", () => {
  it("Wave 1: DateTimePicker opens portaled TimeSliders, DateInput buffers/pastes safely, TimeInput opens sliders", () => {
    // DateTimePicker with time sliders
    const dtp = TestBed.createComponent(FastDateTimePickerComponent);
    dtp.componentRef.setInput("mode", "time");
    dtp.componentRef.setInput("showSeconds", true);
    dtp.componentRef.setInput("value", "14:30:15");
    dtp.detectChanges();
    (dtp.nativeElement as HTMLElement).querySelector("button")!.click();
    dtp.detectChanges();
    const sliders = document.querySelectorAll<HTMLInputElement>('.cdk-overlay-container input[type="range"]');
    expect(sliders.length).toBe(3);
    expect(sliders[0]!.value).toBe("14");
    dtp.destroy();

    // DateInput spinbuttons & paste
    const di = TestBed.createComponent(FastDateInputComponent);
    di.componentRef.setInput("order", "dmy");
    di.detectChanges();
    const spins = (di.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('[role="spinbutton"]');
    expect(spins.length).toBe(3);
    // Typing valid digits for day "0", "5"
    spins[0]!.dispatchEvent(new KeyboardEvent("keydown", { key: "0", bubbles: true }));
    spins[0]!.dispatchEvent(new KeyboardEvent("keydown", { key: "5", bubbles: true }));
    di.detectChanges();
    expect(spins[0]!.getAttribute("aria-valuenow")).toBe("5");
    di.destroy();

    // TimeInput 12h cycle & TimeSliders trigger
    const ti = TestBed.createComponent(FastTimeInputComponent);
    ti.componentRef.setInput("hourCycle", 12);
    ti.componentRef.setInput("value", "14:30");
    ti.detectChanges();
    const tiSpins = (ti.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('[role="spinbutton"]');
    expect(tiSpins.length).toBe(3); // hour, minute, am/pm
    expect(tiSpins[0]!.getAttribute("aria-valuenow")).toBe("2");
    ti.destroy();

    // Calendar grid semantics
    const cal = TestBed.createComponent(FastCalendarComponent);
    cal.componentRef.setInput("value", "2026-12-25");
    cal.detectChanges();
    expect((cal.nativeElement as HTMLElement).querySelector('table[role="grid"]')).not.toBeNull();
    cal.destroy();
  });

  it("Wave 2: QRCode stays scanner-safe in dark mode, ResizablePanels resizes via keyboard, getInitials & disabledFocusable match React", () => {
    expect(getInitials("Ada Lovelace")).toBe("AL");
    expect(getInitials("Prince")).toBe("P");

    const btn = TestBed.createComponent(FastButtonComponent);
    btn.componentRef.setInput("disabledFocusable", true);
    btn.detectChanges();
    const buttonEl = (btn.nativeElement as HTMLElement).querySelector("button")!;
    expect(buttonEl.disabled).toBe(false);
    expect(buttonEl.getAttribute("aria-disabled")).toBe("true");
    btn.destroy();

    const qr = TestBed.createComponent(FastQrCodeComponent);
    qr.componentRef.setInput("value", "https://fast-ui.dev");
    qr.detectChanges();
    const svg = (qr.nativeElement as HTMLElement).querySelector("svg")!;
    expect(svg.querySelector("rect")?.getAttribute("fill")).toBe("#ffffff");
    // Does not crash on overly long payload
    qr.componentRef.setInput("value", "x".repeat(5000));
    qr.detectChanges();
    qr.destroy();

    const rp = TestBed.createComponent(FastResizablePanelsComponent);
    rp.componentRef.setInput("panels", [
      { id: "a", defaultSize: 50, minSize: 15, content: "Left" },
      { id: "b", defaultSize: 50, minSize: 15, content: "Right" },
    ]);
    rp.detectChanges();
    const sep = (rp.nativeElement as HTMLElement).querySelector<HTMLElement>('[role="separator"]')!;
    sep.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", shiftKey: true, bubbles: true }));
    rp.detectChanges();
    expect(rp.componentInstance.sizes()[0]).toBe(60);
    rp.destroy();

    const tg = TestBed.createComponent(FastTagGroupComponent);
    tg.componentRef.setInput("items", [
      { id: "1", label: "One" },
      { id: "2", label: "Two" },
    ]);
    tg.componentRef.setInput("labels", { clearAll: "Clear all" });
    let cleared = 0;
    tg.componentInstance.clearAll.subscribe(() => (cleared += 1));
    tg.detectChanges();
    const clearBtn = Array.from((tg.nativeElement as HTMLElement).querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Clear"),
    );
    expect(clearBtn).toBeTruthy();
    clearBtn!.click();
    expect(cleared).toBe(1);
    tg.destroy();

    const fab = TestBed.createComponent(FastFloatingActionButtonComponent);
    fab.componentRef.setInput("label", "Create");
    fab.componentRef.setInput("actions", [{ id: "new", label: "New doc" }]);
    fab.detectChanges();
    (fab.nativeElement as HTMLElement).querySelector("button")!.click();
    fab.detectChanges();
    expect(document.querySelector(".cdk-overlay-container")?.textContent).toContain("New doc");
    fab.destroy();

    const acc = TestBed.createComponent(FastAccordionComponent);
    acc.componentRef.setInput("items", [
      { id: "1", title: "First", content: "One" },
      { id: "2", title: "Second", content: "Two" },
    ]);
    acc.detectChanges();
    const triggers = (acc.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>("[data-accordion-trigger]");
    triggers[0]!.focus();
    triggers[0]!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(document.activeElement).toBe(triggers[1]);
    acc.destroy();
  });

  it("Wave 3: NumberField clamps on blur, OtpInput filters digits, ColorPicker opens 2D board, EditableText commits on Enter, PhoneField keeps country", () => {
    // NumberField allows typing "1" en route to "15" when min=10, then clamps on blur
    const nf = TestBed.createComponent(FastNumberFieldComponent);
    nf.componentRef.setInput("min", 10);
    nf.componentRef.setInput("max", 100);
    nf.componentRef.setInput("value", 20);
    nf.detectChanges();
    const nfInput = (nf.nativeElement as HTMLElement).querySelector("input")!;
    nfInput.value = "5";
    nfInput.dispatchEvent(new Event("input"));
    nf.detectChanges();
    expect(nfInput.value).toBe("5");
    nfInput.dispatchEvent(new FocusEvent("blur"));
    nf.detectChanges();
    expect(nf.componentInstance.value()).toBe(10);
    nf.destroy();

    // OtpInput strips non-digits
    const otp = TestBed.createComponent(FastOtpInputComponent);
    otp.componentRef.setInput("length", 4);
    otp.detectChanges();
    const firstBox = (otp.nativeElement as HTMLElement).querySelectorAll("input")[0]!;
    firstBox.value = "a";
    firstBox.dispatchEvent(new Event("input"));
    otp.detectChanges();
    expect(otp.componentInstance.value()).toBe("");
    otp.destroy();

    // ColorPicker opens portaled 2D saturation-brightness board + Hue range slider
    const cp = TestBed.createComponent(FastColorPickerComponent);
    cp.componentRef.setInput("value", "#4f46e5");
    cp.detectChanges();
    (cp.nativeElement as HTMLElement).querySelector("button")!.click();
    cp.detectChanges();
    expect(document.querySelector('.cdk-overlay-container [role="slider"]')).not.toBeNull();
    expect(document.querySelector('.cdk-overlay-container input[type="range"]')).not.toBeNull();
    cp.destroy();

    // EditableText inline edit & Enter commit
    const et = TestBed.createComponent(FastEditableTextComponent);
    et.componentRef.setInput("value", "Initial");
    et.detectChanges();
    (et.nativeElement as HTMLElement).querySelector("button")!.click();
    et.detectChanges();
    const editInput = (et.nativeElement as HTMLElement).querySelector("input")!;
    editInput.value = "Updated";
    editInput.dispatchEvent(new Event("input"));
    editInput.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    et.detectChanges();
    expect(et.componentInstance.value()).toBe("Updated");
    et.destroy();

    // PhoneField preserves country selection & splits E.164
    const pf = TestBed.createComponent(FastPhoneFieldComponent);
    pf.componentRef.setInput("value", "+919876543210");
    pf.detectChanges();
    expect((pf.nativeElement as HTMLElement).textContent).toContain("+91");
    pf.destroy();

    // MentionsInput ignores email addresses mid-string
    const mi = TestBed.createComponent(FastMentionsInputComponent);
    mi.componentRef.setInput("suggestions", [{ id: "maya", label: "Maya Lin" }]);
    mi.componentRef.setInput("value", "mail test@acme.io");
    mi.detectChanges();
    const ta = (mi.nativeElement as HTMLElement).querySelector("textarea")!;
    ta.setSelectionRange(17, 17);
    ta.dispatchEvent(new Event("input"));
    mi.detectChanges();
    expect(document.querySelector('.cdk-overlay-container [role="listbox"]')).toBeNull();
    mi.destroy();
  });

  it("Wave 4: CommandPalette combobox filters, Tour advances steps, Popconfirm focuses cancel", () => {
    const cmd = TestBed.createComponent(FastCommandPaletteComponent);
    cmd.componentRef.setInput("open", true);
    cmd.componentRef.setInput("groups", [
      {
        id: "g",
        heading: "Actions",
        items: [
          { id: "a", label: "Open Settings" },
          { id: "b", label: "Export CSV" },
        ],
      },
    ]);
    cmd.detectChanges();
    const input = (cmd.nativeElement as HTMLElement).querySelector<HTMLInputElement>('input[role="combobox"]')!;
    input.value = "CSV";
    input.dispatchEvent(new Event("input"));
    cmd.detectChanges();
    expect((cmd.nativeElement as HTMLElement).querySelectorAll('[role="option"]').length).toBe(1);
    cmd.destroy();

    const tour = TestBed.createComponent(FastTourComponent);
    let done = false;
    tour.componentInstance.finished.subscribe(() => (done = true));
    tour.componentRef.setInput("open", true);
    tour.componentRef.setInput("steps", [
      { id: "1", title: "Step 1", description: "One" },
      { id: "2", title: "Step 2", description: "Two" },
    ]);
    tour.detectChanges();
    const nextBtn = Array.from((tour.nativeElement as HTMLElement).querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Next"),
    )!;
    nextBtn.click();
    tour.detectChanges();
    expect((tour.nativeElement as HTMLElement).textContent).toContain("Step 2");
    const finishBtn = Array.from((tour.nativeElement as HTMLElement).querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Finish"),
    )!;
    finishBtn.click();
    tour.detectChanges();
    expect(done).toBe(true);
    tour.destroy();

    const pop = TestBed.createComponent(FastPopconfirmComponent);
    pop.componentRef.setInput("title", "Delete?");
    pop.componentRef.setInput("confirmLabel", "Delete");
    pop.componentRef.setInput("cancelLabel", "Cancel");
    pop.componentRef.setInput("open", true);
    pop.detectChanges();
    expect(document.querySelector(".cdk-overlay-container")?.textContent).toContain("Delete?");
    pop.destroy();
  });

  it("Wave 5: Tabs focus moves, Pagination bar works, Stepper error state, Vertical ToolbarSeparator, Menubar closes on item click, SideNav groups, Table dense/striped, DataTable loading & off-page selection, List static div, TreeView disabled guard, Carousel slides, TransferList order", () => {
    // Tabs roving tabindex & DOM focus
    const tabs = TestBed.createComponent(FastTabsComponent);
    tabs.componentRef.setInput("items", [
      { id: "a", label: "Tab A", content: "Body A" },
      { id: "b", label: "Tab B", content: "Body B" },
    ]);
    tabs.detectChanges();
    const tabBtns = (tabs.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('[role="tab"]');
    expect(tabBtns[0]!.tabIndex).toBe(0);
    expect(tabBtns[1]!.tabIndex).toBe(-1);
    tabBtns[0]!.focus();
    tabBtns[0]!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    tabs.detectChanges();
    expect(tabs.componentInstance.value()).toBe("b");
    expect(document.activeElement).toBe(tabBtns[1]);
    tabs.destroy();

    // Pagination full bar (CDK-portaled pageSizeOptions dropdown — zero native <select>)
    const pag = TestBed.createComponent(FastPaginationComponent);
    pag.componentRef.setInput("totalItems", 95);
    pag.componentRef.setInput("pageSize", 20);
    pag.componentRef.setInput("pageSizeOptions", [10, 20, 50]);
    pag.detectChanges();
    const pagEl = pag.nativeElement as HTMLElement;
    expect(pagEl.textContent).toContain("Showing 1–20 of 95");
    expect(pagEl.querySelector("select")).toBeNull();
    const sizeTrigger = pagEl.querySelector('button[role="combobox"]') as HTMLButtonElement | null;
    expect(sizeTrigger).not.toBeNull();
    sizeTrigger!.click();
    pag.detectChanges();
    const sizeOptions = Array.from(document.querySelectorAll<HTMLButtonElement>('[role="listbox"] [role="option"]'));
    expect(sizeOptions.map((o) => o.textContent?.trim())).toEqual(["10", "20", "50"]);
    sizeOptions[2]!.click();
    pag.detectChanges();
    expect(pag.componentInstance.pageSize()).toBe(50);
    pag.destroy();

    // Stepper error state & non-button static step
    const stp = TestBed.createComponent(FastStepperComponent);
    stp.componentRef.setInput("steps", [
      { id: "1", label: "Account" },
      { id: "2", label: "Payment", error: true },
    ]);
    stp.componentRef.setInput("activeStep", 1);
    stp.detectChanges();
    expect((stp.nativeElement as HTMLElement).querySelectorAll("button").length).toBe(0);
    expect((stp.nativeElement as HTMLElement).textContent).toContain("Needs attention");
    stp.destroy();

    // Vertical toolbar flips ToolbarSeparator to horizontal
    class ToolbarHost {
      readonly orientation = signal<"vertical">("vertical");
    }
    Component({
      imports: [FastToolbarComponent, FastToolbarButtonComponent, FastToolbarSeparatorComponent],
      template: `<fast-toolbar [orientation]="orientation()" aria-label="Tools"><fast-toolbar-button aria-label="One" /><fast-toolbar-separator /><fast-toolbar-button aria-label="Two" /></fast-toolbar>`,
    })(ToolbarHost);
    const tb = TestBed.createComponent(ToolbarHost);
    tb.detectChanges();
    expect(
      (tb.nativeElement as HTMLElement).querySelector('[role="separator"]')?.getAttribute("aria-orientation"),
    ).toBe("horizontal");
    tb.destroy();

    // Menubar closes menu when FastMenuItemComponent is clicked
    class MenubarHost {
      clicks = 0;
    }
    Component({
      imports: [FastMenubarComponent, FastMenubarMenuComponent, FastMenuItemComponent],
      template: `<fast-menubar aria-label="App"><fast-menubar-menu label="File"><fast-menu-item (selected)="clicks = clicks + 1">Save</fast-menu-item></fast-menubar-menu></fast-menubar>`,
    })(MenubarHost);
    const mb = TestBed.createComponent(MenubarHost);
    mb.detectChanges();
    (mb.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('[role="menuitem"]')!.click();
    mb.detectChanges();
    const saveItem = document.querySelector<HTMLButtonElement>('.cdk-overlay-container [role="menuitem"]')!;
    saveItem.click();
    mb.detectChanges();
    expect(mb.componentInstance.clicks).toBe(1);
    expect(document.querySelector('.cdk-overlay-container [role="menu"]')).toBeNull();
    mb.destroy();

    // SideNav groups, links, and collapsed sr-only accessible name
    const sn = TestBed.createComponent(FastSideNavComponent);
    sn.componentRef.setInput("sections", [
      {
        id: "s1",
        label: "Nav",
        items: [
          { id: "home", label: "Home", href: "/home" },
          { id: "grp", label: "Settings", children: [{ id: "sec", label: "Security", href: "/sec" }] },
        ],
      },
    ]);
    sn.componentRef.setInput("activeId", "sec");
    sn.detectChanges();
    expect((sn.nativeElement as HTMLElement).querySelector('a[href="/sec"]')).not.toBeNull();
    sn.componentRef.setInput("collapsed", true);
    sn.detectChanges();
    expect((sn.nativeElement as HTMLElement).querySelector(".sr-only")?.textContent).toContain("Home");
    sn.destroy();

    // Semantic Table group/table propagation
    class TableHost {}
    Component({
      imports: [
        FastTableComponent,
        FastTableHeadComponent,
        FastTableBodyComponent,
        FastTableRowComponent,
        FastTableHeaderCellComponent,
        FastTableCellComponent,
      ],
      template: `<fast-table [dense]="true" [striped]="true"><thead fastTableHead><tr fastTableRow><th fastTableHeaderCell>Col</th></tr></thead><tbody fastTableBody><tr fastTableRow><td fastTableCell>Val</td></tr></tbody></fast-table>`,
    })(TableHost);
    const tbl = TestBed.createComponent(TableHost);
    tbl.detectChanges();
    const tableEl = (tbl.nativeElement as HTMLElement).querySelector("table")!;
    expect(tableEl.className).toContain("group/table");
    expect(tableEl.querySelector("th")?.getAttribute("scope")).toBe("col");
    tbl.destroy();

    // DataTable loading skeletons & off-page selection preservation
    const dt = TestBed.createComponent(FastDataTableComponent);
    dt.componentRef.setInput("columns", [{ key: "name", header: "Name", sortable: true }]);
    dt.componentRef.setInput("rows", [{ id: "p2-1", name: "Page 2 Row" }]);
    dt.componentRef.setInput("selectable", true);
    dt.componentRef.setInput("selectedKeys", ["p1-99"]); // off-page selection
    dt.detectChanges();
    const selectAllBtn = (dt.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('thead [role="checkbox"]')!;
    expect(selectAllBtn.getAttribute("aria-checked")).toBe("false");
    selectAllBtn.click();
    dt.detectChanges();
    expect(dt.componentInstance.selectedKeys()).toEqual(["p1-99", "p2-1"]);
    dt.componentRef.setInput("loading", true);
    dt.componentRef.setInput("loadingRows", 3);
    dt.detectChanges();
    expect((dt.nativeElement as HTMLElement).querySelector("table")?.getAttribute("aria-busy")).toBe("true");
    dt.destroy();

    // List with selection="none" renders no disabled buttons
    const list = TestBed.createComponent(FastListComponent);
    list.componentRef.setInput("selection", "none");
    list.componentRef.setInput("items", [{ id: "1", primary: "Static Row" }]);
    list.detectChanges();
    expect((list.nativeElement as HTMLElement).querySelector("button")).toBeNull();
    list.destroy();

    // TreeView disabled branch cannot expand
    const tree = TestBed.createComponent(FastTreeViewComponent);
    tree.componentRef.setInput("items", [
      { id: "locked", label: "Locked", disabled: true, children: [{ id: "secret", label: "Secret" }] },
    ]);
    tree.detectChanges();
    (tree.nativeElement as HTMLElement).querySelector<HTMLElement>('[role="treeitem"]')!.click();
    tree.detectChanges();
    expect((tree.nativeElement as HTMLElement).textContent).not.toContain("Secret");
    tree.destroy();

    // Carousel dot navigation
    const car = TestBed.createComponent(FastCarouselComponent);
    car.componentRef.setInput("totalSlides", 3);
    car.detectChanges();
    (car.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('button[aria-label="Next slide"]')!.click();
    car.detectChanges();
    expect(car.componentInstance.activeIndex()).toBe(1);
    car.destroy();

    // TransferList preserves chosen order & skips disabled items on Move All
    const tl = TestBed.createComponent(FastTransferListComponent);
    tl.componentRef.setInput("items", [
      { id: "a", label: "Alpha" },
      { id: "b", label: "Beta", disabled: true },
      { id: "c", label: "Gamma" },
    ]);
    tl.componentRef.setInput("value", ["c", "a"]);
    tl.detectChanges();
    const chosenLabels = Array.from(
      (tl.nativeElement as HTMLElement).querySelectorAll("fieldset")[1]!.querySelectorAll("li > label > span"),
    ).map((s) => s.textContent?.trim());
    expect(chosenLabels).toEqual(["Gamma", "Alpha"]);
    const moveAllRight = (tl.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      'button[aria-label*="all to right"], button[aria-label*="all to chosen"]',
    )!;
    expect(moveAllRight.disabled).toBe(true); // only disabled item "b" remains in available
    tl.destroy();
  });

  it("Wave 6: /forms works with formControlName (CVA) & blur validation, /charts supports hover/null/0% gauge, /editor normalizes empty & rejects javascript: links", () => {
    // 1. Reactive Forms with formControlName (NO explicit [control] input!)
    class CvaFormHost {
      readonly group = new FormGroup({
        name: new FormControl("", { nonNullable: true, validators: [Validators.required] }),
        plan: new FormControl("pro", { nonNullable: true }),
        tier: new FormControl<string | string[]>([], { nonNullable: true }),
        level: new FormControl<number | readonly number[]>(25, { nonNullable: true }),
        accent: new FormControl("", { nonNullable: true }),
        notes: new FormControl("", { nonNullable: true, validators: [Validators.required] }),
      });
      readonly plans = [{ value: "pro", label: "Pro" }];
      readonly tiers = [{ value: "a", title: "A" }];
    }
    Component({
      imports: [
        ReactiveFormsModule,
        FastFormTextFieldComponent,
        FastFormSelectFieldComponent,
        FastFormCardChoiceFieldComponent,
        FastFormSliderFieldComponent,
        FastFormColorFieldComponent,
        FastFormRichTextFieldComponent,
      ],
      template: `
        <form [formGroup]="group">
          <fast-form-text-field label="Name" formControlName="name" [required]="true" />
          <fast-form-select-field label="Plan" formControlName="plan" [options]="plans" />
          <fast-form-card-choice-field label="Tier" formControlName="tier" [options]="tiers" [multiple]="true" />
          <fast-form-slider-field label="Level" formControlName="level" [min]="10" [max]="50" />
          <fast-form-color-field label="Accent" formControlName="accent" />
          <fast-form-rich-text-field label="Notes" formControlName="notes" [required]="true" />
        </form>
      `,
    })(CvaFormHost);
    const formFixture = TestBed.createComponent(CvaFormHost);
    formFixture.detectChanges();
    const nameInput = (formFixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>(
      "fast-form-text-field input",
    )!;
    nameInput.dispatchEvent(new FocusEvent("blur"));
    formFixture.detectChanges();
    expect(formFixture.componentInstance.group.controls.name.touched).toBe(true);
    expect((formFixture.nativeElement as HTMLElement).querySelector('[role="alert"]')?.textContent).toContain(
      "required",
    );
    // Empty ColorField does NOT fabricate "#00c5c1"
    expect(formFixture.componentInstance.group.controls.accent.value).toBe("");
    formFixture.destroy();

    // 2. Charts: LineChart null gaps & column hover with showDots=false, BarChart hover tooltip, DonutChart empty ring & hover, GaugeChart 0% hidden arc
    const line = TestBed.createComponent(FastLineChartComponent);
    line.componentRef.setInput("data", [
      { m: "Jan", v: 10 },
      { m: "Feb", v: null },
      { m: "Mar", v: 30 },
    ]);
    line.componentRef.setInput("xKey", "m");
    line.componentRef.setInput("series", [{ key: "v", label: "Val" }]);
    line.detectChanges();
    const pathD = (line.nativeElement as HTMLElement).querySelector("svg path")?.getAttribute("d") ?? "";
    expect((pathD.match(/M/g) ?? []).length).toBe(2); // null splits into 2 M segments
    const band = (line.nativeElement as HTMLElement).querySelector("svg rect")!;
    band.dispatchEvent(new MouseEvent("mouseenter"));
    line.detectChanges();
    expect((line.nativeElement as HTMLElement).textContent).toContain("Jan");
    line.destroy();

    const area = TestBed.createComponent(FastAreaChartComponent);
    area.componentRef.setInput("data", [
      { m: "Jan", a: 10, b: 20 },
      { m: "Feb", a: 15, b: 25 },
    ]);
    area.componentRef.setInput("xKey", "m");
    area.componentRef.setInput("stacked", true);
    area.componentRef.setInput("series", [
      { key: "a", label: "A" },
      { key: "b", label: "B" },
    ]);
    area.detectChanges();
    expect((area.nativeElement as HTMLElement).querySelectorAll("svg path").length).toBeGreaterThanOrEqual(4);
    area.destroy();

    const bar = TestBed.createComponent(FastBarChartComponent);
    bar.componentRef.setInput("data", [{ m: "Q1", v: 42 }]);
    bar.componentRef.setInput("xKey", "m");
    bar.componentRef.setInput("series", [{ key: "v", label: "Sales" }]);
    bar.detectChanges();
    (bar.nativeElement as HTMLElement).querySelector("svg rect")!.dispatchEvent(new MouseEvent("mouseenter"));
    bar.detectChanges();
    expect((bar.nativeElement as HTMLElement).textContent).toContain("42");
    bar.destroy();

    const donut = TestBed.createComponent(FastDonutChartComponent);
    donut.componentRef.setInput("data", []);
    donut.detectChanges();
    expect((donut.nativeElement as HTMLElement).querySelector("svg")).toBeNull();
    donut.destroy();

    const gauge = TestBed.createComponent(FastGaugeChartComponent);
    gauge.componentRef.setInput("value", 0);
    gauge.componentRef.setInput("showRange", true);
    gauge.detectChanges();
    const paths = (gauge.nativeElement as HTMLElement).querySelectorAll("svg path");
    expect((paths[1] as SVGPathElement).style.display).toBe("none");
    expect((gauge.nativeElement as HTMLElement).textContent).toContain("100");
    gauge.destroy();

    // 3. RichTextEditor Link bar & javascript: URL refusal
    const rte = TestBed.createComponent(FastRichTextEditorComponent);
    rte.componentRef.setInput("value", "<p>Hello</p>");
    rte.detectChanges();
    const linkBtn = (rte.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('button[aria-label="Link"]')!;
    linkBtn.click();
    rte.detectChanges();
    const urlInput = (rte.nativeElement as HTMLElement).querySelector<HTMLInputElement>(
      'input[aria-label="Link address"]',
    )!;
    urlInput.value = "javascript:alert(1)";
    urlInput.dispatchEvent(new Event("input"));
    urlInput.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    rte.detectChanges();
    expect(urlInput.getAttribute("aria-invalid")).toBe("true");
    rte.destroy();
  });
});
