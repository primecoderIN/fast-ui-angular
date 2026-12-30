// Type-accurate fixture & test-value synthesizer for 100% component & 100% API member Playwright E2E coverage.
// Special browser objects (FormControl, File, Map, TemplateRef, Locale, Theme, functions, icons) use
// `{ __e2eSpecial }` tokens resolved inside `e2e-harness/fixtures.ts`.

const TONES = ["neutral", "info", "success", "warning", "error", "pending", "reserved"];

/** Named TypeScript union / enum expansions matching exported library types. */
export const NAMED_UNIONS = {
  ToneName: TONES,
  AlertTone: ["info", "success", "warning", "error", "neutral", "danger", "destructive"],
  StatusTone: [...TONES, "danger", "destructive"],
  IconTileTone: ["brand", ...TONES],
  IndicatorTone: ["primary", "brand", "success", "warning", "error", "neutral", "info"],
  IndicatorPosition: ["top-end", "top-start", "bottom-end", "bottom-start"],
  ButtonVariant: ["primary", "secondary", "subtle", "outline", "ghost", "destructive", "danger", "link", "icon"],
  ButtonSize: ["small", "medium", "large"],
  FieldSize: ["small", "medium", "large"],
  FieldOrientation: ["vertical", "horizontal"],
  AvatarSize: ["small", "medium", "large", "xlarge"],
  CardVariant: ["default", "subtle", "outlined", "elevated"],
  CardPadding: ["none", "small", "medium", "large"],
  DrawerSide: ["end", "start", "top", "bottom"],
  DrawerPadding: ["none", "medium", "default", "large"],
  ImageFit: ["cover", "contain", "fill", "none"],
  ImageRadius: ["none", "small", "medium", "large", "full"],
  LayoutElement: ["div", "section", "nav", "main", "header", "footer", "ul", "ol"],
  MessageRole: ["user", "assistant", "system"],
  OverlayAlign: ["start", "center", "end"],
  OverlaySide: ["top", "bottom", "left", "right", "inline-start", "inline-end"],
  OverlayPlacement: ["bottom-start", "bottom-center", "bottom-end", "top-start", "top-center", "top-end"],
  PickerKind: ["date", "datetime", "time"],
  PopconfirmTone: ["primary", "destructive", "danger", "error"],
  ProgressCircleSize: ["small", "medium", "large"],
  ProgressTone: ["brand", "primary", "success", "warning", "error"],
  ResultStatus: ["success", "error", "warning", "info", "empty"],
  StatGroupVariant: ["cards", "divided", "strip"],
  StatSentiment: ["positive", "negative", "neutral"],
  StatTrend: ["up", "down", "flat"],
  TextDirection: ["ltr", "rtl"],
  TextStyleName: [
    "display",
    "h1",
    "h2",
    "h3",
    "h4",
    "body-lg",
    "body",
    "body-sm",
    "caption",
    "tiny",
    "micro",
    "figure",
  ],
  ThemePreference: ["light", "dark", "system"],
  TimeHourCycle: ["24h", "12h", "24", "12"],
  TypographyTone: [
    "default",
    "body",
    "secondary",
    "tertiary",
    "disabled",
    "primary",
    "success",
    "warning",
    "error",
    "info",
  ],
  UiDensity: ["compact", "comfortable", "spacious"],
  DateOrder: ["dmy", "mdy", "ymd"],
};

const special = (name, arg) => (arg === undefined ? { __e2eSpecial: name } : { __e2eSpecial: name, arg });

/** Extracts all literal values from a union type expression like `"small" | "medium" | 1 | 2`. */
export function extractUnionValues(typeStr) {
  const clean = typeStr.replace(/\s+/g, " ").trim();
  if (NAMED_UNIONS[clean]) return [...NAMED_UNIONS[clean]];
  if (!clean.includes("|")) return null;

  // Skip function, Record, generic, or icon node unions.
  if (
    clean.includes("=>") ||
    clean.includes("Record<") ||
    clean.includes("FastIconNode") ||
    clean.includes("AbstractControl")
  ) {
    return null;
  }

  const parts = clean.split("|").map((p) => p.trim());
  const values = [];
  for (const part of parts) {
    if (part === "undefined") continue;
    if (part === "null") {
      values.push(null);
    } else if (/^"[^"]*"$/.test(part) || /^'[^']*'$/.test(part)) {
      values.push(part.slice(1, -1));
    } else if (/^-?\d+(\.\d+)?$/.test(part)) {
      values.push(Number(part));
    } else if (NAMED_UNIONS[part]) {
      values.push(...NAMED_UNIONS[part]);
    } else {
      return null;
    }
  }
  return values.length > 1 ? [...new Set(values)] : null;
}

/** Realistic base inputs + projected slot HTML per component so every component renders richly on mount. */
export const COMPONENT_BASE_FIXTURES = {
  FastAccordionComponent: {
    inputs: {
      items: [
        { id: "acc-1", title: "First section", content: "First body content" },
        { id: "acc-2", title: "Second section", content: "Second body content" },
      ],
      value: ["acc-1"],
    },
  },
  FastAccordionItemComponent: { inputs: { id: "item-1", title: "Item title" } },
  FastAffixComponent: { inputs: { offsetTop: 12 }, slotHtml: "<div>Affixed bar</div>" },
  FastAlertComponent: {
    inputs: { title: "Alert title", description: "Alert details", actionLabel: "Retry", dismissible: true },
  },
  FastAppShellComponent: {
    inputs: { sidebarOpen: false },
    slots: {
      "[slot=header]": "<span>Header</span>",
      "[slot=sidenav],[slot=sidebar]": "<nav>Sidebar</nav>",
      "[slot=sidenav-mobile]": "<nav>Mobile Nav</nav>",
      default: "<p>Main content</p>",
    },
  },
  FastAppToasterComponent: { inputs: {} },
  FastAreaChartComponent: {
    inputs: {
      xKey: "month",
      title: "Area Chart",
      data: [
        { month: "Jan", a: 10, b: 20 },
        { month: "Feb", a: 25, b: 15 },
        { month: "Mar", a: 18, b: 30 },
      ],
      series: [
        { key: "a", label: "Series A" },
        { key: "b", label: "Series B" },
      ],
    },
  },
  FastAspectRatioComponent: { inputs: { ratio: 16 / 9 }, slotHtml: "<div>16:9 box</div>" },
  FastAutocompleteComponent: {
    inputs: { suggestions: ["Angular", "TypeScript", "Tailwind"], value: "", placeholder: "Type..." },
  },
  FastAvatarComponent: { inputs: { name: "Ada Lovelace" } },
  FastAvatarGroupComponent: {
    inputs: {
      items: [{ name: "Ada Lovelace" }, { name: "Alan Turing" }, { name: "Grace Hopper" }, { name: "Linus Torvalds" }],
      max: 2,
    },
  },
  FastBackToTopComponent: { inputs: { alwaysVisible: true, position: "static", showLabel: true } },
  FastBarChartComponent: {
    inputs: {
      xKey: "month",
      title: "Bar Chart",
      data: [
        { month: "Q1", a: 12, b: 24 },
        { month: "Q2", a: 32, b: 18 },
      ],
      series: [
        { key: "a", label: "Rev" },
        { key: "b", label: "Cost" },
      ],
    },
  },
  FastBreadcrumbsComponent: {
    inputs: {
      items: [{ label: "Home", href: "#home" }, { label: "Docs", href: "#docs" }, { label: "Current" }],
    },
  },
  FastButtonComponent: { inputs: { variant: "primary" }, slotHtml: "Click Me" },
  FastButtonGroupComponent: {
    inputs: {},
    slotHtml: "<button type='button'>One</button><button type='button'>Two</button>",
  },
  FastCalendarComponent: { inputs: { value: "2026-06-15", defaultMonth: "2026-06" } },
  FastCardChoiceComponent: {
    inputs: {
      options: [
        { value: "free", label: "Free", description: "Starter tier" },
        { value: "pro", label: "Pro", description: "Business tier" },
      ],
      value: "free",
    },
  },
  FastCardComponent: { inputs: { interactive: true }, slotHtml: "<span>Card Body</span>" },
  FastCarouselComponent: {
    inputs: {
      slides: ["Slide 1", "Slide 2", "Slide 3"],
      slideTemplate: special("template"),
      totalSlides: 3,
    },
  },
  FastCascaderComponent: {
    inputs: {
      options: [
        {
          value: "us",
          label: "United States",
          children: [
            { value: "ny", label: "New York" },
            { value: "sf", label: "San Francisco" },
          ],
        },
        { value: "de", label: "Germany", children: [{ value: "ber", label: "Berlin" }] },
      ],
      value: [],
    },
  },
  FastCheckboxBoxComponent: { inputs: { interactive: true, "aria-label": "Select item", checked: false } },
  FastCheckboxFieldComponent: { inputs: { label: "Accept terms", checked: false } },
  FastCheckboxGroupFieldComponent: {
    inputs: {
      label: "Channels",
      options: [
        { value: "email", label: "Email" },
        { value: "sms", label: "SMS" },
      ],
      value: ["email"],
    },
  },
  FastChipComponent: { inputs: { removable: true, checked: false }, slotHtml: "Filter Chip" },
  FastChipGroupComponent: {
    inputs: {
      items: [
        { value: "a", label: "Alpha" },
        { value: "b", label: "Beta" },
      ],
      value: ["a"],
    },
  },
  FastCodeBlockComponent: { inputs: { code: "const x = 1;\nconst y = 2;", language: "ts", filename: "demo.ts" } },
  FastCodeSnippetComponent: { inputs: { code: "npm i @primecoderin/fast-ui-angular", language: "bash" } },
  FastCollapsibleComponent: { inputs: { triggerLabel: "More details", open: true }, slotHtml: "<p>Expanded info</p>" },
  FastColorPickerComponent: { inputs: { value: "#00c5c1" } },
  FastColumnComponent: { inputs: { key: "name", header: "Name" } },
  FastComboboxComponent: {
    inputs: {
      options: [
        { value: "ng", label: "Angular" },
        { value: "ts", label: "TypeScript" },
      ],
      value: "",
    },
  },
  FastCommandPaletteComponent: {
    inputs: {
      open: false,
      groups: [
        {
          id: "g1",
          label: "Actions",
          items: [{ id: "cmd1", label: "Create Project", shortcut: "C", onSelect: special("fn:void") }],
        },
      ],
    },
  },
  FastContainerComponent: { inputs: {}, slotHtml: "<p>Contained</p>" },
  FastContextMenuComponent: {
    inputs: {},
    slots: {
      default: "<div style='height:48px'>Right click me</div>",
      "[slot=menu]": "<button role='menuitem'>Action</button>",
    },
  },
  FastCurrencyFieldComponent: { inputs: { label: "Amount", value: 100, currency: "USD", locale: "en-US" } },
  FastDataTableComponent: {
    inputs: {
      columns: [
        { key: "name", header: "Name", sortable: true, filterable: true },
        { key: "score", header: "Score", sortable: true, align: "end" },
      ],
      rows: [
        { id: "1", name: "Alpha", score: 10 },
        { id: "2", name: "Beta", score: -5 },
      ],
      rowClickable: true,
      selectable: true,
      expandable: true,
      filterable: true,
      columnToggleable: true,
      exportable: true,
    },
  },
  FastDateInputComponent: { inputs: { value: "2026-06-15" } },
  FastDateRangePickerComponent: { inputs: { value: { start: "2026-06-10", end: "2026-06-15" } } },
  FastDateTimePickerComponent: { inputs: { value: "2026-06-15T10:30", mode: "datetime" } },
  FastDescriptionListComponent: {
    inputs: {
      items: [
        { term: "Framework", description: "Angular 22" },
        { term: "Styling", description: "Tailwind CSS 4" },
      ],
    },
  },
  FastDesignSystemProviderComponent: { inputs: {}, slotHtml: "<span>Scoped app</span>" },
  FastDialogComponent: {
    inputs: { title: "Dialog Title", description: "Dialog description", open: false },
    slots: { default: "<p>Body text</p>", "[slot=actions]": "<button type='button'>OK</button>" },
  },
  FastDonutChartComponent: {
    inputs: {
      title: "Donut",
      data: [
        { id: "s1", label: "Core", value: 60 },
        { id: "s2", label: "Forms", value: 40 },
      ],
    },
  },
  FastDrawerComponent: {
    inputs: { title: "Drawer Title", description: "Drawer desc", open: false, resizable: true },
    slots: { default: "<p>Drawer content</p>", "[slot=actions]": "<button type='button'>Save</button>" },
  },
  FastEditableTextComponent: { inputs: { value: "Editable Title" } },
  FastEmptyStateComponent: { inputs: { title: "No items", description: "Create one to begin." } },
  FastFieldFrameComponent: { inputs: { label: "Field label", hint: "Helpful hint" }, slotHtml: "<input />" },
  FastFileUploadComponent: { inputs: { accept: ".txt,.png", maxSizeBytes: 500000, maxFiles: 3 } },
  FastFloatingActionButtonComponent: {
    inputs: { icon: special("icon"), label: "Create", position: "static" },
  },
  FastFormAutocompleteFieldComponent: {
    inputs: { label: "City", suggestions: ["London", "Berlin"], control: special("formControl", "London") },
  },
  FastFormCardChoiceFieldComponent: {
    inputs: {
      label: "Plan",
      options: [
        { value: "basic", label: "Basic" },
        { value: "pro", label: "Pro" },
      ],
      control: special("formControl", "basic"),
    },
  },
  FastFormCascaderFieldComponent: {
    inputs: {
      label: "Region",
      options: [{ value: "us", label: "US", children: [{ value: "ny", label: "NY" }] }],
      control: special("formControl", []),
    },
  },
  FastFormCheckboxFieldComponent: { inputs: { label: "Agree", control: special("formControl", false) } },
  FastFormCheckboxGroupFieldComponent: {
    inputs: {
      label: "Options",
      options: [
        { value: "a", label: "A" },
        { value: "b", label: "B" },
      ],
      control: special("formControl", ["a"]),
    },
  },
  FastFormChipGroupFieldComponent: {
    inputs: {
      label: "Tags",
      items: [
        { value: "x", label: "X" },
        { value: "y", label: "Y" },
      ],
      control: special("formControl", ["x"]),
    },
  },
  FastFormColorFieldComponent: { inputs: { label: "Color", control: special("formControl", "#00c5c1") } },
  FastFormComboboxFieldComponent: {
    inputs: {
      label: "Framework",
      options: [{ value: "ng", label: "Angular" }],
      control: special("formControl", "ng"),
    },
  },
  FastFormCurrencyFieldComponent: { inputs: { label: "Budget", control: special("formControl", 250) } },
  FastFormDateInputFieldComponent: { inputs: { label: "Birth date", control: special("formControl", "2026-06-15") } },
  FastFormDateRangeFieldComponent: {
    inputs: { label: "Range", control: special("formControl", { start: "2026-06-10", end: "2026-06-15" }) },
  },
  FastFormDateTimeFieldComponent: {
    inputs: { label: "Schedule", control: special("formControl", "2026-06-15T10:00") },
  },
  FastFormFileUploadFieldComponent: { inputs: { label: "Attachments", control: special("formControl", []) } },
  FastFormMaskedFieldComponent: { inputs: { label: "Code", mask: "99-99", control: special("formControl", "12-34") } },
  FastFormMentionsFieldComponent: {
    inputs: {
      label: "Note",
      suggestions: [{ id: "u1", label: "Maya" }],
      control: special("formControl", "Hi"),
    },
  },
  FastFormMultiSelectFieldComponent: {
    inputs: {
      label: "Skills",
      options: [
        { value: "ts", label: "TS" },
        { value: "css", label: "CSS" },
      ],
      control: special("formControl", ["ts"]),
    },
  },
  FastFormNumberFieldComponent: { inputs: { label: "Count", control: special("formControl", 5) } },
  FastFormPasswordFieldComponent: { inputs: { label: "Password", control: special("formControl", "Secret123!") } },
  FastFormPhoneFieldComponent: { inputs: { label: "Phone", control: special("formControl", "+15551234") } },
  FastFormRadioGroupFieldComponent: {
    inputs: {
      label: "Billing",
      options: [
        { value: "m", label: "Monthly" },
        { value: "y", label: "Yearly" },
      ],
      control: special("formControl", "m"),
    },
  },
  FastFormRatingFieldComponent: { inputs: { label: "Rating", control: special("formControl", 4) } },
  FastFormRichTextFieldComponent: { inputs: { label: "Notes", control: special("formControl", "<p>Hello</p>") } },
  FastFormSelectFieldComponent: {
    inputs: {
      label: "Role",
      options: [
        { value: "admin", label: "Admin" },
        { value: "user", label: "User" },
      ],
      control: special("formControl", "admin"),
    },
  },
  FastFormSliderFieldComponent: { inputs: { label: "Volume", control: special("formControl", 50) } },
  FastFormSwitchFieldComponent: { inputs: { label: "Enabled", control: special("formControl", true) } },
  FastFormTagsInputFieldComponent: { inputs: { label: "Keywords", control: special("formControl", ["angular"]) } },
  FastFormTextAreaFieldComponent: { inputs: { label: "Summary", control: special("formControl", "Hello world") } },
  FastFormTextFieldComponent: { inputs: { label: "Name", control: special("formControl", "Ada") } },
  FastFormTimeInputFieldComponent: { inputs: { label: "Alarm", control: special("formControl", "09:30") } },
  FastFormTransferListFieldComponent: {
    inputs: {
      label: "Permissions",
      items: [
        { id: "r", label: "Read" },
        { id: "w", label: "Write" },
      ],
      control: special("formControl", ["r"]),
    },
  },
  FastFormTreeSelectFieldComponent: {
    inputs: {
      label: "Dept",
      options: [{ value: "eng", label: "Engineering", children: [{ value: "ui", label: "UI" }] }],
      control: special("formControl", "ui"),
    },
  },
  FastGaugeChartComponent: { inputs: { value: 75, min: 0, max: 100, label: "Health" } },
  FastGridComponent: { inputs: { columns: 2 }, slotHtml: "<div>A</div><div>B</div>" },
  FastHoverPopoverComponent: {
    inputs: { openDelayMs: 0, closeDelayMs: 0 },
    slots: { "[slot=trigger]": "<button type='button'>Hover</button>", default: "<div>Hover body</div>" },
  },
  FastIconComponent: { inputs: { icon: special("icon"), "aria-label": "Check icon" } },
  FastIconTileComponent: { inputs: { icon: special("icon") } },
  FastImageComponent: {
    inputs: {
      src: "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64'%3E%3Crect width='64' height='64' fill='%2300c5c1'/%3E%3C/svg%3E",
      alt: "Sample image",
    },
  },
  FastImageLightboxComponent: {
    inputs: {
      open: false,
      images: [
        {
          src: "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='120'%3E%3Crect width='200' height='120' fill='%23101d27'/%3E%3C/svg%3E",
          alt: "Photo 1",
          caption: "Caption 1",
        },
      ],
    },
  },
  FastIndicatorComponent: { inputs: { count: 3 }, slotHtml: "<span>Inbox</span>" },
  FastInlineErrorComponent: { inputs: { message: "Something went wrong", retryLabel: "Try again" } },
  FastKbdComponent: { inputs: { keys: ["Ctrl", "K"] } },
  FastLineChartComponent: {
    inputs: {
      xKey: "month",
      title: "Line Chart",
      data: [
        { month: "Jan", a: 10 },
        { month: "Feb", a: 25 },
      ],
      series: [{ key: "a", label: "Metric" }],
    },
  },
  FastLinkComponent: { inputs: { href: "#demo" }, slotHtml: "Demo Link" },
  FastListComponent: {
    inputs: {
      items: [
        { id: "l1", primary: "First item", secondary: "Detail 1" },
        { id: "l2", primary: "Second item", secondary: "Detail 2" },
      ],
      selection: "single",
    },
  },
  FastLoadingOverlayComponent: { inputs: { loading: true, label: "Loading..." }, slotHtml: "<div>Content</div>" },
  FastMaskedTextFieldComponent: { inputs: { label: "Date mask", mask: "99-99", value: "" } },
  FastMentionsInputComponent: {
    inputs: {
      suggestions: [
        { id: "u1", label: "Maya", description: "Lead" },
        { id: "u2", label: "Liam", description: "Eng" },
      ],
      value: "",
    },
  },
  FastMenuCheckboxItemComponent: { inputs: { checked: false }, slotHtml: "Toggle Item" },
  FastMenuComponent: {
    inputs: {},
    slots: {
      "[slot=trigger]": "<button type='button'>Menu</button>",
      default: "<button role='menuitem'>Item</button>",
    },
  },
  FastMenuGroupComponent: { inputs: { label: "Group" }, slotHtml: "<button role='menuitem'>Item</button>" },
  FastMenuItemComponent: { inputs: {}, slotHtml: "Menu Item" },
  FastMenuLinkItemComponent: { inputs: { href: "#menu-link" }, slotHtml: "Menu Link" },
  FastMenuRadioGroupComponent: { inputs: { value: "a" }, slotHtml: "<button role='menuitemradio'>A</button>" },
  FastMenuRadioItemComponent: { inputs: { value: "a" }, slotHtml: "Radio A" },
  FastMenuSeparatorComponent: { inputs: {} },
  FastMenuSubmenuComponent: { inputs: { label: "More" }, slotHtml: "<button role='menuitem'>Sub Item</button>" },
  FastMenubarComponent: { inputs: {}, slotHtml: "<button role='menuitem'>File</button>" },
  FastMenubarMenuComponent: { inputs: { label: "File" }, slotHtml: "<button role='menuitem'>New</button>" },
  FastMessageBubbleComponent: {
    inputs: { role: "assistant", author: "Assistant", timestamp: "12:00", avatarText: "AI" },
    slots: { default: "<p>Hello there!</p>", "[slot=actions]": "<button type='button'>Copy</button>" },
  },
  FastMessageScrollerComponent: {
    inputs: { height: 180 },
    slotHtml: "<div style='height:400px'>Long chat log</div>",
  },
  FastMonthPickerComponent: { inputs: { value: "2026-06" } },
  FastMultiSelectComponent: {
    inputs: {
      options: [
        { value: "ts", label: "TypeScript" },
        { value: "ng", label: "Angular" },
      ],
      value: ["ts"],
    },
  },
  FastNavigationMenuComponent: {
    inputs: {
      items: [
        { id: "home", label: "Home", href: "#home" },
        {
          id: "docs",
          label: "Docs",
          links: [{ id: "g1", label: "Guide", description: "Intro", href: "#guide" }],
        },
      ],
    },
  },
  FastNotificationListComponent: {
    inputs: {
      items: [
        {
          id: "n1",
          title: "Deploy finished",
          description: "Build #42",
          unread: true,
          tone: "success",
          action: { label: "View", onClick: special("fn:void") },
        },
        { id: "n2", title: "Review needed", description: "PR #12", unread: false, tone: "info" },
      ],
    },
  },
  FastNumberFieldComponent: { inputs: { value: 10, min: 0, max: 100, step: 1 } },
  FastOtpInputComponent: { inputs: { length: 4, value: "" } },
  FastPaginationComponent: { inputs: { page: 2, totalItems: 100, pageSize: 20, pageSizeOptions: [10, 20, 50] } },
  FastPasswordFieldComponent: {
    inputs: { label: "Password", value: "Test1234!", showStrength: true, showRules: true },
  },
  FastPhoneFieldComponent: { inputs: { label: "Phone", value: "+15550100" } },
  FastPopconfirmComponent: {
    inputs: { title: "Delete?", confirmLabel: "Confirm", cancelLabel: "Cancel", open: false },
    slots: { "[slot=trigger]": "<button type='button'>Delete</button>" },
  },
  FastPopoverComponent: {
    inputs: { open: false },
    slots: { "[slot=trigger]": "<button type='button'>Popover</button>", default: "<div>Popover body</div>" },
  },
  FastProgressBarComponent: { inputs: { value: 55, showLabel: true, "aria-label": "Upload" } },
  FastProgressCircleComponent: { inputs: { value: 70, showLabel: true, "aria-label": "Completion" } },
  FastPromptInputComponent: { inputs: { value: "Hello AI", streaming: false } },
  FastPromptSuggestionsComponent: {
    inputs: {
      items: [
        { id: "p1", label: "Summarize docs", description: "Quick overview" },
        { id: "p2", label: "Write tests", description: "Unit & E2E" },
      ],
    },
  },
  FastQrCodeComponent: { inputs: { value: "https://example.com", size: 120 } },
  FastRadioGroupFieldComponent: {
    inputs: {
      label: "Plan",
      options: [
        { value: "a", label: "Alpha" },
        { value: "b", label: "Beta" },
      ],
      value: "a",
    },
  },
  FastRatingComponent: { inputs: { value: 3, max: 5 } },
  FastReorderListComponent: {
    inputs: {
      items: [
        { id: "r1", label: "First" },
        { id: "r2", label: "Second" },
        { id: "r3", label: "Third" },
      ],
    },
  },
  FastResizablePanelsComponent: {
    inputs: {
      panels: [
        { id: "left", defaultSize: 40, minSize: 20, maxSize: 80, content: "Left pane" },
        { id: "right", defaultSize: 60, minSize: 20, maxSize: 80, content: "Right pane" },
      ],
    },
  },
  FastResultComponent: { inputs: { status: "success", title: "All done", description: "Everything succeeded" } },
  FastRichTextEditorComponent: { inputs: { value: "<p>Initial text</p>", "aria-label": "Rich editor" } },
  FastScrollAreaComponent: { inputs: { maxHeight: "100px" }, slotHtml: "<div style='height:240px'>Scroll me</div>" },
  FastSearchInputComponent: { inputs: { value: "angular", placeholder: "Search..." } },
  FastSegmentedControlComponent: {
    inputs: {
      items: [
        { value: "day", label: "Day" },
        { value: "week", label: "Week" },
      ],
      value: "day",
    },
  },
  FastSelectFieldComponent: {
    inputs: {
      label: "Country",
      options: [
        { value: "us", label: "United States" },
        { value: "in", label: "India" },
      ],
      value: "us",
      clearable: true,
    },
  },
  FastSeparatorComponent: { inputs: { label: "OR" } },
  FastSideNavComponent: {
    inputs: {
      sections: [
        {
          id: "s1",
          label: "Main",
          items: [
            { id: "home", label: "Home", icon: special("icon") },
            { id: "team", label: "Team", icon: special("icon"), children: [{ id: "members", label: "Members" }] },
          ],
        },
      ],
      activeId: "home",
    },
  },
  FastSkeletonCardComponent: { inputs: {} },
  FastSkeletonItemComponent: { inputs: { width: "120px", height: "16px" } },
  FastSkeletonTableComponent: { inputs: { rows: 3, columns: 3 } },
  FastSkeletonTextComponent: { inputs: { lines: 3 } },
  FastSliderComponent: { inputs: { value: 40, min: 0, max: 100, showValue: true } },
  FastSparklineComponent: { inputs: { values: [10, 20, 15, 30, 25], width: 120, height: 32 } },
  FastSpinnerComponent: { inputs: { label: "Loading" } },
  FastSplitButtonComponent: {
    inputs: {
      label: "Save",
      items: [
        { id: "draft", label: "Save draft" },
        { id: "pub", label: "Publish" },
      ],
    },
  },
  FastStackComponent: { inputs: { gap: 2 }, slotHtml: "<span>One</span><span>Two</span>" },
  FastStatComponent: { inputs: { label: "Revenue", value: "$42k", delta: "+8%", trend: "up" } },
  FastStatGroupComponent: { inputs: { columns: 2 }, slotHtml: "<div>Stat 1</div><div>Stat 2</div>" },
  FastStateIconComponent: { inputs: { tone: "success" } },
  FastStatusBadgeComponent: { inputs: { label: "Active", tone: "success" } },
  FastStepperComponent: {
    inputs: {
      steps: [
        { id: "s1", label: "Step 1" },
        { id: "s2", label: "Step 2" },
        { id: "s3", label: "Step 3" },
      ],
      activeStep: 1,
      clickable: true,
    },
  },
  FastSwitchFieldComponent: { inputs: { label: "Dark mode", checked: false } },
  FastTabComponent: { inputs: { id: "tab-1", label: "Tab 1" } },
  FastTableBodyComponent: { inputs: {}, slotHtml: "<tr><td>Cell</td></tr>" },
  FastTableCaptionComponent: { inputs: {}, slotHtml: "Caption text" },
  FastTableCellComponent: { inputs: {}, slotHtml: "Cell data" },
  FastTableComponent: { inputs: { "aria-label": "Demo table" }, slotHtml: "<tbody><tr><td>Row</td></tr></tbody>" },
  FastTableFooterComponent: { inputs: {}, slotHtml: "<tr><td>Total</td></tr>" },
  FastTableHeadComponent: { inputs: {}, slotHtml: "<tr><th>Header</th></tr>" },
  FastTableHeaderCellComponent: { inputs: {}, slotHtml: "Column" },
  FastTableRowComponent: { inputs: {}, slotHtml: "<td>Row cell</td>" },
  FastTabsComponent: {
    inputs: {
      items: [
        { id: "t1", label: "Overview", content: "Overview content" },
        { id: "t2", label: "Details", content: "Details content" },
      ],
      value: "t1",
    },
  },
  FastTagComponent: { inputs: { removable: true }, slotHtml: "Tag Label" },
  FastTagGroupComponent: {
    inputs: {
      items: [
        { id: "tg1", label: "Angular" },
        { id: "tg2", label: "Signals" },
      ],
      removable: true,
      labels: { clearAll: "Clear all" },
    },
  },
  FastTagsInputComponent: { inputs: { value: ["angular", "cdk"] } },
  FastTextAreaFieldComponent: { inputs: { label: "Description", value: "Some text", maxLength: 100, showCount: true } },
  FastTextFieldComponent: { inputs: { label: "Username", value: "ada", placeholder: "Enter username" } },
  FastTimeInputComponent: { inputs: { value: "10:30" } },
  FastTimelineComponent: {
    inputs: {
      events: [
        { id: "e1", title: "Created", time: "10:00", tone: "info" },
        { id: "e2", title: "Completed", time: "11:00", tone: "success" },
      ],
    },
  },
  FastToggleButtonComponent: { inputs: { pressed: false }, slotHtml: "Bold" },
  FastToggleGroupComponent: {
    inputs: {
      items: [
        { value: "b", label: "Bold" },
        { value: "i", label: "Italic" },
      ],
      value: ["b"],
    },
  },
  FastToolbarButtonComponent: { inputs: {}, slotHtml: "Action" },
  FastToolbarComponent: { inputs: { "aria-label": "Tools" }, slotHtml: "<button type='button'>Cut</button>" },
  FastToolbarSeparatorComponent: { inputs: {} },
  FastTooltipComponent: {
    inputs: { content: "Tooltip copy", delayMs: 0 },
    slotHtml: "<button type='button'>Hover</button>",
  },
  FastTourComponent: {
    inputs: {
      open: false,
      steps: [
        { id: "st1", title: "Welcome", description: "Step 1 description", targetSelector: "#e2e-stage" },
        { id: "st2", title: "Done", description: "Step 2 description", targetSelector: "#e2e-stage" },
      ],
    },
  },
  FastTraceComponent: {
    inputs: {
      title: "Agent trace",
      steps: [
        { id: "tr1", title: "Read files", status: "success", duration: "120ms" },
        { id: "tr2", title: "Run tests", status: "running" },
      ],
    },
  },
  FastTransferListComponent: {
    inputs: {
      items: [
        { id: "tf1", label: "Alpha" },
        { id: "tf2", label: "Beta" },
      ],
      value: ["tf1"],
      searchable: true,
    },
  },
  FastTreeSelectComponent: {
    inputs: {
      options: [
        { value: "eng", label: "Engineering", children: [{ value: "fe", label: "Frontend" }] },
        { value: "des", label: "Design" },
      ],
      value: "",
    },
  },
  FastTreeTableComponent: {
    inputs: {
      columns: [
        { key: "name", header: "Team" },
        { key: "size", header: "Size" },
      ],
      nodes: [
        {
          id: "n1",
          data: { name: "Platform", size: 12 },
          children: [{ id: "n1a", data: { name: "UI", size: 5 } }],
        },
      ],
      expandedIds: ["n1"],
      selectable: true,
    },
  },
  FastTreeViewComponent: {
    inputs: {
      items: [
        { id: "root", label: "src", children: [{ id: "leaf", label: "index.ts" }] },
        { id: "readme", label: "README.md" },
      ],
      expandedIds: ["root"],
    },
  },
  FastTypographyComponent: { inputs: { variant: "body" }, slotHtml: "Typography sample" },
  FastVirtualListComponent: {
    inputs: {
      items: ["Item 1", "Item 2", "Item 3", "Item 4"],
      itemHeight: 36,
      height: 140,
    },
  },
  FastWatermarkComponent: { inputs: { text: "CONFIDENTIAL" }, slotHtml: "<div style='height:80px'>Secret</div>" },
  FastYearPickerComponent: { inputs: { value: "2026" } },
};

/** Synthesizes a valid non-default test value (or alternate value) for ANY catalog member type. */
export function synthesizeMemberValue(compName, member) {
  const { name, type } = member;
  const t = type.replace(/\s+/g, " ").trim();

  // Check component base fixture first for complex arrays / models.
  const base = COMPONENT_BASE_FIXTURES[compName]?.inputs;
  if (base && name in base && member.kind !== "model") {
    return base[name];
  }

  // Slot classes partial maps: extract all quoted keys!
  if (t.startsWith("Partial<Record<")) {
    const keys = [...t.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
    const obj = {};
    for (const k of keys) obj[k] = `e2e-slot-${k}`;
    return obj;
  }

  if (t === "boolean") return true;
  if (t === "string") {
    if (name === "className" || name.endsWith("ClassName")) return "e2e-probe-cls";
    if (name === "aria-label") return "E2E Accessible Name";
    if (name === "aria-labelledby" || name === "aria-describedby" || name.endsWith("Id")) return "e2e-ref-id";
    if (name === "href" || name === "src" || name === "avatarSrc" || name === "fallbackSrc") return "#e2e-safe";
    if (name === "color" || name === "foreground" || name === "background") return "#4f46e5";
    if (name === "currency") return "EUR";
    if (name === "locale" || name === "intlLocale") return "de-DE";
    if (name === "mask") return "99-99";
    if (name === "defaultCountry") return "+44";
    if (name === "trigger") return "@";
    if (name === "xKey") return "month";
    if (name === "width" || name === "height" || name === "maxHeight" || name === "minColumnWidth") return "180px";
    if (name === "min" || name === "max" || name === "minDate" || name === "maxDate" || name === "defaultMonth") {
      if (compName.includes("Time")) return name.includes("min") ? "08:00" : "18:00";
      if (compName.includes("Month")) return name.includes("min") ? "2025-01" : "2027-12";
      if (compName.includes("Year")) return name.includes("min") ? "2020" : "2030";
      if (name === "defaultMonth") return "2026-07";
      return name.includes("min") ? "2025-01-01" : "2027-12-31";
    }
    if (name === "value" && compName.includes("DateTime")) return "2026-07-20T14:15";
    if (name === "value" && compName.includes("Date")) return "2026-07-20";
    if (name === "value" && compName.includes("Time")) return "14:15";
    if (name === "value" && compName.includes("Month")) return "2026-08";
    if (name === "value" && compName.includes("Year")) return "2027";
    if (name === "value" && compName.includes("Color")) return "#4f46e5";
    if (name === "value" && compName.includes("RichText")) return "<p>Updated text</p>";
    if (name === "value" && compName.includes("Otp")) return "1234";
    if (name === "value" && compName.includes("Masked")) return "42-99";
    return `e2e-${name}`;
  }
  if (t === "number") {
    if (name === "opacity") return 0.15;
    if (name === "ratio") return 4 / 3;
    if (name === "step") return 2;
    if (name === "min" || name === "minSize") return 10;
    if (name === "max" || name === "maxSize") return 200;
    if (name === "length") return 4;
    if (name === "rows" || name === "lines" || name === "columns" || name === "maxRows" || name === "loadingRows")
      return 3;
    if (name === "height" || name === "virtualHeight" || name === "size") return 160;
    if (name === "width") return 140;
    if (name === "page" || name === "activeStep" || name === "activeIndex") return 1;
    if (name === "pageSize") return 10;
    if (name === "totalPages") return 5;
    if (name === "totalItems") return 50;
    if (name === "siblingCount" || name === "margin" || name === "overscan") return 2;
    if (name === "openDelay" || name === "closeDelay" || name === "delayMs") return 0;
    return 12;
  }
  if (t === "number | null") return 42;
  if (t === "number | readonly number[]") return 65;
  if (t === "number[]") return [35, 65];
  if (t === "string | null") return "l2";
  if (t === "string | string[]") return "pro";
  if (t === "string[]") {
    if (compName === "FastCascaderComponent") return ["us", "ny"];
    if (compName === "FastDataTableComponent" && name === "hiddenColumns") return ["score"];
    return ["e2e-1"];
  }
  if (t === "readonly string[]") return ["Alpha", "Beta"];
  if (t === "readonly number[]") return [10, 20, 30];
  if (t === "readonly [string, string]") return ["Minimum", "Maximum"];
  if (t === "DateRangeValue") return { start: "2026-06-01", end: "2026-06-20" };
  if (t === "string | DateRangeValue | null") return "2026-06-20";
  if (t === "DataTableSort | null") return { key: "score", direction: "asc" };
  if (t === "readonly DataTableSort[]") return [{ key: "score", direction: "asc" }];
  if (t === "Readonly<Record<string, string>>") return { name: "Alpha" };
  if (t === "Record<string, unknown> | null") return { tab: "1" };
  if (t === "FastRouterLink | null") return "/other";
  if (t === "FastRouterLinkActiveOptions") return { exact: true };
  if (t === "TenantBranding | null") return { primary: "#059669", onPrimary: "#ffffff" };
  if (t === "Theme | null") return special("theme");
  if (t === "Locale") return special("locale");
  if (t === "File[]") return special("files");
  if (t === "ReadonlyMap<File, FileUploadStatus>") return special("fileStatuses");
  if (t.startsWith("TemplateRef<")) return special("template");
  if (t.startsWith("AbstractControl<")) return special("formControl", "");
  if (t.includes("FastIconNode")) return special("icon");
  if (t === "NumberFormatOptions") return { maximumFractionDigits: 2 };
  if (t === "readonly SignalFormValidationError[]") return [{ message: "Validation failed" }];
  if (t === "readonly SignalFormDisabledReason[]") return [{ message: "Read locked" }];
  if (t === "readonly GaugeBand[]")
    return [
      { upTo: 50, color: "#ef4444" },
      { upTo: 100, color: "#10b981" },
    ];
  if (t === "readonly DateRangePreset[]")
    return [{ id: "p1", label: "Next 7 days", range: { start: "2026-06-01", end: "2026-06-08" } }];
  if (t === "readonly PasswordRule[]") return [{ id: "len", label: "At least 8 chars", test: special("fn:boolTrue") }];
  if (t === "readonly PhoneCountry[]") return [{ code: "US", dialCode: "+1", label: "United States" }];
  if (t === "readonly ReorderItem[]") {
    return [
      { id: "r2", label: "Second" },
      { id: "r1", label: "First" },
    ];
  }
  if (t === "readonly SplitButtonItem[]") return [{ id: "act1", label: "Extra action" }];

  // Label objects
  if (t === "AppShellLabels") return { openNav: "Open", closeNav: "Close", navigation: "Nav", skipToContent: "Skip" };
  if (t === "CalendarLabels") return { previousMonth: "Prev", nextMonth: "Next", today: "Today", clear: "Clear" };
  if (t === "CarouselLabels")
    return { previous: "Prev", next: "Next", slide: special("fn:slide"), goToSlide: special("fn:slide") };
  if (t === "CascaderLabels") return { clear: "Clear", empty: "Empty" };
  if (t === "CodeBlockLabels") return { copy: "Copy", copied: "Copied", toggleWrap: "Wrap" };
  if (t === "CodeSnippetLabels") return { copy: "Copy", copied: "Copied" };
  if (t === "ColorPickerLabels")
    return { trigger: "Pick color", hexInput: "Hex", saturationBrightness: "SB", hue: "Hue", clear: "Clear" };
  if (t === "CommandPaletteLabels") return { title: "Commands", placeholder: "Search...", noResults: "None" };
  if (t === "DateInputLabels")
    return { day: "Day", month: "Month", year: "Year", openCalendar: "Calendar", clear: "Clear" };
  if (t === "DateRangePickerLabels")
    return { start: "Start", end: "End", clear: "Clear", apply: "Apply", presets: "Presets" };
  if (t === "DateTimePickerLabels")
    return {
      select: "Select",
      today: "Today",
      now: "Now",
      clear: "Clear",
      confirm: "OK",
      hours: "Hours",
      minutes: "Minutes",
      seconds: "Seconds",
      previousMonth: "Prev",
      nextMonth: "Next",
    };
  if (t === "FastUiGlobalLabels") return { toast: { dismiss: "Close" } };
  if (t === "FileUploadLabels") return { dropzone: "Drop files", browse: "Browse", remove: "Remove" };
  if (t === "ImageLightboxLabels")
    return {
      close: "Close",
      previous: "Prev",
      next: "Next",
      zoomIn: "Zoom in",
      zoomOut: "Zoom out",
      resetZoom: "Reset",
    };
  if (t === "MonthPickerLabels")
    return { previousYear: "Prev", nextYear: "Next", placeholder: "Month", clear: "Clear" };
  if (t === "MultiSelectLabels") return { clear: "Clear", removeItem: "Remove", empty: "Empty", results: "Results" };
  if (t === "NotificationListLabels")
    return { markRead: "Read", dismiss: "Dismiss", empty: "Empty", list: "List", unread: "Unread" };
  if (t === "NumberFieldLabels") return { increment: "Up", decrement: "Down" };
  if (t === "PaginationLabels")
    return {
      navigation: "Pages",
      previous: "Prev",
      next: "Next",
      pageSize: "Size",
      page: special("fn:page"),
      summary: special("fn:summary"),
    };
  if (t === "PasswordFieldLabels") {
    return {
      show: "Show",
      hide: "Hide",
      strengthLevels: { weak: "Weak", fair: "Fair", good: "Good", strong: "Strong" },
    };
  }
  if (t === "PhoneFieldLabels") return { countryCode: "Code", phoneNumber: "Phone" };
  if (t === "PromptInputLabels") return { inputLabel: "Prompt", send: "Send", stop: "Stop" };
  if (t === "ReorderListLabels") return { moveUp: "Up", moveDown: "Down", movedAnnouncement: special("fn:moved") };
  if (t === "ResizablePanelsLabels") return { resizeHandle: special("fn:resizeHandle") };
  if (t === "RichTextEditorLabels")
    return {
      bold: "Bold",
      italic: "Italic",
      strike: "Strike",
      code: "Code",
      heading2: "H2",
      bulletList: "Bullets",
      orderedList: "Numbers",
      blockquote: "Quote",
      link: "Link",
      linkUrl: "URL",
      applyLink: "Apply",
      removeLink: "Remove",
      undo: "Undo",
      redo: "Redo",
      invalidLink: "Invalid URL",
    };
  if (t === "StepperLabels") return { navigation: "Steps", completed: "Done", error: "Error" };
  if (t === "TagGroupLabels") return { remove: "Remove", clearAll: "Clear all" };
  if (t === "TagsInputLabels") return { removeTag: "Remove", addTag: "Add" };
  if (t === "TimeInputLabels")
    return {
      hours: "Hours",
      minutes: "Minutes",
      seconds: "Seconds",
      period: "Period",
      openPicker: "Picker",
      clear: "Clear",
    };
  if (t === "ToastLabelsInput") return { dismiss: "Dismiss", region: "Toasts" };
  if (t === "TourLabels")
    return {
      previous: "Back",
      next: "Next",
      finish: "Finish",
      skip: "Skip",
      close: "Close",
      progress: special("fn:progress"),
    };
  if (t === "TransferListLabels")
    return {
      available: "Available",
      selected: "Selected",
      moveRight: "Right",
      moveLeft: "Left",
      moveAllRight: "All right",
      moveAllLeft: "All left",
      searchPlaceholder: "Search",
    };
  if (t === "TreeTableLabels")
    return { expand: "Expand", collapse: "Collapse", selectAll: "Select all", selectRow: "Select row", empty: "Empty" };
  if (t === "YearPickerLabels")
    return { previousDecade: "Prev", nextDecade: "Next", placeholder: "Year", clear: "Clear" };

  // Functions
  if (t.includes("=>")) {
    if (name === "onConfirmAction") return special("fn:void");
    if (name === "resultsLabel" || name === "overflowLabel") return special("fn:count");
    if (name === "getDigitLabel") return special("fn:digitLabel");
    if (name === "getValueLabel") return special("fn:starLabel");
    if (name === "acceptInput" || name === "isValidTag") return special("fn:boolTrue");
    if (name === "rowKey" || name === "selectRowLabel" || name === "expandRowLabel") return special("fn:rowKey");
    if (name === "rowClassName") return special("fn:rowClass");
    if (name === "accessor") return special("fn:accessor");
    if (name === "trackBy") return special("fn:trackBy");
    return special("fn:string");
  }

  // Fallback for union types
  const unionVals = extractUnionValues(t);
  if (unionVals && unionVals.length > 0) return unionVals[unionVals.length - 1];

  return undefined;
}
