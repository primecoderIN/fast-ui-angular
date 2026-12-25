import { Injectable, signal, type Signal } from "@angular/core";

export const TOAST_TIMEOUT_MS = 5000;
export const TOAST_LIMIT = 4;

export type ToastIntent = "success" | "error" | "warning" | "info";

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
  titles: { success: "Success", warning: "Attention", error: "Unable to complete", info: "Update" },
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

export interface ToastEntry {
  readonly id: string;
  readonly intent: ToastIntent;
  readonly message: string;
  readonly tone: "intent" | "brand";
  readonly timeoutMs: number;
  readonly updateKey: number;
  readonly priority: "high" | "low";
}

/**
 * Signal-backed application toast service. Equivalent of React's `useAppToast()`.
 * Inject directly via `inject(FastUiToastService)` or `injectAppToast()`.
 */
@Injectable({ providedIn: "root" })
export class FastUiToastService {
  private readonly _toasts = signal<readonly ToastEntry[]>([]);
  private readonly timers = new Map<string, ReturnType<typeof setTimeout>>();
  private sequence = 0;

  readonly toasts: Signal<readonly ToastEntry[]> = this._toasts.asReadonly();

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

  dismiss(id: string): void {
    const timer = this.timers.get(id);
    if (timer !== undefined) {
      clearTimeout(timer);
      this.timers.delete(id);
    }
    this._toasts.update((items) => items.filter((item) => item.id !== id));
  }

  clearAll(): void {
    for (const timer of this.timers.values()) clearTimeout(timer);
    this.timers.clear();
    this._toasts.set([]);
  }

  pause(id: string): void {
    const timer = this.timers.get(id);
    if (timer !== undefined) {
      clearTimeout(timer);
      this.timers.delete(id);
    }
  }

  resume(id: string): void {
    const toast = this._toasts().find((item) => item.id === id);
    if (toast && toast.timeoutMs > 0) this.scheduleDismiss(toast.id, toast.timeoutMs);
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
    };

    this._toasts.update((items) => {
      const filtered = items.filter((item) => item.id !== id);
      const next = [...filtered, entry];
      if (next.length > TOAST_LIMIT) {
        const dropped = next.splice(0, next.length - TOAST_LIMIT);
        for (const old of dropped) {
          const t = this.timers.get(old.id);
          if (t !== undefined) {
            clearTimeout(t);
            this.timers.delete(old.id);
          }
        }
      }
      return next;
    });

    if (timeoutMs > 0) this.scheduleDismiss(id, timeoutMs);
    return id;
  }

  private scheduleDismiss(id: string, timeoutMs: number): void {
    const existing = this.timers.get(id);
    if (existing !== undefined) clearTimeout(existing);
    const timer = setTimeout(() => {
      this.timers.delete(id);
      this._toasts.update((items) => items.filter((item) => item.id !== id));
    }, timeoutMs);
    this.timers.set(id, timer);
  }
}
