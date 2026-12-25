// Zero-dependency, Angular 19-22 Signals & SSR-safe primitives (`@primecoderin/fast-ui-angular/signals`).
// 1:1 equivalent of `@primecoderin/fast-ui-react/hooks` (all 29 hooks + template directives).

// Design system context & feedback
export { injectAppToast, injectTheme, type ThemeSignals } from "./context-signals";

// State & UI ergonomics
export {
  controllableSignal,
  createDebouncedCallback,
  createDisclosure,
  debouncedSignal,
  previousSignal,
  throttledSignal,
  toggleSignal,
  type ControllableSignalOptions,
  type DebouncedCallback,
  type DisclosureController,
  type DisclosureOptions,
} from "./state-signals";

// Storage & clipboard
export {
  createClipboard,
  localStorageSignal,
  sessionStorageSignal,
  type ClipboardController,
  type ClipboardOptions,
  type StorageSignal,
  type StorageSignalOptions,
} from "./storage-clipboard-signals";

// Responsive, media & browser state
export {
  BREAKPOINT_MIN_WIDTH,
  breakpointStateFromWidth,
  resolveBreakpoint,
  type BreakpointName,
  type BreakpointState,
} from "./breakpoints";
export {
  breakpointSignal,
  colorSchemeSignal,
  mediaQuerySignal,
  onlineSignal,
  reducedMotionSignal,
  useDocumentTitle,
  type DocumentTitleOptions,
} from "./media-browser-signals";

// DOM, geometry, scroll, hotkeys & timers
export {
  isEditableTarget,
  matchesHotkey,
  parseHotkey,
  type HotkeyKeyboardEventLike,
  type ParsedHotkey,
} from "./hotkeys-parse";
export { deserializeStorageValue, serializeStorageValue, STORAGE_SYNC_EVENT } from "./storage-value";
export {
  clickOutside,
  createInterval,
  createTimeout,
  elementSizeSignal,
  FastClickOutsideDirective,
  FastHoverDirective,
  hoverSignal,
  hydratedSignal,
  injectHotkeys,
  intersectionSignal,
  mergeElementRefs,
  viewportSizeSignal,
  windowScrollSignal,
  type ClickOutsideOptions,
  type ElementSize,
  type ElementTarget,
  type HotkeyItem,
  type HotkeysOptions,
  type IntersectionSignalOptions,
  type IntersectionSignalReturn,
  type MergeableRef,
  type ScrollToWindow,
  type TimeoutController,
  type TimeoutOptions,
  type ViewportSize,
  type WindowScrollPosition,
} from "./dom-timer-signals";
