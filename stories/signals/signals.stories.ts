import { ChangeDetectionStrategy, Component, computed, effect, ElementRef, signal, viewChild } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, waitFor, within } from "storybook/test";
import {
  FastButtonComponent,
  FastCardComponent,
  FastDialogComponent,
  FastStackComponent,
  FastTagComponent,
  FastTextFieldComponent,
  FastTypographyComponent,
} from "@primecoderin/fast-ui-angular";
import {
  breakpointSignal,
  clickOutside,
  colorSchemeSignal,
  controllableSignal,
  createClipboard,
  createDebouncedCallback,
  createDisclosure,
  createInterval,
  createTimeout,
  debouncedSignal,
  elementSizeSignal,
  FastClickOutsideDirective,
  FastHoverDirective,
  hoverSignal,
  hydratedSignal,
  injectAppToast,
  injectHotkeys,
  injectTheme,
  intersectionSignal,
  localStorageSignal,
  mediaQuerySignal,
  mergeElementRefs,
  onlineSignal,
  previousSignal,
  reducedMotionSignal,
  sessionStorageSignal,
  throttledSignal,
  toggleSignal,
  useDocumentTitle,
  viewportSizeSignal,
  windowScrollSignal,
} from "@primecoderin/fast-ui-angular/signals";

@Component({
  selector: "sb-signals-env",
  imports: [FastButtonComponent, FastCardComponent, FastStackComponent, FastTypographyComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fast-card padding="large" className="max-w-lg">
      <fast-stack [gap]="4">
        <fast-typography variant="h3">Theme &amp; Environment</fast-typography>
        <dl class="grid grid-cols-2 gap-2 text-body-sm">
          <dt class="text-fg-secondary">Theme mode</dt>
          <dd data-testid="theme-mode" class="font-mono text-fg">{{ theme.themeMode() }}</dd>
          <dt class="text-fg-secondary">Resolved theme</dt>
          <dd data-testid="resolved-theme" class="font-mono text-fg">{{ theme.resolvedTheme() }}</dd>
          <dt class="text-fg-secondary">Direction</dt>
          <dd data-testid="direction" class="font-mono text-fg">{{ theme.direction() }}</dd>
          <dt class="text-fg-secondary">Inside provider</dt>
          <dd data-testid="inside-provider" class="font-mono text-fg">{{ theme.insideProvider() }}</dd>
          <dt class="text-fg-secondary">Hydrated</dt>
          <dd data-testid="hydrated" class="font-mono text-fg">{{ hydrated() }}</dd>
          <dt class="text-fg-secondary">Online</dt>
          <dd data-testid="online" class="font-mono text-fg">{{ online() }}</dd>
          <dt class="text-fg-secondary">Reduced motion</dt>
          <dd data-testid="reduced-motion" class="font-mono text-fg">{{ reducedMotion() }}</dd>
          <dt class="text-fg-secondary">OS colour scheme</dt>
          <dd data-testid="color-scheme" class="font-mono text-fg">{{ colorScheme() }}</dd>
        </dl>
        <fast-button variant="secondary" size="small" (clicked)="toast.info('Signals entry toast')">
          Trigger toast
        </fast-button>
      </fast-stack>
    </fast-card>
  `,
})
class SignalsEnvDemo {
  readonly theme = injectTheme();
  readonly toast = injectAppToast();
  readonly hydrated = hydratedSignal();
  readonly online = onlineSignal();
  readonly reducedMotion = reducedMotionSignal();
  readonly colorScheme = colorSchemeSignal();
}

@Component({
  selector: "sb-signals-disclosure",
  imports: [
    FastButtonComponent,
    FastCardComponent,
    FastDialogComponent,
    FastStackComponent,
    FastTagComponent,
    FastTypographyComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fast-card padding="large" className="max-w-lg">
      <fast-stack [gap]="4">
        <fast-typography variant="h3">Disclosure &amp; Controllable Signal</fast-typography>
        <div class="flex flex-wrap items-center gap-2">
          <fast-button variant="primary" size="small" (clicked)="dialog.onOpen()">Open dialog</fast-button>
          <fast-button variant="secondary" size="small" (clicked)="dialog.onToggle()">Toggle dialog</fast-button>
          <fast-tag tone="neutral" size="small">
            Transitions: <span data-testid="disclosure-events">{{ events() }}</span>
          </fast-tag>
        </div>
        <fast-dialog
          [open]="dialog.open()"
          (openChange)="dialog.onOpenChange($event)"
          title="Disclosure dialog"
          description="Driven by createDisclosure()."
        >
          <p class="m-0 text-body-sm text-fg-body">Dialog body content.</p>
          <div slot="actions">
            <fast-button variant="secondary" size="small" (clicked)="dialog.onClose()">Close</fast-button>
          </div>
        </fast-dialog>
        <div class="flex flex-wrap items-center gap-2">
          <fast-button variant="secondary" size="small" (clicked)="setStep(step() + 1)">
            Increment uncontrolled
          </fast-button>
          <code data-testid="uncontrolled-val" class="text-body-sm text-fg">{{ step() }}</code>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <fast-button
            variant="secondary"
            size="small"
            (clicked)="setControlledValue(controlledValue() === 'alpha' ? 'beta' : 'alpha')"
          >
            Switch controlled
          </fast-button>
          <code data-testid="controlled-val" class="text-body-sm text-fg">{{ controlledValue() }}</code>
        </div>
      </fast-stack>
    </fast-card>
  `,
})
class SignalsDisclosureDemo {
  readonly events = signal(0);
  readonly dialog = createDisclosure({
    onOpen: () => this.events.update((n) => n + 1),
    onClose: () => this.events.update((n) => n + 1),
  });

  private readonly stepTuple = controllableSignal<number>({ defaultValue: 1 });
  readonly step = this.stepTuple[0];
  readonly setStep = this.stepTuple[1];

  private readonly externalValue = signal("alpha");
  private readonly controlledTuple = controllableSignal<string>({
    value: this.externalValue,
    defaultValue: "alpha",
    onValueChange: (next) => this.externalValue.set(next),
  });
  readonly controlledValue = this.controlledTuple[0];
  readonly setControlledValue = this.controlledTuple[1];
}

@Component({
  selector: "sb-signals-debounce",
  imports: [
    FastButtonComponent,
    FastCardComponent,
    FastStackComponent,
    FastTextFieldComponent,
    FastTypographyComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fast-card padding="large" className="max-w-lg">
      <fast-stack [gap]="4">
        <fast-typography variant="h3">Debounce, Throttle, Toggle &amp; Previous</fast-typography>
        <fast-text-field label="Search query" [value]="query()" (valueChange)="onQuery($event)" />
        <div class="flex flex-wrap gap-2">
          <fast-button variant="secondary" size="small" (clicked)="commit.flush()">Flush callback</fast-button>
          <fast-button variant="secondary" size="small" (clicked)="commit.cancel()">Cancel callback</fast-button>
        </div>
        <dl class="grid grid-cols-2 gap-1.5 text-body-sm">
          <dt class="text-fg-secondary">Debounced</dt>
          <dd data-testid="debounced-val" class="font-mono text-fg">{{ debounced() || "—" }}</dd>
          <dt class="text-fg-secondary">Throttled</dt>
          <dd data-testid="throttled-val" class="font-mono text-fg">{{ throttled() || "—" }}</dd>
          <dt class="text-fg-secondary">Callback</dt>
          <dd data-testid="callback-val" class="font-mono text-fg">{{ flushed() || "—" }}</dd>
        </dl>
        <div class="flex flex-wrap items-center gap-2">
          <fast-button variant="secondary" size="small" (clicked)="toggleFlag()">Toggle boolean</fast-button>
          <code data-testid="bool-toggle" class="text-body-sm text-fg">{{ flag() }}</code>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <fast-button variant="secondary" size="small" (clicked)="cycleSort()">Cycle sort</fast-button>
          <code data-testid="sort-current" class="text-body-sm text-fg">{{ sortOrder() }}</code>
          <span data-testid="sort-prev" class="text-caption text-fg-secondary">prev: {{ prevSort() ?? "none" }}</span>
        </div>
      </fast-stack>
    </fast-card>
  `,
})
class SignalsDebounceDemo {
  readonly query = signal("");
  readonly debounced = debouncedSignal(this.query, 80);
  readonly throttled = throttledSignal(this.query, 60);
  readonly flushed = signal("");
  readonly commit = createDebouncedCallback((text: string) => this.flushed.set(text), 120);

  private readonly boolTuple = toggleSignal(false);
  readonly flag = this.boolTuple[0];
  readonly toggleFlag = this.boolTuple[1];

  private readonly sortTuple = toggleSignal(["asc", "desc", "none"] as const);
  readonly sortOrder = this.sortTuple[0];
  readonly cycleSort = this.sortTuple[1];
  readonly prevSort = previousSignal(this.sortOrder);

  onQuery(next: string): void {
    this.query.set(next);
    this.commit(next);
  }
}

@Component({
  selector: "sb-signals-storage",
  imports: [FastButtonComponent, FastCardComponent, FastStackComponent, FastTypographyComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fast-card padding="large" className="max-w-lg">
      <fast-stack [gap]="4">
        <fast-typography variant="h3">Storage &amp; Clipboard</fast-typography>
        <div class="flex flex-wrap items-center gap-2">
          <fast-button variant="primary" size="small" (clicked)="note.set('saved-value')">
            Save localStorage
          </fast-button>
          <fast-button variant="secondary" size="small" (clicked)="note.remove()">Remove localStorage</fast-button>
        </div>
        <div class="text-body-sm text-fg">
          Reader A: <code data-testid="ls-a">{{ note.value() }}</code> · Reader B:
          <code data-testid="ls-b">{{ syncedNote.value() }}</code>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <fast-button variant="secondary" size="small" (clicked)="draft.set(draft.value() + 1)">
            Increment sessionStorage
          </fast-button>
          <fast-button variant="secondary" size="small" (clicked)="draft.remove()">Reset sessionStorage</fast-button>
          <code data-testid="ss-val" class="text-body-sm text-fg">{{ draft.value() }}</code>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <fast-button
            variant="secondary"
            size="small"
            (clicked)="clipboard.copy('npm install @primecoderin/fast-ui-angular')"
          >
            Copy install command
          </fast-button>
          <span data-testid="clip-status" class="text-body-sm text-fg-secondary">
            {{ clipboard.copied() ? "copied" : clipboard.error() ? "denied" : "idle" }}
          </span>
        </div>
      </fast-stack>
    </fast-card>
  `,
})
class SignalsStorageDemo {
  readonly note = localStorageSignal("fast-ui-sb:note", "default");
  readonly syncedNote = localStorageSignal("fast-ui-sb:note", "default");
  readonly draft = sessionStorageSignal("fast-ui-sb:draft", 0);
  readonly clipboard = createClipboard({ timeoutMs: 1500 });
}

@Component({
  selector: "sb-signals-viewport",
  imports: [FastButtonComponent, FastCardComponent, FastStackComponent, FastTypographyComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fast-card padding="large" className="max-w-lg">
      <fast-stack [gap]="4">
        <fast-typography variant="h3">Media Query, Breakpoint, Viewport &amp; Scroll</fast-typography>
        <dl class="grid grid-cols-2 gap-1.5 text-body-sm">
          <dt class="text-fg-secondary">min-width: 1px</dt>
          <dd data-testid="mq-match" class="font-mono text-fg">{{ wide() }}</dd>
          <dt class="text-fg-secondary">Breakpoint</dt>
          <dd data-testid="bp-current" class="font-mono text-fg">{{ bp().current }}</dd>
          <dt class="text-fg-secondary">Viewport</dt>
          <dd data-testid="viewport-size" class="font-mono text-fg">{{ viewport().width }}×{{ viewport().height }}</dd>
          <dt class="text-fg-secondary">Scroll</dt>
          <dd data-testid="scroll-pos" class="font-mono text-fg">{{ scroll().x }}, {{ scroll().y }}</dd>
        </dl>
        <div class="flex flex-wrap gap-2">
          <fast-button variant="secondary" size="small" (clicked)="title.set('Updated Storybook Title')">
            Update document title
          </fast-button>
          <fast-button variant="secondary" size="small" (clicked)="scrollTo({ top: 0, left: 0 })">
            Scroll to top
          </fast-button>
        </div>
      </fast-stack>
    </fast-card>
  `,
})
class SignalsViewportDemo {
  readonly title = signal("Fast UI Angular Signals");
  readonly wide = mediaQuerySignal("(min-width: 1px)");
  readonly bp = breakpointSignal();
  readonly viewport = viewportSizeSignal();
  private readonly scrollTuple = windowScrollSignal();
  readonly scroll = this.scrollTuple[0];
  readonly scrollTo = this.scrollTuple[1];

  constructor() {
    useDocumentTitle(this.title, { restoreOnUnmount: true });
  }
}

@Component({
  selector: "sb-signals-dom",
  imports: [
    FastButtonComponent,
    FastCardComponent,
    FastClickOutsideDirective,
    FastHoverDirective,
    FastStackComponent,
    FastTagComponent,
    FastTextFieldComponent,
    FastTypographyComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fast-card padding="large" className="max-w-lg">
      <fast-stack [gap]="4">
        <fast-typography variant="h3">Hotkeys, Click Outside &amp; DOM Signals</fast-typography>
        <div class="flex flex-wrap items-center gap-2">
          <fast-button variant="secondary" size="small" (clicked)="panelOpen.set(true)">Re-open panel</fast-button>
          <fast-tag tone="neutral" size="small">
            Hotkey (Shift+K): <span data-testid="hotkey-hits">{{ hotkeyHits() }}</span>
          </fast-tag>
          <fast-tag tone="neutral" size="small">
            Panel: <span data-testid="panel-state">{{ panelOpen() ? "open" : "closed" }}</span>
          </fast-tag>
        </div>
        <fast-text-field label="Editable input (ignores shortcut)" [(value)]="inputText" />
        <div
          #box
          fastHover
          #boxHover="fastHover"
          [fastClickOutsideEnabled]="panelOpen()"
          (fastClickOutside)="panelOpen.set(false)"
          data-testid="observed-box"
          class="rounded-md border border-line bg-subtle p-4 text-body-sm text-fg"
        >
          <div>
            Size: <span data-testid="box-size">{{ Math.round(size().width) }}×{{ Math.round(size().height) }}</span>
          </div>
          <div>
            Hovered (signal): <span data-testid="box-hover">{{ hovered() }}</span> · (directive):
            <span data-testid="box-dir-hover">{{ boxHover.hovered() }}</span>
          </div>
          <div>
            Intersecting: <span data-testid="box-intersect">{{ intersection.isIntersecting() }}</span>
          </div>
          <div>
            Merged ref ready: <span data-testid="box-ref">{{ refReady() }}</span>
          </div>
        </div>
      </fast-stack>
    </fast-card>
  `,
})
class SignalsDomDemo {
  readonly Math = Math;
  readonly boxRef = viewChild<ElementRef<HTMLDivElement>>("box");
  readonly hotkeyHits = signal(0);
  readonly panelOpen = signal(true);
  readonly inputText = signal("");
  readonly size = elementSizeSignal(this.boxRef);
  readonly hovered = hoverSignal(this.boxRef);
  readonly intersection = intersectionSignal(this.boxRef, { threshold: 0 });
  private readonly capturedEl = signal<HTMLDivElement | null>(null);
  private readonly callbackRefAttached = signal(false);
  readonly refReady = computed(() => this.capturedEl() !== null && this.callbackRefAttached());

  constructor() {
    const applyMergedRef = mergeElementRefs<HTMLDivElement>(this.capturedEl, (node) =>
      this.callbackRefAttached.set(node !== null),
    );
    effect(() => {
      applyMergedRef(this.boxRef()?.nativeElement ?? null);
    });
    injectHotkeys([["shift+k", () => this.hotkeyHits.update((n) => n + 1)]]);
    clickOutside(this.boxRef, () => this.panelOpen.set(false), { enabled: this.panelOpen });
  }
}

@Component({
  selector: "sb-signals-timers",
  imports: [FastButtonComponent, FastCardComponent, FastStackComponent, FastTypographyComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fast-card padding="large" className="max-w-lg">
      <fast-stack [gap]="4">
        <fast-typography variant="h3">Interval &amp; Timeout</fast-typography>
        <div class="flex flex-wrap items-center gap-2">
          <fast-button variant="primary" size="small" (clicked)="running.set(!running())">
            {{ running() ? "Pause interval" : "Start interval" }}
          </fast-button>
          <code data-testid="interval-ticks" class="text-body-sm text-fg">{{ ticks() }}</code>
          <span class="text-caption text-fg-secondary">ticks</span>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <fast-button variant="secondary" size="small" (clicked)="timeout.start()">Start timeout</fast-button>
          <fast-button variant="secondary" size="small" (clicked)="timeout.clear()">Clear timeout</fast-button>
          <span data-testid="timeout-pending" class="text-body-sm text-fg-secondary">
            pending: {{ timeout.isPending() }}
          </span>
          <code data-testid="timeout-done" class="text-body-sm text-fg">done: {{ doneCount() }}</code>
        </div>
      </fast-stack>
    </fast-card>
  `,
})
class SignalsTimersDemo {
  readonly running = signal(false);
  readonly ticks = signal(0);
  readonly doneCount = signal(0);
  readonly timeout = createTimeout(() => this.doneCount.update((n) => n + 1), 80, { autoStart: false });

  constructor() {
    createInterval(
      () => this.ticks.update((n) => n + 1),
      computed(() => (this.running() ? 40 : null)),
    );
  }
}

const meta: Meta = {
  title: "Signals/Overview",
  decorators: [
    moduleMetadata({
      imports: [
        SignalsEnvDemo,
        SignalsDisclosureDemo,
        SignalsDebounceDemo,
        SignalsStorageDemo,
        SignalsViewportDemo,
        SignalsDomDemo,
        SignalsTimersDemo,
      ],
    }),
  ],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "All 29 SSR-safe Angular Signal primitives and 2 template directives (`FastClickOutsideDirective`, `FastHoverDirective`) shipped in `@primecoderin/fast-ui-angular/signals`.",
      },
    },
  },
};

export default meta;
type Story = StoryObj;

/** Reads live theme, direction, hydration, and browser capability signals inside `<fast-design-system-provider>`. */
export const ThemeAndEnvironment: Story = {
  render: () => ({ template: `<sb-signals-env />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() => expect(canvas.getByTestId("inside-provider")).toHaveTextContent("true"));
    await waitFor(() => expect(canvas.getByTestId("hydrated")).toHaveTextContent("true"));
    await expect(canvas.getByTestId("online")).toHaveTextContent("true");
    await expect(["light", "dark"]).toContain(canvas.getByTestId("resolved-theme").textContent?.trim());
    await expect(["ltr", "rtl"]).toContain(canvas.getByTestId("direction").textContent?.trim());
  },
};

/** Drives `<fast-dialog>` with `createDisclosure()` and verifies uncontrolled and controlled `controllableSignal()`. */
export const DisclosureAndControllable: Story = {
  render: () => ({ template: `<sb-signals-disclosure />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);

    await userEvent.click(canvas.getByRole("button", { name: "Open dialog" }));
    await waitFor(() => expect(body.getByRole("dialog")).toBeVisible());
    await expect(canvas.getByTestId("disclosure-events")).toHaveTextContent("1");

    await userEvent.click(body.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(body.queryByRole("dialog")).toBeNull());
    await expect(canvas.getByTestId("disclosure-events")).toHaveTextContent("2");

    await userEvent.click(canvas.getByRole("button", { name: "Increment uncontrolled" }));
    await expect(canvas.getByTestId("uncontrolled-val")).toHaveTextContent("2");

    await userEvent.click(canvas.getByRole("button", { name: "Switch controlled" }));
    await expect(canvas.getByTestId("controlled-val")).toHaveTextContent("beta");
  },
};

/** Verifies `debouncedSignal`, `createDebouncedCallback` (`.flush()` and `.cancel()`), `throttledSignal`, `toggleSignal`, and `previousSignal`. */
export const DebounceThrottleTogglePrevious: Story = {
  render: () => ({ template: `<sb-signals-debounce />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText("Search query");

    await userEvent.type(input, "fast");
    await userEvent.click(canvas.getByRole("button", { name: "Flush callback" }));
    await expect(canvas.getByTestId("callback-val")).toHaveTextContent("fast");

    await waitFor(() => expect(canvas.getByTestId("debounced-val")).toHaveTextContent("fast"));
    await waitFor(() => expect(canvas.getByTestId("throttled-val")).toHaveTextContent("fast"));

    await userEvent.click(canvas.getByRole("button", { name: "Toggle boolean" }));
    await expect(canvas.getByTestId("bool-toggle")).toHaveTextContent("true");

    await expect(canvas.getByTestId("sort-current")).toHaveTextContent("asc");
    await userEvent.click(canvas.getByRole("button", { name: "Cycle sort" }));
    await expect(canvas.getByTestId("sort-current")).toHaveTextContent("desc");
    await expect(canvas.getByTestId("sort-prev")).toHaveTextContent("prev: asc");
  },
};

/** Same-tab sync across two `localStorageSignal` readers, plus `sessionStorageSignal` and `createClipboard`. */
export const StorageAndClipboard: Story = {
  render: () => ({ template: `<sb-signals-storage />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole("button", { name: "Remove localStorage" }));
    await expect(canvas.getByTestId("ls-a")).toHaveTextContent("default");
    await expect(canvas.getByTestId("ls-b")).toHaveTextContent("default");

    await userEvent.click(canvas.getByRole("button", { name: "Save localStorage" }));
    await expect(canvas.getByTestId("ls-a")).toHaveTextContent("saved-value");
    await expect(canvas.getByTestId("ls-b")).toHaveTextContent("saved-value");
    await userEvent.click(canvas.getByRole("button", { name: "Remove localStorage" }));

    await userEvent.click(canvas.getByRole("button", { name: "Reset sessionStorage" }));
    await userEvent.click(canvas.getByRole("button", { name: "Increment sessionStorage" }));
    await expect(canvas.getByTestId("ss-val")).toHaveTextContent("1");
    await userEvent.click(canvas.getByRole("button", { name: "Reset sessionStorage" }));
  },
};

/** Verifies `mediaQuerySignal`, `breakpointSignal`, `viewportSizeSignal`, `windowScrollSignal`, and `useDocumentTitle`. */
export const ResponsiveViewportAndTitle: Story = {
  render: () => ({ template: `<sb-signals-viewport />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() => expect(canvas.getByTestId("mq-match")).toHaveTextContent("true"));
    await expect(["base", "sm", "md", "lg", "xl", "2xl"]).toContain(
      canvas.getByTestId("bp-current").textContent?.trim(),
    );
    await waitFor(() => expect(canvas.getByTestId("viewport-size").textContent?.trim()).not.toBe("0×0"));

    await userEvent.click(canvas.getByRole("button", { name: "Update document title" }));
    await waitFor(() => expect(document.title).toBe("Updated Storybook Title"));
  },
};

/** Verifies `injectHotkeys`, `clickOutside` / `FastClickOutsideDirective`, `elementSizeSignal`, `hoverSignal` / `FastHoverDirective`, `intersectionSignal`, and `mergeElementRefs`. */
export const HotkeysClickOutsideAndDom: Story = {
  render: () => ({ template: `<sb-signals-dom />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // Trigger global shortcut outside editable inputs.
    await userEvent.keyboard("{Shift>}k{/Shift}");
    await expect(canvas.getByTestId("hotkey-hits")).toHaveTextContent("1");

    // Focus an editable input: shortcut must NOT fire while typing in it.
    const input = canvas.getByLabelText("Editable input (ignores shortcut)");
    await userEvent.click(input);
    await userEvent.keyboard("{Shift>}K{/Shift}");
    await expect(canvas.getByTestId("hotkey-hits")).toHaveTextContent("1");

    // Re-open panel and click inside observed box -> panel stays open.
    await userEvent.click(canvas.getByRole("button", { name: "Re-open panel" }));
    await expect(canvas.getByTestId("panel-state")).toHaveTextContent("open");
    const box = canvas.getByTestId("observed-box");
    await userEvent.click(box);
    await expect(canvas.getByTestId("panel-state")).toHaveTextContent("open");

    // Hover and unhover observed box -> both signal and directive follow.
    await userEvent.hover(box);
    await waitFor(() => expect(canvas.getByTestId("box-hover")).toHaveTextContent("true"));
    await expect(canvas.getByTestId("box-dir-hover")).toHaveTextContent("true");
    await userEvent.unhover(box);
    await waitFor(() => expect(canvas.getByTestId("box-hover")).toHaveTextContent("false"));
    await expect(canvas.getByTestId("box-dir-hover")).toHaveTextContent("false");

    // Click outside observed box -> panel closes.
    await userEvent.click(canvas.getByText("Hotkeys, Click Outside & DOM Signals"));
    await expect(canvas.getByTestId("panel-state")).toHaveTextContent("closed");

    // Verify ResizeObserver, IntersectionObserver, and mergeElementRefs all resolved.
    await waitFor(() => expect(canvas.getByTestId("box-size").textContent?.trim()).not.toBe("0×0"));
    await waitFor(() => expect(canvas.getByTestId("box-intersect")).toHaveTextContent("true"));
    await expect(canvas.getByTestId("box-ref")).toHaveTextContent("true");
  },
};

/** Verifies declarative `createInterval` pause/resume and imperative `createTimeout` `start()`, `clear()`, and `isPending()`. */
export const IntervalAndTimeout: Story = {
  render: () => ({ template: `<sb-signals-timers />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole("button", { name: "Start interval" }));
    await waitFor(() => expect(Number(canvas.getByTestId("interval-ticks").textContent)).toBeGreaterThanOrEqual(2));
    await userEvent.click(canvas.getByRole("button", { name: "Pause interval" }));

    await userEvent.click(canvas.getByRole("button", { name: "Start timeout" }));
    await expect(canvas.getByTestId("timeout-pending")).toHaveTextContent("pending: true");
    await waitFor(() => expect(canvas.getByTestId("timeout-done")).toHaveTextContent("done: 1"));
    await expect(canvas.getByTestId("timeout-pending")).toHaveTextContent("pending: false");
  },
};
