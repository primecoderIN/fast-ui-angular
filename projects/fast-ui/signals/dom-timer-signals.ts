import { DOCUMENT, isPlatformBrowser } from "@angular/common";
import {
  afterNextRender,
  computed,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  isSignal,
  output,
  PLATFORM_ID,
  signal,
  type Signal,
  type WritableSignal,
  booleanAttribute,
} from "@angular/core";
import { isEditableTarget, matchesHotkey, parseHotkey } from "./hotkeys-parse";

export interface HotkeysOptions {
  preventDefault?: boolean | undefined;
  enableOnEditable?: boolean | undefined;
  enabled?: boolean | Signal<boolean> | undefined;
}

export type HotkeyItem = readonly [
  combo: string,
  handler: (event: KeyboardEvent) => void,
  options?: HotkeysOptions | undefined,
];

const isApplePlatform = (): boolean => {
  if (typeof navigator === "undefined") return false;
  const platform =
    (navigator as Navigator & { userAgentData?: { platform?: string | undefined } | undefined }).userAgentData
      ?.platform ??
    navigator.platform ??
    navigator.userAgent;
  return /mac|iphone|ipad|ipod/i.test(platform);
};

const readBool = (val: boolean | Signal<boolean> | undefined, fallback: boolean): boolean => {
  if (val === undefined) return fallback;
  return isSignal(val) ? val() : val;
};

/** Registers global keyboard shortcuts on `window` and cleans up automatically via `DestroyRef`. */
export const injectHotkeys = (
  hotkeys: readonly HotkeyItem[] | Signal<readonly HotkeyItem[]>,
  options: HotkeysOptions = {},
): void => {
  const platformId = inject(PLATFORM_ID, { optional: true });
  const destroyRef = inject(DestroyRef, { optional: true });
  const isBrowser = platformId ? isPlatformBrowser(platformId) : typeof window !== "undefined";
  if (!isBrowser) return;

  const onKeyDown = (event: KeyboardEvent): void => {
    const baseEnabled = readBool(options.enabled, true);
    if (!baseEnabled) return;
    const isMac = isApplePlatform();
    const targetIsEditable = isEditableTarget(event.target);
    const items = isSignal(hotkeys) ? hotkeys() : hotkeys;

    for (const [combo, handler, itemOptions] of items) {
      const enabled = itemOptions?.enabled !== undefined ? readBool(itemOptions.enabled, true) : baseEnabled;
      if (!enabled) continue;
      const enableOnEditable = itemOptions?.enableOnEditable ?? options.enableOnEditable ?? false;
      if (targetIsEditable && !enableOnEditable) continue;

      if (!matchesHotkey(parseHotkey(combo), event, isMac)) continue;
      if (itemOptions?.preventDefault ?? options.preventDefault ?? true) event.preventDefault();
      handler(event);
    }
  };

  window.addEventListener("keydown", onKeyDown);
  destroyRef?.onDestroy(() => window.removeEventListener("keydown", onKeyDown));
};

export type ElementTarget<T extends HTMLElement = HTMLElement> =
  ElementRef<T> | T | null | undefined | Signal<ElementRef<T> | T | null | undefined>;

const unwrapElement = <T extends HTMLElement>(target: ElementTarget<T>): T | null => {
  const raw = isSignal(target) ? target() : target;
  if (!raw) return null;
  return raw instanceof ElementRef ? raw.nativeElement : raw;
};

export interface ClickOutsideOptions {
  enabled?: boolean | Signal<boolean> | undefined;
  ignoreRefs?: readonly ElementTarget[] | Signal<readonly ElementTarget[]> | undefined;
}

const isInsideElement = (element: HTMLElement | null, target: Node | null, path: readonly EventTarget[]): boolean => {
  if (!element) return false;
  if (path.includes(element)) return true;
  return target !== null && element.contains(target);
};

/** Fires `handler` when `mousedown` or `touchstart` lands outside `element` (and any `ignoreRefs`). */
export const clickOutside = (
  element: ElementTarget,
  handler: (event: MouseEvent | TouchEvent) => void,
  options: ClickOutsideOptions = {},
): void => {
  const platformId = inject(PLATFORM_ID, { optional: true });
  const isBrowser = platformId ? isPlatformBrowser(platformId) : typeof document !== "undefined";
  if (!isBrowser) return;

  const doc = inject(DOCUMENT, { optional: true }) ?? (typeof document !== "undefined" ? document : null);
  const destroyRef = inject(DestroyRef, { optional: true });
  if (!doc) return;

  let lastTouchTime = 0;

  const onPointerDown = (event: MouseEvent | TouchEvent): void => {
    if (event.type === "touchstart") {
      lastTouchTime = Date.now();
    } else if (event.type === "mousedown" && Date.now() - lastTouchTime < 500) {
      return;
    }
    const enabled = isSignal(options.enabled) ? options.enabled() : (options.enabled ?? true);
    if (!enabled) return;
    const host = unwrapElement(element);
    if (!host) return;

    const target = event.target instanceof Node ? event.target : null;
    const path = typeof event.composedPath === "function" ? event.composedPath() : [];
    if (isInsideElement(host, target, path)) return;

    const ignores = isSignal(options.ignoreRefs) ? options.ignoreRefs() : options.ignoreRefs;
    if (ignores) {
      for (const extra of ignores) {
        if (isInsideElement(unwrapElement(extra), target, path)) return;
      }
    }
    handler(event);
  };

  doc.addEventListener("mousedown", onPointerDown);
  doc.addEventListener("touchstart", onPointerDown, { passive: true });
  destroyRef?.onDestroy(() => {
    doc.removeEventListener("mousedown", onPointerDown);
    doc.removeEventListener("touchstart", onPointerDown);
  });
};

export interface ElementSize {
  width: number;
  height: number;
}

/** Observes a DOM element's border-box dimensions via `ResizeObserver`. */
export const elementSizeSignal = (target: ElementTarget): Signal<ElementSize> => {
  const size = signal<ElementSize>({ width: 0, height: 0 });

  effect((onCleanup) => {
    const el = unwrapElement(target);
    if (!el) {
      size.set({ width: 0, height: 0 });
      return;
    }

    const measure = (): void => {
      const rect = el.getBoundingClientRect();
      const width = Math.round(rect.width * 100) / 100;
      const height = Math.round(rect.height * 100) / 100;
      size.update((prev) => (prev.width === width && prev.height === height ? prev : { width, height }));
    };

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(measure);
      observer.observe(el);
      onCleanup(() => observer.disconnect());
    } else if (typeof requestAnimationFrame === "function") {
      const id = requestAnimationFrame(measure);
      onCleanup(() => cancelAnimationFrame(id));
    }
  });

  return size.asReadonly();
};

export interface ViewportSize {
  width: number;
  height: number;
}

/** SSR- and hydration-safe viewport dimensions signal (`window.innerWidth` / `window.innerHeight`). */
export const viewportSizeSignal = (): Signal<ViewportSize> => {
  const platformId = inject(PLATFORM_ID, { optional: true });
  const destroyRef = inject(DestroyRef, { optional: true });
  const isBrowser = platformId ? isPlatformBrowser(platformId) : typeof window !== "undefined";

  const size = signal<ViewportSize>({ width: 0, height: 0 });

  if (isBrowser) {
    const update = (): void => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      size.update((prev) => (prev.width === width && prev.height === height ? prev : { width, height }));
    };
    try {
      afterNextRender(update);
    } catch {
      update();
    }
    window.addEventListener("resize", update, { passive: true });
    window.addEventListener("orientationchange", update, { passive: true });
    destroyRef?.onDestroy(() => {
      window.removeEventListener("resize", update);
      window.removeEventListener("orientationchange", update);
    });
  }
  return size.asReadonly();
};

export interface IntersectionSignalOptions {
  root?: Element | Document | null | undefined;
  rootMargin?: string | undefined;
  threshold?: number | readonly number[] | undefined;
  freezeOnceVisible?: boolean | undefined;
  enabled?: boolean | Signal<boolean> | undefined;
}

export interface IntersectionSignalReturn {
  readonly entry: Signal<IntersectionObserverEntry | null>;
  readonly isIntersecting: Signal<boolean>;
}

/** Tracks viewport/root intersection via `IntersectionObserver`, freezing cleanly without observer churn. */
export const intersectionSignal = (
  target: ElementTarget,
  options: IntersectionSignalOptions = {},
): IntersectionSignalReturn => {
  const { root = null, rootMargin = "0px", threshold = 0, freezeOnceVisible = false, enabled = true } = options;
  const entry = signal<IntersectionObserverEntry | null>(null);
  const isIntersecting = computed(() => Boolean(entry()?.isIntersecting));
  // Derived boolean computed ensures non-intersecting scroll updates do not re-trigger the effect.
  const frozen = computed(() => Boolean(freezeOnceVisible) && isIntersecting());

  effect((onCleanup) => {
    const isEnabled = isSignal(enabled) ? enabled() : enabled;
    if (!isEnabled || frozen() || typeof IntersectionObserver === "undefined") return;
    const el = unwrapElement(target);
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const latest = entries[entries.length - 1];
        if (latest) entry.set(latest);
      },
      { root, rootMargin, threshold: typeof threshold === "number" ? threshold : [...threshold] },
    );
    observer.observe(el);
    onCleanup(() => observer.disconnect());
  });

  return { entry: entry.asReadonly(), isIntersecting };
};

export interface WindowScrollPosition {
  x: number;
  y: number;
}

export type ScrollToWindow = (options: ScrollToOptions) => void;

/** SSR- and hydration-safe window scroll offset signal plus a safe `scrollTo` helper. */
export const windowScrollSignal = (): readonly [Signal<WindowScrollPosition>, ScrollToWindow] => {
  const platformId = inject(PLATFORM_ID, { optional: true });
  const destroyRef = inject(DestroyRef, { optional: true });
  const isBrowser = platformId ? isPlatformBrowser(platformId) : typeof window !== "undefined";

  const pos = signal<WindowScrollPosition>({ x: 0, y: 0 });

  if (isBrowser) {
    const update = (): void => {
      const x = Math.round(window.scrollX);
      const y = Math.round(window.scrollY);
      pos.update((prev) => (prev.x === x && prev.y === y ? prev : { x, y }));
    };
    try {
      afterNextRender(update);
    } catch {
      update();
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    destroyRef?.onDestroy(() => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    });
  }

  const scrollTo: ScrollToWindow = (options) => {
    if (typeof window !== "undefined") window.scrollTo(options);
  };

  return [pos.asReadonly(), scrollTo] as const;
};

/** Tracks pointer hover state (`mouseenter` / `mouseleave`) on an element target. */
export const hoverSignal = (target: ElementTarget): Signal<boolean> => {
  const hovered = signal(false);

  effect((onCleanup) => {
    const el = unwrapElement(target);
    if (!el) {
      hovered.set(false);
      return;
    }
    const onEnter = (): void => hovered.set(true);
    const onLeave = (): void => hovered.set(false);
    el.addEventListener("mouseenter", onEnter);
    el.addEventListener("mouseleave", onLeave);
    onCleanup(() => {
      el.removeEventListener("mouseenter", onEnter);
      el.removeEventListener("mouseleave", onLeave);
      hovered.set(false);
    });
  });

  return hovered.asReadonly();
};

export type MergeableRef<T> =
  WritableSignal<T | null> | ((node: T | null) => void) | { current: T | null } | null | undefined;

/** Merges multiple Angular writable signals, callback refs, or mutable ref objects into one setter. */
export const mergeElementRefs = <T>(...refs: readonly MergeableRef<T>[]): ((node: T | null) => void) => {
  return (node: T | null) => {
    for (const ref of refs) {
      if (!ref) continue;
      if (isSignal(ref) && "set" in ref) {
        (ref as WritableSignal<T | null>).set(node);
      } else if (typeof ref === "function") {
        ref(node);
      } else {
        ref.current = node;
      }
    }
  };
};

/** SSR-safe signal: `false` on server and initial render, `true` after browser hydration. */
export const hydratedSignal = (): Signal<boolean> => {
  const hydrated = signal(false);
  try {
    afterNextRender(() => hydrated.set(true));
  } catch {
    if (typeof window !== "undefined") hydrated.set(true);
  }
  return hydrated.asReadonly();
};

/** SSR-safe declarative interval that pauses when `delayMs` is `null` and cleans up automatically via `DestroyRef`. */
export const createInterval = (callback: () => void, delayMs: number | null | Signal<number | null>): void => {
  const platformId = inject(PLATFORM_ID, { optional: true });
  const isBrowser = platformId ? isPlatformBrowser(platformId) : typeof window !== "undefined";
  if (!isBrowser) return;

  const destroyRef = inject(DestroyRef, { optional: true });
  if (isSignal(delayMs)) {
    effect((onCleanup) => {
      const ms = delayMs();
      if (ms === null || ms < 0) return;
      const id = setInterval(callback, ms);
      onCleanup(() => clearInterval(id));
    });
    return;
  }
  if (delayMs === null || delayMs < 0) return;
  const id = setInterval(callback, delayMs);
  destroyRef?.onDestroy(() => clearInterval(id));
};

export interface TimeoutOptions {
  autoStart?: boolean | undefined;
}

export interface TimeoutController {
  readonly start: () => void;
  readonly clear: () => void;
  readonly isPending: Signal<boolean>;
}

/** SSR-safe declarative or imperative `setTimeout` controller supporting static or reactive `delayMs`. */
export const createTimeout = (
  callback: () => void,
  delayMs: number | null | Signal<number | null>,
  options: TimeoutOptions = {},
): TimeoutController => {
  const { autoStart = true } = options;
  const platformId = inject(PLATFORM_ID, { optional: true });
  const isBrowser = platformId ? isPlatformBrowser(platformId) : typeof window !== "undefined";
  const destroyRef = inject(DestroyRef, { optional: true });
  const isPending = signal(false);
  let timer: ReturnType<typeof setTimeout> | null = null;

  const readDelay = (): number | null => (isSignal(delayMs) ? delayMs() : delayMs);

  const clear = (): void => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    isPending.set(false);
  };

  const start = (): void => {
    clear();
    const ms = readDelay();
    if (!isBrowser || ms === null || ms < 0) return;
    isPending.set(true);
    timer = setTimeout(() => {
      timer = null;
      isPending.set(false);
      callback();
    }, ms);
  };

  destroyRef?.onDestroy(clear);

  if (autoStart && isBrowser) {
    if (isSignal(delayMs)) {
      effect((onCleanup) => {
        const ms = delayMs();
        if (ms === null || ms < 0) {
          clear();
          return;
        }
        start();
        onCleanup(clear);
      });
    } else if (delayMs !== null && delayMs >= 0) {
      start();
    }
  }

  return { start, clear, isPending: isPending.asReadonly() };
};

/** Standalone template directive for outside-click detection (`(fastClickOutside)="close()"`). */
@Directive({ selector: "[fastClickOutside]" })
export class FastClickOutsideDirective {
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  readonly enabled = input(true, { alias: "fastClickOutsideEnabled", transform: booleanAttribute });
  readonly ignoreRefs = input<readonly ElementTarget[]>([], { alias: "fastClickOutsideIgnore" });
  readonly fastClickOutside = output<MouseEvent | TouchEvent>();

  constructor() {
    clickOutside(this.elementRef, (event) => this.fastClickOutside.emit(event), {
      enabled: this.enabled,
      ignoreRefs: this.ignoreRefs,
    });
  }
}

/** Standalone template directive exposing hover state (`#hover="fastHover"` -> `hover.hovered()`). */
@Directive({ selector: "[fastHover]", exportAs: "fastHover" })
export class FastHoverDirective {
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  readonly hovered: Signal<boolean> = hoverSignal(this.elementRef);
}
