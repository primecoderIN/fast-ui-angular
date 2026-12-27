import { DOCUMENT, isPlatformBrowser } from "@angular/common";
import {
  afterNextRender,
  computed,
  DestroyRef,
  effect,
  inject,
  isSignal,
  PLATFORM_ID,
  signal,
  type Signal,
} from "@angular/core";
import type { ThemeMode } from "@primecoderin/fast-ui-angular/core";
import type { BreakpointName, BreakpointState } from "./breakpoints";

const BP_ORDER: readonly BreakpointName[] = ["base", "sm", "md", "lg", "xl", "2xl"];
const bpAtLeast = (current: BreakpointName, target: BreakpointName): boolean =>
  BP_ORDER.indexOf(current) >= BP_ORDER.indexOf(target);

/** SSR- and hydration-safe CSS media query signal powered by `window.matchMedia`. */
export const mediaQuerySignal = (query: string, serverValue = false): Signal<boolean> => {
  const platformId = inject(PLATFORM_ID, { optional: true });
  const destroyRef = inject(DestroyRef, { optional: true });
  const isBrowser = platformId ? isPlatformBrowser(platformId) : typeof window !== "undefined";

  const matches = signal<boolean>(serverValue);
  if (!isBrowser || typeof window.matchMedia !== "function" || !query) {
    return matches.asReadonly();
  }

  const media = window.matchMedia(query);
  try {
    afterNextRender(() => matches.set(media.matches));
  } catch {
    matches.set(media.matches);
  }
  const listener = (event: MediaQueryListEvent): void => matches.set(event.matches);
  media.addEventListener("change", listener);
  destroyRef?.onDestroy(() => media.removeEventListener("change", listener));

  return matches.asReadonly();
};

/** Tracks Tailwind CSS 4 default breakpoints (`sm`–`2xl`), updating only when crossing boundaries. */
export const breakpointSignal = (serverBreakpoint: BreakpointName = "base"): Signal<BreakpointState> => {
  const sm = mediaQuerySignal("(min-width: 40rem)", bpAtLeast(serverBreakpoint, "sm"));
  const md = mediaQuerySignal("(min-width: 48rem)", bpAtLeast(serverBreakpoint, "md"));
  const lg = mediaQuerySignal("(min-width: 64rem)", bpAtLeast(serverBreakpoint, "lg"));
  const xl = mediaQuerySignal("(min-width: 80rem)", bpAtLeast(serverBreakpoint, "xl"));
  const xxl = mediaQuerySignal("(min-width: 96rem)", bpAtLeast(serverBreakpoint, "2xl"));

  return computed<BreakpointState>(() => {
    const s = sm();
    const m = md();
    const l = lg();
    const x = xl();
    const x2 = xxl();
    let current: BreakpointName = "base";
    if (x2) current = "2xl";
    else if (x) current = "xl";
    else if (l) current = "lg";
    else if (m) current = "md";
    else if (s) current = "sm";
    return { current, sm: s, md: m, lg: l, xl: x, "2xl": x2 };
  });
};

/** SSR-safe signal for `(prefers-reduced-motion: reduce)`. */
export const reducedMotionSignal = (serverValue = false): Signal<boolean> =>
  mediaQuerySignal("(prefers-reduced-motion: reduce)", serverValue);

/** SSR-safe signal for the OS preferred colour scheme (`"light"` or `"dark"`). */
export const colorSchemeSignal = (serverValue: ThemeMode = "light"): Signal<ThemeMode> => {
  const dark = mediaQuerySignal("(prefers-color-scheme: dark)", serverValue === "dark");
  return computed<ThemeMode>(() => (dark() ? "dark" : "light"));
};

/** SSR- and hydration-safe browser network connectivity signal (`navigator.onLine`). */
export const onlineSignal = (): Signal<boolean> => {
  const platformId = inject(PLATFORM_ID, { optional: true });
  const destroyRef = inject(DestroyRef, { optional: true });
  const isBrowser = platformId ? isPlatformBrowser(platformId) : typeof window !== "undefined";

  const online = signal<boolean>(true);
  if (isBrowser) {
    const sync = (): void => {
      if (typeof navigator !== "undefined") online.set(navigator.onLine);
    };
    try {
      afterNextRender(sync);
    } catch {
      sync();
    }
    const onOnline = (): void => online.set(true);
    const onOffline = (): void => online.set(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    destroyRef?.onDestroy(() => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    });
  }
  return online.asReadonly();
};

export interface DocumentTitleOptions {
  restoreOnUnmount?: boolean | undefined;
}

/** Updates `document.title` reactively from a string or `Signal<string>` in the browser, optionally restoring on destroy. */
export const useDocumentTitle = (title: string | Signal<string>, options: DocumentTitleOptions = {}): void => {
  const platformId = inject(PLATFORM_ID, { optional: true });
  const isBrowser = platformId ? isPlatformBrowser(platformId) : typeof document !== "undefined";
  if (!isBrowser) return;

  const doc = inject(DOCUMENT, { optional: true }) ?? (typeof document !== "undefined" ? document : null);
  const destroyRef = inject(DestroyRef, { optional: true });
  if (!doc) return;

  const previousTitle = doc.title;
  if (isSignal(title)) {
    effect(() => {
      doc.title = title();
    });
  } else {
    doc.title = title;
  }

  if (options.restoreOnUnmount) {
    destroyRef?.onDestroy(() => {
      doc.title = previousTitle;
    });
  }
};
