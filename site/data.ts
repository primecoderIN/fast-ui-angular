import type { TenantBranding } from "@primecoderin/fast-ui-angular";

export const PACKAGE_NAME = "@primecoderin/fast-ui-angular";
export const PACKAGE_VERSION = "1.0.0";
export const GITHUB_URL = "https://github.com/primecoderIN/fast-ui-angular";
export const NPM_URL = `https://www.npmjs.com/package/${PACKAGE_NAME}`;
export const MCP_NPM_URL = `https://www.npmjs.com/package/${PACKAGE_NAME}-mcp`;

export interface BrandPreset {
  id: string;
  label: string;
  swatch: string;
  branding: TenantBranding | null;
  snippet: string;
}

export const BRAND_PRESETS: readonly BrandPreset[] = [
  {
    id: "teal",
    label: "Default Teal",
    swatch: "#00c5c1",
    branding: null,
    snippet: `<fast-design-system-provider themeMode="light" direction="ltr">`,
  },
  {
    id: "indigo",
    label: "Royal Indigo",
    swatch: "#4f46e5",
    branding: { primary: "#4f46e5", onPrimary: "#ffffff" },
    snippet: `const theme = createTheme({ branding: { primary: "#4f46e5", onPrimary: "#ffffff" } });`,
  },
  {
    id: "emerald",
    label: "Emerald Ops",
    swatch: "#059669",
    branding: { primary: "#059669", onPrimary: "#ffffff" },
    snippet: `const theme = createTheme({ branding: { primary: "#059669", onPrimary: "#ffffff" } });`,
  },
  {
    id: "rose",
    label: "Crimson Studio",
    swatch: "#e11d48",
    branding: { primary: "#e11d48", onPrimary: "#ffffff" },
    snippet: `const theme = createTheme({ branding: { primary: "#e11d48", onPrimary: "#ffffff" } });`,
  },
  {
    id: "amber",
    label: "Amber Gold",
    swatch: "#f59e0b",
    branding: { primary: "#f59e0b", onPrimary: "#111827" },
    snippet: `const theme = createTheme({ branding: { primary: "#f59e0b", onPrimary: "#111827" } });`,
  },
];

export interface PackageEntryRow {
  importPath: string;
  content: string;
  peers: string;
  sectionId: string;
}

export const PACKAGE_ENTRIES: readonly PackageEntryRow[] = [
  {
    importPath: PACKAGE_NAME,
    content: "130 core components, plain inputs, theming & 161 tokens",
    peers: "@angular/cdk",
    sectionId: "buttons-actions",
  },
  {
    importPath: `${PACKAGE_NAME}/forms`,
    content: "28 typed Form*Field components for Reactive Forms",
    peers: "@angular/forms",
    sectionId: "reactive-forms",
  },
  {
    importPath: `${PACKAGE_NAME}/charts`,
    content: "6 pure SVG charts & Sparkline + sr-only data tables",
    peers: "None",
    sectionId: "charts",
  },
  {
    importPath: `${PACKAGE_NAME}/editor`,
    content: "Accessible TipTap RichTextEditor with toolbar",
    peers: "@tiptap/*",
    sectionId: "editor",
  },
  {
    importPath: `${PACKAGE_NAME}/editor-forms`,
    content: "FormRichTextField combining TipTap + Reactive Forms",
    peers: "TipTap + forms",
    sectionId: "editor",
  },
  {
    importPath: `${PACKAGE_NAME}/signals`,
    content: "29 SSR-safe Angular Signal primitives & directives",
    peers: "None",
    sectionId: "signals",
  },
  {
    importPath: `${PACKAGE_NAME}/testing`,
    content: "14 Angular CDK ComponentHarness classes for tests",
    peers: "@angular/cdk",
    sectionId: "buttons-actions",
  },
  {
    importPath: `${PACKAGE_NAME}/styles.css`,
    content: "Ready-made CSS with Inter font, tokens & classes",
    peers: "None",
    sectionId: "buttons-actions",
  },
  {
    importPath: `${PACKAGE_NAME}/foundation.css`,
    content: "Unprocessed tokens & base rules for Tailwind CSS 4",
    peers: "Tailwind 4",
    sectionId: "buttons-actions",
  },
];

export interface CatalogCategory {
  id: string;
  title: string;
  countLabel: string;
  summary: string;
  sectionId: string;
  items: readonly string[];
}

export const COMPONENT_CATEGORIES: readonly CatalogCategory[] = [
  {
    id: "forms",
    title: "Forms & Inputs",
    countLabel: "Plain + Form* twins",
    summary: "Signal-driven inputs for any state pattern, plus 28 Reactive Forms twins under /forms.",
    sectionId: "forms-plain",
    items: [
      "TextField",
      "MaskedTextField",
      "SelectField",
      "CheckboxGroupField",
      "CardChoice",
      "Chip",
      "EditableText",
      "Combobox",
      "MultiSelect",
      "PhoneField",
      "NumberField",
      "ColorPicker",
      "OtpInput",
      "FileUpload",
      "MentionsInput",
      "Slider",
      "Rating",
      "TagsInput",
      "SwitchField",
    ],
  },
  {
    id: "dates",
    title: "Dates & Time",
    countLabel: "Locale-ready",
    summary: "Keyboard-accessible calendars, range selection, and date-time pickers with custom labels.",
    sectionId: "dates-time",
    items: [
      "Calendar",
      "DateInput",
      "TimeInput",
      "MonthPicker",
      "YearPicker",
      "DateRangePicker",
      "DateTimePicker",
      "FormDateRangeField",
      "FormDateTimeField",
    ],
  },
  {
    id: "overlays",
    title: "Overlays & Popups",
    countLabel: "CDK Focus-trapped",
    summary: "Dialogs, drawers, menus, command palettes, and guided tours powered by Angular CDK.",
    sectionId: "overlays-menus",
    items: [
      "Dialog",
      "Drawer",
      "Popover",
      "HoverPopover",
      "Popconfirm",
      "Tooltip",
      "Menu",
      "ContextMenu",
      "CommandPalette",
      "Tour",
    ],
  },
  {
    id: "data",
    title: "Data Display",
    countLabel: "Tables, trees & stats",
    summary: "Sortable, selectable, expandable tables alongside structured cards, stats, and timelines.",
    sectionId: "data-tables",
    items: [
      "DataTable",
      "Table",
      "Card",
      "Stat",
      "TreeView",
      "Timeline",
      "DescriptionList",
      "List",
      "Avatar",
      "AvatarGroup",
      "Image",
      "AspectRatio",
      "Indicator",
      "StatusBadge",
      "SkeletonCard",
      "Carousel",
      "QRCode",
    ],
  },
  {
    id: "layout",
    title: "Layout & Navigation",
    countLabel: "RTL-mirrored",
    summary: "Application framing, collapsible sidebars, resizable split panes, tabs, and steppers.",
    sectionId: "layout-navigation",
    items: [
      "AppShell",
      "SideNav",
      "NavigationMenu",
      "Menubar",
      "Tabs",
      "Breadcrumbs",
      "Pagination",
      "Stepper",
      "ResizablePanels",
      "Stack",
      "Grid",
      "Container",
    ],
  },
  {
    id: "feedback",
    title: "Feedback & Actions",
    countLabel: "Live-region safe",
    summary: "Buttons, segmented controls, live alerts, toasts, loading indicators, and empty states.",
    sectionId: "feedback-display",
    items: [
      "Button",
      "ButtonGroup",
      "SplitButton",
      "SegmentedControl",
      "Alert",
      "AppToaster",
      "EmptyState",
      "Result",
      "NotificationList",
      "LoadingOverlay",
      "ProgressBar",
      "ProgressCircle",
      "Spinner",
      "Tag",
    ],
  },
  {
    id: "charts",
    title: "Pure SVG Charts (/charts)",
    countLabel: "Zero chart peer",
    summary: "Pure SVG visualisations inheriting --fast-chart-* tokens with screen-reader data tables.",
    sectionId: "charts",
    items: ["LineChart", "AreaChart", "BarChart", "DonutChart", "GaugeChart", "Sparkline"],
  },
  {
    id: "rich",
    title: "Rich Content & Editor",
    countLabel: "TipTap under /editor",
    summary: "Full rich-text editing isolated to /editor & /editor-forms, plus code snippets and key caps.",
    sectionId: "editor",
    items: ["RichTextEditor", "FormRichTextField", "CodeSnippet", "Kbd", "TransferList", "Cascader"],
  },
  {
    id: "signals",
    title: "Angular Signals (/signals)",
    countLabel: "29 zero-dep utilities",
    summary: "SSR-safe signal primitives for theme, disclosure, debounce, Web Storage, breakpoints, hotkeys & DOM.",
    sectionId: "signals",
    items: [
      "injectTheme",
      "injectAppToast",
      "createDisclosure",
      "controllableSignal",
      "debouncedSignal",
      "localStorageSignal",
      "createClipboard",
      "breakpointSignal",
      "injectHotkeys",
      "clickOutside",
      "elementSizeSignal",
      "hydratedSignal",
    ],
  },
];

export interface PlaygroundSectionMeta {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  entryLabel: string;
  items: readonly string[];
}

export const PLAYGROUND_SECTIONS: readonly PlaygroundSectionMeta[] = [
  {
    id: "buttons-actions",
    title: "Buttons, Toggles & Actions",
    shortTitle: "Buttons & Actions",
    description:
      "Buttons, joined button groups, split actions, toggle controls, selectable chips, links, icons, and floating actions.",
    entryLabel: "main",
    items: [
      "FastButtonComponent",
      "FastButtonGroupComponent",
      "FastSplitButtonComponent",
      "FastToggleButtonComponent",
      "FastToggleGroupComponent",
      "FastSegmentedControlComponent",
      "FastChipComponent",
      "FastChipGroupComponent",
      "FastLinkComponent",
      "FastFloatingActionButtonComponent",
      "FastIconComponent",
    ],
  },
  {
    id: "forms-plain",
    title: "Plain Form Fields & Inputs",
    shortTitle: "Plain Inputs",
    description: "Every signal-driven input & field from the main entry — zero @angular/forms required.",
    entryLabel: "main",
    items: [
      "FastTextFieldComponent",
      "FastTextAreaFieldComponent",
      "FastMaskedTextFieldComponent",
      "FastSelectFieldComponent",
      "FastCheckboxBoxComponent",
      "FastCheckboxFieldComponent",
      "FastCheckboxGroupFieldComponent",
      "FastSwitchFieldComponent",
      "FastRadioGroupFieldComponent",
      "FastCardChoiceComponent",
      "FastPhoneFieldComponent",
      "FastNumberFieldComponent",
      "FastSliderComponent",
      "FastRatingComponent",
      "FastOtpInputComponent",
      "FastColorPickerComponent",
      "FastSearchInputComponent",
      "FastComboboxComponent",
      "FastAutocompleteComponent",
      "FastMultiSelectComponent",
      "FastTagsInputComponent",
      "FastTreeSelectComponent",
      "FastCascaderComponent",
      "FastFileUploadComponent",
      "FastMentionsInputComponent",
      "FastEditableTextComponent",
      "FastFieldFrameComponent",
      "FastInlineErrorComponent",
    ],
  },
  {
    id: "dates-time",
    title: "Dates, Time & Calendars",
    shortTitle: "Dates & Time",
    description: "Calendars, range pickers, date-time popovers, editable date/time inputs, and month/year selectors.",
    entryLabel: "main",
    items: [
      "FastCalendarComponent",
      "FastDateRangePickerComponent",
      "FastDateTimePickerComponent",
      "FastDateInputComponent",
      "FastTimeInputComponent",
      "FastMonthPickerComponent",
      "FastYearPickerComponent",
    ],
  },
  {
    id: "feedback-display",
    title: "Feedback, Media & Status",
    shortTitle: "Feedback & Media",
    description:
      "Alerts, toasts, badges, avatars, indicators, images, progress bars & rings, skeletons, results, overlays, and notifications.",
    entryLabel: "main",
    items: [
      "FastDesignSystemProviderComponent",
      "FastAppToasterComponent",
      "FastAlertComponent",
      "FastStatusBadgeComponent",
      "FastTagComponent",
      "FastTagGroupComponent",
      "FastTypographyComponent",
      "FastIconTileComponent",
      "FastStateIconComponent",
      "FastAvatarComponent",
      "FastAvatarGroupComponent",
      "FastIndicatorComponent",
      "FastImageComponent",
      "FastAspectRatioComponent",
      "FastProgressBarComponent",
      "FastProgressCircleComponent",
      "FastSpinnerComponent",
      "FastSkeletonItemComponent",
      "FastSkeletonTextComponent",
      "FastSkeletonCardComponent",
      "FastSkeletonTableComponent",
      "FastEmptyStateComponent",
      "FastResultComponent",
      "FastLoadingOverlayComponent",
      "FastNotificationListComponent",
    ],
  },
  {
    id: "data-tables",
    title: "Tables, Lists & Data Display",
    shortTitle: "Data Display",
    description:
      "Semantic Table primitives, sortable/selectable DataTable, lists, trees, timelines, stats, carousels, transfer lists, QR codes, and code snippets.",
    entryLabel: "main",
    items: [
      "FastTableComponent",
      "FastTableHeadComponent",
      "FastTableBodyComponent",
      "FastTableFooterComponent",
      "FastTableRowComponent",
      "FastTableHeaderCellComponent",
      "FastTableCellComponent",
      "FastTableCaptionComponent",
      "FastDataTableComponent",
      "FastListComponent",
      "FastTreeViewComponent",
      "FastDescriptionListComponent",
      "FastTimelineComponent",
      "FastCardComponent",
      "FastStatComponent",
      "FastStatGroupComponent",
      "FastCarouselComponent",
      "FastTransferListComponent",
      "FastQrCodeComponent",
      "FastCodeSnippetComponent",
      "FastKbdComponent",
    ],
  },
  {
    id: "overlays-menus",
    title: "Overlays, Menus & Guidance",
    shortTitle: "Overlays & Menus",
    description:
      "Focus-trapped dialogs, drawers, popovers, popconfirms, tooltips, menus, context menus, command palettes, and tours.",
    entryLabel: "main",
    items: [
      "FastDialogComponent",
      "FastDrawerComponent",
      "FastPopoverComponent",
      "FastHoverPopoverComponent",
      "FastPopconfirmComponent",
      "FastTooltipComponent",
      "FastMenuComponent",
      "FastMenuItemComponent",
      "FastMenuCheckboxItemComponent",
      "FastMenuRadioGroupComponent",
      "FastMenuRadioItemComponent",
      "FastMenuGroupComponent",
      "FastMenuSeparatorComponent",
      "FastMenuSubmenuComponent",
      "FastMenuLinkItemComponent",
      "FastContextMenuComponent",
      "FastCommandPaletteComponent",
      "FastTourComponent",
    ],
  },
  {
    id: "layout-navigation",
    title: "Layout & Navigation",
    shortTitle: "Layout & Nav",
    description:
      "Spacing primitives, separators, scroll areas, disclosures, tabs, breadcrumbs, pagination, steppers, toolbars, menubars, navs, AppShell, and resizable panels.",
    entryLabel: "main",
    items: [
      "FastStackComponent",
      "FastGridComponent",
      "FastContainerComponent",
      "FastSeparatorComponent",
      "FastScrollAreaComponent",
      "FastAccordionComponent",
      "FastCollapsibleComponent",
      "FastTabsComponent",
      "FastBreadcrumbsComponent",
      "FastPaginationComponent",
      "FastStepperComponent",
      "FastToolbarComponent",
      "FastToolbarButtonComponent",
      "FastToolbarSeparatorComponent",
      "FastMenubarComponent",
      "FastMenubarMenuComponent",
      "FastNavigationMenuComponent",
      "FastSideNavComponent",
      "FastAppShellComponent",
      "FastResizablePanelsComponent",
    ],
  },
  {
    id: "charts",
    title: "Pure SVG Charts (/charts)",
    shortTitle: "Charts (/charts)",
    description:
      "All 6 zero-dependency pure SVG visualisations reading runtime --fast-chart-* tokens with accessible sr-only tables.",
    entryLabel: "/charts",
    items: [
      "FastLineChartComponent",
      "FastAreaChartComponent",
      "FastBarChartComponent",
      "FastDonutChartComponent",
      "FastGaugeChartComponent",
      "FastSparklineComponent",
    ],
  },
  {
    id: "editor",
    title: "Rich Text Editor (/editor & /editor-forms)",
    shortTitle: "Rich Text Editor",
    description:
      "TipTap-backed rich text editor both standalone (/editor) and bound to Angular Reactive Forms (/editor-forms).",
    entryLabel: "/editor",
    items: ["FastRichTextEditorComponent", "FastFormRichTextFieldComponent"],
  },
  {
    id: "reactive-forms",
    title: "Reactive Forms Fields (/forms)",
    shortTitle: "Forms (/forms)",
    description:
      "All 28 typed Form*Field bindings connected to a live Angular FormGroup with validation and real-time JSON preview.",
    entryLabel: "/forms",
    items: [
      "FastFormTextFieldComponent",
      "FastFormTextAreaFieldComponent",
      "FastFormMaskedFieldComponent",
      "FastFormSelectFieldComponent",
      "FastFormCheckboxFieldComponent",
      "FastFormCheckboxGroupFieldComponent",
      "FastFormSwitchFieldComponent",
      "FastFormRadioGroupFieldComponent",
      "FastFormCardChoiceFieldComponent",
      "FastFormChipGroupFieldComponent",
      "FastFormPhoneFieldComponent",
      "FastFormNumberFieldComponent",
      "FastFormSliderFieldComponent",
      "FastFormRatingFieldComponent",
      "FastFormColorFieldComponent",
      "FastFormComboboxFieldComponent",
      "FastFormAutocompleteFieldComponent",
      "FastFormMultiSelectFieldComponent",
      "FastFormTagsInputFieldComponent",
      "FastFormDateInputFieldComponent",
      "FastFormTimeInputFieldComponent",
      "FastFormDateTimeFieldComponent",
      "FastFormDateRangeFieldComponent",
      "FastFormTreeSelectFieldComponent",
      "FastFormCascaderFieldComponent",
      "FastFormFileUploadFieldComponent",
      "FastFormTransferListFieldComponent",
      "FastFormMentionsFieldComponent",
    ],
  },
  {
    id: "signals",
    title: "Angular Signal Primitives (/signals)",
    shortTitle: "Signals (/signals)",
    description:
      "All 29 zero-dependency, SSR-safe Angular Signal primitives & template directives (1:1 parity with React /hooks).",
    entryLabel: "/signals",
    items: [
      "injectTheme",
      "injectAppToast",
      "createDisclosure",
      "controllableSignal",
      "debouncedSignal",
      "createDebouncedCallback",
      "throttledSignal",
      "toggleSignal",
      "previousSignal",
      "localStorageSignal",
      "sessionStorageSignal",
      "createClipboard",
      "mediaQuerySignal",
      "breakpointSignal",
      "reducedMotionSignal",
      "colorSchemeSignal",
      "onlineSignal",
      "useDocumentTitle",
      "injectHotkeys",
      "clickOutside",
      "elementSizeSignal",
      "viewportSizeSignal",
      "intersectionSignal",
      "windowScrollSignal",
      "hoverSignal",
      "mergeElementRefs",
      "hydratedSignal",
      "createInterval",
      "createTimeout",
    ],
  },
];

export const TOTAL_COMPONENTS = PLAYGROUND_SECTIONS.filter((s) => s.id !== "signals").reduce(
  (sum, s) => sum + s.items.length,
  0,
);

export const TOTAL_SIGNALS = PLAYGROUND_SECTIONS.find((s) => s.id === "signals")?.items.length ?? 0;

export const PLAYGROUND_CHART_DATA = [
  { month: "Jan", active: 420, deployments: 140 },
  { month: "Feb", active: 540, deployments: 190 },
  { month: "Mar", active: 610, deployments: 230 },
  { month: "Apr", active: 780, deployments: 310 },
  { month: "May", active: 890, deployments: 365 },
  { month: "Jun", active: 1040, deployments: 440 },
] as const;

export const CODE_QUICK_START = `// 1. styles.css — import the ready-made stylesheet once (zero Tailwind needed).
@import "@primecoderin/fast-ui-angular/styles.css";

// 2. app.config.ts — provide defaults with zoneless change detection.
import { ApplicationConfig, provideZonelessChangeDetection } from "@angular/core";
import { provideFastUi } from "@primecoderin/fast-ui-angular";

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideFastUi({ themeMode: "light", direction: "ltr" }),
  ],
};

// 3. app.component.ts — standalone components + Signals.
import { Component, signal } from "@angular/core";
import { FastButtonComponent, FastDesignSystemProviderComponent, FastTextFieldComponent } from "@primecoderin/fast-ui-angular";

@Component({
  selector: "app-root",
  imports: [FastDesignSystemProviderComponent, FastTextFieldComponent, FastButtonComponent],
  template: \`
    <fast-design-system-provider themeMode="light" direction="ltr">
      <fast-text-field label="Workspace name" [(value)]="name" />
      <fast-button variant="primary">Create workspace</fast-button>
    </fast-design-system-provider>
  \`,
})
export class AppComponent {
  name = signal("");
}`;

export const CODE_THEMING = `import { createTheme } from "@primecoderin/fast-ui-angular";

// One call re-brands primary fills, tints, focus rings, and chart series at runtime.
export const acmeTheme = createTheme({
  branding: { primary: "#4f46e5", onPrimary: "#ffffff" },
  tokens: { "radius-md": "10px", "font-family": "Inter, sans-serif" },
  light: { surface: "#ffffff" },
  dark: { surface: "#171824" },
});

// Bind [theme]="acmeTheme" (or [branding]="...") and optional CSP [nonce]
// on <fast-design-system-provider> — updates live with zero rebuild.`;

export const CODE_TAILWIND = `/* styles.css — for Angular apps that already run Tailwind CSS 4 */
@import "tailwindcss";
@import "@primecoderin/fast-ui-angular/foundation.css";

/* Scan the installed APF package so Tailwind includes its utilities once. */
@source "../node_modules/@primecoderin/fast-ui-angular";`;

export const CODE_MCP_CLAUDE = `claude mcp add fast-ui-angular -- npx -y @primecoderin/fast-ui-angular-mcp`;

export const CODE_MCP_CURSOR = `{
  "mcpServers": {
    "fast-ui-angular": {
      "command": "npx",
      "args": ["-y", "@primecoderin/fast-ui-angular-mcp"]
    }
  }
}`;

export const CODE_MCP_VSCODE = `{
  "servers": {
    "fast-ui-angular": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@primecoderin/fast-ui-angular-mcp"]
    }
  }
}`;

export const CODE_LLMS_TXT = `# Included directly inside node_modules (zero network needed):
node_modules/@primecoderin/fast-ui-angular/llms.txt
node_modules/@primecoderin/fast-ui-angular/llms-full.txt
node_modules/@primecoderin/fast-ui-angular/docs/components.md`;

export interface ComparisonRow {
  library: string;
  difference: string;
}

export const COMPARISONS: readonly ComparisonRow[] = [
  {
    library: "Angular Material",
    difference:
      "Follows Material Design 3 with SCSS theming and a smaller core widget set. fast-ui-angular ships 166 business components (pickers, charts, TipTap editor, command palette, tour) on Tailwind CSS 4 with runtime multi-tenant branding.",
  },
  {
    library: "PrimeNG",
    difference:
      "Large enterprise suite with its own theme engine and charting peers (Chart.js). fast-ui-angular is Signal-first and zoneless-native, ships pure SVG charts with zero chart peers, and keeps identical tokens across React and Angular.",
  },
  {
    library: "Spartan UI / ng-primitives",
    difference:
      "Copy-paste source ownership similar to shadcn/ui. fast-ui-angular ships as a versioned 6-entry APF npm package with unified design tokens, built-in Reactive Forms twins, and an offline MCP server.",
  },
  {
    library: "Taiga UI",
    difference:
      "Rich Angular library with custom DI and proprietary styling primitives. fast-ui-angular stays close to Angular CDK + Tailwind CSS 4 logical utilities with zero hard-coded strings and 1:1 parity with @primecoderin/fast-ui-react.",
  },
];

export const MCP_TOOLS = [
  { name: "get_overview", desc: "Install, setup, and 6-entry APF guide" },
  { name: "list_exports", desc: "All 166 components, 29 signals, services, directives & types" },
  { name: "get_export", desc: "Selector, import path & full Signal inputs/models/outputs" },
  { name: "list_tokens", desc: "All 161 --fast-* tokens with groups, Tailwind utilities & values" },
  { name: "list_guides / get_guide", desc: "All 22 guides (setup, SSR, theming, forms, signals, testing...)" },
  { name: "search_docs", desc: "Keyword search across components, signals, guides & tokens" },
] as const;
