import { isPlatformBrowser } from "@angular/common";
import {
  computed,
  DestroyRef,
  effect,
  inject,
  PLATFORM_ID,
  signal,
  untracked,
  type Signal,
  type WritableSignal,
} from "@angular/core";

export interface ControllableSignalOptions<T> {
  /** External controlled signal (returns `undefined` when uncontrolled). */
  value?: Signal<T | undefined> | undefined;
  /** Initial value when running uncontrolled. */
  defaultValue: T;
  /** Called whenever the value changes. */
  onValueChange?: ((value: T) => void) | undefined;
}

/** Manages a value that can be controlled by an external signal or uncontrolled internally. */
export const controllableSignal = <T>(
  options: ControllableSignalOptions<T>,
): readonly [Signal<T>, (next: T | ((previous: T) => T)) => void] => {
  const uncontrolled = signal<T>(options.defaultValue);
  const current = computed<T>(() => {
    const controlled = options.value?.();
    return controlled !== undefined ? controlled : uncontrolled();
  });

  const setValue = (next: T | ((previous: T) => T)): void => {
    const prev = current();
    const resolved = typeof next === "function" ? (next as (previous: T) => T)(prev) : next;
    if (Object.is(resolved, prev)) return;
    if (options.value?.() === undefined) uncontrolled.set(resolved);
    options.onValueChange?.(resolved);
  };

  return [current, setValue] as const;
};

export interface DisclosureOptions {
  open?: Signal<boolean | undefined> | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  onOpen?: (() => void) | undefined;
  onClose?: (() => void) | undefined;
}

export interface DisclosureController {
  readonly open: Signal<boolean>;
  readonly onOpen: () => void;
  readonly onClose: () => void;
  readonly onToggle: () => void;
  readonly onOpenChange: (nextOpen: boolean) => void;
}

/** Manages open/close state aligned with `FastDialogComponent`, `FastDrawerComponent`, `FastPopoverComponent`, etc. */
export const createDisclosure = (options: DisclosureOptions = {}): DisclosureController => {
  const [open, setOpen] = controllableSignal<boolean>({
    value: options.open,
    defaultValue: options.defaultOpen ?? false,
    onValueChange: (next) => {
      options.onOpenChange?.(next);
      if (next) options.onOpen?.();
      else options.onClose?.();
    },
  });

  return {
    open,
    onOpen: () => setOpen(true),
    onClose: () => setOpen(false),
    onToggle: () => setOpen((prev) => !prev),
    onOpenChange: (nextOpen: boolean) => setOpen(nextOpen),
  };
};

/** Returns a signal that updates `delayMs` after `source()` stops changing (synchronous when `delayMs <= 0`). */
export const debouncedSignal = <T>(source: Signal<T>, delayMs: number): Signal<T> => {
  if (delayMs <= 0) return computed(() => source());
  const platformId = inject(PLATFORM_ID, { optional: true });
  const isBrowser = platformId ? isPlatformBrowser(platformId) : typeof window !== "undefined";
  const hasSettled = signal(false);
  const debounced = signal<T>(undefined as T);
  let initialized = false;
  let initialValue!: T;

  effect((onCleanup) => {
    const value = source();
    if (!initialized) {
      initialized = true;
      initialValue = value;
      debounced.set(value);
      hasSettled.set(true);
      return;
    }
    if (!hasSettled()) {
      debounced.set(initialValue);
      hasSettled.set(true);
      if (Object.is(value, initialValue)) return;
    }
    if (!isBrowser) {
      debounced.set(value);
      return;
    }
    const timer = setTimeout(() => debounced.set(value), delayMs);
    onCleanup(() => clearTimeout(timer));
  });

  return computed<T>(() => {
    if (hasSettled()) return debounced();
    if (!initialized) {
      initialValue = untracked(() => source());
      initialized = true;
    }
    return initialValue;
  });
};

export interface DebouncedCallback<Args extends readonly unknown[]> {
  (...args: Args): void;
  cancel: () => void;
  flush: () => void;
}

/** Creates a debounced callback with `.cancel()` and `.flush()`, automatically cancelled on destroy. */
export const createDebouncedCallback = <Args extends readonly unknown[]>(
  callback: (...args: Args) => void,
  delayMs: number,
): DebouncedCallback<Args> => {
  const destroyRef = inject(DestroyRef, { optional: true });
  let timer: ReturnType<typeof setTimeout> | null = null;
  let pendingArgs: Args | null = null;

  const cancel = (): void => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    pendingArgs = null;
  };

  const flush = (): void => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    const args = pendingArgs;
    pendingArgs = null;
    if (args !== null) callback(...args);
  };

  destroyRef?.onDestroy(cancel);

  const fn = ((...args: Args): void => {
    if (timer !== null) clearTimeout(timer);
    if (delayMs <= 0) {
      timer = null;
      pendingArgs = null;
      callback(...args);
      return;
    }
    pendingArgs = args;
    timer = setTimeout(() => {
      timer = null;
      const current = pendingArgs;
      pendingArgs = null;
      if (current !== null) callback(...current);
    }, delayMs);
  }) as DebouncedCallback<Args>;

  fn.cancel = cancel;
  fn.flush = flush;
  return fn;
};

/** Limits how often the returned signal updates to at most once every `intervalMs`, delivering the trailing value. */
export const throttledSignal = <T>(source: Signal<T>, intervalMs: number): Signal<T> => {
  if (intervalMs <= 0) return computed(() => source());
  const platformId = inject(PLATFORM_ID, { optional: true });
  const isBrowser = platformId ? isPlatformBrowser(platformId) : typeof window !== "undefined";
  const hasSettled = signal(false);
  const throttled = signal<T>(undefined as T);
  let initialized = false;
  let initialValue!: T;
  let lastUpdated = 0;

  effect((onCleanup) => {
    const value = source();
    if (!initialized) {
      initialized = true;
      initialValue = value;
      lastUpdated = Date.now();
      throttled.set(value);
      hasSettled.set(true);
      return;
    }
    if (!hasSettled()) {
      throttled.set(initialValue);
      hasSettled.set(true);
      if (Object.is(value, initialValue)) {
        lastUpdated = Date.now();
        return;
      }
    }
    if (!isBrowser) {
      throttled.set(value);
      return;
    }
    const elapsed = Date.now() - lastUpdated;
    const remaining = lastUpdated === 0 ? 0 : Math.max(0, intervalMs - elapsed);
    const timer = setTimeout(() => {
      lastUpdated = Date.now();
      throttled.set(value);
    }, remaining);
    onCleanup(() => clearTimeout(timer));
  });

  return computed<T>(() => {
    if (hasSettled()) return throttled();
    if (!initialized) {
      initialValue = untracked(() => source());
      initialized = true;
    }
    return initialValue;
  });
};

/** Toggles a boolean signal or cycles through an ordered tuple of values. */
export function toggleSignal(initialValue?: boolean): readonly [Signal<boolean>, (next?: boolean) => void];
export function toggleSignal<T>(options: readonly [T, ...T[]]): readonly [Signal<T>, (next?: T) => void];
export function toggleSignal<T = boolean>(
  optionsOrInitial: boolean | readonly [T, ...T[]] = false,
): readonly [Signal<T>, (next?: T) => void] {
  const options = Array.isArray(optionsOrInitial)
    ? (optionsOrInitial as readonly [T, ...T[]])
    : ([Boolean(optionsOrInitial), !optionsOrInitial] as unknown as readonly [T, ...T[]]);
  const current: WritableSignal<T> = signal<T>(options[0]);

  const toggle = (next?: T): void => {
    if (next !== undefined) {
      current.set(next);
      return;
    }
    current.update((val) => {
      const idx = options.findIndex((item) => Object.is(item, val));
      return options[idx === -1 ? 0 : (idx + 1) % options.length] ?? options[0];
    });
  };

  return [current.asReadonly(), toggle] as const;
}

/** Tracks the previous distinct value of `source()` synchronously via `computed`. */
export const previousSignal = <T>(source: Signal<T>): Signal<T | undefined> => {
  let hasLast = false;
  let last!: T;
  let previous: T | undefined = undefined;
  return computed<T | undefined>(() => {
    const next = source();
    if (!hasLast) {
      hasLast = true;
      last = next;
      return undefined;
    }
    if (!Object.is(next, last)) {
      previous = last;
      last = next;
    }
    return previous;
  });
};
