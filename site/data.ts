import type { TenantBranding } from "@primecoderin/fast-ui-angular";

export const PACKAGE_NAME = "@primecoderin/fast-ui-angular";
export const PACKAGE_VERSION = "1.2.1";
export const GITHUB_URL = "https://github.com/primecoderIN/fast-ui-angular";
export const NPM_URL = `https://www.npmjs.com/package/${PACKAGE_NAME}`;
export const MCP_NPM_URL = `https://www.npmjs.com/package/${PACKAGE_NAME}-mcp`;
export const STORYBOOK_URL = "./storybook/";

export const storyUrl = (docsId: string): string => `${STORYBOOK_URL}?path=/docs/${docsId}`;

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
  guideId: string;
}

export const PACKAGE_ENTRIES: readonly PackageEntryRow[] = [
  {
    importPath: PACKAGE_NAME,
    content: "Root barrel re-exporting all 9 domain entries (148 components, 8 directives, theming & 161 tokens)",
    peers: "@angular/cdk",
    sectionId: "buttons-actions",
    guideId: "guides-getting-started--docs",
  },
  {
    importPath: `${PACKAGE_NAME}/forms`,
    content: "26 typed Form*Field components for Reactive Forms (zero /pickers, date-fns, or /data)",
    peers: "@angular/forms",
    sectionId: "reactive-forms",
    guideId: "guides-forms--docs",
  },
  {
    importPath: `${PACKAGE_NAME}/pickers-forms`,
    content: "4 Date & Time Reactive Forms fields (isolates /pickers and date-fns)",
    peers: "@angular/forms (date-fns included)",
    sectionId: "reactive-forms",
    guideId: "guides-forms--docs",
  },
  {
    importPath: `${PACKAGE_NAME}/qr-code`,
    content: "Isolated SVG QR code component (keeps uqr out of /core and /data)",
    peers: "None",
    sectionId: "data-display",
    guideId: "guides-architecture--docs",
  },
  {
    importPath: `${PACKAGE_NAME}/charts`,
    content: "6 pure SVG charts & Sparkline + sr-only data tables",
    peers: "None",
    sectionId: "charts",
    guideId: "guides-charts--docs",
  },
  {
    importPath: `${PACKAGE_NAME}/editor`,
    content: "Accessible TipTap RichTextEditor with toolbar",
    peers: "@tiptap/*",
    sectionId: "editor",
    guideId: "guides-advanced-components--docs",
  },
  {
    importPath: `${PACKAGE_NAME}/editor-forms`,
    content: "FormRichTextField combining TipTap + Reactive Forms",
    peers: "TipTap + forms",
    sectionId: "editor",
    guideId: "guides-advanced-components--docs",
  },
  {
    importPath: `${PACKAGE_NAME}/signals`,
    content: "29 SSR-safe Angular Signal primitives & directives",
    peers: "None",
    sectionId: "signals",
    guideId: "guides-signals--docs",
  },
  {
    importPath: `${PACKAGE_NAME}/testing`,
    content: "26 Angular CDK ComponentHarness classes for tests",
    peers: "@angular/cdk",
    sectionId: "buttons-actions",
    guideId: "testing--docs",
  },
  {
    importPath: `${PACKAGE_NAME}/core`,
    content:
      "Granular Layer 0 entry (Button, Link, a[fastLink], a[fastButton], router bridge, inlined icons) + /inputs, /pickers, /overlays, /data, /navigation, /ai, /directives",
    peers: "@angular/cdk",
    sectionId: "buttons-actions",
    guideId: "guides-architecture--docs",
  },
  {
    importPath: `${PACKAGE_NAME}/styles.css`,
    content: "All-in-one CSS or per-entry styles/<entry>.css with Inter font & tokens",
    peers: "None",
    sectionId: "buttons-actions",
    guideId: "guides-getting-started--docs",
  },
  {
    importPath: `${PACKAGE_NAME}/foundation.css`,
    content: "Strict token-only Tailwind 4 foundation (or foundation-additive.css for gradual migrations)",
    peers: "Tailwind 4",
    sectionId: "buttons-actions",
    guideId: "guides-theming--docs",
  },
];

export interface CatalogItem {
  name: string;
  docsId: string;
}

export interface CatalogCategory {
  id: string;
  title: string;
  countLabel: string;
  summary: string;
  sectionId: string;
  guideId: string;
  items: readonly CatalogItem[];
}

export const COMPONENT_CATEGORIES: readonly CatalogCategory[] = [
  {
    id: "forms",
    title: "Forms & Inputs",
    countLabel: "Plain + Form* twins",
    summary:
      "Signal-driven & Signal Forms-ready inputs, plus 26 Reactive Forms twins in /forms and 4 date/time twins in /pickers-forms.",
    sectionId: "forms-plain",
    guideId: "guides-forms--docs",
    items: [
      { name: "TextField", docsId: "patterns-form-fields-textfield--docs" },
      { name: "PasswordField", docsId: "patterns-passwordfield--docs" },
      { name: "CurrencyField", docsId: "patterns-currencyfield--docs" },
      { name: "MaskedTextField", docsId: "patterns-maskedtextfield--docs" },
      { name: "SelectField", docsId: "patterns-form-fields-selectfield--docs" },
      { name: "CheckboxGroupField", docsId: "patterns-form-fields-checkboxgroupfield--docs" },
      { name: "CardChoice", docsId: "patterns-cardchoice--docs" },
      { name: "Chip", docsId: "components-chip--docs" },
      { name: "EditableText", docsId: "patterns-editabletext--docs" },
      { name: "Combobox", docsId: "patterns-combobox--docs" },
      { name: "MultiSelect", docsId: "patterns-multiselect--docs" },
      { name: "PhoneField", docsId: "patterns-form-fields-phonefield--docs" },
      { name: "NumberField", docsId: "patterns-numberfield--docs" },
      { name: "ColorPicker", docsId: "patterns-colorpicker--docs" },
      { name: "OtpInput", docsId: "components-otpinput--docs" },
      { name: "FileUpload", docsId: "patterns-fileupload--docs" },
      { name: "MentionsInput", docsId: "patterns-mentionsinput--docs" },
      { name: "Slider", docsId: "components-slider--docs" },
      { name: "Rating", docsId: "components-rating--docs" },
      { name: "TagsInput", docsId: "patterns-tagsinput--docs" },
      { name: "SwitchField", docsId: "patterns-form-fields-switchfield--docs" },
      { name: "FormEnterpriseFields", docsId: "patterns-formenterprisefields--docs" },
    ],
  },
  {
    id: "dates",
    title: "Dates & Time",
    countLabel: "Locale-ready",
    summary: "Keyboard-accessible calendars, range selection, and date-time pickers with custom labels.",
    sectionId: "dates-time",
    guideId: "guides-dates-files-data--docs",
    items: [
      { name: "Calendar", docsId: "patterns-calendar--docs" },
      { name: "DateInput", docsId: "patterns-dateinput--docs" },
      { name: "TimeInput", docsId: "patterns-timeinput--docs" },
      { name: "MonthPicker", docsId: "patterns-monthpicker--docs" },
      { name: "YearPicker", docsId: "patterns-yearpicker--docs" },
      { name: "DateRangePicker", docsId: "patterns-daterangepicker--docs" },
      { name: "DateTimePicker", docsId: "patterns-datetimepicker--docs" },
      { name: "FormDateRangeField", docsId: "patterns-form-fields-formdaterangefield--docs" },
      { name: "FormDateTimeField", docsId: "patterns-form-fields-formdatetimefield--docs" },
    ],
  },
  {
    id: "overlays",
    title: "Overlays & Popups",
    countLabel: "CDK Focus-trapped",
    summary: "Dialogs, drawers, menus, command palettes, and guided tours powered by Angular CDK.",
    sectionId: "overlays-menus",
    guideId: "guides-advanced-components--docs",
    items: [
      { name: "Dialog", docsId: "patterns-dialog--docs" },
      { name: "Drawer", docsId: "patterns-drawer--docs" },
      { name: "Popover", docsId: "components-popover--docs" },
      { name: "HoverPopover", docsId: "components-hoverpopover--docs" },
      { name: "Popconfirm", docsId: "patterns-popconfirm--docs" },
      { name: "Tooltip", docsId: "components-tooltip--docs" },
      { name: "Menu", docsId: "components-menu--docs" },
      { name: "ContextMenu", docsId: "components-contextmenu--docs" },
      { name: "CommandPalette", docsId: "patterns-commandpalette--docs" },
      { name: "Tour", docsId: "patterns-tour--docs" },
    ],
  },
  {
    id: "data",
    title: "Data Display",
    countLabel: "Tables, trees & stats",
    summary: "Sortable, selectable, expandable tables alongside structured cards, stats, and timelines.",
    sectionId: "data-tables",
    guideId: "guides-dates-files-data--docs",
    items: [
      { name: "DataTable", docsId: "patterns-datatable--docs" },
      { name: "TreeTable", docsId: "patterns-treetable--docs" },
      { name: "VirtualList", docsId: "patterns-virtuallist--docs" },
      { name: "ImageLightbox", docsId: "patterns-imagelightbox--docs" },
      { name: "Table", docsId: "components-table--docs" },
      { name: "Card", docsId: "patterns-card--docs" },
      { name: "Stat", docsId: "patterns-stat--docs" },
      { name: "TreeView", docsId: "patterns-treeview--docs" },
      { name: "Timeline", docsId: "patterns-timeline--docs" },
      { name: "DescriptionList", docsId: "patterns-descriptionlist--docs" },
      { name: "List", docsId: "patterns-list--docs" },
      { name: "Avatar", docsId: "components-avatar--docs" },
      { name: "AvatarGroup", docsId: "components-avatargroup--docs" },
      { name: "Image", docsId: "components-image--docs" },
      { name: "AspectRatio", docsId: "components-aspectratio--docs" },
      { name: "Indicator", docsId: "components-indicator--docs" },
      { name: "StatusBadge", docsId: "components-statusbadge--docs" },
      { name: "Skeleton", docsId: "components-skeleton--docs" },
      { name: "Carousel", docsId: "patterns-carousel--docs" },
      { name: "QRCode", docsId: "patterns-qrcode--docs" },
    ],
  },
  {
    id: "layout",
    title: "Layout & Navigation",
    countLabel: "RTL-mirrored",
    summary: "Application framing, collapsible sidebars, resizable split panes, tabs, and steppers.",
    sectionId: "layout-navigation",
    guideId: "guides-layout-and-navigation--docs",
    items: [
      { name: "AppShell", docsId: "patterns-appshell--docs" },
      { name: "SideNav", docsId: "patterns-sidenav--docs" },
      { name: "NavigationMenu", docsId: "patterns-navigationmenu--docs" },
      { name: "Menubar", docsId: "patterns-menubar--docs" },
      { name: "Tabs", docsId: "components-tabs--docs" },
      { name: "Breadcrumbs", docsId: "patterns-breadcrumbs--docs" },
      { name: "Pagination", docsId: "patterns-pagination--docs" },
      { name: "Stepper", docsId: "patterns-stepper--docs" },
      { name: "ResizablePanels", docsId: "patterns-resizablepanels--docs" },
      { name: "Stack", docsId: "components-stack--docs" },
      { name: "Grid", docsId: "components-grid--docs" },
      { name: "Container", docsId: "components-container--docs" },
    ],
  },
  {
    id: "feedback",
    title: "Feedback & Actions",
    countLabel: "Live-region safe",
    summary: "Buttons, segmented controls, live alerts, toasts, loading indicators, and empty states.",
    sectionId: "feedback-display",
    guideId: "guides-accessibility--docs",
    items: [
      { name: "Button", docsId: "components-button--docs" },
      { name: "ButtonGroup", docsId: "components-buttongroup--docs" },
      { name: "SegmentedControl", docsId: "components-segmentedcontrol--docs" },
      { name: "Alert", docsId: "patterns-alert--docs" },
      { name: "Toast", docsId: "components-toast--docs" },
      { name: "EmptyState", docsId: "patterns-emptystate--docs" },
      { name: "Result", docsId: "patterns-result--docs" },
      { name: "NotificationList", docsId: "patterns-notificationlist--docs" },
      { name: "LoadingOverlay", docsId: "patterns-loadingoverlay--docs" },
      { name: "ProgressBar", docsId: "components-progressbar--docs" },
      { name: "ProgressCircle", docsId: "components-progresscircle--docs" },
      { name: "Spinner", docsId: "components-spinner--docs" },
      { name: "Tag", docsId: "components-tag--docs" },
    ],
  },
  {
    id: "charts",
    title: "Pure SVG Charts (/charts)",
    countLabel: "Zero chart peer",
    summary: "Pure SVG visualisations inheriting --fast-chart-* tokens with screen-reader data tables.",
    sectionId: "charts",
    guideId: "guides-charts--docs",
    items: [
      { name: "LineChart", docsId: "patterns-charts-linechart--docs" },
      { name: "AreaChart", docsId: "patterns-charts-areachart--docs" },
      { name: "BarChart", docsId: "patterns-charts-barchart--docs" },
      { name: "DonutChart", docsId: "patterns-charts-donutchart--docs" },
      { name: "GaugeChart", docsId: "patterns-charts-gaugechart--docs" },
      { name: "Sparkline", docsId: "patterns-charts-sparkline--docs" },
    ],
  },
  {
    id: "rich",
    title: "Rich Content & Editor",
    countLabel: "TipTap under /editor",
    summary: "Full rich-text editing isolated to /editor & /editor-forms, plus code snippets and key caps.",
    sectionId: "editor",
    guideId: "guides-advanced-components--docs",
    items: [
      { name: "RichTextEditor", docsId: "patterns-richtexteditor--docs" },
      { name: "FormRichTextField", docsId: "patterns-form-fields-formrichtextfield--docs" },
      { name: "AiChat", docsId: "patterns-aichat--docs" },
      { name: "PromptInput", docsId: "patterns-aichat--docs" },
      { name: "PromptSuggestions", docsId: "patterns-aichat--docs" },
      { name: "EnterpriseAdmin", docsId: "patterns-enterpriseadmin--docs" },
      { name: "UtilityDirectives", docsId: "components-utilitydirectives--docs" },
      { name: "CodeSnippet", docsId: "components-codesnippet--docs" },
      { name: "Kbd", docsId: "components-kbd--docs" },
      { name: "TransferList", docsId: "patterns-transferlist--docs" },
      { name: "Cascader", docsId: "patterns-cascader--docs" },
    ],
  },
  {
    id: "signals",
    title: "Angular Signals (/signals)",
    countLabel: "29 zero-dep utilities",
    summary: "SSR-safe signal primitives for theme, disclosure, debounce, Web Storage, breakpoints, hotkeys & DOM.",
    sectionId: "signals",
    guideId: "guides-signals--docs",
    items: [
      { name: "injectTheme", docsId: "signals-overview--docs" },
      { name: "injectAppToast", docsId: "signals-overview--docs" },
      { name: "createDisclosure", docsId: "signals-overview--docs" },
      { name: "controllableSignal", docsId: "signals-overview--docs" },
      { name: "debouncedSignal", docsId: "signals-overview--docs" },
      { name: "localStorageSignal", docsId: "signals-overview--docs" },
      { name: "createClipboard", docsId: "signals-overview--docs" },
      { name: "breakpointSignal", docsId: "signals-overview--docs" },
      { name: "injectHotkeys", docsId: "signals-overview--docs" },
      { name: "clickOutside", docsId: "signals-overview--docs" },
      { name: "elementSizeSignal", docsId: "signals-overview--docs" },
      { name: "hydratedSignal", docsId: "signals-overview--docs" },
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
      "FastPasswordFieldComponent",
      "FastCurrencyFieldComponent",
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
      "FastColumnComponent",
      "FastTreeTableComponent",
      "FastVirtualListComponent",
      "FastImageLightboxComponent",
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
      "FastAccordionItemComponent",
      "FastCollapsibleComponent",
      "FastTabsComponent",
      "FastTabComponent",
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
    id: "enterprise-ai",
    title: "AI Chat UI, Admin Utilities & Directives",
    shortTitle: "AI, Admin & Directives",
    description:
      "Streaming AI chat bubbles, tool traces, copyable code blocks, reorderable lists, SVG watermarks, affix, back-to-top, and 4 utility directives (fastAutoFocus, fastSensitive, fastHighlight, fastKeyFilter).",
    entryLabel: "main",
    items: [
      "FastMessageBubbleComponent",
      "FastMessageScrollerComponent",
      "FastPromptInputComponent",
      "FastPromptSuggestionsComponent",
      "FastCodeBlockComponent",
      "FastTraceComponent",
      "FastReorderListComponent",
      "FastWatermarkComponent",
      "FastAffixComponent",
      "FastBackToTopComponent",
    ],
  },
  {
    id: "reactive-forms",
    title: "Reactive Forms Fields (/forms & /pickers-forms)",
    shortTitle: "Forms (/forms)",
    description:
      "All 30 typed Form*Field bindings (26 in /forms + 4 date/time pickers in /pickers-forms) connected to a live Angular FormGroup.",
    entryLabel: "/forms + /pickers-forms",
    items: [
      "FastFormTextFieldComponent",
      "FastFormPasswordFieldComponent",
      "FastFormCurrencyFieldComponent",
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
// on <fast-design-system-provider> — updates live with zero rebuild.
// You can also scope any section with data-theme="dark" or data-theme="light".`;

export const CODE_TAILWIND = `/* styles.css — for Angular apps that already run Tailwind CSS 4 */
@import "tailwindcss";
@import "@primecoderin/fast-ui-angular/foundation.css";
/* Or use foundation-additive.css to keep Tailwind's default palette during gradual migration. */

/* Scan the installed APF package so Tailwind includes its utilities once. */
@source "../node_modules/@primecoderin/fast-ui-angular";`;

export const CODE_MCP_CLAUDE = `# One-command config writer (vscode | cursor | claude | codex | all):
npx @primecoderin/fast-ui-angular-mcp init --client claude

# Or via Claude Code CLI:
claude mcp add fast-ui-angular -- npx -y @primecoderin/fast-ui-angular-mcp`;

export const CODE_MCP_CURSOR = `// Run: npx @primecoderin/fast-ui-angular-mcp init --client cursor
// Writes .cursor/mcp.json:
{
  "mcpServers": {
    "fast-ui-angular": {
      "command": "npx",
      "args": ["-y", "@primecoderin/fast-ui-angular-mcp"]
    }
  }
}`;

export const CODE_MCP_VSCODE = `// Run: npx @primecoderin/fast-ui-angular-mcp init --client vscode
// Writes .vscode/mcp.json:
{
  "servers": {
    "fast-ui-angular": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@primecoderin/fast-ui-angular-mcp"]
    }
  }
}`;

export const CODE_LLMS_TXT = `# Included directly inside node_modules (zero network needed):
node_modules/@primecoderin/fast-ui-angular/SKILL.md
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
      "Follows Material Design 3 with SCSS theming and a smaller core widget set. fast-ui-angular ships 186 business components (pickers, charts, TipTap editor, AI chat, command palette, tour) on Tailwind CSS 4 with runtime multi-tenant branding.",
  },
  {
    library: "PrimeNG",
    difference:
      "Large enterprise suite with its own theme engine and charting peers (Chart.js). fast-ui-angular is Signal-first and zoneless-native, ships pure SVG charts with zero chart peers, and keeps identical tokens across React and Angular.",
  },
  {
    library: "Spartan UI / ng-primitives",
    difference:
      "Copy-paste source ownership similar to shadcn/ui. fast-ui-angular ships as a versioned 16-sub-entry APF npm package with unified design tokens, built-in Reactive Forms twins, and an offline MCP server.",
  },
  {
    library: "Taiga UI",
    difference:
      "Rich Angular library with custom DI and proprietary styling primitives. fast-ui-angular stays close to Angular CDK + Tailwind CSS 4 logical utilities with zero hard-coded strings and 1:1 parity with @primecoderin/fast-ui-react.",
  },
];

export const MCP_TOOLS = [
  { name: "get_overview", desc: "Install, setup, and 16 granular APF sub-entry guide" },
  { name: "list_exports", desc: "All 186 components, 29 signals, 10 directives, 26 harnesses & types" },
  { name: "get_export", desc: "Sub-entry import, selector, Signal inputs/models/outputs & slots" },
  { name: "get_example", desc: "Real Storybook-backed usage examples for all 186 components" },
  { name: "validate_usage", desc: "Static Angular <fast-*> template audit for selectors & bindings" },
  { name: "list_tokens", desc: "All 161 --fast-* tokens with groups, Tailwind utilities & values" },
  { name: "list_guides / get_guide", desc: "All 22 guides + 4 workflow prompts & 200+ resources" },
  { name: "search_docs", desc: "Keyword search across components, signals, guides & tokens" },
] as const;
