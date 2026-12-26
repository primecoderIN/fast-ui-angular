import { ChangeDetectionStrategy, Component, computed, ElementRef, signal, viewChild } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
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
          <dd class="font-mono text-fg">{{ theme.themeMode() }}</dd>
          <dt class="text-fg-secondary">Resolved theme</dt>
          <dd class="font-mono text-fg">{{ theme.resolvedTheme() }}</dd>
          <dt class="text-fg-secondary">Direction</dt>
          <dd class="font-mono text-fg">{{ theme.direction() }}</dd>
          <dt class="text-fg-secondary">Hydrated</dt>
          <dd class="font-mono text-fg">{{ hydrated() }}</dd>
          <dt class="text-fg-secondary">Online</dt>
          <dd class="font-mono text-fg">{{ online() }}</dd>
          <dt class="text-fg-secondary">Reduced motion</dt>
          <dd class="font-mono text-fg">{{ reducedMotion() }}</dd>
          <dt class="text-fg-secondary">OS colour scheme</dt>
          <dd class="font-mono text-fg">{{ colorScheme() }}</dd>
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
          <fast-tag tone="neutral" size="small">Transitions: {{ events() }}</fast-tag>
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
          <code class="text-body-sm text-fg">{{ step() }}</code>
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
          <fast-button variant="secondary" size="small" (clicked)="commit.flush()">Flush</fast-button>
          <fast-button variant="secondary" size="small" (clicked)="commit.cancel()">Cancel</fast-button>
        </div>
        <dl class="grid grid-cols-2 gap-1.5 text-body-sm">
          <dt class="text-fg-secondary">Debounced</dt>
          <dd class="font-mono text-fg">{{ debounced() || "—" }}</dd>
          <dt class="text-fg-secondary">Throttled</dt>
          <dd class="font-mono text-fg">{{ throttled() || "—" }}</dd>
          <dt class="text-fg-secondary">Callback</dt>
          <dd class="font-mono text-fg">{{ flushed() || "—" }}</dd>
        </dl>
        <div class="flex flex-wrap items-center gap-2">
          <fast-button variant="secondary" size="small" (clicked)="cycleSort()">Cycle sort</fast-button>
          <code class="text-body-sm text-fg">{{ sortOrder() }}</code>
          <span class="text-caption text-fg-secondary">prev: {{ prevSort() ?? "none" }}</span>
        </div>
      </fast-stack>
    </fast-card>
  `,
})
class SignalsDebounceDemo {
  readonly query = signal("");
  readonly debounced = debouncedSignal(this.query, 180);
  readonly throttled = throttledSignal(this.query, 160);
  readonly flushed = signal("");
  readonly commit = createDebouncedCallback((text: string) => this.flushed.set(text), 250);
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
          <fast-button variant="primary" size="small" (clicked)="note.set('saved-value')"
            >Save localStorage</fast-button
          >
          <fast-button variant="secondary" size="small" (clicked)="note.remove()">Remove</fast-button>
        </div>
        <div class="text-body-sm text-fg">
          Reader A: <code>{{ note.value() }}</code> · Reader B: <code>{{ syncedNote.value() }}</code>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <fast-button variant="secondary" size="small" (clicked)="draft.set(draft.value() + 1)">
            Increment session
          </fast-button>
          <fast-button variant="secondary" size="small" (clicked)="draft.remove()">Reset</fast-button>
          <code class="text-body-sm text-fg">{{ draft.value() }}</code>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <fast-button
            variant="secondary"
            size="small"
            (clicked)="clipboard.copy('npm install @primecoderin/fast-ui-angular')"
          >
            Copy install command
          </fast-button>
          <span class="text-body-sm text-fg-secondary">{{ clipboard.copied() ? "copied" : "idle" }}</span>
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
          <dd class="font-mono text-fg">{{ wide() }}</dd>
          <dt class="text-fg-secondary">Breakpoint</dt>
          <dd class="font-mono text-fg">{{ bp().current }}</dd>
          <dt class="text-fg-secondary">Viewport</dt>
          <dd class="font-mono text-fg">{{ viewport().width }}×{{ viewport().height }}</dd>
          <dt class="text-fg-secondary">Scroll</dt>
          <dd class="font-mono text-fg">{{ scroll().x }}, {{ scroll().y }}</dd>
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
    FastTypographyComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fast-card padding="large" className="max-w-lg">
      <fast-stack [gap]="4">
        <fast-typography variant="h3">Hotkeys, Click Outside &amp; DOM Signals</fast-typography>
        <div class="flex flex-wrap items-center gap-2">
          <fast-button variant="secondary" size="small" (clicked)="panelOpen.set(true)">Re-open panel</fast-button>
          <fast-tag tone="neutral" size="small">Hotkey (Shift+K): {{ hotkeyHits() }}</fast-tag>
          <fast-tag tone="neutral" size="small">Panel: {{ panelOpen() ? "open" : "closed" }}</fast-tag>
        </div>
        <div
          #box
          fastHover
          #boxHover="fastHover"
          (fastClickOutside)="panelOpen.set(false)"
          class="rounded-md border border-line bg-subtle p-4 text-body-sm text-fg"
        >
          <div>Size: {{ Math.round(size().width) }}×{{ Math.round(size().height) }}</div>
          <div>Hovered (signal): {{ hovered() }} · (directive): {{ boxHover.hovered() }}</div>
          <div>Intersecting: {{ intersection.isIntersecting() }}</div>
          <div>Merged ref ready: {{ refReady() }}</div>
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
  readonly size = elementSizeSignal(this.boxRef);
  readonly hovered = hoverSignal(this.boxRef);
  readonly intersection = intersectionSignal(this.boxRef, { threshold: 0 });
  readonly refReady = computed(() => Boolean(mergeElementRefs(this.boxRef)));

  constructor() {
    injectHotkeys([["shift+k", () => this.hotkeyHits.update((n) => n + 1)]]);
    clickOutside(this.boxRef, () => this.panelOpen.set(false));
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
          <code class="text-body-sm text-fg">{{ ticks() }} ticks</code>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <fast-button variant="secondary" size="small" (clicked)="timeout.start()">Start timeout (400ms)</fast-button>
          <fast-button variant="secondary" size="small" (clicked)="timeout.clear()">Clear</fast-button>
          <span class="text-body-sm text-fg-secondary">pending: {{ timeout.isPending() }}</span>
          <code class="text-body-sm text-fg">done: {{ doneCount() }}</code>
        </div>
      </fast-stack>
    </fast-card>
  `,
})
class SignalsTimersDemo {
  readonly running = signal(false);
  readonly ticks = signal(0);
  readonly doneCount = signal(0);
  readonly timeout = createTimeout(() => this.doneCount.update((n) => n + 1), 400, { autoStart: false });

  constructor() {
    createInterval(
      () => this.ticks.update((n) => n + 1),
      computed(() => (this.running() ? 100 : null)),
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

export const ThemeAndEnvironment: Story = { render: () => ({ template: `<sb-signals-env />` }) };
export const DisclosureAndControllable: Story = { render: () => ({ template: `<sb-signals-disclosure />` }) };
export const DebounceThrottleTogglePrevious: Story = { render: () => ({ template: `<sb-signals-debounce />` }) };
export const StorageAndClipboard: Story = { render: () => ({ template: `<sb-signals-storage />` }) };
export const ResponsiveViewportAndTitle: Story = { render: () => ({ template: `<sb-signals-viewport />` }) };
export const HotkeysClickOutsideAndDom: Story = { render: () => ({ template: `<sb-signals-dom />` }) };
export const IntervalAndTimeout: Story = { render: () => ({ template: `<sb-signals-timers />` }) };
