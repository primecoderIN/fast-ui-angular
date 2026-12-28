// Component verification for Phase 2 upgrades: FastTooltipDirective, FastInputDirective,
// booleanAttribute bare attributes, slotClasses, custom option/item TemplateRefs,
// and FastDataTableComponent lazy mode, hiddenColumns, and footerTemplate.
import "@angular/compiler";
import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { BrowserTestingModule, platformBrowserTesting } from "@angular/platform-browser/testing";
import { beforeAll, describe, expect, it } from "vitest";
import {
  FastAccordionComponent,
  FastButtonComponent,
  FastComboboxComponent,
  FastDataTableComponent,
  FastDialogComponent,
  FastInputDirective,
  FastListComponent,
  FastMessageBubbleComponent,
  FastSelectFieldComponent,
  FastTooltipDirective,
  type ComboboxOption,
  type DataTableColumn,
  type DataTableState,
  type ListItem,
  type SelectOption,
} from "@primecoderin/fast-ui-angular";

@Component({
  imports: [FastButtonComponent, FastTooltipDirective, FastInputDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button id="native-btn" fastTooltip="Native tip" fastTooltipPlacement="bottom">Native</button>
    <fast-button id="fast-btn" fastTooltip="Button tip" [fastTooltipDisabled]="tipDisabled()">Fast</fast-button>
    <input id="fast-inp" fastInput size="small" [invalid]="inpInvalid()" placeholder="Email" />
    <textarea id="fast-ta" fastInput success placeholder="Notes"></textarea>
  `,
})
class DirectivesHost {
  readonly tipDisabled = signal(false);
  readonly inpInvalid = signal(false);
}

@Component({
  imports: [
    FastDialogComponent,
    FastAccordionComponent,
    FastMessageBubbleComponent,
    FastSelectFieldComponent,
    FastComboboxComponent,
    FastListComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fast-dialog
      [open]="dialogOpen()"
      title="Confirm"
      [slotClasses]="{ header: 'custom-dlg-hdr', body: 'custom-dlg-body' }"
    >
      Body
    </fast-dialog>
    <fast-accordion
      [items]="[{ id: 'a', title: 'Q1', content: 'A1' }]"
      [value]="['a']"
      [slotClasses]="{ trigger: 'custom-acc-trig', content: 'custom-acc-body' }"
    />
    <fast-message-bubble role="assistant" [slotClasses]="{ bubble: 'custom-msg-bubble' }">Hi</fast-message-bubble>

    <ng-template #selOpt let-opt let-selected="selected">
      <span class="custom-sel-opt">{{ opt.label }}::{{ selected ? "YES" : "NO" }}</span>
    </ng-template>
    <fast-select-field label="Plan" [options]="selectOptions" [(value)]="plan" [optionTemplate]="selOpt" />

    <ng-template #cbOpt let-opt>
      <span class="custom-cb-opt">CB:{{ opt.label }}</span>
    </ng-template>
    <fast-combobox
      aria-label="City"
      [options]="comboOptions"
      [(value)]="city"
      [optionTemplate]="cbOpt"
      [slotClasses]="{ popup: 'custom-cb-popup' }"
    />

    <ng-template #listTpl let-item let-selected="selected">
      <span class="custom-list-item">{{ item.primary }} ({{ selected ? "active" : "idle" }})</span>
    </ng-template>
    <fast-list
      [items]="listItems"
      selection="single"
      [(selectedId)]="selectedListId"
      [itemTemplate]="listTpl"
      [slotClasses]="{ root: 'custom-list-root' }"
    />
  `,
})
class SlotsAndTemplatesHost {
  readonly dialogOpen = signal(true);
  readonly selectOptions: readonly SelectOption[] = [
    { value: "free", label: "Free" },
    { value: "pro", label: "Pro" },
  ];
  readonly plan = signal("pro");
  readonly comboOptions: readonly ComboboxOption[] = [
    { value: "nyc", label: "New York" },
    { value: "lon", label: "London" },
  ];
  readonly city = signal("nyc");
  readonly listItems: readonly ListItem[] = [
    { id: "1", primary: "Alpha" },
    { id: "2", primary: "Beta" },
  ];
  readonly selectedListId = signal<string | null>("1");
}

interface OrderRow extends Record<string, unknown> {
  id: string;
  customer: string;
  total: number;
  region: string;
}

@Component({
  imports: [FastDataTableComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-template #summaryFooter let-rows let-cols="columns">
      <tr>
        <td [attr.colspan]="cols.length" class="px-5 py-2 text-end">Total rows: {{ rows.length }}</td>
      </tr>
    </ng-template>
    <fast-data-table
      aria-label="Orders"
      [rows]="rows()"
      [columns]="columns"
      [lazy]="lazy()"
      filterable
      [(hiddenColumns)]="hidden"
      [footerTemplate]="summaryFooter"
      [slotClasses]="{ footer: 'custom-dt-footer' }"
      (stateChange)="lastState.set($event)"
    />
  `,
})
class DataTableUpgradesHost {
  readonly lazy = signal(true);
  readonly hidden = signal<string[]>(["region"]);
  readonly lastState = signal<DataTableState | null>(null);
  readonly rows = signal<readonly OrderRow[]>([
    { id: "1", customer: "Zeta", total: 200, region: "EU" },
    { id: "2", customer: "Alpha", total: 100, region: "US" },
  ]);
  readonly columns: readonly DataTableColumn<OrderRow>[] = [
    { key: "customer", header: "Customer", sortable: true, filterable: true },
    { key: "total", header: "Total", sortable: true, align: "end" },
    { key: "region", header: "Region" },
  ];
}

beforeAll(() => {
  try {
    TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
  } catch {
    // Already initialized.
  }
});

describe("Phase 2 directives, slotClasses, templates, and DataTable upgrades", () => {
  it("FastTooltipDirective opens on focus, wires aria-describedby, and cleans up on Escape/focusout", () => {
    const fixture = TestBed.createComponent(DirectivesHost);
    fixture.detectChanges();

    const nativeBtn = fixture.nativeElement.querySelector("#native-btn") as HTMLButtonElement;
    nativeBtn.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
    fixture.detectChanges();

    const tooltip = document.querySelector('[role="tooltip"]') as HTMLElement | null;
    expect(tooltip).not.toBeNull();
    expect(tooltip?.textContent?.trim()).toBe("Native tip");
    expect(nativeBtn.getAttribute("aria-describedby")).toBe(tooltip?.id);

    nativeBtn.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    fixture.detectChanges();
    expect(document.querySelector('[role="tooltip"]')).toBeNull();
    expect(nativeBtn.getAttribute("aria-describedby")).toBeNull();

    // Works on display:contents <fast-button> host too
    const fastBtnHost = fixture.nativeElement.querySelector("#fast-btn") as HTMLElement;
    fastBtnHost.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
    fixture.detectChanges();
    expect(document.querySelector('[role="tooltip"]')?.textContent?.trim()).toBe("Button tip");

    fixture.componentInstance.tipDisabled.set(true);
    fixture.detectChanges();
    expect(document.querySelector('[role="tooltip"]')).toBeNull();
  });

  it("FastInputDirective styles native <input> and <textarea> with size, invalid, and bare boolean success", () => {
    const fixture = TestBed.createComponent(DirectivesHost);
    fixture.detectChanges();

    const inputEl = fixture.nativeElement.querySelector("#fast-inp") as HTMLInputElement;
    const taEl = fixture.nativeElement.querySelector("#fast-ta") as HTMLTextAreaElement;

    expect(inputEl.getAttribute("data-size")).toBe("small");
    expect(inputEl.className).toContain("min-h-8");
    expect(inputEl.getAttribute("aria-invalid")).toBeNull();

    fixture.componentInstance.inpInvalid.set(true);
    fixture.detectChanges();
    expect(inputEl.getAttribute("aria-invalid")).toBe("true");
    expect(inputEl.hasAttribute("data-invalid")).toBe(true);

    expect(taEl.hasAttribute("data-success")).toBe(true);
    expect(taEl.className).toContain("resize-y");
  });

  it("applies slotClasses and custom optionTemplate/itemTemplate overrides", () => {
    const fixture = TestBed.createComponent(SlotsAndTemplatesHost);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector(".custom-dlg-hdr")).not.toBeNull();
    expect(fixture.nativeElement.querySelector(".custom-dlg-body")).not.toBeNull();
    expect(fixture.nativeElement.querySelector(".custom-acc-trig")).not.toBeNull();
    expect(fixture.nativeElement.querySelector(".custom-acc-body")).not.toBeNull();
    expect(fixture.nativeElement.querySelector(".custom-msg-bubble")).not.toBeNull();
    expect(fixture.nativeElement.querySelector(".custom-list-root")).not.toBeNull();

    const listTexts = Array.from(fixture.nativeElement.querySelectorAll(".custom-list-item")).map((el) =>
      (el as HTMLElement).textContent?.trim(),
    );
    expect(listTexts).toEqual(["Alpha (active)", "Beta (idle)"]);

    // Open SelectField and check custom optionTemplate
    const selectTrigger = fixture.nativeElement.querySelector(
      'fast-select-field button[role="combobox"]',
    ) as HTMLButtonElement;
    selectTrigger.click();
    fixture.detectChanges();
    const selOpts = Array.from(document.querySelectorAll(".custom-sel-opt")).map((el) =>
      (el as HTMLElement).textContent?.trim(),
    );
    expect(selOpts).toEqual(["Free::NO", "Pro::YES"]);
    selectTrigger.click();
    fixture.detectChanges();

    // Open Combobox and check custom optionTemplate + slotClasses.popup
    const comboInput = fixture.nativeElement.querySelector('fast-combobox input[role="combobox"]') as HTMLInputElement;
    comboInput.dispatchEvent(new FocusEvent("focus"));
    fixture.detectChanges();
    expect(document.querySelector(".custom-cb-popup")).not.toBeNull();
    const cbOpts = Array.from(document.querySelectorAll(".custom-cb-opt")).map((el) =>
      (el as HTMLElement).textContent?.trim(),
    );
    expect(cbOpts).toEqual(["CB:New York", "CB:London"]);
  });

  it("FastDataTableComponent supports lazy server-side mode, hiddenColumns, and footerTemplate", () => {
    const fixture = TestBed.createComponent(DataTableUpgradesHost);
    fixture.detectChanges();

    const headers = Array.from(fixture.nativeElement.querySelectorAll("thead tr:first-child th")).map((th) =>
      (th as HTMLElement).textContent?.trim(),
    );
    expect(headers).toEqual(["Customer", "Total"]);

    // Footer renders with custom slotClasses.footer
    const tfoot = fixture.nativeElement.querySelector("tfoot") as HTMLElement | null;
    expect(tfoot?.className).toContain("custom-dt-footer");
    expect(tfoot?.textContent).toContain("Total rows: 2");

    // In lazy mode, clicking sort updates aria-sort and emits stateChange WITHOUT re-sorting client rows
    const sortBtn = fixture.nativeElement.querySelector("thead th button") as HTMLButtonElement;
    sortBtn.click();
    fixture.detectChanges();

    const firstRowCells = Array.from(fixture.nativeElement.querySelectorAll("tbody tr:first-child td")).map((td) =>
      (td as HTMLElement).textContent?.trim(),
    );
    expect(firstRowCells[0]).toBe("Zeta");
    expect(fixture.componentInstance.lastState()?.sorts).toEqual([{ key: "customer", direction: "asc" }]);

    // Filtering in lazy mode emits stateChange without stripping rows locally
    const search = fixture.nativeElement.querySelector('input[type="search"]') as HTMLInputElement;
    search.value = "Alpha";
    search.dispatchEvent(new Event("input"));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll("tbody tr").length).toBe(2);
    expect(fixture.componentInstance.lastState()?.filterQuery).toBe("Alpha");

    // Switching lazy off applies client-side filter + sort immediately
    fixture.componentInstance.lazy.set(false);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll("tbody tr").length).toBe(1);

    // Unhiding "region" restores the 3rd column
    fixture.componentInstance.hidden.set([]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll("thead tr:first-child th").length).toBe(3);
  });
});
