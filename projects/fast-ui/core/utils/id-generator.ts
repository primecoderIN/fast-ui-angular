import { Injectable } from "@angular/core";

/**
 * Per-application DI ID generator so SSR renders and client hydration produce deterministic,
 * matching element IDs without leaking incrementing module-level counters across SSR requests.
 */
@Injectable({ providedIn: "root" })
export class FastIdService {
  private counter = 0;

  /** Returns the next deterministic ID with the given prefix (e.g. `"fast-sel-1"`). */
  next(prefix: string): string {
    return `${prefix}-${++this.counter}`;
  }
}
