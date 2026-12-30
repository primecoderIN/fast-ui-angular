/**
 * Finds the first editable/interactive form control inside `container` (used by Dialog & Drawer initial focus).
 */
export const findFirstField = (container: HTMLElement | null): HTMLElement | null =>
  container?.querySelector<HTMLElement>(
    'input:not([type="hidden"]):not([tabindex="-1"]):not(:disabled), textarea:not(:disabled), [role="combobox"]:not([data-disabled])',
  ) ?? null;

/** Schedules focus on a matching descendant or element after the current render flushes (zoneless-safe). */
export const focusSoon = (resolve: () => HTMLElement | null | undefined): void => {
  const attempt = (): boolean => {
    const el = resolve();
    if (el) {
      el.focus();
      return true;
    }
    return false;
  };
  if (typeof queueMicrotask === "function") {
    queueMicrotask(() => {
      if (!attempt() && typeof requestAnimationFrame === "function") {
        requestAnimationFrame(() => {
          attempt();
        });
      }
    });
  } else {
    attempt();
  }
};

/** Safely restores focus to a previously active HTMLElement if it is still connected in the DOM. */
export const restoreFocus = (el: HTMLElement | null | undefined): void => {
  if (el && el.isConnected) {
    focusSoon(() => (el.isConnected ? el : null));
  }
};

/** Checks whether a button/item element is disabled via attribute or aria-disabled. */
export const isElementDisabled = (el: HTMLElement): boolean =>
  el.hasAttribute("disabled") || el.getAttribute("aria-disabled") === "true" || el.hasAttribute("data-disabled");

/**
 * Moves focus among matching elements inside `container` skipping disabled items.
 * Returns the newly focused index, or `-1` if no focusable item was found.
 */
export const moveFocusInList = (
  items: readonly HTMLElement[],
  currentIndex: number,
  delta: 1 | -1 | "first" | "last",
): number => {
  const len = items.length;
  if (len === 0) return -1;

  if (delta === "first") {
    for (let i = 0; i < len; i++) {
      if (!isElementDisabled(items[i]!)) {
        items[i]!.focus();
        return i;
      }
    }
    return -1;
  }

  if (delta === "last") {
    for (let i = len - 1; i >= 0; i--) {
      if (!isElementDisabled(items[i]!)) {
        items[i]!.focus();
        return i;
      }
    }
    return -1;
  }

  const start = currentIndex < 0 ? (delta === 1 ? -1 : len) : currentIndex;
  for (let step = 1; step <= len; step++) {
    const idx = (start + step * delta + len) % len;
    if (!isElementDisabled(items[idx]!)) {
      items[idx]!.focus();
      return idx;
    }
  }
  return -1;
};

let scrollLockCount = 0;
let previousOverflow = "";

/** Reference-counted body scroll lock for modal overlays (Dialog, Drawer, CommandPalette). */
export const acquireScrollLock = (doc: Document): (() => void) => {
  if (typeof window === "undefined" || !doc.body) return () => {};
  if (scrollLockCount === 0) {
    previousOverflow = doc.body.style.overflow;
    doc.body.style.overflow = "hidden";
  }
  scrollLockCount += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    scrollLockCount = Math.max(0, scrollLockCount - 1);
    if (scrollLockCount === 0) {
      doc.body.style.overflow = previousOverflow;
    }
  };
};
