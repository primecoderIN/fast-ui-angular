import "@angular/compiler";
import { TestbedHarnessEnvironment } from "@angular/cdk/testing/testbed";
import { ChangeDetectionStrategy, Component, inject, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { BrowserTestingModule, platformBrowserTesting } from "@angular/platform-browser/testing";
import { de } from "date-fns/locale/de";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  FAST_DIALOG_DATA,
  FAST_DIALOG_REF,
  FastAccordionComponent,
  FastAlertComponent,
  FastButtonComponent,
  FastCheckboxFieldComponent,
  FastConfirmService,
  FastDataTableComponent,
  FastDateTimePickerComponent,
  FastDesignSystemProviderComponent,
  FastDialogComponent,
  FastDialogRef,
  FastDialogService,
  FastDrawerComponent,
  FastDrawerService,
  FastMenuComponent,
  FastMenuItemComponent,
  FastNumberFieldComponent,
  FastPaginationComponent,
  FastSelectFieldComponent,
  FastSwitchFieldComponent,
  FastTabsComponent,
  FastTextFieldComponent,
  FastUiToastService,
  provideFastUi,
  provideFastUiDefaults,
  provideFastUiDensity,
  provideFastUiLabels,
  provideFastUiLocale,
} from "@primecoderin/fast-ui-angular";
import { injectTheme } from "@primecoderin/fast-ui-angular/signals";
import {
  FastAccordionHarness,
  FastAlertHarness,
  FastButtonHarness,
  FastCheckboxFieldHarness,
  FastDataTableHarness,
  FastDialogHarness,
  FastDrawerHarness,
  FastMenuHarness,
  FastPaginationHarness,
  FastSelectFieldHarness,
  FastSwitchFieldHarness,
  FastTabsHarness,
  FastTextFieldHarness,
  FastToasterHarness,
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
  document.documentElement.removeAttribute("data-density");
  document.querySelectorAll(".cdk-overlay-container").forEach((el) => {
    el.innerHTML = "";
  });
});

class TestDialogBodyComponent {
  readonly data = inject(FAST_DIALOG_DATA) as { name: string };
  readonly ref = inject(FAST_DIALOG_REF) as FastDialogRef<string>;
}
Component({
  selector: "test-dialog-body",
  imports: [FastButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p data-testid="payload">Hello {{ data.name }}</p>
    <fast-button variant="primary" (clicked)="ref.close('saved:' + data.name)">Save</fast-button>
  `,
})(TestDialogBodyComponent);

describe("Tier 1 Angular-Native DX: Global DI Config, Density & i18n Labels", () => {
  it("applies composable provideFastUiDensity, provideFastUiLocale, provideFastUiLabels, and provideFastUiDefaults", () => {
    class GlobalConfigHostComponent {
      readonly theme = injectTheme();
      readonly toast = inject(FastUiToastService);
    }
    Component({
      imports: [FastDesignSystemProviderComponent, FastDateTimePickerComponent],
      template: `
        <fast-design-system-provider themeMode="light" direction="ltr">
          <fast-date-time-picker aria-label="Termin" />
        </fast-design-system-provider>
      `,
    })(GlobalConfigHostComponent);

    TestBed.configureTestingModule({
      imports: [GlobalConfigHostComponent],
      providers: [
        provideFastUi({ themeMode: "light", direction: "ltr" }),
        provideFastUiDensity("compact"),
        provideFastUiLocale(de, "de-DE"),
        provideFastUiLabels({
          toast: { titles: { success: "Erfolg" }, dismiss: "Schließen" },
          picker: { select: "Datum wählen" },
          confirm: { confirm: "Bestätigen", cancel: "Abbrechen" },
        }),
        provideFastUiDefaults({ fieldSize: "small", buttonSize: "small" }),
      ],
    });

    const fixture = TestBed.createComponent(GlobalConfigHostComponent);
    fixture.detectChanges();

    expect(document.documentElement.getAttribute("data-density")).toBe("compact");
    expect(fixture.componentInstance.theme.density()).toBe("compact");
    expect(fixture.componentInstance.theme.locale()).toBe(de);
    expect(fixture.componentInstance.theme.intlLocale()).toBe("de-DE");
    expect(fixture.componentInstance.theme.defaults().fieldSize).toBe("small");

    // Global picker label applies automatically without passing [labels] to the picker.
    expect(fixture.nativeElement.textContent).toContain("Datum wählen");

    // Global toast titles apply automatically inside <fast-app-toaster>.
    fixture.componentInstance.toast.success("Gespeichert");
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain("Erfolg");
    expect(fixture.nativeElement.textContent).toContain("Gespeichert");
  });
});

describe("Tier 1 Programmatic Overlay Services (FastDialogService, FastDrawerService, FastConfirmService)", () => {
  it("opens FastDialogService with typed FAST_DIALOG_DATA, closes with typed result, and updates signals", async () => {
    TestBed.configureTestingModule({ providers: [provideFastUi()] });
    const dialogService = TestBed.inject(FastDialogService);

    const ref = dialogService.open<TestDialogBodyComponent, { name: string }, string>(TestDialogBodyComponent, {
      title: "Edit Tenant",
      description: "Update tenant profile",
      data: { name: "Acme" },
    });

    expect(ref.closed()).toBe(false);
    const panel = document.querySelector('[role="dialog"]');
    expect(panel).toBeTruthy();
    expect(panel?.textContent).toContain("Edit Tenant");
    expect(panel?.textContent).toContain("Hello Acme");

    const saveBtn = panel?.querySelector("fast-button button") as HTMLButtonElement | null;
    expect(saveBtn).toBeTruthy();
    saveBtn!.click();

    const result = await ref.afterClosed();
    expect(result).toBe("saved:Acme");
    expect(ref.closed()).toBe(true);
    expect(ref.result()).toBe("saved:Acme");
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });

  it("opens FastDrawerService on logical edge and closes cleanly", async () => {
    TestBed.configureTestingModule({ providers: [provideFastUi({ direction: "rtl" })] });
    const drawerService = TestBed.inject(FastDrawerService);

    const ref = drawerService.open<TestDialogBodyComponent, { name: string }, string>(TestDialogBodyComponent, {
      title: "Inspector Drawer",
      side: "end",
      size: "narrow",
      data: { name: "Northwind" },
    });

    const panel = document.querySelector("fast-programmatic-drawer-shell [role='dialog']");
    expect(panel).toBeTruthy();
    expect(panel?.textContent).toContain("Inspector Drawer");
    expect(panel?.textContent).toContain("Hello Northwind");

    ref.close("drawer-done");
    expect(await ref.afterClosed()).toBe("drawer-done");
    expect(document.querySelector("fast-programmatic-drawer-shell")).toBeNull();
  });

  it("resolves FastConfirmService.confirm() true on confirm and false on cancel with global labels", async () => {
    TestBed.configureTestingModule({
      providers: [provideFastUi(), provideFastUiLabels({ confirm: { confirm: "Yes, delete", cancel: "Keep" } })],
    });
    const confirmService = TestBed.inject(FastConfirmService);

    const p1 = confirmService.confirm({
      title: "Delete workspace?",
      description: "Cannot be undone.",
      tone: "destructive",
    });
    const dlg1 = document.querySelector('[role="alertdialog"]');
    expect(dlg1?.textContent).toContain("Delete workspace?");
    const btns1 = [...(dlg1?.querySelectorAll("button") ?? [])];
    const confirmBtn = btns1.find((b) => b.textContent?.includes("Yes, delete"));
    expect(confirmBtn).toBeTruthy();
    confirmBtn!.click();
    expect(await p1).toBe(true);

    const p2 = confirmService.confirm({ title: "Archive record?" });
    const dlg2 = document.querySelector('[role="alertdialog"]');
    const btns2 = [...(dlg2?.querySelectorAll("button") ?? [])];
    const cancelBtn = btns2.find((b) => b.textContent?.includes("Keep"));
    expect(cancelBtn).toBeTruthy();
    cancelBtn!.click();
    expect(await p2).toBe(false);
  });
});

describe("Tier 1 CDK ComponentHarnesses (@primecoderin/fast-ui-angular/testing)", () => {
  it("drives all 14 ComponentHarnesses cleanly via TestbedHarnessEnvironment", async () => {
    class HarnessHostComponent {
      readonly toast = inject(FastUiToastService);
      readonly clicks = signal(0);
      readonly workspace = signal("");
      readonly error = signal<string | undefined>("Workspace is required");
      readonly priority = signal("low");
      readonly accepted = signal(false);
      readonly alerts = signal(false);
      readonly tab = signal("overview");
      readonly dialogOpen = signal(true);
      readonly drawerOpen = signal(false);
      readonly lastAction = signal("");
      readonly alertDismissed = signal(false);
      readonly page = signal(1);
      readonly sort = signal<{ key: string; direction: "asc" | "desc" } | null>(null);
      readonly options = [
        { value: "low", label: "Low" },
        { value: "high", label: "High" },
      ];
      readonly tabs = [
        { id: "overview", label: "Overview" },
        { id: "billing", label: "Billing" },
      ];
      readonly rows = [
        { id: "1", name: "Acme", users: 42 },
        { id: "2", name: "Northwind", users: 19 },
      ];
      readonly columns = [
        { key: "name", header: "Tenant", sortable: true },
        { key: "users", header: "Users", sortable: true },
      ];
      readonly accordionItems = [
        { id: "a", title: "Security", content: "SSO enabled" },
        { id: "b", title: "Billing", content: "Monthly invoices" },
      ];
    }
    Component({
      imports: [
        FastDesignSystemProviderComponent,
        FastButtonComponent,
        FastTextFieldComponent,
        FastSelectFieldComponent,
        FastCheckboxFieldComponent,
        FastSwitchFieldComponent,
        FastTabsComponent,
        FastDialogComponent,
        FastDrawerComponent,
        FastMenuComponent,
        FastMenuItemComponent,
        FastDataTableComponent,
        FastAlertComponent,
        FastAccordionComponent,
        FastPaginationComponent,
      ],
      template: `
        <fast-design-system-provider themeMode="light" direction="ltr">
          <fast-button variant="primary" (clicked)="clicks.set(clicks() + 1)">Save Changes</fast-button>
          <fast-text-field label="Workspace" [(value)]="workspace" [errorMessage]="error()" />
          <fast-select-field label="Priority" [(value)]="priority" [options]="options" />
          <fast-checkbox-field label="Accept terms" [(checked)]="accepted" />
          <fast-switch-field label="Email alerts" [(checked)]="alerts" />
          <fast-tabs aria-label="Sections" [(value)]="tab" [items]="tabs" />
          <fast-dialog [(open)]="dialogOpen" title="Project Settings">Dialog body content</fast-dialog>
          <fast-drawer [(open)]="drawerOpen" title="Filters Drawer">Drawer body content</fast-drawer>
          <fast-menu>
            <button slot="trigger" type="button">Actions</button>
            <fast-menu-item (selected)="lastAction.set('duplicate')">Duplicate</fast-menu-item>
            <fast-menu-item (selected)="lastAction.set('archive')">Archive</fast-menu-item>
          </fast-menu>
          <fast-data-table aria-label="Tenants" [rows]="rows" [columns]="columns" [(sort)]="sort" />
          <fast-alert
            tone="warning"
            title="Heads up"
            description="Quota at 90%"
            [dismissible]="true"
            (dismissed)="alertDismissed.set(true)"
          />
          <fast-accordion [items]="accordionItems" />
          <fast-pagination [page]="page()" [totalPages]="5" (pageChange)="page.set($event)" />
        </fast-design-system-provider>
      `,
    })(HarnessHostComponent);

    TestBed.configureTestingModule({ imports: [HarnessHostComponent], providers: [provideFastUi()] });
    const fixture = TestBed.createComponent(HarnessHostComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    // 1. Button
    const btn = await loader.getHarness(FastButtonHarness.with({ text: "Save Changes" }));
    expect(await btn.isDisabled()).toBe(false);
    await btn.click();
    expect(fixture.componentInstance.clicks()).toBe(1);

    // 2. TextField
    const field = await loader.getHarness(FastTextFieldHarness.with({ label: "Workspace" }));
    expect(await field.getErrorMessage()).toBe("Workspace is required");
    await field.setValue("Enterprise HQ");
    expect(await field.getValue()).toBe("Enterprise HQ");

    // 3. SelectField
    const select = await loader.getHarness(FastSelectFieldHarness.with({ label: "Priority" }));
    expect(await select.getOptions()).toEqual(["Low", "High"]);
    await select.selectOption("High");
    expect(fixture.componentInstance.priority()).toBe("high");

    // 4. CheckboxField
    const checkbox = await loader.getHarness(FastCheckboxFieldHarness.with({ label: "Accept terms" }));
    expect(await checkbox.isChecked()).toBe(false);
    await checkbox.check();
    expect(await checkbox.isChecked()).toBe(true);

    // 5. SwitchField
    const sw = await loader.getHarness(FastSwitchFieldHarness.with({ label: "Email alerts" }));
    expect(await sw.isChecked()).toBe(false);
    await sw.check();
    expect(await sw.isChecked()).toBe(true);

    // 6. Tabs
    const tabs = await loader.getHarness(FastTabsHarness.with({ label: "Sections" }));
    expect(await tabs.getSelectedTabLabel()).toBe("Overview");
    await tabs.selectTab("Billing");
    expect(await tabs.getSelectedTabLabel()).toBe("Billing");

    // 7. Dialog
    const dialog = await loader.getHarness(FastDialogHarness.with({ title: "Project Settings" }));
    expect(await dialog.getRole()).toBe("dialog");
    await dialog.close();
    expect(fixture.componentInstance.dialogOpen()).toBe(false);

    // 8. Drawer
    fixture.componentInstance.drawerOpen.set(true);
    fixture.detectChanges();
    const drawer = await loader.getHarness(FastDrawerHarness.with({ title: "Filters Drawer" }));
    expect(await drawer.getTitle()).toBe("Filters Drawer");
    await drawer.close();
    expect(fixture.componentInstance.drawerOpen()).toBe(false);

    // 9. Menu
    const menu = await loader.getHarness(FastMenuHarness.with({ triggerText: "Actions" }));
    expect(await menu.getItemTexts()).toEqual(["Duplicate", "Archive"]);
    await menu.clickItem("Archive");
    expect(fixture.componentInstance.lastAction()).toBe("archive");

    // 10. DataTable
    const table = await loader.getHarness(FastDataTableHarness.with({ label: "Tenants" }));
    expect(await table.getHeaderTexts()).toEqual(["Tenant", "Users"]);
    expect(await table.getRowCount()).toBe(2);
    expect(await table.getCellText(0, 0)).toBe("Acme");
    await table.clickHeaderSort("Users");
    expect(fixture.componentInstance.sort()?.key).toBe("users");

    // 11. Alert
    const alert = await loader.getHarness(FastAlertHarness);
    expect(await alert.getText()).toContain("Quota at 90%");
    await alert.dismiss();
    expect(fixture.componentInstance.alertDismissed()).toBe(true);

    // 12. Accordion
    const accordion = await loader.getHarness(FastAccordionHarness);
    expect(await accordion.getItemTitles()).toEqual(["Security", "Billing"]);
    await accordion.toggleItem("Security");
    expect(await accordion.isItemExpanded("Security")).toBe(true);

    // 13. Pagination
    const pager = await loader.getHarness(FastPaginationHarness);
    expect(await pager.getCurrentPage()).toBe("1");
    await pager.goToPage(2);
    expect(fixture.componentInstance.page()).toBe(2);

    // 14. Toaster
    fixture.componentInstance.toast.info("Build complete");
    fixture.detectChanges();
    const toaster = await loader.getHarness(FastToasterHarness);
    expect(await toaster.getToastCount()).toBe(1);
    expect((await toaster.getToastTexts())[0]).toContain("Build complete");
    await toaster.dismissFirst();
    expect(await toaster.getToastCount()).toBe(0);
  });

  it("exposes Signal Forms FormValueControl-compatible model() & state inputs on plain controls", () => {
    TestBed.configureTestingModule({ providers: [provideFastUi()] });
    const textRef = TestBed.createComponent(FastTextFieldComponent);
    const numRef = TestBed.createComponent(FastNumberFieldComponent);
    const selectRef = TestBed.createComponent(FastSelectFieldComponent);
    const checkRef = TestBed.createComponent(FastCheckboxFieldComponent);
    checkRef.componentRef.setInput("label", "Accept");
    const switchRef = TestBed.createComponent(FastSwitchFieldComponent);
    switchRef.componentRef.setInput("label", "Alerts");

    // Writable model() signals satisfy Angular Signal Forms' FormValueControl/FormCheckboxControl contract.
    textRef.componentInstance.value.set("hello");
    expect(textRef.componentInstance.value()).toBe("hello");
    numRef.componentInstance.value.set(42);
    expect(numRef.componentInstance.value()).toBe(42);
    selectRef.componentInstance.value.set("admin");
    expect(selectRef.componentInstance.value()).toBe("admin");
    checkRef.componentInstance.checked.set(true);
    expect(checkRef.componentInstance.checked()).toBe(true);
    switchRef.componentInstance.checked.set(true);
    expect(switchRef.componentInstance.checked()).toBe(true);
  });
});
