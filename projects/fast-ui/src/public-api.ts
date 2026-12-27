// Main entry point (`@primecoderin/fast-ui-angular`): 128 standalone components, design system services,
// runtime theming, 161 tokens, icons, and pure helpers. Zero optional peer dependencies (`@angular/forms`, `@tiptap/*`).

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
} from "./provider/design-system.service";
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
export { FastIconComponent } from "./icons/icon.component";
export { cn } from "./utils/cn";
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
export { toErrorText } from "./utils/error-message";
export type { TextDirection, ThemeMode, ThemePreference, UiDensity } from "./types/direction";
export type { ToneName } from "./types/tone";

export { hexToHsv, hsvToHex, parseHex, type Hsv } from "./helpers/color-value";
export {
  applyMask,
  maskPlaceholder,
  parseMask,
  type MaskedResult,
  type MaskSlotKind,
  type MaskToken,
} from "./helpers/mask-engine";
export { joinPhone, readInternationalPhone, splitPhone } from "./helpers/phone-value";
export { formatFileSize, matchesAccept } from "./helpers/file-size";
export { circleStroke, clampProgress, type CircleStroke, type ClampedProgress } from "./helpers/progress-math";
export { qrPath } from "./helpers/qr-path";

// Shared primitives & Button
export { FastButtonComponent, type ButtonSize, type ButtonVariant } from "./components/button/button.component";
export { FastCheckboxBoxComponent } from "./components/shared/checkbox-box.component";
export { FastFieldFrameComponent } from "./components/shared/field-frame.component";
export { FastInlineErrorComponent } from "./components/shared/inline-error.component";

// Core UI, Layout, Display & Feedback (47 components)
export * from "./components/core/index";

// Plain Form Fields, Inputs & Pickers (32 components)
export * from "./components/inputs/index";

// Overlays, Popups & Menus (18 components)
export * from "./components/overlays/index";

// Navigation & Data Display
export * from "./components/nav-data/index";

// Utility Directives (AutoFocus, Sensitive, Highlight, KeyFilter)
export {
  FastAutoFocusDirective,
  FastHighlightDirective,
  FastKeyFilterDirective,
  FastSensitiveDirective,
  type KeyFilterPreset,
} from "./directives/utility.directives";
