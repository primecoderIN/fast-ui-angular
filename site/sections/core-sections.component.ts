import { ChangeDetectionStrategy, Component, input, signal } from "@angular/core";
import { Bell, Bold, Check, Italic, Plus, Save, Sparkles, Star, Trash2, Underline, Zap } from "lucide";
import {
  FastAlertComponent,
  FastAspectRatioComponent,
  FastAutocompleteComponent,
  FastAvatarComponent,
  FastAvatarGroupComponent,
  FastButtonComponent,
  FastButtonGroupComponent,
  FastCalendarComponent,
  FastCardChoiceComponent,
  FastCascaderComponent,
  FastCheckboxFieldComponent,
  FastCheckboxGroupFieldComponent,
  FastChipComponent,
  FastChipGroupComponent,
  FastColorPickerComponent,
  FastComboboxComponent,
  FastCurrencyFieldComponent,
  FastDateInputComponent,
  FastDateRangePickerComponent,
  FastDateTimePickerComponent,
  FastEditableTextComponent,
  FastEmptyStateComponent,
  FastFileUploadComponent,
  FastFloatingActionButtonComponent,
  FastIconTileComponent,
  FastImageComponent,
  FastIndicatorComponent,
  FastInlineErrorComponent,
  FastLinkComponent,
  FastLoadingOverlayComponent,
  FastMaskedTextFieldComponent,
  FastMentionsInputComponent,
  FastMonthPickerComponent,
  FastMultiSelectComponent,
  FastNotificationListComponent,
  FastNumberFieldComponent,
  FastOtpInputComponent,
  FastPasswordFieldComponent,
  FastPhoneFieldComponent,
  FastProgressBarComponent,
  FastProgressCircleComponent,
  FastRadioGroupFieldComponent,
  FastRatingComponent,
  FastResultComponent,
  FastSearchInputComponent,
  FastSegmentedControlComponent,
  FastSelectFieldComponent,
  FastSkeletonCardComponent,
  FastSkeletonItemComponent,
  FastSkeletonTableComponent,
  FastSkeletonTextComponent,
  FastSliderComponent,
  FastSpinnerComponent,
  FastSplitButtonComponent,
  FastStateIconComponent,
  FastStatusBadgeComponent,
  FastSwitchFieldComponent,
  FastTagGroupComponent,
  FastTagsInputComponent,
  FastTextAreaFieldComponent,
  FastTextFieldComponent,
  FastTimeInputComponent,
  FastToggleButtonComponent,
  FastToggleGroupComponent,
  FastTreeSelectComponent,
  FastTypographyComponent,
  FastYearPickerComponent,
  type DateRangeValue,
  type NotificationItem,
} from "@primecoderin/fast-ui-angular";
import { injectAppToast } from "@primecoderin/fast-ui-angular/signals";
import { SiteDemoCardComponent } from "../demo-card.component";

@Component({
  selector: "site-core-sections",
  imports: [
    SiteDemoCardComponent,
    FastAlertComponent,
    FastAspectRatioComponent,
    FastAutocompleteComponent,
    FastAvatarComponent,
    FastAvatarGroupComponent,
    FastButtonComponent,
    FastButtonGroupComponent,
    FastCalendarComponent,
    FastCardChoiceComponent,
    FastCascaderComponent,
    FastCheckboxFieldComponent,
    FastCheckboxGroupFieldComponent,
    FastChipComponent,
    FastChipGroupComponent,
    FastColorPickerComponent,
    FastComboboxComponent,
    FastCurrencyFieldComponent,
    FastDateInputComponent,
    FastDateRangePickerComponent,
    FastDateTimePickerComponent,
    FastEditableTextComponent,
    FastEmptyStateComponent,
    FastFileUploadComponent,
    FastFloatingActionButtonComponent,
    FastIconTileComponent,
    FastImageComponent,
    FastIndicatorComponent,
    FastInlineErrorComponent,
    FastLinkComponent,
    FastLoadingOverlayComponent,
    FastMaskedTextFieldComponent,
    FastMentionsInputComponent,
    FastMonthPickerComponent,
    FastMultiSelectComponent,
    FastNotificationListComponent,
    FastNumberFieldComponent,
    FastOtpInputComponent,
    FastPasswordFieldComponent,
    FastPhoneFieldComponent,
    FastProgressBarComponent,
    FastProgressCircleComponent,
    FastRadioGroupFieldComponent,
    FastRatingComponent,
    FastResultComponent,
    FastSearchInputComponent,
    FastSegmentedControlComponent,
    FastSelectFieldComponent,
    FastSkeletonCardComponent,
    FastSkeletonItemComponent,
    FastSkeletonTableComponent,
    FastSkeletonTextComponent,
    FastSliderComponent,
    FastSpinnerComponent,
    FastSplitButtonComponent,
    FastStateIconComponent,
    FastStatusBadgeComponent,
    FastSwitchFieldComponent,
    FastTagGroupComponent,
    FastTagsInputComponent,
    FastTextAreaFieldComponent,
    FastTextFieldComponent,
    FastTimeInputComponent,
    FastToggleButtonComponent,
    FastToggleGroupComponent,
    FastTreeSelectComponent,
    FastTypographyComponent,
    FastYearPickerComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (sectionId() === "buttons-actions") {
      <div class="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <site-demo-card
          title="Buttons — Variants, Sizes & States"
          description="Seven semantic variants, three heights, leading/trailing icons, loading and disabled states."
          [badges]="['Button']"
          [span]="2"
        >
          <div class="flex flex-col gap-3">
            <div class="flex flex-wrap items-center gap-2.5">
              <fast-button variant="primary" [icon]="sparklesIcon" (clicked)="notify('Primary button clicked')"
                >Primary</fast-button
              >
              <fast-button variant="secondary">Secondary</fast-button>
              <fast-button variant="outline">Outline</fast-button>
              <fast-button variant="subtle">Subtle</fast-button>
              <fast-button variant="tertiary">Tertiary</fast-button>
              <fast-button variant="destructive" [icon]="trashIcon">Destructive</fast-button>
              <fast-button variant="icon" [icon]="starIcon" aria-label="Favourite" />
            </div>
            <div class="flex flex-wrap items-center gap-2.5">
              <fast-button variant="primary" size="small">Small</fast-button>
              <fast-button variant="primary" size="medium">Medium</fast-button>
              <fast-button variant="primary" size="large">Large</fast-button>
              <fast-button variant="secondary" [loading]="true">Loading</fast-button>
              <fast-button variant="secondary" [disabled]="true">Disabled</fast-button>
            </div>
          </div>
        </site-demo-card>

        <site-demo-card
          title="ButtonGroup & SplitButton"
          description="Joined horizontal or vertical strips and a split button pairing a main action with a menu."
          [badges]="['ButtonGroup', 'SplitButton']"
        >
          <div class="flex flex-wrap items-start gap-4">
            <fast-button-group aria-label="View density">
              <fast-button variant="secondary">Compact</fast-button>
              <fast-button variant="secondary">Default</fast-button>
              <fast-button variant="secondary">Comfortable</fast-button>
            </fast-button-group>

            <fast-split-button
              variant="primary"
              label="Save"
              [icon]="saveIcon"
              menuLabel="More save options"
              [items]="splitItems"
              (primaryClick)="notify('Saved changes')"
              (itemSelect)="notify('Selected: ' + $event.label)"
            />

            <fast-button-group orientation="vertical" aria-label="Zoom controls">
              <fast-button variant="secondary" size="small">Zoom in</fast-button>
              <fast-button variant="secondary" size="small">Zoom out</fast-button>
            </fast-button-group>
          </div>
        </site-demo-card>

        <site-demo-card
          title="ToggleButton, ToggleGroup & SegmentedControl"
          description="Pressed-state buttons, multi-toggle tool groups, and single-choice segmented switchers."
          [badges]="['ToggleButton', 'ToggleGroup', 'SegmentedControl']"
        >
          <div class="flex flex-col items-start gap-3.5">
            <div class="flex flex-wrap items-center gap-3">
              <fast-toggle-button [(pressed)]="pinned" [icon]="starIcon" size="small">
                {{ pinned() ? "Pinned" : "Pin item" }}
              </fast-toggle-button>

              <fast-toggle-group
                aria-label="Text formatting"
                [multiple]="true"
                size="small"
                [(value)]="textFormats"
                [items]="formatItems"
              />
            </div>

            <fast-segmented-control aria-label="Reporting interval" [(value)]="segmentMode" [items]="segmentItems" />
            <span class="text-caption text-fg-secondary">
              Active styles: <strong class="text-fg">{{ textFormats().join(", ") || "none" }}</strong> · Interval:
              <strong class="text-fg">{{ segmentMode() }}</strong>
            </span>
          </div>
        </site-demo-card>

        <site-demo-card
          title="Chip & ChipGroup"
          description="Selectable filter pills — standalone toggle or single/multi-select group."
          [badges]="['Chip', 'ChipGroup']"
        >
          <div class="flex flex-col items-start gap-3">
            <fast-chip [(checked)]="chipActive" size="small">Verified components only</fast-chip>
            <fast-chip-group
              [(value)]="selectedChips"
              [items]="chipItems"
              [multiple]="true"
              aria-label="Feature filters"
            />
            <span class="text-caption text-fg-secondary">
              Selected: <strong class="text-fg">{{ selectedChips().join(", ") || "none" }}</strong>
            </span>
          </div>
        </site-demo-card>

        <site-demo-card
          title="Link & FloatingActionButton"
          description="Styled inline links and a viewport-anchored floating action button."
          [badges]="['Link', 'FloatingActionButton']"
        >
          <div class="flex flex-col items-start gap-3">
            <div class="flex flex-wrap items-center gap-4 text-body-sm">
              <fast-link href="#pg-buttons-actions" underline="hover">Brand link (hover underline)</fast-link>
              <fast-link href="#pg-forms-plain" underline="always">Always underlined</fast-link>
              <fast-link href="https://angular.dev" [external]="true" underline="always"
                >External Angular Docs</fast-link
              >
            </div>
            <div class="flex flex-wrap items-center gap-3">
              <fast-button
                variant="secondary"
                size="small"
                [icon]="plusIcon"
                (clicked)="showLiveFab.set(!showLiveFab())"
              >
                {{ showLiveFab() ? "Hide live FAB in corner" : "Show live FAB in bottom-end corner" }}
              </fast-button>
              <span class="text-caption text-fg-secondary">
                Toggle to test the fixed-position
                <code class="font-mono text-fg">&lt;fast-floating-action-button&gt;</code>.
              </span>
            </div>
            @if (showLiveFab()) {
              <fast-floating-action-button
                position="bottom-end"
                [icon]="plusIcon"
                label="Quick action"
                (clicked)="notify('Quick action triggered')"
              />
            }
          </div>
        </site-demo-card>
      </div>
    }

    @if (sectionId() === "forms-plain") {
      <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <site-demo-card
          title="Text, TextArea, Masked & Editable"
          description="Controlled text inputs with character counters, masks, and inline editing."
          [badges]="['fast-text-field', 'fast-text-area-field', 'fast-masked-text-field', 'fast-editable-text']"
        >
          <fast-text-field
            label="Email"
            type="email"
            [(value)]="plainEmail"
            placeholder="maya@acme.io"
            hint="Work email"
          />
          <fast-text-field label="Password" type="password" [passwordReveal]="true" [(value)]="plainPassword" />
          <fast-password-field
            label="Enterprise PasswordField (strength + checklist)"
            [(value)]="enterprisePassword"
            [showStrength]="true"
            [showRules]="true"
          />
          <fast-currency-field
            label="Enterprise CurrencyField (locale-formatted)"
            [(value)]="enterpriseBudget"
            currency="USD"
            locale="en-US"
          />
          <fast-masked-text-field
            label="Card mask"
            mask="9999-9999-9999-9999"
            [(value)]="plainCard"
            placeholder="0000-0000-0000-0000"
          />
          <fast-text-area-field label="Bio" [(value)]="plainBio" [maxLength]="160" [showCount]="true" [rows]="2" />
          <div class="flex items-center gap-2">
            <span class="text-caption font-medium text-fg-secondary">Inline title:</span>
            <fast-editable-text [(value)]="editableTitle" />
          </div>
        </site-demo-card>

        <site-demo-card
          title="Select, Choices, Switches & Cards"
          description="Select dropdown, checkboxes, switches, radios, and rich card choices."
          [badges]="[
            'fast-select-field',
            'fast-checkbox-group-field',
            'fast-switch-field',
            'fast-radio-group-field',
            'fast-card-choice',
          ]"
        >
          <fast-select-field label="Region" [(value)]="plainRegion" [options]="regionOptions" />
          <fast-switch-field
            label="Auto-save drafts"
            description="Persist every 5 seconds."
            [(checked)]="plainSwitch"
          />
          <fast-checkbox-field label="Accept terms" [(checked)]="plainAccept" />
          <fast-checkbox-group-field
            label="Notifications"
            [(value)]="plainChannels"
            [options]="channelOptions"
            orientation="horizontal"
          />
          <fast-radio-group-field
            label="Billing cycle"
            [(value)]="plainCycle"
            [options]="cycleOptions"
            orientation="horizontal"
          />
          <fast-card-choice [(value)]="plainTier" [options]="tierOptions" [columns]="2" aria-label="Plan tier" />
        </site-demo-card>

        <site-demo-card
          title="Phone, Number, Slider, Rating, OTP & Color"
          description="Specialized value pickers with full keyboard control."
          [badges]="[
            'fast-phone-field',
            'fast-number-field',
            'fast-slider',
            'fast-rating',
            'fast-otp-input',
            'fast-color-picker',
          ]"
        >
          <fast-phone-field label="Phone" [(value)]="plainPhone" />
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div class="flex flex-col gap-1">
              <span class="text-caption font-medium text-fg-secondary">Seats</span>
              <fast-number-field [(value)]="plainSeats" [min]="1" [max]="100" aria-label="Seats" />
            </div>
            <div class="flex flex-col gap-1">
              <span class="text-caption font-medium text-fg-secondary">Rating</span>
              <fast-rating [(value)]="plainRating" [max]="5" aria-label="Rating" />
            </div>
          </div>
          <fast-slider [(value)]="plainSlider" [min]="0" [max]="100" [showValue]="true" aria-label="Threshold" />
          <fast-otp-input [(value)]="plainOtp" [length]="6" aria-label="Verification code" />
          <fast-color-picker [(value)]="plainColor" aria-label="Brand color" />
        </site-demo-card>

        <site-demo-card
          title="Search, Combobox, MultiSelect, Tags, Tree, Cascader, Mentions & Files"
          description="Advanced filterable & hierarchical inputs."
          [badges]="[
            'fast-search-input',
            'fast-combobox',
            'fast-autocomplete',
            'fast-multi-select',
            'fast-tags-input',
            'fast-tree-select',
            'fast-cascader',
            'fast-mentions-input',
            'fast-file-upload',
          ]"
        >
          <fast-search-input
            [(value)]="plainSearch"
            placeholder="Search components..."
            aria-label="Search components"
          />
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <fast-combobox
              [(value)]="plainFramework"
              [options]="frameworkOptions"
              placeholder="Pick framework"
              aria-label="Framework"
            />
            <fast-autocomplete
              [(value)]="plainCity"
              [suggestions]="citySuggestions"
              placeholder="Type city..."
              aria-label="City"
            />
          </div>
          <fast-multi-select
            [(value)]="plainSkills"
            [options]="skillOptions"
            placeholder="Select skills"
            aria-label="Skills"
          />
          <fast-tags-input [(value)]="plainTags" placeholder="Add tag and press Enter" aria-label="Tags" />
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <fast-tree-select
              [(value)]="plainDept"
              [options]="treeOptions"
              placeholder="Select department"
              aria-label="Department"
            />
            <fast-cascader
              [(value)]="plainLocation"
              [options]="cascaderOptions"
              placeholder="Country / City"
              aria-label="Location"
            />
          </div>
          <fast-mentions-input
            [(value)]="plainMention"
            [suggestions]="mentionUsers"
            placeholder="Type @ to mention..."
            aria-label="Comment with mentions"
            [rows]="2"
          />
          <fast-file-upload [(files)]="plainFiles" [multiple]="true" aria-label="Upload attachments" />
          <fast-inline-error message="Example inline validation message" />
        </site-demo-card>
      </div>
    }

    @if (sectionId() === "dates-time") {
      <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <site-demo-card
          title="Calendar & DateRangePicker"
          description="Single date calendar and dual-endpoint range picker."
          [badges]="['fast-calendar', 'fast-date-range-picker']"
        >
          <fast-date-range-picker [(value)]="dateRange" placeholder="Pick start & end dates" aria-label="Date range" />
          <div class="w-fit rounded-lg border border-line bg-surface p-2">
            <fast-calendar [(value)]="selectedDate" aria-label="Single date calendar" />
          </div>
        </site-demo-card>

        <site-demo-card
          title="DateTime, DateInput, TimeInput, Month & Year Pickers"
          description="Date & time sliders, segmented spinbutton inputs, and month/year grids."
          [badges]="[
            'fast-date-time-picker',
            'fast-date-input',
            'fast-time-input',
            'fast-month-picker',
            'fast-year-picker',
          ]"
        >
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <fast-date-time-picker [(value)]="dateTime" mode="datetime" [clearable]="true" aria-label="Date and time" />
            <fast-date-time-picker
              [(value)]="timeOnly"
              mode="time"
              [showSeconds]="true"
              [clearable]="true"
              aria-label="Time with sliders"
            />
          </div>
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <fast-date-input [(value)]="isoDate" [clearable]="true" aria-label="Typed date" />
            <fast-time-input
              [(value)]="timeVal"
              [hourCycle]="12"
              [clearable]="true"
              aria-label="Typed time with sliders"
            />
          </div>
          <div class="flex flex-wrap items-start gap-3">
            <fast-month-picker [(value)]="monthVal" aria-label="Billing month" />
            <fast-year-picker [(value)]="yearVal" aria-label="Fiscal year" />
          </div>
        </site-demo-card>
      </div>
    }

    @if (sectionId() === "feedback-display") {
      <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <site-demo-card
          title="Alerts, Toasts, Badges & Tags"
          description="Semantic tones, dismissible alerts, toast queue, and tag groups."
          [badges]="['fast-alert', 'fast-status-badge', 'fast-tag', 'fast-tag-group']"
        >
          <fast-alert tone="success" title="Build passed" description="All 17 APF entry points compiled cleanly." />
          <fast-alert
            tone="warning"
            title="Rate limit near"
            description="85% of monthly quota consumed."
            [dismissible]="true"
          />
          <div class="flex flex-wrap items-center gap-2">
            <fast-status-badge tone="success" label="Active" />
            <fast-status-badge tone="warning" label="Degraded" />
            <fast-status-badge tone="error" label="Incident" />
            <fast-status-badge tone="info" label="Deploying" />
            <fast-status-badge tone="pending" label="Queued" />
          </div>
          <fast-tag-group [items]="tagGroupItems" [maxVisible]="4" />
          <div class="flex flex-wrap gap-2">
            <fast-button size="small" variant="primary" [icon]="bellIcon" (clicked)="fireToast('success')"
              >Success Toast</fast-button
            >
            <fast-button size="small" variant="secondary" (clicked)="fireToast('error')">Error Toast</fast-button>
            <fast-button size="small" variant="outline" (clicked)="firePromiseToast()">Promise Toast</fast-button>
          </div>
        </site-demo-card>

        <site-demo-card
          title="Typography, Icons, Avatars, Indicator & Media"
          description="Type scale, icon tiles, avatar stacks, badge indicators, and responsive media."
          [badges]="[
            'fast-typography',
            'fast-icon-tile',
            'fast-state-icon',
            'fast-avatar-group',
            'fast-indicator',
            'fast-image',
          ]"
        >
          <fast-typography variant="h3" as="h3">Semantic Type Scale</fast-typography>
          <fast-typography variant="body-sm" tone="secondary"
            >Consistent vertical rhythm across LTR and RTL.</fast-typography
          >
          <div class="flex flex-wrap items-center gap-3">
            <fast-icon-tile [icon]="zapIcon" tone="brand" />
            <fast-state-icon tone="success" />
            <fast-state-icon tone="warning" />
            <fast-state-icon tone="error" />
            <fast-indicator [count]="7" tone="brand">
              <fast-avatar name="Sanjeev Kumar" size="medium" />
            </fast-indicator>
            <fast-avatar-group [items]="avatarItems" [max]="3" />
          </div>
          <fast-aspect-ratio [ratio]="16 / 5">
            <fast-image
              src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 180'%3E%3Crect width='600' height='180' fill='%230f172a'/%3E%3Ccircle cx='120' cy='90' r='55' fill='%2300c5c1' opacity='0.85'/%3E%3Ccircle cx='490' cy='90' r='40' fill='%23f59e0b' opacity='0.85'/%3E%3Ctext x='205' y='98' fill='%23f8fafc' font-family='sans-serif' font-size='22' font-weight='700'%3Efast-ui-angular%3C/text%3E%3C/svg%3E"
              alt="Fast UI banner preview"
              radius="md"
            />
          </fast-aspect-ratio>
        </site-demo-card>

        <site-demo-card
          title="Progress, Spinners, Skeletons & LoadingOverlay"
          description="Linear/circular progress, animated placeholders, and scoped loading curtain."
          [badges]="[
            'fast-progress-bar',
            'fast-progress-circle',
            'fast-spinner',
            'fast-skeleton-*',
            'fast-loading-overlay',
          ]"
        >
          <fast-progress-bar [value]="72" tone="brand" [showLabel]="true" />
          <div class="flex flex-wrap items-center gap-4">
            <fast-progress-circle [value]="84" tone="success" />
            <fast-progress-circle [value]="42" tone="warning" />
            <fast-spinner size="medium" label="Syncing" />
          </div>
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <fast-skeleton-card [lines]="2" />
            <fast-skeleton-table [rows]="2" [columns]="3" />
          </div>
          <fast-skeleton-item width="60%" height="0.75rem" />
          <fast-skeleton-text [lines]="2" />
          <div class="relative rounded-md border border-line p-4">
            <div class="flex items-center justify-between">
              <span class="text-body-sm text-fg">Scoped panel content</span>
              <fast-button size="small" variant="secondary" (clicked)="toggleOverlay()">
                {{ overlayBusy() ? "Stop loading" : "Simulate overlay" }}
              </fast-button>
            </div>
            <fast-loading-overlay [loading]="overlayBusy()" label="Updating workspace..." />
          </div>
        </site-demo-card>

        <site-demo-card
          title="EmptyState, Result & NotificationList"
          description="Zero-data guidance, outcome screens, and interactive notification inbox."
          [badges]="['fast-empty-state', 'fast-result', 'fast-notification-list']"
        >
          <fast-empty-state
            title="No webhooks configured"
            description="Add an HTTPS endpoint to stream real-time deployment events."
            [icon]="bellIcon"
            [compact]="true"
          />
          <fast-result
            status="success"
            title="Migration verified"
            description="Zero breaking tokens found across 186 components."
          />
          <fast-notification-list
            [items]="notifications()"
            (markRead)="markNotifRead($event)"
            (dismiss)="dismissNotif($event)"
          />
        </site-demo-card>
      </div>
    }
  `,
})
export class SiteCoreSectionsComponent {
  private readonly toast = injectAppToast();

  readonly sectionId = input.required<string>();

  protected readonly sparklesIcon = Sparkles;
  protected readonly starIcon = Star;
  protected readonly checkIcon = Check;
  protected readonly plusIcon = Plus;
  protected readonly saveIcon = Save;
  protected readonly trashIcon = Trash2;
  protected readonly bellIcon = Bell;
  protected readonly zapIcon = Zap;

  // Buttons & actions state
  protected readonly splitItems = [
    { id: "draft", label: "Save as draft" },
    { id: "publish", label: "Save & publish" },
    { id: "discard", label: "Discard", icon: Trash2, destructive: true },
  ];
  protected readonly segmentItems = [
    { value: "day", label: "Day" },
    { value: "week", label: "Week" },
    { value: "month", label: "Month" },
    { value: "year", label: "Year" },
  ];
  protected readonly segmentMode = signal("week");
  protected readonly pinned = signal(true);
  protected readonly formatItems = [
    { value: "bold", label: "Bold", icon: Bold, hideLabel: true },
    { value: "italic", label: "Italic", icon: Italic, hideLabel: true },
    { value: "underline", label: "Underline", icon: Underline, hideLabel: true },
  ];
  protected readonly textFormats = signal<string[]>(["bold", "italic"]);
  protected readonly chipActive = signal(true);
  protected readonly chipItems = [
    { value: "accessible", label: "WCAG AA" },
    { value: "rtl", label: "RTL Ready" },
    { value: "signals", label: "Angular Signals" },
    { value: "zoneless", label: "Zoneless" },
  ];
  protected readonly selectedChips = signal<string[]>(["accessible", "rtl"]);
  protected readonly showLiveFab = signal(false);

  // Plain forms state
  protected readonly plainEmail = signal("maya@acme.io");
  protected readonly plainPassword = signal("super-secret");
  protected readonly enterprisePassword = signal("FastUi#2026");
  protected readonly enterpriseBudget = signal<number | null>(12500.75);
  protected readonly plainCard = signal("4242424242424242");
  protected readonly plainBio = signal("Building accessible Angular apps with fast-ui-angular.");
  protected readonly editableTitle = signal("Q4 Design System Rollout");
  protected readonly plainRegion = signal("us-east");
  protected readonly regionOptions = [
    { value: "us-east", label: "US East (Virginia)" },
    { value: "eu-central", label: "EU Central (Frankfurt)" },
    { value: "ap-south", label: "AP South (Mumbai)" },
  ];
  protected readonly plainSwitch = signal(true);
  protected readonly plainAccept = signal(true);
  protected readonly plainChannels = signal<string[]>(["email"]);
  protected readonly channelOptions = [
    { value: "email", label: "Email" },
    { value: "slack", label: "Slack" },
    { value: "webhook", label: "Webhook" },
  ];
  protected readonly plainCycle = signal("annual");
  protected readonly cycleOptions = [
    { value: "monthly", label: "Monthly" },
    { value: "annual", label: "Annual (-20%)" },
  ];
  protected readonly plainTier = signal<string | string[]>("pro");
  protected readonly tierOptions = [
    { value: "starter", title: "Starter", description: "Up to 5 seats" },
    { value: "pro", title: "Enterprise", description: "Unlimited seats & SSO" },
  ];
  protected readonly plainPhone = signal("+15552345678");
  protected readonly plainSeats = signal<number | null>(12);
  protected readonly plainRating = signal(4);
  protected readonly plainSlider = signal<number | readonly number[]>(65);
  protected readonly plainOtp = signal("482910");
  protected readonly plainColor = signal("#00c5c1");
  protected readonly plainSearch = signal("");
  protected readonly plainFramework = signal("angular");
  protected readonly frameworkOptions = [
    { value: "angular", label: "Angular 22" },
    { value: "analog", label: "AnalogJS" },
    { value: "nx", label: "Nx Workspace" },
  ];
  protected readonly plainCity = signal("Bengaluru");
  protected readonly citySuggestions = ["Bengaluru", "London", "New York", "Berlin", "Tokyo"];
  protected readonly plainSkills = signal<string[]>(["ts", "a11y"]);
  protected readonly skillOptions = [
    { value: "ts", label: "TypeScript" },
    { value: "a11y", label: "WCAG AA" },
    { value: "tailwind", label: "Tailwind 4" },
    { value: "signals", label: "Signals" },
  ];
  protected readonly plainTags = signal<string[]>(["design-system", "angular"]);
  protected readonly plainDept = signal("eng-ui");
  protected readonly treeOptions = [
    {
      value: "eng",
      label: "Engineering",
      children: [
        { value: "eng-ui", label: "Design Systems" },
        { value: "eng-core", label: "Core Platform" },
      ],
    },
    { value: "product", label: "Product" },
  ];
  protected readonly plainLocation = signal<string[]>(["in", "ka"]);
  protected readonly cascaderOptions = [
    {
      value: "in",
      label: "India",
      children: [
        { value: "ka", label: "Karnataka" },
        { value: "mh", label: "Maharashtra" },
      ],
    },
    {
      value: "us",
      label: "United States",
      children: [
        { value: "ca", label: "California" },
        { value: "ny", label: "New York" },
      ],
    },
  ];
  protected readonly plainMention = signal("Assigned to @maya for token review.");
  protected readonly mentionUsers = [
    { id: "maya", label: "Maya Lin" },
    { id: "omar", label: "Omar Farouk" },
    { id: "priya", label: "Priya Nair" },
  ];
  protected readonly plainFiles = signal<File[]>([]);

  // Dates & time state
  protected readonly selectedDate = signal<string | DateRangeValue | null>("2026-12-24");
  protected readonly dateRange = signal<DateRangeValue>({
    start: "2026-12-20",
    end: "2026-12-28",
  });
  protected readonly dateTime = signal<string>("2026-12-24T10:30");
  protected readonly timeOnly = signal<string>("14:30:15");
  protected readonly isoDate = signal<string>("2026-12-24");
  protected readonly timeVal = signal<string>("14:30");
  protected readonly monthVal = signal<string>("2026-12");
  protected readonly yearVal = signal<number | null>(2026);

  // Feedback state
  protected readonly tagGroupItems = [
    { id: "1", label: "Angular 22", tone: "brand" as const },
    { id: "2", label: "Zoneless", tone: "success" as const },
    { id: "3", label: "WCAG AA", tone: "info" as const },
    { id: "4", label: "RTL", tone: "reserved" as const },
    { id: "5", label: "SSR", tone: "neutral" as const },
    { id: "6", label: "CDK", tone: "neutral" as const },
  ];
  protected readonly avatarItems = [
    { name: "Maya Lin" },
    { name: "Omar Farouk" },
    { name: "Priya Nair" },
    { name: "Lucas Meyer" },
    { name: "Amina Said" },
  ];
  protected readonly overlayBusy = signal(false);
  protected readonly notifications = signal<NotificationItem[]>([
    {
      id: "n1",
      title: "v1.1.0 built",
      description: "All 17 APF bundles compiled.",
      timestamp: "2m ago",
      tone: "success",
      unread: true,
    },
    {
      id: "n2",
      title: "Theme updated",
      description: "Tenant palette synced.",
      timestamp: "12m ago",
      tone: "info",
      unread: false,
    },
  ]);

  protected notify(msg: string): void {
    this.toast.info(msg);
  }

  protected fireToast(kind: "success" | "error"): void {
    if (kind === "success") this.toast.success("Tokens synchronized across all views.");
    else this.toast.error("Failed to reach staging endpoint.");
  }

  protected firePromiseToast(): void {
    void this.toast.promise(new Promise<void>((resolve) => setTimeout(resolve, 750)), {
      loading: "Deploying design tokens...",
      success: "Deployment succeeded across all tenants.",
      error: "Deployment failed.",
    });
  }

  protected toggleOverlay(): void {
    this.overlayBusy.update((v) => !v);
  }

  protected markNotifRead(id: string): void {
    this.notifications.update((list) => list.map((n) => (n.id === id ? { ...n, unread: false } : n)));
  }

  protected dismissNotif(id: string): void {
    this.notifications.update((list) => list.filter((n) => n.id !== id));
  }
}
