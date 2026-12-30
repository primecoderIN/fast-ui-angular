import {
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  ComponentRef,
  inject,
  isSignal,
  reflectComponentType,
  TemplateRef,
  viewChild,
  ViewContainerRef,
  type OutputRefSubscription,
} from "@angular/core";
import {
  FastAppToasterComponent,
  FastUiThemeService,
  type TextDirection,
  type ThemeMode,
  type UiDensity,
} from "@primecoderin/fast-ui-angular/core";
import { resolveSpecialValue } from "./fixtures";
import { COMPONENT_REGISTRY } from "./registry";
import { SCENARIO_REGISTRY } from "./scenarios";

interface CapturedEvent {
  output: string;
  payload: unknown;
}

interface MountOptions {
  slotHtml?: string;
  slots?: Record<string, string>;
  themeMode?: ThemeMode;
  direction?: TextDirection;
  density?: UiDensity;
  intlLocale?: string | undefined;
}

interface ComponentMetaSummary {
  selector: string;
  inputs: readonly { propName: string; templateName: string }[];
  outputs: readonly { propName: string; templateName: string }[];
  ngContentSelectors: readonly string[];
}

interface HarnessApi {
  listRegistered: () => string[];
  listScenarios: () => string[];
  getMeta: (name: string) => ComponentMetaSummary | null;
  mount: (
    name: string,
    inputs?: Record<string, unknown>,
    options?: MountOptions,
  ) => { mounted: boolean; outputs: string[]; ngContentSelectors: readonly string[] };
  mountScenario: (name: string, options?: Omit<MountOptions, "slotHtml" | "slots">) => { mounted: boolean };
  setInput: (key: string, value: unknown) => void;
  getModel: (key: string) => unknown;
  setModel: (key: string, value: unknown) => void;
  callMethod: (name: string, ...args: unknown[]) => unknown;
  getEvents: () => CapturedEvent[];
  clearEvents: () => void;
  setTheme: (options: Omit<MountOptions, "slotHtml" | "slots">) => void;
  tick: () => void;
  unmount: () => void;
}

declare global {
  interface Window {
    __fastHarness?: HarnessApi;
  }
}

function htmlToNodes(html: string): Node[] {
  const tpl = document.createElement("template");
  tpl.innerHTML = html;
  return Array.from(tpl.content.childNodes);
}

@Component({
  selector: "e2e-root",
  imports: [FastAppToasterComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fast-app-toaster />
    <ng-template #genericTpl let-item>
      <span data-testid="e2e-custom-tpl">{{ formatTplItem(item) }}</span>
    </ng-template>
    <div style="padding-top: 160px; padding-inline-start: 220px; min-height: 100vh;">
      <div id="e2e-stage" style="width: 480px; max-width: 90vw;">
        <ng-container #host />
      </div>
    </div>
  `,
})
export class E2eHarnessRootComponent {
  private readonly appRef = inject(ApplicationRef);
  private readonly theme = inject(FastUiThemeService);
  private readonly host = viewChild.required("host", { read: ViewContainerRef });
  private readonly genericTpl = viewChild.required<TemplateRef<unknown>>("genericTpl");

  protected formatTplItem(item: unknown): string {
    if (item && typeof item === "object") {
      const rec = item as Record<string, unknown>;
      return String(rec["label"] ?? rec["title"] ?? rec["name"] ?? "Item");
    }
    return String(item ?? "Item");
  }

  private activeRef: ComponentRef<unknown> | null = null;
  private activeInputMap = new Map<string, string>();
  private subs: OutputRefSubscription[] = [];
  private events: CapturedEvent[] = [];

  constructor() {
    if (typeof window !== "undefined") {
      window.__fastHarness = {
        listRegistered: () => Object.keys(COMPONENT_REGISTRY).sort(),
        listScenarios: () => Object.keys(SCENARIO_REGISTRY).sort(),
        getMeta: (name) => this.getMeta(name),
        mount: (name, inputs = {}, options = {}) => this.mountComponent(name, inputs, options),
        mountScenario: (name, options = {}) => this.mountScenario(name, options),
        setInput: (key, value) => this.setInput(key, value),
        getModel: (key) => this.getModel(key),
        setModel: (key, value) => this.setModel(key, value),
        callMethod: (name, ...args) => this.callMethod(name, ...args),
        getEvents: () => [...this.events],
        clearEvents: () => {
          this.events = [];
        },
        setTheme: (options) => this.applyTheme(options),
        tick: () => this.tick(),
        unmount: () => this.clear(),
      };
    }
  }

  private getMeta(name: string): ComponentMetaSummary | null {
    const type = COMPONENT_REGISTRY[name];
    if (!type) return null;
    const meta = reflectComponentType(type);
    if (!meta) return null;
    return {
      selector: meta.selector,
      inputs: meta.inputs.map((i) => ({ propName: i.propName, templateName: i.templateName })),
      outputs: meta.outputs.map((o) => ({ propName: o.propName, templateName: o.templateName })),
      ngContentSelectors: [...meta.ngContentSelectors],
    };
  }

  private applyTheme(options: Omit<MountOptions, "slotHtml" | "slots">): void {
    if (options.themeMode) this.theme.setThemeMode(options.themeMode);
    if (options.direction) this.theme.setDirection(options.direction);
    if (options.density) this.theme.setDensity(options.density);
    if ("intlLocale" in options) this.theme.setIntlLocale(options.intlLocale);
    this.appRef.tick();
  }

  private tick(): void {
    this.activeRef?.changeDetectorRef.detectChanges();
    this.appRef.tick();
  }

  private clear(): void {
    for (const s of this.subs) {
      try {
        s.unsubscribe();
      } catch {
        // Ignore already-completed output subscriptions.
      }
    }
    this.subs = [];
    this.events = [];
    this.activeInputMap.clear();
    if (this.activeRef) {
      this.activeRef.destroy();
      this.activeRef = null;
    }
    this.host().clear();
    this.appRef.tick();
  }

  private buildProjectableNodes(ngContentSelectors: readonly string[], options: MountOptions): Node[][] | undefined {
    if (!options.slotHtml && !options.slots) return undefined;
    if (ngContentSelectors.length === 0) return undefined;
    return ngContentSelectors.map((sel) => {
      if (options.slots) {
        if (sel in options.slots) return htmlToNodes(options.slots[sel]!);
        if (sel === "*" && "default" in options.slots) return htmlToNodes(options.slots["default"]!);
        const slotAttrMatch = sel.match(/slot\s*=\s*["']?([^"'\]]+)["']?/i);
        if (slotAttrMatch && slotAttrMatch[1] && slotAttrMatch[1] in options.slots) {
          return htmlToNodes(options.slots[slotAttrMatch[1]]!);
        }
      }
      if (sel === "*" && options.slotHtml) return htmlToNodes(options.slotHtml);
      return [];
    });
  }

  private mountComponent(
    name: string,
    inputs: Record<string, unknown>,
    options: MountOptions,
  ): { mounted: boolean; outputs: string[]; ngContentSelectors: readonly string[] } {
    this.clear();
    this.applyTheme({
      themeMode: options.themeMode ?? "light",
      direction: options.direction ?? "ltr",
      density: options.density ?? "comfortable",
      intlLocale: options.intlLocale,
    });

    const type = COMPONENT_REGISTRY[name];
    if (!type) throw new Error(`Component not registered in e2e harness: ${name}`);

    const meta = reflectComponentType(type);
    const ngContentSelectors = meta?.ngContentSelectors ?? [];
    const projectableNodes = this.buildProjectableNodes(ngContentSelectors, options);

    const ref = this.host().createComponent(type, projectableNodes ? { projectableNodes } : undefined);
    this.activeRef = ref;

    if (meta) {
      for (const inp of meta.inputs) {
        this.activeInputMap.set(inp.templateName, inp.propName);
        this.activeInputMap.set(inp.propName, inp.propName);
      }
    }

    const tpl = this.genericTpl();
    for (const [key, val] of Object.entries(inputs)) {
      if (val !== undefined) ref.setInput(key, resolveSpecialValue(val, tpl));
    }

    const instance = ref.instance as Record<string, unknown>;
    const outputs: string[] = [];
    const subscribedKeys = new Set<string>();

    if (meta) {
      for (const out of meta.outputs) {
        const prop = instance[out.propName];
        if (
          prop &&
          (typeof prop === "object" || typeof prop === "function") &&
          "subscribe" in prop &&
          typeof (prop as { subscribe: unknown }).subscribe === "function"
        ) {
          outputs.push(out.templateName);
          subscribedKeys.add(out.propName);
          const sub = (prop as { subscribe: (fn: (v: unknown) => void) => OutputRefSubscription }).subscribe(
            (payload) => {
              this.events.push({ output: out.templateName, payload });
            },
          );
          this.subs.push(sub);
        }
      }
    }

    for (const [key, prop] of Object.entries(instance)) {
      if (subscribedKeys.has(key)) continue;
      if (
        prop &&
        (typeof prop === "object" || typeof prop === "function") &&
        "subscribe" in prop &&
        typeof (prop as { subscribe: unknown }).subscribe === "function"
      ) {
        outputs.push(key);
        const sub = (prop as { subscribe: (fn: (v: unknown) => void) => OutputRefSubscription }).subscribe(
          (payload) => {
            this.events.push({ output: key, payload });
          },
        );
        this.subs.push(sub);
      }
    }

    ref.changeDetectorRef.detectChanges();
    this.appRef.tick();
    return { mounted: true, outputs, ngContentSelectors: [...ngContentSelectors] };
  }

  private mountScenario(name: string, options: Omit<MountOptions, "slotHtml" | "slots">): { mounted: boolean } {
    this.clear();
    this.applyTheme({
      themeMode: options.themeMode ?? "light",
      direction: options.direction ?? "ltr",
      density: options.density ?? "comfortable",
      intlLocale: options.intlLocale,
    });
    const type = SCENARIO_REGISTRY[name];
    if (!type) throw new Error(`Scenario not registered: ${name}`);
    const ref = this.host().createComponent(type);
    this.activeRef = ref;
    ref.changeDetectorRef.detectChanges();
    this.appRef.tick();
    return { mounted: true };
  }

  private setInput(key: string, value: unknown): void {
    if (!this.activeRef) throw new Error("No active component mounted");
    this.activeRef.setInput(key, resolveSpecialValue(value, this.genericTpl()));
    this.activeRef.changeDetectorRef.detectChanges();
    this.appRef.tick();
  }

  private getModel(key: string): unknown {
    if (!this.activeRef) throw new Error("No active component mounted");
    const propName = this.activeInputMap.get(key) ?? key;
    const prop = (this.activeRef.instance as Record<string, unknown>)[propName];
    return isSignal(prop) ? prop() : prop;
  }

  private setModel(key: string, value: unknown): void {
    if (!this.activeRef) throw new Error("No active component mounted");
    const resolved = resolveSpecialValue(value, this.genericTpl());
    const propName = this.activeInputMap.get(key) ?? key;
    const prop = (this.activeRef.instance as Record<string, unknown>)[propName];
    if (prop && typeof prop === "function" && "set" in prop && typeof (prop as { set: unknown }).set === "function") {
      (prop as { set: (v: unknown) => void }).set(resolved);
      this.activeRef.changeDetectorRef.detectChanges();
      this.appRef.tick();
    } else {
      this.setInput(key, value);
    }
  }

  private callMethod(name: string, ...args: unknown[]): unknown {
    if (!this.activeRef) throw new Error("No active component mounted");
    const instance = this.activeRef.instance as Record<string, unknown>;
    const fn = instance[name];
    if (typeof fn !== "function") throw new Error(`Method not found on active component: ${name}`);
    const result = (fn as (...a: unknown[]) => unknown).apply(instance, args);
    this.activeRef.changeDetectorRef.detectChanges();
    this.appRef.tick();
    return result;
  }
}
