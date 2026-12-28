import "@angular/compiler";
import { readFileSync } from "node:fs";
import path from "node:path";
import type { Type } from "@angular/core";
import { FormControl } from "@angular/forms";
import { TestBed } from "@angular/core/testing";
import { BrowserTestingModule, platformBrowserTesting } from "@angular/platform-browser/testing";
import { beforeAll, describe, expect, it } from "vitest";
import * as Main from "@primecoderin/fast-ui-angular";
import * as Core from "@primecoderin/fast-ui-angular/core";
import * as Inputs from "@primecoderin/fast-ui-angular/inputs";
import * as Pickers from "@primecoderin/fast-ui-angular/pickers";
import * as Overlays from "@primecoderin/fast-ui-angular/overlays";
import * as Data from "@primecoderin/fast-ui-angular/data";
import * as Navigation from "@primecoderin/fast-ui-angular/navigation";
import * as Ai from "@primecoderin/fast-ui-angular/ai";
import * as Directives from "@primecoderin/fast-ui-angular/directives";
import * as QrCode from "@primecoderin/fast-ui-angular/qr-code";
import * as Forms from "@primecoderin/fast-ui-angular/forms";
import * as PickersForms from "@primecoderin/fast-ui-angular/pickers-forms";
import * as Charts from "@primecoderin/fast-ui-angular/charts";
import * as Editor from "@primecoderin/fast-ui-angular/editor";
import * as EditorForms from "@primecoderin/fast-ui-angular/editor-forms";
import type { Catalog } from "../../mcp/src/catalog.js";

const ROOT = path.join(import.meta.dirname, "..", "..");
const catalog = JSON.parse(readFileSync(path.join(ROOT, "mcp", "catalog.json"), "utf8")) as Catalog;

const ENTRY_MAP: Record<string, Record<string, unknown>> = {
  main: Main,
  core: Core,
  inputs: Inputs,
  pickers: Pickers,
  overlays: Overlays,
  data: Data,
  navigation: Navigation,
  ai: Ai,
  directives: Directives,
  "qr-code": QrCode,
  forms: Forms,
  "pickers-forms": PickersForms,
  charts: Charts,
  editor: Editor,
  "editor-forms": EditorForms,
};

/** Required inputs for components that declare `input.required(...)`. */
const REQUIRED_INPUTS: Record<string, Record<string, unknown>> = {
  FastSplitButtonComponent: { label: "Save" },
  FastLinkComponent: { href: "https://example.com" },
  FastStatusBadgeComponent: { label: "Active" },
  FastImageComponent: { src: "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=", alt: "Preview" },
  FastEmptyStateComponent: { title: "Empty" },
  FastResultComponent: { title: "Done" },
  FastStatComponent: { label: "Users", value: "42" },
  FastCodeSnippetComponent: { code: "npm i @primecoderin/fast-ui-angular" },
  FastQrCodeComponent: { value: "https://fast-ui.dev" },
  FastCollapsibleComponent: { triggerLabel: "Details" },
  FastCheckboxFieldComponent: { label: "Agree" },
  FastSwitchFieldComponent: { label: "Enabled" },
  FastMaskedTextFieldComponent: { mask: "99-99" },
  FastPaginationComponent: { totalPages: 5 },
  FastMenubarMenuComponent: { label: "File" },
  FastMenuRadioItemComponent: { value: "compact" },
  FastMenuSubmenuComponent: { label: "More" },
  FastMenuLinkItemComponent: { href: "https://example.com" },
  FastDialogComponent: { title: "Confirm", open: true },
  FastDrawerComponent: { title: "Inspector", open: true },
  FastPopconfirmComponent: { title: "Delete?", confirmLabel: "Yes", cancelLabel: "No" },
  FastTooltipComponent: { content: "Tip" },
  FastLineChartComponent: { xKey: "m", data: [{ m: "Jan", v: 10 }], series: [{ key: "v", label: "V" }] },
  FastAreaChartComponent: { xKey: "m", data: [{ m: "Jan", v: 10 }], series: [{ key: "v", label: "V" }] },
  FastBarChartComponent: { xKey: "m", data: [{ m: "Jan", v: 10 }], series: [{ key: "v", label: "V" }] },
  FastDonutChartComponent: { data: [{ label: "A", value: 10 }] },
  FastGaugeChartComponent: { value: 60 },
  FastSparklineComponent: { values: [2, 5, 4, 8] },
  FastFormMaskedFieldComponent: { mask: "99-99", control: new FormControl("", { nonNullable: true }) },
  FastFormCheckboxFieldComponent: { label: "Agree", control: new FormControl(false, { nonNullable: true }) },
  FastFormSwitchFieldComponent: { label: "Active", control: new FormControl(false, { nonNullable: true }) },
  FastTabComponent: { id: "overview", label: "Overview" },
  FastAccordionItemComponent: { id: "item-1", title: "Overview" },
  FastColumnComponent: { key: "name", header: "Name" },
  FastCodeBlockComponent: { code: "console.log('fast-ui');" },
  FastTraceComponent: { title: "Tool call" },
  FastWatermarkComponent: { text: "CONFIDENTIAL" },
};

beforeAll(() => {
  try {
    TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
  } catch {
    // Already initialized.
  }
});

const allComponents = catalog.exports.filter((e) => e.kind === "component");

describe(`All ${allComponents.length} standalone components across Light, Dark, and RTL`, () => {
  const modes = [
    { name: "Light LTR", themeMode: "light" as const, direction: "ltr" as const },
    { name: "Dark LTR", themeMode: "dark" as const, direction: "ltr" as const },
    { name: "Light RTL", themeMode: "light" as const, direction: "rtl" as const },
  ];

  for (const mode of modes) {
    it(`mounts and renders all ${allComponents.length} components cleanly in ${mode.name}`, () => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [Main.provideFastUi({ themeMode: mode.themeMode, direction: mode.direction })],
      });

      expect(allComponents.length).toBe(184);

      for (const meta of allComponents) {
        const mod = ENTRY_MAP[meta.entry];
        const Comp = mod?.[meta.name] as Type<unknown> | undefined;
        expect(Comp, `Missing runtime export ${meta.name} in ${meta.entry}`).toBeDefined();

        const fixture = TestBed.createComponent(Comp!);
        const inputs = REQUIRED_INPUTS[meta.name];
        if (inputs) {
          for (const [key, val] of Object.entries(inputs)) {
            fixture.componentRef.setInput(key, val);
          }
        }
        fixture.detectChanges();
        expect(fixture.nativeElement, `${meta.name} in ${mode.name}`).toBeTruthy();
        fixture.destroy();
      }
    });
  }
});
