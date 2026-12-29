import { DestroyRef, inject, Injectable, signal, type Signal } from "@angular/core";

export const TOAST_TIMEOUT_MS = 5000;
export const TOAST_LIMIT = 4;

export type ToastIntent = "success" | "error" | "warning" | "info" | "loading";

export interface ToastLabels {
  titles: Record<ToastIntent, string>;
  dismiss: string;
  region: string;
}

export interface ToastLabelsInput {
  titles?: Partial<Record<ToastIntent, string>> | undefined;
  dismiss?: string | undefined;
  region?: string | undefined;
}

export const ENGLISH_TOAST_LABELS: ToastLabels = {
  titles: {
    success: "Success",
    warning: "Attention",
    error: "Unable to complete",
    info: "Update",
    loading: "Loading",
  },
  dismiss: "Dismiss notification",
  region: "Notifications",
};

export interface ToastOptions {
  /** Showing a toast with the same id replaces the visible one instead of stacking. */
  id?: string | undefined;
  /** `"intent"` uses semantic colours; `"brand"` follows `--fast-primary*` runtime branding. */
  tone?: "intent" | "brand" | undefined;
  /** Custom auto-dismiss timeout in milliseconds. Defaults to 5000ms (`0` disables auto-dismiss). */
  timeoutMs?: number | undefined;
}

/** Messages displayed across the lifecycle of `FastToastService.promise(...)`. */
export interface ToastPromiseMessages<T> {
  loading: string;
  success: string | ((value: T) => string);
  error: string | ((error: unknown) => string);
}

/** Partial update payload accepted by `FastToastService.update(...)`. */
export interface ToastUpdatePatch {
  intent?: ToastIntent | undefined;
  message?: string | undefined;
  tone?: "intent" | "brand" | undefined;
  timeoutMs?: number | undefined;
}

export interface ToastEntry {
  readonly id: string;
  readonly intent: ToastIntent;
  readonly message: string;
  readonly tone: "intent" | "brand";
  readonly timeoutMs: number;
  readonly updateKey: number;
  readonly priority: "high" | "low";
  readonly paused: boolean;
}

interface TimerState {
  handle: ReturnType<typeof setTimeout> | null;
  remainingMs: number;
  startedAt: number;
}

/**
 * Signal-backed application toast service. Equivalent of React's `useAppToast()`.
 * Inject directly via `inject(FastToastService)` or `injectAppToast()`.
 */
@Injectable({ providedIn: "root" })
export class FastToastService {
  private readonly _toasts = signal<readonly ToastEntry[]>([]);
  private readonly timers = new Map<string, TimerState>();
  private sequence = 0;

  readonly toasts: Signal<readonly ToastEntry[]> = this._toasts.asReadonly();

  constructor() {
    inject(DestroyRef).onDestroy(() => this.clearAll());
  }

  success(message: string, options?: ToastOptions): string {
    return this.add("success", message, options);
  }

  error(message: string, options?: ToastOptions): string {
    return this.add("error", message, options);
  }

  warning(message: string, options?: ToastOptions): string {
    return this.add("warning", message, options);
  }

  info(message: string, options?: ToastOptions): string {
    return this.add("info", message, options);
  }

  /** Shows a persistent loading toast (`timeoutMs: 0` by default) that can later be transitioned with `update()`. */
  loading(message: string, options?: ToastOptions): string {
    return this.add("loading", message, { ...options, timeoutMs: options?.timeoutMs ?? 0 });
  }

  /** Updates an existing toast in-place (preserving stack order) and re-arms or clears its auto-dismiss timer. */
  update(id: string, patch: ToastUpdatePatch): string {
    const existing = this._toasts().find((item) => item.id === id);
    if (!existing) {
      return this.add(patch.intent ?? "info", patch.message ?? "", {
        id,
        tone: patch.tone,
        timeoutMs: patch.timeoutMs,
      });
    }
    const intent = patch.intent ?? existing.intent;
    const message = patch.message ?? existing.message;
    const tone = patch.tone ?? existing.tone;
    const timeoutMs = patch.timeoutMs ?? (intent === "loading" ? 0 : TOAST_TIMEOUT_MS);
    const updated: ToastEntry = {
      id,
      intent,
      message,
      tone,
      timeoutMs,
      updateKey: existing.updateKey + 1,
      priority: intent === "error" ? "high" : "low",
      paused: false,
    };

    this.clearTimer(id);
    this._toasts.update((items) => items.map((item) => (item.id === id ? updated : item)));
    if (timeoutMs > 0) this.scheduleDismiss(id, timeoutMs);
    return id;
  }

  /**
   * Tracks an async operation with a single toast that transitions from `loading` to `success` or `error`.
   * Re-throws rejections so callers keep standard Promise error handling.
   */
  async promise<T>(
    source: Promise<T> | (() => Promise<T>),
    messages: ToastPromiseMessages<T>,
    options?: ToastOptions,
  ): Promise<T> {
    const id = this.loading(messages.loading, { id: options?.id, tone: options?.tone, timeoutMs: 0 });
    try {
      const value = await (typeof source === "function" ? source() : source);
      const text = typeof messages.success === "function" ? messages.success(value) : messages.success;
      this.update(id, {
        intent: "success",
        message: text,
        tone: options?.tone,
        timeoutMs: options?.timeoutMs ?? TOAST_TIMEOUT_MS,
      });
      return value;
    } catch (error) {
      const text = typeof messages.error === "function" ? messages.error(error) : messages.error;
      this.update(id, {
        intent: "error",
        message: text,
        tone: options?.tone,
        timeoutMs: options?.timeoutMs ?? TOAST_TIMEOUT_MS,
      });
      throw error;
    }
  }

  dismiss(id: string): void {
    this.clearTimer(id);
    this._toasts.update((items) => items.filter((item) => item.id !== id));
  }

  clearAll(): void {
    for (const id of [...this.timers.keys()]) this.clearTimer(id);
    this._toasts.set([]);
  }

  pause(id: string): void {
    const state = this.timers.get(id);
    if (state?.handle) {
      clearTimeout(state.handle);
      const elapsed = Math.max(0, Date.now() - state.startedAt);
      state.handle = null;
      state.remainingMs = Math.max(250, state.remainingMs - elapsed);
    }
    this._toasts.update((items) =>
      items.map((item) => (item.id === id && !item.paused ? { ...item, paused: true } : item)),
    );
  }

  resume(id: string): void {
    const toast = this._toasts().find((item) => item.id === id);
    if (!toast) return;
    if (toast.paused) {
      this._toasts.update((items) => items.map((item) => (item.id === id ? { ...item, paused: false } : item)));
    }
    if (toast.timeoutMs > 0) {
      const remaining = this.timers.get(id)?.remainingMs ?? toast.timeoutMs;
      this.scheduleDismiss(toast.id, remaining);
    }
  }

  private add(intent: ToastIntent, message: string, options?: ToastOptions): string {
    const id = options?.id ?? `fast-toast-${++this.sequence}`;
    const timeoutMs = options?.timeoutMs ?? TOAST_TIMEOUT_MS;
    const tone = options?.tone ?? "intent";
    const priority = intent === "error" ? "high" : "low";

    const existing = this._toasts().find((item) => item.id === id);
    const entry: ToastEntry = {
      id,
      intent,
      message,
      tone,
      timeoutMs,
      updateKey: (existing?.updateKey ?? 0) + 1,
      priority,
      paused: false,
    };

    this.clearTimer(id);
    this._toasts.update((items) => {
      const filtered = items.filter((item) => item.id !== id);
      const next = [...filtered, entry];
      if (next.length > TOAST_LIMIT) {
        const dropped = next.splice(0, next.length - TOAST_LIMIT);
        for (const old of dropped) this.clearTimer(old.id);
      }
      return next;
    });

    if (timeoutMs > 0) this.scheduleDismiss(id, timeoutMs);
    return id;
  }

  private clearTimer(id: string): void {
    const existing = this.timers.get(id);
    if (existing?.handle) clearTimeout(existing.handle);
    this.timers.delete(id);
  }

  private scheduleDismiss(id: string, timeoutMs: number): void {
    this.clearTimer(id);
    const handle = setTimeout(() => {
      this.timers.delete(id);
      this._toasts.update((items) => items.filter((item) => item.id !== id));
    }, timeoutMs);
    this.timers.set(id, { handle, remainingMs: timeoutMs, startedAt: Date.now() });
  }
}
