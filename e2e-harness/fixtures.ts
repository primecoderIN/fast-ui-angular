import type { TemplateRef } from "@angular/core";
import { FormControl } from "@angular/forms";
import { de } from "date-fns/locale/de";
import { createTheme, FAST_ICONS } from "@primecoderin/fast-ui-angular/core";

export interface SpecialToken {
  __e2eSpecial: string;
  arg?: unknown;
}

export function isSpecialToken(value: unknown): value is SpecialToken {
  return Boolean(value && typeof value === "object" && "__e2eSpecial" in value);
}

const SAMPLE_FILE =
  typeof File !== "undefined" ? new File(["fast-ui-angular e2e"], "report.txt", { type: "text/plain" }) : null;

export function resolveSpecialValue(value: unknown, genericTpl: TemplateRef<unknown>): unknown {
  if (!isSpecialToken(value)) {
    if (Array.isArray(value)) return value.map((item) => resolveSpecialValue(item, genericTpl));
    if (value && typeof value === "object") {
      const proto = Object.getPrototypeOf(value);
      if (proto === Object.prototype || proto === null) {
        const out: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
          out[k] = resolveSpecialValue(v, genericTpl);
        }
        return out;
      }
    }
    return value;
  }

  switch (value.__e2eSpecial) {
    case "template":
      return genericTpl;
    case "locale":
      return de;
    case "theme":
      return createTheme({ branding: { primary: "#4f46e5", onPrimary: "#ffffff" } });
    case "icon":
      return FAST_ICONS.check;
    case "files":
      return SAMPLE_FILE ? [SAMPLE_FILE] : [];
    case "fileStatuses":
      return SAMPLE_FILE ? new Map([[SAMPLE_FILE, { progress: 65 }]]) : new Map();
    case "formControl":
      return new FormControl(value.arg ?? "");
    case "fn:string":
      return (x: unknown) => `fmt:${String(x ?? "")}`;
    case "fn:boolTrue":
      return () => true;
    case "fn:void":
      return () => {};
    case "fn:rowKey":
      return (row: Record<string, unknown>, idx: number) => String(row?.["id"] ?? idx);
    case "fn:rowClass":
      return () => "e2e-row-cls";
    case "fn:accessor":
      return (row: Record<string, unknown>) => String(row?.["name"] ?? row?.["label"] ?? "val");
    case "fn:count":
      return (count: number) => `${count} items`;
    case "fn:digitLabel":
      return (index: number, length: number) => `Digit ${index + 1} of ${length}`;
    case "fn:starLabel":
      return (star: number, max: number) => `${star} of ${max} stars`;
    case "fn:resizeHandle":
      return (index: number) => `Resize handle ${index + 1}`;
    case "fn:moved":
      return (label: string, pos: number, total: number) => `${label} moved to ${pos}/${total}`;
    case "fn:slide":
      return (index: number, total?: number) => (total ? `${index} / ${total}` : `Slide ${index}`);
    case "fn:page":
      return (p: number) => `Page ${p}`;
    case "fn:summary":
      return (r: { from: number; to: number; total: number }) => `${r.from}-${r.to} / ${r.total}`;
    case "fn:progress":
      return (step: number, total: number) => `${step} of ${total}`;
    case "fn:targetEl":
      return () => document.getElementById("e2e-stage");
    case "fn:trackBy":
      return (_item: unknown, index: number) => index;
    default:
      return undefined;
  }
}
