import "@angular/compiler";
import { ApplicationRef, Component, computed, isSignal, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { BrowserTestingModule, platformBrowserTesting } from "@angular/platform-browser/testing";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { provideFastUi } from "@primecoderin/fast-ui-angular";
import {
  FastClickOutsideDirective,
  FastHoverDirective,
  breakpointSignal,
  clickOutside,
  colorSchemeSignal,
  controllableSignal,
  createClipboard,
  createDebouncedCallback,
  createDisclosure,
  createInterval,
  createTimeout,
  debouncedSignal,
  elementSizeSignal,
  hoverSignal,
  hydratedSignal,
  injectAppToast,
  injectHotkeys,
  injectTheme,
  intersectionSignal,
  localStorageSignal,
  mediaQuerySignal,
  mergeElementRefs,
  onlineSignal,
  previousSignal,
  reducedMotionSignal,
  sessionStorageSignal,
  throttledSignal,
  toggleSignal,
  useDocumentTitle,
  viewportSizeSignal,
  windowScrollSignal,
} from "@primecoderin/fast-ui-angular/signals";

beforeAll(() => {
  try {
    TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
  } catch {
    // Already initialized.
  }
});

beforeEach(() => {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    providers: [provideFastUi({ themeMode: "light", direction: "ltr" })],
  });
  localStorage.clear();
  sessionStorage.clear();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("All 29 @primecoderin/fast-ui-angular/signals primitives and 2 directives", () => {
  it("tests context, state, disclosure, toggle, previous, controllable, debounce, and throttle signals", () => {
    vi.useFakeTimers();

    const theme = TestBed.runInInjectionContext(() => injectTheme());
    expect(theme.themeMode()).toBe("light");
    expect(theme.direction()).toBe("ltr");

    const toast = TestBed.runInInjectionContext(() => injectAppToast());
    expect(typeof toast.success).toBe("function");

    const disc = TestBed.runInInjectionContext(() => createDisclosure({ defaultOpen: false }));
    expect(disc.open()).toBe(false);
    disc.onOpen();
    expect(disc.open()).toBe(true);
    disc.onClose();
    expect(disc.open()).toBe(false);
    disc.onToggle();
    expect(disc.open()).toBe(true);

    const [mode, toggle] = toggleSignal(["a", "b", "c"] as const);
    expect(mode()).toBe("a");
    toggle();
    expect(mode()).toBe("b");
    toggle("c");
    expect(mode()).toBe("c");

    const [ctrlVal, setCtrlVal] = controllableSignal({ defaultValue: 10 });
    expect(ctrlVal()).toBe(10);
    setCtrlVal(42);
    expect(ctrlVal()).toBe(42);

    const src = signal("alpha");
    const prev = TestBed.runInInjectionContext(() => previousSignal(src));
    expect(prev()).toBeUndefined();
    src.set("beta");
    // Synchronous computed tracking — no flushEffects() needed.
    expect(prev()).toBe("alpha");
    src.set("gamma");
    expect(prev()).toBe("beta");

    const live = signal("x");
    const debounced = TestBed.runInInjectionContext(() => debouncedSignal(live, 200));
    const throttled = TestBed.runInInjectionContext(() => throttledSignal(live, 200));
    TestBed.flushEffects();
    live.set("xy");
    TestBed.flushEffects();
    expect(debounced()).toBe("x");
    vi.advanceTimersByTime(250);
    expect(debounced()).toBe("xy");
    expect(throttled()).toBe("xy");

    let called = 0;
    const debouncedFn = TestBed.runInInjectionContext(() =>
      createDebouncedCallback(() => {
        called += 1;
      }, 100),
    );
    debouncedFn();
    debouncedFn();
    expect(called).toBe(0);
    vi.advanceTimersByTime(120);
    expect(called).toBe(1);
    debouncedFn.cancel();
  });

  it("tests localStorageSignal, sessionStorageSignal (callable WritableSignal), and createClipboard", async () => {
    const ls = TestBed.runInInjectionContext(() => localStorageSignal("test-ls-key", 5));
    expect(isSignal(ls)).toBe(true);
    const doubled = computed(() => ls() * 2);
    expect(ls()).toBe(5);
    expect(doubled()).toBe(10);
    ls.set(99);
    expect(ls()).toBe(99);
    expect(doubled()).toBe(198);
    expect(localStorage.getItem("test-ls-key")).toBe("99");
    ls.update((prev) => prev + 1);
    expect(ls()).toBe(100);
    expect(localStorage.getItem("test-ls-key")).toBe("100");
    ls.remove();
    expect(ls()).toBe(5);

    const ss = TestBed.runInInjectionContext(() => sessionStorageSignal("test-ss-key", "init"));
    expect(isSignal(ss)).toBe(true);
    expect(ss()).toBe("init");
    ss.set("saved");
    expect(ss()).toBe("saved");
    ss.update((prev) => `${prev}!`);
    expect(ss()).toBe("saved!");
    ss.remove();
    expect(ss()).toBe("init");

    const clip = TestBed.runInInjectionContext(() => createClipboard());
    expect(clip.copied()).toBe(false);
    expect(typeof clip.copy).toBe("function");
    expect(typeof clip.reset).toBe("function");
  });

  it("tests mediaQuery, breakpoint, reducedMotion, colorScheme, online, useDocumentTitle, viewport, scroll, and hydrated", () => {
    const mq = TestBed.runInInjectionContext(() => mediaQuerySignal("(min-width: 768px)"));
    expect(typeof mq()).toBe("boolean");

    const bp = TestBed.runInInjectionContext(() => breakpointSignal());
    expect(["base", "sm", "md", "lg", "xl", "2xl"]).toContain(bp().current);

    const rm = TestBed.runInInjectionContext(() => reducedMotionSignal());
    expect(typeof rm()).toBe("boolean");

    const cs = TestBed.runInInjectionContext(() => colorSchemeSignal());
    expect(["light", "dark"]).toContain(cs());

    const online = TestBed.runInInjectionContext(() => onlineSignal());
    expect(typeof online()).toBe("boolean");

    document.title = "Original Title";
    const titleSig = signal("Fast UI Angular");
    TestBed.runInInjectionContext(() => useDocumentTitle(titleSig));
    TestBed.flushEffects();
    expect(document.title).toBe("Fast UI Angular");

    const vp = TestBed.runInInjectionContext(() => viewportSizeSignal());
    expect(vp().width).toBeGreaterThanOrEqual(0);

    const [scrollPos, scrollTo] = TestBed.runInInjectionContext(() => windowScrollSignal());
    expect(scrollPos().x).toBeGreaterThanOrEqual(0);
    expect(typeof scrollTo).toBe("function");

    const hydrated = TestBed.runInInjectionContext(() => hydratedSignal());
    expect(typeof hydrated()).toBe("boolean");
  });

  it("tests DOM signals (clickOutside, elementSize, intersection, hover, mergeElementRefs), hotkeys, timers, and template directives", () => {
    vi.useFakeTimers();

    const target = document.createElement("div");
    document.body.appendChild(target);
    const targetSig = signal<HTMLElement | null>(target);

    let outsideHits = 0;
    TestBed.runInInjectionContext(() => clickOutside(targetSig, () => (outsideHits += 1)));
    TestBed.flushEffects();
    document.body.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
    expect(outsideHits).toBe(1);

    const elSize = TestBed.runInInjectionContext(() => elementSizeSignal(targetSig));
    expect(elSize().width).toBeGreaterThanOrEqual(0);

    const inter = TestBed.runInInjectionContext(() => intersectionSignal(targetSig));
    expect(typeof inter.isIntersecting()).toBe("boolean");

    const hovered = TestBed.runInInjectionContext(() => hoverSignal(targetSig));
    TestBed.flushEffects();
    target.dispatchEvent(new MouseEvent("mouseenter"));
    expect(hovered()).toBe(true);
    target.dispatchEvent(new MouseEvent("mouseleave"));
    expect(hovered()).toBe(false);

    const refA = signal<HTMLElement | null>(null);
    let refB: HTMLElement | null = null;
    const merged = mergeElementRefs<HTMLElement>(refA, (n) => {
      refB = n;
    });
    merged(target);
    expect(refA()).toBe(target);
    expect(refB).toBe(target);

    let hotkeyFired = 0;
    TestBed.runInInjectionContext(() => injectHotkeys([["alt+k", () => (hotkeyFired += 1)]]));
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", altKey: true, bubbles: true }));
    expect(hotkeyFired).toBe(1);

    let intervalCount = 0;
    TestBed.runInInjectionContext(() => createInterval(() => (intervalCount += 1), 100));
    TestBed.flushEffects();
    vi.advanceTimersByTime(350);
    expect(intervalCount).toBe(3);

    let timeoutFired = 0;
    const tCtrl = TestBed.runInInjectionContext(() =>
      createTimeout(() => (timeoutFired += 1), 100, { autoStart: false }),
    );
    expect(timeoutFired).toBe(0);
    tCtrl.start();
    vi.advanceTimersByTime(120);
    expect(timeoutFired).toBe(1);

    // Template directives: FastClickOutsideDirective & FastHoverDirective
    class DirectiveHostComponent {
      outside = 0;
    }
    Component({
      imports: [FastClickOutsideDirective, FastHoverDirective],
      template: `<div #h="fastHover" fastHover (fastClickOutside)="outside = outside + 1">{{ h.hovered() }}</div>`,
    })(DirectiveHostComponent);
    const fixture = TestBed.createComponent(DirectiveHostComponent);
    fixture.detectChanges();
    const div = (fixture.nativeElement as HTMLElement).querySelector("div")!;
    div.dispatchEvent(new MouseEvent("mouseenter"));
    fixture.detectChanges();
    expect(div.textContent?.trim()).toBe("true");
    document.body.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
    expect(fixture.componentInstance.outside).toBe(1);

    target.remove();
  });

  it("prevents observer churn in intersectionSignal(freezeOnceVisible) and syncs localStorageSignal after hydration", () => {
    // 1. Pre-populated storage starts SSR-safe then syncs on ApplicationRef.tick() (afterNextRender)
    localStorage.setItem("hydrated-key", JSON.stringify("stored-value"));
    const ls = TestBed.runInInjectionContext(() => localStorageSignal("hydrated-key", "ssr-default"));
    expect(ls()).toBe("ssr-default");
    TestBed.inject(ApplicationRef).tick();
    expect(ls()).toBe("stored-value");

    // 2. intersectionSignal(freezeOnceVisible: true) must NOT recreate observer on non-intersecting callbacks
    const origIO = globalThis.IntersectionObserver;
    let createCount = 0;
    let disconnectCount = 0;
    let lastCb: IntersectionObserverCallback | null = null;
    class MockIO implements IntersectionObserver {
      readonly root = null;
      readonly rootMargin = "0px";
      readonly scrollMargin = "0px";
      readonly thresholds = [0];
      constructor(cb: IntersectionObserverCallback) {
        createCount += 1;
        lastCb = cb;
      }
      observe(): void {}
      unobserve(): void {}
      disconnect(): void {
        disconnectCount += 1;
      }
      takeRecords(): IntersectionObserverEntry[] {
        return [];
      }
    }
    globalThis.IntersectionObserver = MockIO as unknown as typeof IntersectionObserver;
    try {
      const el = document.createElement("div");
      const targetSig = signal<HTMLElement | null>(el);
      const inter = TestBed.runInInjectionContext(() => intersectionSignal(targetSig, { freezeOnceVisible: true }));
      TestBed.flushEffects();
      expect(createCount).toBe(1);

      // Emit 3 non-intersecting entries: observer must stay at 1 (no churn!)
      for (let i = 0; i < 3; i++) {
        lastCb!([{ isIntersecting: false } as IntersectionObserverEntry], {} as IntersectionObserver);
        TestBed.flushEffects();
      }
      expect(createCount).toBe(1);
      expect(inter.isIntersecting()).toBe(false);

      // Once visible: freezes & disconnects observer
      lastCb!([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver);
      TestBed.flushEffects();
      expect(inter.isIntersecting()).toBe(true);
      expect(disconnectCount).toBe(1);
      expect(createCount).toBe(1);
    } finally {
      globalThis.IntersectionObserver = origIO;
    }
  });
});
