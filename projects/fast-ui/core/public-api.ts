// Layer 0 foundation entry (`@primecoderin/fast-ui-angular/core`):
// Design system provider, runtime theming, 161 tokens, zero-bloat opt-in icon registry,
// FastButtonComponent, 48 core UI/display/feedback/layout components, and shared field primitives.

export { FastDesignSystemProviderComponent } from "./provider/design-system-provider.component";
export {
  FAST_UI_CONFIG,
  FAST_UI_CONFIG_OVERRIDES,
  FastUiThemeService,
  provideFastUi,
  provideFastUiDefaults,
  provideFastUiDensity,
  provideFastUiLabels,
  provideFastUiLocale,
  type ConfirmDialogLabels,
  type FastUiComponentDefaults,
  type FastUiConfig,
  type FastUiGlobalLabels,
  type FastUiSlotClassDefaults,
} from "./provider/design-system.service";
export {
  FAST_ROUTER,
  FastRouterBridgeService,
  provideFastUiRouter,
  type FastRouterActiveMatchOptions,
  type FastRouterLike,
  type FastRouterLink,
  type FastRouterLinkActiveOptions,
  type FastRouterNavigationExtras,
} from "./provider/router-bridge";
export { FastAppToasterComponent } from "./provider/app-toaster.component";
export {
  ENGLISH_TOAST_LABELS,
  FastToastService,
  TOAST_LIMIT,
  TOAST_TIMEOUT_MS,
  type ToastEntry,
  type ToastIntent,
  type ToastLabels,
  type ToastLabelsInput,
  type ToastOptions,
  type ToastPromiseMessages,
  type ToastUpdatePatch,
} from "./provider/toast.service";

export {
  getChartPalette,
  heatmapGradient,
  type ChartMeasure,
  type ChartPalette,
  type RgbaColor,
} from "./theme/chart-palette";
export { applyTenantBranding, brandingToCss, type TenantBranding } from "./theme/tenant-branding";
export { applyTheme, createTheme, type Theme, type ThemeDefinition, type TokenValues } from "./theme/create-theme";
export { TOKEN_NAMES, type TokenName } from "./theme/token-names";
export { applyThemeMode, applyThemePreference, restoreThemeAttribute } from "./theme/theme-switch";
export { BRANDING_STYLE_ID, THEME_STYLE_ID } from "./theme/style-element";

export { FAST_ICONS, type FastIconName, type FastIconNode } from "./icons/icons";
export { FAST_ICON_REGISTRY, provideFastUiIcons } from "./icons/icon-registry";
export { FastIconComponent } from "./icons/icon.component";
export * from "./icons/lucide-nodes";
export { cn } from "./utils/cn";
export { FastIdService } from "./utils/id-generator";
export { FastOverlayStackService } from "./utils/overlay-stack.service";
export { isSafeUrl } from "./utils/safe-url";
export {
  ALIGN,
  GAP,
  JUSTIFY,
  type LayoutAlign,
  type LayoutElement,
  type LayoutGap,
  type LayoutJustify,
} from "./utils/layout";
export * as popup from "./utils/popup";
export {
  fieldChoice,
  fieldChip,
  fieldChipRemove,
  fieldChipsBox,
  fieldControl,
  fieldInput,
  fieldLabel,
  fieldRoot,
} from "./utils/field-styles";
export type { FieldOrientation, FieldSize } from "./utils/field-types";
export {
  firstSignalFormError,
  toErrorText,
  type SignalFormDisabledReason,
  type SignalFormValidationError,
} from "./utils/error-message";
export type { TextDirection, ThemeMode, ThemePreference, UiDensity } from "./types/direction";
export type { ToneName } from "./types/tone";

export { circleStroke, clampProgress, type CircleStroke, type ClampedProgress } from "./helpers/progress-math";

// Shared primitives & Button
export {
  FastButtonComponent,
  FastButtonDirective,
  type ButtonSize,
  type ButtonVariant,
} from "./components/button/button.component";
export { FastCheckboxBoxComponent } from "./components/shared/checkbox-box.component";
export { FastFieldFrameComponent } from "./components/shared/field-frame.component";
export { FastInlineErrorComponent } from "./components/shared/inline-error.component";

// Core UI, Layout, Display & Feedback components
export * from "./components/core/index";

// Cross-entry utilities shared with sibling APF entries (/inputs, /pickers, /overlays, /data, /navigation)
export {
  acquireScrollLock,
  findFirstField,
  focusSoon,
  isElementDisabled,
  moveFocusInList,
  restoreFocus,
} from "./utils/first-field";
export {
  DROPDOWN_POSITIONS,
  placementPositions,
  POPOVER_END_POSITIONS,
  sideAlignPositions,
  SUBMENU_POSITIONS,
  submenuPositions,
  type OverlayAlign,
  type OverlayPlacement,
  type OverlaySide,
} from "./utils/overlay-positions";
export { ENGLISH_PICKER_LABELS, type DateTimePickerLabels } from "./helpers/picker-labels";
