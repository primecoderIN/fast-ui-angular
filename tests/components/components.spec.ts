import "@angular/compiler";
import { FormControl, Validators } from "@angular/forms";
import { TestBed } from "@angular/core/testing";
import { BrowserTestingModule, platformBrowserTesting } from "@angular/platform-browser/testing";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  FastAccordionComponent,
  FastAlertComponent,
  FastAppToasterComponent,
  FastButtonComponent,
  FastChipGroupComponent,
  FastDataTableComponent,
  FastDesignSystemProviderComponent,
  FastDialogComponent,
  FastOtpInputComponent,
  FastProgressBarComponent,
  FastQrCodeComponent,
  FastRatingComponent,
  FastSelectFieldComponent,
  FastTabsComponent,
  FastTextFieldComponent,
  FastTimelineComponent,
  FastTreeViewComponent,
  FastUiThemeService,
  FastUiToastService,
  createTheme,
  provideFastUi,
} from "@primecoderin/fast-ui-angular";
import { FastFormTextFieldComponent } from "@primecoderin/fast-ui-angular/forms";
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
import { createDisclosure, injectAppToast, injectTheme, toggleSignal } from "@primecoderin/fast-ui-angular/signals";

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
});

describe("Compiled APF Angular components and signals (TestBed)", () => {
  it("synchronizes FastDesignSystemProviderComponent and injectTheme() across light/dark and LTR/RTL", () => {
    const fixture = TestBed.createComponent(FastDesignSystemProviderComponent);
    fixture.componentRef.setInput("themeMode", "dark");
    fixture.componentRef.setInput("direction", "rtl");
    fixture.detectChanges();

    const theme = TestBed.runInInjectionContext(() => injectTheme());
    expect(theme.themeMode()).toBe("dark");
    expect(theme.resolvedTheme()).toBe("dark");
    expect(theme.direction()).toBe("rtl");
    expect(theme.insideProvider()).toBe(true);
    expect(TestBed.inject(FastUiThemeService).resolvedTheme()).toBe("dark");
  });

  it("renders FastButtonComponent and emits clicked events", () => {
    const fixture = TestBed.createComponent(FastButtonComponent);
    let clicks = 0;
    fixture.componentInstance.clicked.subscribe(() => {
      clicks += 1;
    });
    fixture.componentRef.setInput("variant", "primary");
    fixture.detectChanges();

    const button = (fixture.nativeElement as HTMLElement).querySelector("button")!;
    button.click();
    expect(clicks).toBe(1);

    fixture.componentRef.setInput("disabled", true);
    fixture.detectChanges();
    expect(button.disabled).toBe(true);
  });

  it("renders FastTextFieldComponent, FastSelectFieldComponent, and FastChipGroupComponent with signal models", () => {
    const tf = TestBed.createComponent(FastTextFieldComponent);
    tf.componentRef.setInput("label", "Workspace");
    tf.componentRef.setInput("value", "Acme");
    tf.detectChanges();
    const input = (tf.nativeElement as HTMLElement).querySelector("input")!;
    expect(input.value).toBe("Acme");

    const sel = TestBed.createComponent(FastSelectFieldComponent);
    sel.componentRef.setInput("label", "Plan");
    sel.componentRef.setInput("options", [
      { value: "free", label: "Free" },
      { value: "pro", label: "Pro" },
    ]);
    sel.componentRef.setInput("value", "pro");
    sel.detectChanges();
    expect((sel.nativeElement as HTMLElement).textContent).toContain("Pro");

    const chips = TestBed.createComponent(FastChipGroupComponent);
    chips.componentRef.setInput("items", [
      { value: "a", label: "Active" },
      { value: "b", label: "Paused" },
    ]);
    chips.componentRef.setInput("value", ["a"]);
    chips.detectChanges();
    const buttons = (chips.nativeElement as HTMLElement).querySelectorAll("button");
    expect(buttons.length).toBe(2);
    buttons[1]!.click();
    chips.detectChanges();
    expect(chips.componentInstance.value()).toEqual(["a", "b"]);
  });

  it("renders FastDialogComponent, FastTabsComponent, FastAccordionComponent, FastAlertComponent, FastProgressBarComponent, FastDataTableComponent, and FastQrCodeComponent", () => {
    const dlg = TestBed.createComponent(FastDialogComponent);
    dlg.componentRef.setInput("title", "Confirm delete");
    dlg.componentRef.setInput("open", true);
    dlg.detectChanges();
    expect((dlg.nativeElement as HTMLElement).querySelector('[role="dialog"]')?.textContent).toContain(
      "Confirm delete",
    );

    const tabs = TestBed.createComponent(FastTabsComponent);
    tabs.componentRef.setInput("items", [
      { id: "t1", label: "General", content: "General content" },
      { id: "t2", label: "Security", content: "Security content" },
    ]);
    tabs.detectChanges();
    expect((tabs.nativeElement as HTMLElement).textContent).toContain("General content");

    const acc = TestBed.createComponent(FastAccordionComponent);
    acc.componentRef.setInput("items", [{ id: "q1", title: "FAQ", content: "Answer" }]);
    acc.detectChanges();
    (acc.nativeElement as HTMLElement).querySelector("button")!.click();
    acc.detectChanges();
    expect((acc.nativeElement as HTMLElement).textContent).toContain("Answer");

    const alert = TestBed.createComponent(FastAlertComponent);
    alert.componentRef.setInput("tone", "success");
    alert.componentRef.setInput("title", "Saved");
    alert.detectChanges();
    expect((alert.nativeElement as HTMLElement).textContent).toContain("Saved");

    const progress = TestBed.createComponent(FastProgressBarComponent);
    progress.componentRef.setInput("value", 65);
    progress.componentRef.setInput("showLabel", true);
    progress.detectChanges();
    expect((progress.nativeElement as HTMLElement).textContent).toContain("65%");

    const table = TestBed.createComponent(FastDataTableComponent);
    table.componentRef.setInput("rows", [
      { id: "1", name: "Beta", amount: 20 },
      { id: "2", name: "Alpha", amount: 10 },
    ]);
    table.componentRef.setInput("columns", [
      { key: "name", header: "Name", sortable: true },
      { key: "amount", header: "Amount", sortable: true },
    ]);
    table.detectChanges();
    expect((table.nativeElement as HTMLElement).textContent).toContain("Beta");

    const qr = TestBed.createComponent(FastQrCodeComponent);
    qr.componentRef.setInput("value", "https://fast-ui.dev");
    qr.detectChanges();
    expect((qr.nativeElement as HTMLElement).querySelector("svg path")).not.toBeNull();
  });

  it("binds Angular Reactive Forms in FastFormTextFieldComponent", () => {
    const control = new FormControl("", { nonNullable: true, validators: [Validators.required] });
    const fixture = TestBed.createComponent(FastFormTextFieldComponent);
    fixture.componentRef.setInput("label", "Email");
    fixture.componentRef.setInput("control", control);
    fixture.detectChanges();

    control.markAsTouched();
    control.updateValueAndValidity();
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('[role="alert"]')?.textContent).toContain("required");

    control.setValue("hello@example.com");
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('[role="alert"]')).toBeNull();
  });

  it("renders all pure SVG charts from /charts with accessible sr-only tables", () => {
    const data = [
      { m: "Jan", v: 100 },
      { m: "Feb", v: 200 },
    ];
    const series = [{ key: "v", label: "Visits" }];

    const line = TestBed.createComponent(FastLineChartComponent);
    line.componentRef.setInput("data", data);
    line.componentRef.setInput("xKey", "m");
    line.componentRef.setInput("series", series);
    line.detectChanges();
    expect((line.nativeElement as HTMLElement).querySelector("svg path")).not.toBeNull();
    expect((line.nativeElement as HTMLElement).querySelector("table.sr-only")).not.toBeNull();

    const bar = TestBed.createComponent(FastBarChartComponent);
    bar.componentRef.setInput("data", data);
    bar.componentRef.setInput("xKey", "m");
    bar.componentRef.setInput("series", series);
    bar.detectChanges();
    expect((bar.nativeElement as HTMLElement).querySelectorAll("svg path[data-bar]").length).toBe(2);

    const donut = TestBed.createComponent(FastDonutChartComponent);
    donut.componentRef.setInput("data", [
      { label: "A", value: 60 },
      { label: "B", value: 40 },
    ]);
    donut.detectChanges();
    expect((donut.nativeElement as HTMLElement).querySelectorAll("svg path[data-slice]").length).toBe(2);

    const gauge = TestBed.createComponent(FastGaugeChartComponent);
    gauge.componentRef.setInput("value", 75);
    gauge.detectChanges();
    expect((gauge.nativeElement as HTMLElement).querySelector('[role="meter"]')?.getAttribute("aria-valuenow")).toBe(
      "75",
    );

    const spark = TestBed.createComponent(FastSparklineComponent);
    spark.componentRef.setInput("values", [5, 12, 9, 18]);
    spark.detectChanges();
    expect((spark.nativeElement as HTMLElement).querySelector("svg path")).not.toBeNull();

    const area = TestBed.createComponent(FastAreaChartComponent);
    area.componentRef.setInput("data", data);
    area.componentRef.setInput("xKey", "m");
    area.componentRef.setInput("series", series);
    area.detectChanges();
    expect((area.nativeElement as HTMLElement).querySelectorAll("svg path").length).toBeGreaterThanOrEqual(2);
  });

  it("renders TipTap /editor, /editor-forms, tree, rating, OTP, timeline, and custom tenant branding", () => {
    const provider = TestBed.createComponent(FastDesignSystemProviderComponent);
    provider.componentRef.setInput("theme", createTheme({ tokens: { primary: "#0f766e" } }));
    provider.detectChanges();
    expect(document.head.textContent).toContain("--fast-primary: #0f766e");

    const editor = TestBed.createComponent(FastRichTextEditorComponent);
    editor.componentRef.setInput("value", "<p>Hello Fast UI</p>");
    editor.detectChanges();
    expect((editor.nativeElement as HTMLElement).querySelector('[role="toolbar"]')).not.toBeNull();

    const editorControl = new FormControl("<p>Body</p>", { nonNullable: true, validators: [Validators.required] });
    const formEditor = TestBed.createComponent(FastFormRichTextFieldComponent);
    formEditor.componentRef.setInput("label", "Notes");
    formEditor.componentRef.setInput("control", editorControl);
    formEditor.detectChanges();
    expect((formEditor.nativeElement as HTMLElement).textContent).toContain("Notes");

    const tree = TestBed.createComponent(FastTreeViewComponent);
    tree.componentRef.setInput("items", [{ id: "root", label: "Root", children: [{ id: "child", label: "Child" }] }]);
    tree.detectChanges();
    expect((tree.nativeElement as HTMLElement).textContent).not.toContain("Child");
    (tree.nativeElement as HTMLElement)
      .querySelector('[role="treeitem"][aria-expanded="false"]')!
      .dispatchEvent(new MouseEvent("click"));
    tree.detectChanges();
    expect((tree.nativeElement as HTMLElement).textContent).toContain("Child");

    const rating = TestBed.createComponent(FastRatingComponent);
    rating.componentRef.setInput("max", 5);
    rating.detectChanges();
    (rating.nativeElement as HTMLElement)
      .querySelectorAll('button[role="radio"]')[3]!
      .dispatchEvent(new MouseEvent("click"));
    rating.detectChanges();
    expect(rating.componentInstance.value()).toBe(4);

    const otp = TestBed.createComponent(FastOtpInputComponent);
    otp.componentRef.setInput("length", 4);
    otp.componentRef.setInput("value", "1234");
    otp.detectChanges();
    expect((otp.nativeElement as HTMLElement).querySelectorAll("input").length).toBe(4);

    const timeline = TestBed.createComponent(FastTimelineComponent);
    timeline.componentRef.setInput("events", [{ id: "e1", title: "Created", tone: "success", timestamp: "10:00" }]);
    timeline.detectChanges();
    expect((timeline.nativeElement as HTMLElement).textContent).toContain("Created");
  });

  it("drives toasts and /signals utilities cleanly inside injection context", () => {
    const toaster = TestBed.createComponent(FastAppToasterComponent);
    const toast = TestBed.runInInjectionContext(() => injectAppToast());
    toast.success("Deployed!", { tone: "brand", timeoutMs: 0 });
    toaster.detectChanges();
    expect((toaster.nativeElement as HTMLElement).textContent).toContain("Deployed!");
    TestBed.inject(FastUiToastService).clearAll();

    const disclosure = TestBed.runInInjectionContext(() => createDisclosure());
    expect(disclosure.open()).toBe(false);
    disclosure.onOpen();
    expect(disclosure.open()).toBe(true);
    disclosure.onToggle();
    expect(disclosure.open()).toBe(false);

    const [mode, toggle] = toggleSignal(["cards", "list"] as const);
    expect(mode()).toBe("cards");
    toggle();
    expect(mode()).toBe("list");
  });
});
