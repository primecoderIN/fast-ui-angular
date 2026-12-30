import type { Type } from "@angular/core";
import * as AiEntry from "@primecoderin/fast-ui-angular/ai";
import * as ChartsEntry from "@primecoderin/fast-ui-angular/charts";
import * as CoreEntry from "@primecoderin/fast-ui-angular/core";
import * as DataEntry from "@primecoderin/fast-ui-angular/data";
import * as EditorEntry from "@primecoderin/fast-ui-angular/editor";
import * as EditorFormsEntry from "@primecoderin/fast-ui-angular/editor-forms";
import * as FormsEntry from "@primecoderin/fast-ui-angular/forms";
import * as InputsEntry from "@primecoderin/fast-ui-angular/inputs";
import * as NavigationEntry from "@primecoderin/fast-ui-angular/navigation";
import * as OverlaysEntry from "@primecoderin/fast-ui-angular/overlays";
import * as PickersEntry from "@primecoderin/fast-ui-angular/pickers";
import * as PickersFormsEntry from "@primecoderin/fast-ui-angular/pickers-forms";
import * as QrCodeEntry from "@primecoderin/fast-ui-angular/qr-code";

const ENTRY_MODULES: readonly Record<string, unknown>[] = [
  CoreEntry,
  InputsEntry,
  PickersEntry,
  OverlaysEntry,
  DataEntry,
  NavigationEntry,
  AiEntry,
  QrCodeEntry,
  FormsEntry,
  PickersFormsEntry,
  ChartsEntry,
  EditorEntry,
  EditorFormsEntry,
];

function buildRegistry(): Record<string, Type<unknown>> {
  const map: Record<string, Type<unknown>> = {};
  for (const mod of ENTRY_MODULES) {
    for (const [name, value] of Object.entries(mod)) {
      if (name.endsWith("Component") && typeof value === "function") {
        map[name] = value as Type<unknown>;
      }
    }
  }
  return map;
}

export const COMPONENT_REGISTRY: Readonly<Record<string, Type<unknown>>> = buildRegistry();
