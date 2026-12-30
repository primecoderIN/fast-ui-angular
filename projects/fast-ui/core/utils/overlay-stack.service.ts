import { Injectable, signal, type Signal } from "@angular/core";

/**
 * Coordinates stacked overlays (`<fast-dialog>`, `<fast-drawer>`, `<fast-command-palette>`, `<fast-tour>`,
 * `<fast-image-lightbox>`, `<fast-popover>`, `<fast-popconfirm>`, `<fast-menu>`, `FastDialogService`,
 * and `FastDrawerService`) so `Escape` closes only the topmost active layer and nested overlays layer cleanly.
 */
@Injectable({ providedIn: "root" })
export class FastOverlayStackService {
  private readonly _stack = signal<readonly string[]>([]);

  /** Ordered overlay IDs from bottom-most (`0`) to top-most (`length - 1`). */
  readonly stack: Signal<readonly string[]> = this._stack.asReadonly();

  /** Pushes an overlay ID to the top of the stack. */
  push(id: string): void {
    this._stack.update((items) => [...items.filter((item) => item !== id), id]);
  }

  /** Removes an overlay ID from the stack. */
  remove(id: string): void {
    this._stack.update((items) => {
      if (!items.includes(id)) return items;
      return items.filter((item) => item !== id);
    });
  }

  /** Returns `true` when `id` is the topmost active overlay (or the stack is empty). */
  isTop(id: string): boolean {
    const items = this._stack();
    return items.length === 0 || items[items.length - 1] === id;
  }

  /** Returns the 0-based stacking depth of `id`, or `0` if not stacked. */
  depthOf(id: string): number {
    const idx = this._stack().indexOf(id);
    return idx >= 0 ? idx : 0;
  }

  /** Computes a deterministic `z-index` (`base + depth * 10`) so nested overlays layer above parents. */
  zIndexOf(id: string, base = 1100): number {
    return base + this.depthOf(id) * 10;
  }
}
