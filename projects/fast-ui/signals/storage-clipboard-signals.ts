import { isPlatformBrowser } from "@angular/common";
import {
  afterNextRender,
  DestroyRef,
  inject,
  PLATFORM_ID,
  signal,
  type Signal,
  type WritableSignal,
} from "@angular/core";
import { deserializeStorageValue, serializeStorageValue, STORAGE_SYNC_EVENT } from "./storage-value";

export interface StorageSignalOptions<T> {
  serialize?: ((value: T) => string) | undefined;
  deserialize?: ((raw: string) => T) | undefined;
}

export interface StorageSignal<T> extends WritableSignal<T> {
  /** Sets a new value, persisting to Web Storage. */
  set(value: T): void;
  /** Computes and persists a new value from the previous stored value. */
  set(updater: (previous: T) => T): void;
  set(next: T | ((previous: T) => T)): void;
  /** Removes the key from Web Storage and resets the signal to `defaultValue`. */
  readonly remove: () => void;
}

type StorageArea = "local" | "session";

interface StorageSyncDetail {
  area: StorageArea;
  key: string;
}

const getStorage = (area: StorageArea): Storage | null => {
  if (typeof window === "undefined") return null;
  try {
    return area === "local" ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
};

const createWebStorageSignal = <T>(
  area: StorageArea,
  key: string,
  defaultValue: T,
  options?: StorageSignalOptions<T>,
): StorageSignal<T> => {
  const platformId = inject(PLATFORM_ID, { optional: true });
  const destroyRef = inject(DestroyRef, { optional: true });
  const isBrowser = platformId ? isPlatformBrowser(platformId) : typeof window !== "undefined";
  const serialize = options?.serialize ?? serializeStorageValue;

  const parse = (raw: string | null): T => {
    if (raw === null) return defaultValue;
    if (options?.deserialize) {
      try {
        return options.deserialize(raw);
      } catch {
        return defaultValue;
      }
    }
    return deserializeStorageValue(raw, defaultValue);
  };

  const readCurrent = (): T => {
    if (!isBrowser) return defaultValue;
    const storage = getStorage(area);
    if (!storage) return defaultValue;
    try {
      return parse(storage.getItem(key));
    } catch {
      return defaultValue;
    }
  };

  // Start with SSR-safe defaultValue so server HTML matches first client render, then sync after hydration.
  const state: WritableSignal<T> = signal<T>(defaultValue);
  const rawSet = state.set.bind(state);
  let hydrated = false;
  let writtenBeforeHydration = false;
  let storageWritable = true;

  if (isBrowser) {
    try {
      afterNextRender(() => {
        hydrated = true;
        if (!writtenBeforeHydration) rawSet(readCurrent());
      });
    } catch {
      hydrated = true;
      rawSet(readCurrent());
    }

    const storage = getStorage(area);
    const onNative = (event: StorageEvent): void => {
      if (event.storageArea === storage && (event.key === null || event.key === key)) {
        rawSet(readCurrent());
      }
    };
    const onSameTab = (event: Event): void => {
      const detail = (event as CustomEvent<StorageSyncDetail>).detail;
      if (detail && detail.area === area && detail.key === key) {
        rawSet(readCurrent());
      }
    };
    window.addEventListener("storage", onNative);
    window.addEventListener(STORAGE_SYNC_EVENT, onSameTab);
    destroyRef?.onDestroy(() => {
      window.removeEventListener("storage", onNative);
      window.removeEventListener(STORAGE_SYNC_EVENT, onSameTab);
    });
  }

  const emitSync = (): void => {
    if (typeof window === "undefined") return;
    window.dispatchEvent(new CustomEvent<StorageSyncDetail>(STORAGE_SYNC_EVENT, { detail: { area, key } }));
  };

  const currentForUpdate = (): T => {
    if (!isBrowser || hydrated || writtenBeforeHydration || !storageWritable) return state();
    return readCurrent();
  };

  const writeAndSync = (resolved: T): void => {
    writtenBeforeHydration = true;
    rawSet(resolved);
    const storage = getStorage(area);
    if (!storage) {
      storageWritable = false;
      return;
    }
    try {
      storage.setItem(key, serialize(resolved));
      storageWritable = true;
      emitSync();
    } catch {
      storageWritable = false;
      // Ignore quota / restricted storage errors.
    }
  };

  const set = (next: T | ((previous: T) => T)): void => {
    const current = currentForUpdate();
    const resolved = typeof next === "function" ? (next as (previous: T) => T)(current) : next;
    writeAndSync(resolved);
  };

  const update = (updateFn: (previous: T) => T): void => {
    const current = currentForUpdate();
    writeAndSync(updateFn(current));
  };

  const remove = (): void => {
    writtenBeforeHydration = true;
    rawSet(defaultValue);
    const storage = getStorage(area);
    if (!storage) return;
    try {
      storage.removeItem(key);
      emitSync();
    } catch {
      // Ignore restricted storage errors.
    }
  };

  const storageSignal = state as unknown as StorageSignal<T>;
  Object.defineProperties(storageSignal, {
    set: { value: set, enumerable: true, configurable: true },
    update: { value: update, enumerable: true, configurable: true },
    remove: { value: remove, enumerable: true, configurable: true },
  });

  return storageSignal;
};

/** SSR- and hydration-safe `localStorage` signal with same-tab and cross-tab synchronization. */
export const localStorageSignal = <T>(
  key: string,
  defaultValue: T,
  options?: StorageSignalOptions<T>,
): StorageSignal<T> => createWebStorageSignal("local", key, defaultValue, options);

/** SSR- and hydration-safe `sessionStorage` signal with same-tab synchronization. */
export const sessionStorageSignal = <T>(
  key: string,
  defaultValue: T,
  options?: StorageSignalOptions<T>,
): StorageSignal<T> => createWebStorageSignal("session", key, defaultValue, options);

export interface ClipboardOptions {
  timeoutMs?: number | undefined;
}

export interface ClipboardController {
  readonly copy: (text: string) => Promise<boolean>;
  readonly copied: Signal<boolean>;
  readonly error: Signal<Error | null>;
  readonly reset: () => void;
}

/** Copies text via the Async Clipboard API with a timed `copied` signal. */
export const createClipboard = (options: ClipboardOptions = {}): ClipboardController => {
  const { timeoutMs = 2000 } = options;
  const destroyRef = inject(DestroyRef, { optional: true });
  const copied = signal(false);
  const error = signal<Error | null>(null);
  let timer: ReturnType<typeof setTimeout> | null = null;
  let destroyed = false;

  const clearTimer = (): void => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  };

  destroyRef?.onDestroy(() => {
    destroyed = true;
    clearTimer();
  });

  const reset = (): void => {
    clearTimer();
    copied.set(false);
    error.set(null);
  };

  const copy = async (text: string): Promise<boolean> => {
    clearTimer();
    if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
      if (!destroyed) {
        copied.set(false);
        error.set(new Error("Clipboard API is not available in this environment."));
      }
      return false;
    }
    try {
      await navigator.clipboard.writeText(text);
      if (destroyed) return true;
      error.set(null);
      copied.set(true);
      if (timeoutMs > 0) {
        timer = setTimeout(() => {
          timer = null;
          if (!destroyed) copied.set(false);
        }, timeoutMs);
      }
      return true;
    } catch (caught) {
      if (!destroyed) {
        copied.set(false);
        error.set(caught instanceof Error ? caught : new Error(String(caught)));
      }
      return false;
    }
  };

  return { copy, copied: copied.asReadonly(), error: error.asReadonly(), reset };
};
