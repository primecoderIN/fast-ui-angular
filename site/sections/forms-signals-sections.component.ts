import { JsonPipe } from "@angular/common";
import { ChangeDetectionStrategy, Component, computed, input, signal } from "@angular/core";
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import {
  FastButtonComponent,
  FastCodeSnippetComponent,
  FastKbdComponent,
  FastStatusBadgeComponent,
  FastTagComponent,
  FastTextFieldComponent,
  type DateRangeValue,
} from "@primecoderin/fast-ui-angular";
import {
  FastFormAutocompleteFieldComponent,
  FastFormCardChoiceFieldComponent,
  FastFormCascaderFieldComponent,
  FastFormCheckboxFieldComponent,
  FastFormCheckboxGroupFieldComponent,
  FastFormChipGroupFieldComponent,
  FastFormColorFieldComponent,
  FastFormComboboxFieldComponent,
  FastFormCurrencyFieldComponent,
  FastFormFileUploadFieldComponent,
  FastFormMaskedFieldComponent,
  FastFormMentionsFieldComponent,
  FastFormMultiSelectFieldComponent,
  FastFormNumberFieldComponent,
  FastFormPasswordFieldComponent,
  FastFormPhoneFieldComponent,
  FastFormRadioGroupFieldComponent,
  FastFormRatingFieldComponent,
  FastFormSelectFieldComponent,
  FastFormSliderFieldComponent,
  FastFormSwitchFieldComponent,
  FastFormTagsInputFieldComponent,
  FastFormTextAreaFieldComponent,
  FastFormTextFieldComponent,
  FastFormTransferListFieldComponent,
  FastFormTreeSelectFieldComponent,
} from "@primecoderin/fast-ui-angular/forms";
import {
  FastFormDateInputFieldComponent,
  FastFormDateRangeFieldComponent,
  FastFormDateTimeFieldComponent,
  FastFormTimeInputFieldComponent,
} from "@primecoderin/fast-ui-angular/pickers-forms";
import {
  breakpointSignal,
  colorSchemeSignal,
  createClipboard,
  createDisclosure,
  createInterval,
  createTimeout,
  debouncedSignal,
  hydratedSignal,
  injectAppToast,
  injectHotkeys,
  injectTheme,
  localStorageSignal,
  onlineSignal,
  previousSignal,
  reducedMotionSignal,
  sessionStorageSignal,
  throttledSignal,
  toggleSignal,
  viewportSizeSignal,
  windowScrollSignal,
} from "@primecoderin/fast-ui-angular/signals";
import { SiteDemoCardComponent } from "../demo-card.component";

@Component({
  selector: "site-forms-signals-sections",
  imports: [
    JsonPipe,
    ReactiveFormsModule,
    SiteDemoCardComponent,
    FastButtonComponent,
    FastCodeSnippetComponent,
    FastKbdComponent,
    FastStatusBadgeComponent,
    FastTagComponent,
    FastTextFieldComponent,
    FastFormAutocompleteFieldComponent,
    FastFormCardChoiceFieldComponent,
    FastFormCascaderFieldComponent,
    FastFormCheckboxFieldComponent,
    FastFormCheckboxGroupFieldComponent,
    FastFormChipGroupFieldComponent,
    FastFormColorFieldComponent,
    FastFormComboboxFieldComponent,
    FastFormCurrencyFieldComponent,
    FastFormDateInputFieldComponent,
    FastFormDateRangeFieldComponent,
    FastFormDateTimeFieldComponent,
    FastFormFileUploadFieldComponent,
    FastFormMaskedFieldComponent,
    FastFormMentionsFieldComponent,
    FastFormMultiSelectFieldComponent,
    FastFormNumberFieldComponent,
    FastFormPasswordFieldComponent,
    FastFormPhoneFieldComponent,
    FastFormRadioGroupFieldComponent,
    FastFormRatingFieldComponent,
    FastFormSelectFieldComponent,
    FastFormSliderFieldComponent,
    FastFormSwitchFieldComponent,
    FastFormTagsInputFieldComponent,
    FastFormTextAreaFieldComponent,
    FastFormTextFieldComponent,
    FastFormTimeInputFieldComponent,
    FastFormTransferListFieldComponent,
    FastFormTreeSelectFieldComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (sectionId() === "reactive-forms") {
      <div class="flex flex-col gap-4">
        <site-demo-card
          title="All 30 Reactive Forms Fields (/forms & /pickers-forms)"
          description="Every Form*Field wired to one live Angular FormGroup with real-time validation & JSON output."
          [badges]="['FormTextField', 'FormPasswordField', 'FormCurrencyField', 'FormDateRangeField', '+26 more']"
          entry="/forms"
        >
          <form
            [formGroup]="form"
            (ngSubmit)="submitForm()"
            class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
          >
            <fast-form-text-field label="Workspace name" [control]="form.controls.workspace" [required]="true" />
            <fast-form-password-field
              label="Admin password"
              [control]="form.controls.adminPassword"
              [required]="true"
            />
            <fast-form-currency-field label="Annual budget" [control]="form.controls.budget" currency="USD" />
            <fast-form-text-area-field
              label="Summary"
              [control]="form.controls.summary"
              [rows]="2"
              [showCount]="true"
              [maxLength]="200"
            />
            <fast-form-masked-field label="Tax ID" mask="99-9999999" [control]="form.controls.taxId" />
            <fast-form-select-field label="Region" [control]="form.controls.region" [options]="regionOptions" />
            <fast-form-checkbox-field label="Enable audit logs" [control]="form.controls.audit" />
            <fast-form-switch-field label="Production mode" [control]="form.controls.prod" />
            <fast-form-checkbox-group-field
              label="Channels"
              [control]="form.controls.channels"
              [options]="channelOptions"
              orientation="horizontal"
            />
            <fast-form-radio-group-field
              label="Plan"
              [control]="form.controls.plan"
              [options]="planOptions"
              orientation="horizontal"
            />
            <fast-form-card-choice-field
              label="Support tier"
              [control]="form.controls.tier"
              [options]="tierOptions"
              [columns]="2"
            />
            <fast-form-chip-group-field
              label="Frameworks"
              [control]="form.controls.chips"
              [items]="chipOptions"
              [multiple]="true"
            />
            <fast-form-phone-field label="Contact phone" [control]="form.controls.phone" />
            <fast-form-number-field label="Seat count" [control]="form.controls.seats" [min]="1" [max]="500" />
            <fast-form-slider-field
              label="Alert threshold"
              [control]="form.controls.threshold"
              [min]="0"
              [max]="100"
              [showValue]="true"
            />
            <fast-form-rating-field label="Priority rating" [control]="form.controls.rating" [max]="5" />
            <fast-form-color-field label="Brand accent" [control]="form.controls.color" />
            <fast-form-combobox-field label="Owner" [control]="form.controls.owner" [options]="ownerOptions" />
            <fast-form-autocomplete-field label="City" [control]="form.controls.city" [suggestions]="citySuggestions" />
            <fast-form-multi-select-field label="Permissions" [control]="form.controls.perms" [options]="permOptions" />
            <fast-form-tags-input-field label="Labels" [control]="form.controls.tags" />
            <fast-form-date-input-field label="Launch date" [control]="form.controls.launchDate" />
            <fast-form-time-input-field label="Maintenance window" [control]="form.controls.windowTime" />
            <fast-form-date-time-field label="Deploy timestamp" mode="datetime" [control]="form.controls.deployAt" />
            <fast-form-date-range-field label="Campaign window" [control]="form.controls.range" />
            <fast-form-tree-select-field label="Department" [control]="form.controls.dept" [options]="treeOptions" />
            <fast-form-cascader-field label="Location" [control]="form.controls.location" [options]="cascaderOptions" />
            <fast-form-mentions-field
              label="Reviewers"
              [control]="form.controls.reviewers"
              [suggestions]="mentionUsers"
              [rows]="2"
            />
            <fast-form-file-upload-field label="Attachments" [control]="form.controls.files" [multiple]="true" />
            <fast-form-transfer-list-field
              label="Enabled modules"
              [control]="form.controls.modules"
              [items]="moduleItems"
              className="md:col-span-2 lg:col-span-3"
            />

            <div class="flex flex-wrap items-center gap-3 md:col-span-2 lg:col-span-3">
              <fast-button type="submit" variant="primary">Validate &amp; Submit Form</fast-button>
              <fast-button type="button" variant="secondary" (clicked)="form.reset()">Reset</fast-button>
              <fast-status-badge
                [tone]="form.valid ? 'success' : 'warning'"
                [label]="form.valid ? 'Form Valid' : 'Check Fields'"
              />
            </div>
          </form>

          <fast-code-snippet [code]="form.getRawValue() | json" language="json" />
        </site-demo-card>
      </div>
    }

    @if (sectionId() === "signals") {
      <div class="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <site-demo-card
          title="Theme, Toast, Disclosure & Toggle Signals"
          description="injectTheme, injectAppToast, createDisclosure, toggleSignal, previousSignal."
          [badges]="['injectTheme', 'injectAppToast', 'createDisclosure', 'toggleSignal', 'previousSignal']"
          entry="/signals"
        >
          <div class="flex flex-wrap gap-2">
            <fast-tag tone="brand">Theme: {{ theme.resolvedTheme() }}</fast-tag>
            <fast-tag tone="info">Dir: {{ theme.direction().toUpperCase() }}</fast-tag>
            <fast-tag tone="success">Hydrated: {{ hydrated() }}</fast-tag>
            <fast-tag tone="neutral">Online: {{ online() }}</fast-tag>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <fast-button size="small" variant="primary" (clicked)="disclosure.onToggle()">
              Disclosure: {{ disclosure.open() ? "Open" : "Closed" }}
            </fast-button>
            <fast-button size="small" variant="secondary" (clicked)="cycleView()">
              View Mode: {{ viewMode() }} (prev: {{ prevViewMode() ?? "none" }})
            </fast-button>
            <fast-button size="small" variant="subtle" (clicked)="toast.success('Triggered via injectAppToast()')">
              injectAppToast()
            </fast-button>
          </div>
        </site-demo-card>

        <site-demo-card
          title="Debounced, Throttled, Storage & Clipboard"
          description="debouncedSignal, throttledSignal, localStorageSignal, sessionStorageSignal, createClipboard."
          [badges]="[
            'debouncedSignal',
            'throttledSignal',
            'localStorageSignal',
            'sessionStorageSignal',
            'createClipboard',
          ]"
          entry="/signals"
        >
          <fast-text-field
            label="Type to test debounce (300ms) & throttle (400ms)"
            [(value)]="liveInput"
            placeholder="Type quickly..."
          />
          <div class="grid grid-cols-1 gap-2 rounded-md border border-line bg-faint p-3 text-caption sm:grid-cols-3">
            <div>
              Live: <strong class="text-fg">{{ liveInput() }}</strong>
            </div>
            <div>
              Debounced: <strong class="text-primary-text">{{ debouncedInput() }}</strong>
            </div>
            <div>
              Throttled: <strong class="text-fg">{{ throttledInput() }}</strong>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <fast-button size="small" variant="secondary" (clicked)="savedCount.update((n) => n + 1)">
              localStorage count: {{ savedCount() }}
            </fast-button>
            <fast-button size="small" variant="secondary" (clicked)="sessionNote.set('Updated ' + savedCount())">
              session: {{ sessionNote() }}
            </fast-button>
            <fast-button
              size="small"
              variant="primary"
              (clicked)="clipboard.copy('npm i @primecoderin/fast-ui-angular')"
            >
              {{ clipboard.copied() ? "Copied!" : "Copy install cmd" }}
            </fast-button>
          </div>
        </site-demo-card>

        <site-demo-card
          title="Live Browser, Breakpoint, Viewport & Scroll Signals"
          description="breakpointSignal, viewportSizeSignal, windowScrollSignal, reducedMotionSignal, colorSchemeSignal."
          [badges]="['breakpointSignal', 'viewportSizeSignal', 'windowScrollSignal', 'onlineSignal', 'hydratedSignal']"
          entry="/signals"
        >
          <div class="grid grid-cols-2 gap-3 text-caption sm:grid-cols-3">
            <div class="rounded-md border border-line bg-faint p-2.5">
              <div class="text-fg-tertiary">Breakpoint</div>
              <div class="text-body-sm font-semibold text-fg uppercase">{{ bp().current }}</div>
            </div>
            <div class="rounded-md border border-line bg-faint p-2.5">
              <div class="text-fg-tertiary">Viewport</div>
              <div class="text-body-sm font-semibold text-fg tabular-nums">
                {{ viewport().width }} × {{ viewport().height }}
              </div>
            </div>
            <div class="rounded-md border border-line bg-faint p-2.5">
              <div class="text-fg-tertiary">Scroll Y</div>
              <div class="text-body-sm font-semibold text-fg tabular-nums">{{ scroll().y }}px</div>
            </div>
            <div class="rounded-md border border-line bg-faint p-2.5">
              <div class="text-fg-tertiary">OS Scheme</div>
              <div class="text-body-sm font-semibold text-fg">{{ osScheme() }}</div>
            </div>
            <div class="rounded-md border border-line bg-faint p-2.5">
              <div class="text-fg-tertiary">Reduced Motion</div>
              <div class="text-body-sm font-semibold text-fg">{{ reducedMotion() ? "Yes" : "No" }}</div>
            </div>
            <div class="rounded-md border border-line bg-faint p-2.5">
              <div class="text-fg-tertiary">Auto Counter</div>
              <div class="text-body-sm font-semibold text-primary-text tabular-nums">{{ ticks() }}s</div>
            </div>
          </div>
        </site-demo-card>

        <site-demo-card
          title="Timers & Global Hotkeys"
          description="createInterval, createTimeout, and injectHotkeys with automatic DestroyRef cleanup."
          [badges]="['createInterval', 'createTimeout', 'injectHotkeys']"
          entry="/signals"
        >
          <div class="flex flex-wrap items-center gap-2">
            <fast-button size="small" variant="secondary" (clicked)="intervalRunning.set(!intervalRunning())">
              {{ intervalRunning() ? "Pause 1s interval" : "Resume 1s interval" }}
            </fast-button>
            <fast-button size="small" variant="secondary" (clicked)="triggerTimeout()">
              Run 1s timeout ({{ timeoutDone() ? "Fired!" : "Ready" }})
            </fast-button>
          </div>
          <div class="flex items-center gap-2 text-caption text-fg-secondary">
            <span>Press</span>
            <fast-kbd [keys]="['Alt', 'H']" />
            <span
              >anywhere to fire <code class="font-mono text-fg">injectHotkeys()</code> (hits: {{ hotkeyHits() }})</span
            >
          </div>
        </site-demo-card>
      </div>
    }
  `,
})
export class SiteFormsSignalsSectionsComponent {
  protected readonly toast = injectAppToast();
  protected readonly theme = injectTheme();

  readonly sectionId = input.required<string>();

  // Reactive Forms options
  protected readonly regionOptions = [
    { value: "us-east", label: "US East" },
    { value: "eu-central", label: "EU Central" },
    { value: "ap-south", label: "AP South" },
  ];
  protected readonly channelOptions = [
    { value: "email", label: "Email" },
    { value: "slack", label: "Slack" },
  ];
  protected readonly planOptions = [
    { value: "team", label: "Team" },
    { value: "enterprise", label: "Enterprise" },
  ];
  protected readonly tierOptions = [
    { value: "standard", title: "Standard", description: "Business hours" },
    { value: "priority", title: "24/7 SLA", description: "Dedicated support" },
  ];
  protected readonly chipOptions = [
    { value: "angular", label: "Angular" },
    { value: "ssr", label: "SSR" },
    { value: "zoneless", label: "Zoneless" },
  ];
  protected readonly ownerOptions = [
    { value: "maya", label: "Maya Lin" },
    { value: "omar", label: "Omar Farouk" },
    { value: "priya", label: "Priya Nair" },
  ];
  protected readonly citySuggestions = ["Bengaluru", "London", "San Francisco", "Berlin"];
  protected readonly permOptions = [
    { value: "read", label: "Read" },
    { value: "write", label: "Write" },
    { value: "admin", label: "Admin" },
  ];
  protected readonly treeOptions = [
    {
      value: "eng",
      label: "Engineering",
      children: [
        { value: "eng-ui", label: "Design Systems" },
        { value: "eng-plat", label: "Platform" },
      ],
    },
  ];
  protected readonly cascaderOptions = [
    {
      value: "in",
      label: "India",
      children: [{ value: "ka", label: "Karnataka" }],
    },
    {
      value: "us",
      label: "United States",
      children: [{ value: "ca", label: "California" }],
    },
  ];
  protected readonly mentionUsers = [
    { id: "maya", label: "Maya Lin" },
    { id: "priya", label: "Priya Nair" },
  ];
  protected readonly moduleItems = [
    { id: "forms", label: "Reactive Forms (/forms)" },
    { id: "charts", label: "SVG Charts (/charts)" },
    { id: "editor", label: "TipTap Editor (/editor)" },
    { id: "signals", label: "Signals (/signals)" },
  ];

  protected readonly form = new FormGroup({
    workspace: new FormControl("acme-angular", {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(3)],
    }),
    adminPassword: new FormControl("FastUi#2026", {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(8)],
    }),
    budget: new FormControl<number | null>(48000, { validators: [Validators.required] }),
    summary: new FormControl("Enterprise portal built on fast-ui-angular.", { nonNullable: true }),
    taxId: new FormControl("123456789", { nonNullable: true }),
    region: new FormControl("ap-south", { nonNullable: true }),
    audit: new FormControl(true, { nonNullable: true }),
    prod: new FormControl(true, { nonNullable: true }),
    channels: new FormControl<string[]>(["email", "slack"], { nonNullable: true }),
    plan: new FormControl("enterprise", { nonNullable: true }),
    tier: new FormControl<string | string[]>("priority", { nonNullable: true }),
    chips: new FormControl<string[]>(["angular", "zoneless"], { nonNullable: true }),
    phone: new FormControl<string>("+919876543210", { nonNullable: true }),
    seats: new FormControl<number | null>(25),
    threshold: new FormControl<number | readonly number[]>(80, { nonNullable: true }),
    rating: new FormControl(5, { nonNullable: true }),
    color: new FormControl("#00c5c1", { nonNullable: true }),
    owner: new FormControl("maya", { nonNullable: true }),
    city: new FormControl("Bengaluru", { nonNullable: true }),
    perms: new FormControl<string[]>(["read", "write"], { nonNullable: true }),
    tags: new FormControl<string[]>(["angular-22", "a11y"], { nonNullable: true }),
    launchDate: new FormControl("2026-12-24", { nonNullable: true }),
    windowTime: new FormControl("02:00", { nonNullable: true }),
    deployAt: new FormControl("2026-12-24T09:00", { nonNullable: true }),
    range: new FormControl<DateRangeValue>({ start: "2026-12-20", end: "2026-12-28" }, { nonNullable: true }),
    dept: new FormControl("eng-ui", { nonNullable: true }),
    location: new FormControl<string[]>(["in", "ka"], { nonNullable: true }),
    reviewers: new FormControl("cc @maya", { nonNullable: true }),
    files: new FormControl<File[]>([], { nonNullable: true }),
    modules: new FormControl<string[]>(["forms", "charts", "signals"], { nonNullable: true }),
  });

  // Signals playground instances
  protected readonly disclosure = createDisclosure();
  private readonly viewToggle = toggleSignal(["cards", "list", "grid"] as const);
  protected readonly viewMode = this.viewToggle[0];
  protected readonly cycleView = this.viewToggle[1];
  protected readonly prevViewMode = previousSignal(this.viewMode);

  protected readonly liveInput = signal("fast-ui-angular");
  protected readonly debouncedInput = debouncedSignal(this.liveInput, 300);
  protected readonly throttledInput = throttledSignal(this.liveInput, 400);

  protected readonly savedCount = localStorageSignal("fast-ui-angular-demo-count", 1);
  protected readonly sessionNote = sessionStorageSignal("fast-ui-angular-demo-note", "Ready");
  protected readonly clipboard = createClipboard();

  protected readonly bp = breakpointSignal();
  protected readonly viewport = viewportSizeSignal();
  private readonly scrollTuple = windowScrollSignal();
  protected readonly scroll = this.scrollTuple[0];
  protected readonly online = onlineSignal();
  protected readonly reducedMotion = reducedMotionSignal();
  protected readonly osScheme = colorSchemeSignal();
  protected readonly hydrated = hydratedSignal();

  protected readonly ticks = signal(0);
  protected readonly intervalRunning = signal(true);
  protected readonly timeoutDone = signal(false);
  protected readonly hotkeyHits = signal(0);

  private readonly timeoutCtrl = createTimeout(
    () => {
      this.timeoutDone.set(true);
      this.toast.info("createTimeout() fired after 1 second!");
    },
    1000,
    { autoStart: false },
  );

  constructor() {
    createInterval(
      () => this.ticks.update((n) => n + 1),
      computed(() => (this.intervalRunning() ? 1000 : null)),
    );
    injectHotkeys([
      [
        "alt+h",
        () => {
          this.hotkeyHits.update((n) => n + 1);
          this.toast.success("Alt+H captured by injectHotkeys()!");
        },
      ],
    ]);
  }

  protected triggerTimeout(): void {
    this.timeoutDone.set(false);
    this.timeoutCtrl.start();
  }

  protected submitForm(): void {
    this.form.markAllAsTouched();
    if (this.form.valid) this.toast.success("All 30 Reactive Forms fields are valid!");
    else this.toast.error("Please fix highlighted validation errors.");
  }
}
