import { DOCUMENT, isPlatformBrowser } from "@angular/common";
import { booleanAttribute, Directive, effect, ElementRef, inject, input, PLATFORM_ID, signal } from "@angular/core";

/** Focuses the host element (or its first focusable descendant) when enabled (SSR-safe). */
@Directive({
  selector: "[fastAutoFocus]",
})
export class FastAutoFocusDirective {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly platformId = inject(PLATFORM_ID);

  readonly enabled = input(true, { alias: "fastAutoFocus", transform: booleanAttribute });

  constructor() {
    effect(() => {
      if (!this.enabled() || !isPlatformBrowser(this.platformId)) return;
      queueMicrotask(() => {
        const host = this.el.nativeElement;
        const hostDisabled = "disabled" in host && Boolean((host as HTMLButtonElement).disabled);
        const focusable =
          host.tabIndex >= 0 && !hostDisabled
            ? host
            : host.querySelector<HTMLElement>(
                "input:not(:disabled):not([type='hidden']), textarea:not(:disabled), select:not(:disabled), button:not(:disabled), a[href], [tabindex]:not([tabindex='-1'])",
              );
        focusable?.focus();
      });
    });
  }
}

/**
 * Masks sensitive financial balances or PII behind a visual blur filter; optionally toggles reveal on click/Enter.
 */
@Directive({
  selector: "[fastSensitive]",
  host: {
    "[class.blur-xs]": "isMasked()",
    "[class.select-none]": "isMasked()",
    "[class.transition-[filter]]": "true",
    "[class.cursor-pointer]": "interactive()",
    "[attr.data-sensitive]": "isMasked() ? '' : null",
    "[attr.tabindex]": "interactive() ? '0' : null",
    "[attr.role]": "interactive() ? 'button' : null",
    "[attr.aria-pressed]": "interactive() ? (revealed() ? 'true' : 'false') : null",
    "(click)": "onToggle()",
    "(keydown.enter)": "onKeyToggle($event)",
    "(keydown.space)": "onKeyToggle($event)",
  },
})
export class FastSensitiveDirective {
  readonly sensitive = input(true, { alias: "fastSensitive", transform: booleanAttribute });
  readonly revealOnClick = input(false, { transform: booleanAttribute });
  protected readonly revealed = signal(false);

  protected interactive(): boolean {
    return this.sensitive() && this.revealOnClick();
  }

  protected isMasked(): boolean {
    return this.sensitive() && !this.revealed();
  }

  protected onToggle(): void {
    if (this.interactive()) {
      this.revealed.update((v) => !v);
    }
  }

  protected onKeyToggle(event: Event): void {
    if (!this.interactive()) return;
    event.preventDefault();
    this.onToggle();
  }
}

/**
 * Highlights case-insensitive query substrings inside a plain text string using safe DOM `<mark>` nodes
 * (zero `innerHTML`, XSS-safe, SSR-safe).
 */
@Directive({
  selector: "[fastHighlight]",
})
export class FastHighlightDirective {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly doc = inject(DOCUMENT);

  readonly text = input.required<string>({ alias: "fastHighlightText" });
  readonly query = input<string>("", { alias: "fastHighlight" });
  readonly highlightClass = input<string>("rounded-sm bg-warning-wash px-0.5 text-fg");

  constructor() {
    effect(() => {
      const host = this.el.nativeElement;
      const source = this.text();
      const q = this.query().trim();
      host.textContent = "";
      if (!q) {
        host.appendChild(this.doc.createTextNode(source));
        return;
      }
      const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const re = new RegExp(`(${escaped})`, "gi");
      const parts = source.split(re);
      const cls = this.highlightClass();
      for (let i = 0; i < parts.length; i++) {
        const part = parts[i] ?? "";
        if (!part) continue;
        if (i % 2 === 1) {
          const mark = this.doc.createElement("mark");
          mark.className = cls;
          mark.textContent = part;
          host.appendChild(mark);
        } else {
          host.appendChild(this.doc.createTextNode(part));
        }
      }
    });
  }
}

export type KeyFilterPreset = "int" | "num" | "alpha" | "alphanum" | "hex" | "email";

const KEY_FILTER_PATTERNS: Record<KeyFilterPreset, RegExp> = {
  int: /^[0-9-]$/,
  num: /^[0-9.,-]$/,
  alpha: /^[a-zA-Z]$/,
  alphanum: /^[a-zA-Z0-9]$/,
  hex: /^[0-9a-fA-F]$/,
  email: /^[a-zA-Z0-9._@+-]$/,
};

/**
 * Restricts keystrokes and pasted text on an `<input>` or `<textarea>` to a named preset
 * (`int`, `num`, `alpha`, `alphanum`, `hex`, `email`) or custom single-character `RegExp`.
 */
@Directive({
  selector: "input[fastKeyFilter], textarea[fastKeyFilter]",
  host: {
    "(keydown)": "onKeydown($event)",
    "(paste)": "onPaste($event)",
  },
})
export class FastKeyFilterDirective {
  readonly filter = input.required<KeyFilterPreset | RegExp>({ alias: "fastKeyFilter" });

  private pattern(): RegExp {
    const f = this.filter();
    return f instanceof RegExp ? f : KEY_FILTER_PATTERNS[f];
  }

  protected onKeydown(rawEvent: Event): void {
    const event = rawEvent as KeyboardEvent;
    if (!event.key || event.ctrlKey || event.metaKey || event.altKey || event.key.length !== 1) return;
    const re = this.pattern();
    re.lastIndex = 0;
    if (!re.test(event.key)) {
      event.preventDefault();
    }
  }

  protected onPaste(rawEvent: Event): void {
    const event = rawEvent as ClipboardEvent;
    const pasted = event.clipboardData?.getData("text") ?? "";
    if (!pasted) return;
    const re = this.pattern();
    for (const ch of pasted) {
      re.lastIndex = 0;
      if (!re.test(ch)) {
        event.preventDefault();
        return;
      }
    }
  }
}
