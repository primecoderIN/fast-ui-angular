# Signals

`@primecoderin/fast-ui-angular/signals` ships **29 zero-dependency, SSR-safe Angular Signal primitives** plus **2
standalone template directives** (`FastClickOutsideDirective` and `FastHoverDirective`) for design system context,
disclosures, debouncing, Web Storage, clipboard, responsive breakpoints, keyboard shortcuts, DOM measurement and
timers — the 1:1 Angular equivalent of `@primecoderin/fast-ui-react/hooks`.

```ts
import { createDisclosure, debouncedSignal, injectHotkeys, injectTheme } from "@primecoderin/fast-ui-angular/signals";
```

Nothing extra needs to be installed — `/signals` never pulls in `@angular/forms` or `@tiptap/*`, works cleanly in
zoneless Angular 19–22 apps, and cleans up every listener and timer automatically via Angular's `DestroyRef`.

## SSR and hydration safety

Primitives that read browser APIs (`mediaQuerySignal`, `breakpointSignal`, `reducedMotionSignal`,
`colorSchemeSignal`, `onlineSignal`, `localStorageSignal`, `sessionStorageSignal`, `viewportSizeSignal`,
`windowScrollSignal`, `hydratedSignal`) check `isPlatformBrowser(PLATFORM_ID)` and defer live browser updates with
`afterNextRender`. Server rendering and the initial client hydration pass always produce deterministic matching
values, then synchronise with browser state immediately after hydration with zero hydration mismatches.

Call injection-context primitives (`injectTheme`, `injectAppToast`, `injectHotkeys`, `localStorageSignal`,
`mediaQuerySignal`, `createInterval`, `createTimeout`, etc.) inside a component/directive constructor, field
initializer, or `runInInjectionContext`.

## Design system context and feedback

| Primitive          | Returns                                                                                                                      | Purpose                                                                                                         |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `injectTheme()`    | `{ themeMode, resolvedTheme, direction, density, branding, locale, intlLocale, labels, defaults, insideProvider }`           | Reads live Signal state from `FastUiThemeService` / `<fast-design-system-provider>` (`"system"` resolved live). |
| `injectAppToast()` | `FastToastService` (`{ toasts, success, error, warning, info, loading, update, promise, dismiss, clearAll, pause, resume }`) | Raises, updates, and manages application toasts through `FastToastService` / `<fast-app-toaster>`.              |

```ts
import { ChangeDetectionStrategy, Component } from "@angular/core";
import { injectTheme } from "@primecoderin/fast-ui-angular/signals";

@Component({
  selector: "app-theme-status",
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span>{{ theme.resolvedTheme() }} · {{ theme.direction().toUpperCase() }}</span>`,
})
export class ThemeStatusComponent {
  protected readonly theme = injectTheme();
}
```

## State and UI ergonomics

| Primitive                 | Signature                                                          | Purpose                                                                                                 |
| ------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| `createDisclosure`        | `(options?) => { open, onOpen, onClose, onToggle, onOpenChange }`  | Manages open/close state aligned with `Dialog`, `Drawer`, `Popover`, `CommandPalette` and `Popconfirm`. |
| `controllableSignal`      | `({ value?, defaultValue, onValueChange? }) => [signal, setValue]` | Supports controlled and uncontrolled modes in custom components.                                        |
| `debouncedSignal`         | `(source, delayMs) => Signal<T>`                                   | Delays propagating rapid signal changes such as search queries.                                         |
| `createDebouncedCallback` | `(callback, delayMs) => fn` (with `.cancel()` and `.flush()`)      | Debounces an imperative callback and cancels cleanly on destroy.                                        |
| `throttledSignal`         | `(source, intervalMs) => Signal<T>`                                | Limits update frequency while preserving the final trailing value.                                      |
| `toggleSignal`            | `(initialOrOptions?) => [signal, toggle]`                          | Flips a boolean or cycles through an ordered tuple of values.                                           |
| `previousSignal`          | `(source) => Signal<T \| undefined>`                               | Tracks the previous distinct value of a signal.                                                         |

```ts
import { ChangeDetectionStrategy, Component } from "@angular/core";
import { FastButtonComponent, FastDialogComponent } from "@primecoderin/fast-ui-angular";
import { createDisclosure } from "@primecoderin/fast-ui-angular/signals";

@Component({
  selector: "app-delete-confirm",
  imports: [FastButtonComponent, FastDialogComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fast-button variant="destructive" (clicked)="dialog.onOpen()">Delete project</fast-button>
    <fast-dialog [open]="dialog.open()" (openChange)="dialog.onOpenChange($event)" title="Delete project?">
      This action cannot be undone.
      <div slot="actions">
        <fast-button variant="secondary" (clicked)="dialog.onClose()">Cancel</fast-button>
      </div>
    </fast-dialog>
  `,
})
export class DeleteConfirmComponent {
  protected readonly dialog = createDisclosure();
}
```

## Storage and clipboard

| Primitive              | Signature                                                                             | Purpose                                                                                                                         |
| ---------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `localStorageSignal`   | `(key, defaultValue, options?) => StorageSignal<T>` (`WritableSignal<T>` + `.remove`) | Persists JSON values in `localStorage` with same-tab and cross-tab sync (`sig()`, `sig.set()`, `sig.update()`, `sig.remove()`). |
| `sessionStorageSignal` | `(key, defaultValue, options?) => StorageSignal<T>` (`WritableSignal<T>` + `.remove`) | Persists JSON values in `sessionStorage` with same-tab sync (`sig()`, `sig.set()`, `sig.update()`, `sig.remove()`).             |
| `createClipboard`      | `(options?) => { copy, copied, error, reset }`                                        | Copies text via the Async Clipboard API with timed `copied` feedback.                                                           |

## Responsive, media and browser state

| Primitive             | Signature                                                         | Purpose                                                                                              |
| --------------------- | ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `mediaQuerySignal`    | `(query, serverValue?) => Signal<boolean>`                        | Live CSS media query matching via `window.matchMedia`.                                               |
| `breakpointSignal`    | `(serverBreakpoint?) => Signal<{ current, sm, md, lg, xl, 2xl }>` | Tracks Tailwind CSS 4 default breakpoints (`40rem` to `96rem`), updating only on boundary crossings. |
| `reducedMotionSignal` | `(serverValue?) => Signal<boolean>`                               | Reads `(prefers-reduced-motion: reduce)`.                                                            |
| `colorSchemeSignal`   | `(serverValue?) => Signal<"light" \| "dark">`                     | Reads the OS colour scheme preference.                                                               |
| `onlineSignal`        | `() => Signal<boolean>`                                           | Tracks `navigator.onLine` and browser `online`/`offline` events.                                     |
| `useDocumentTitle`    | `(title, { restoreOnUnmount? }?) => void`                         | Updates `document.title` safely in the browser (accepts a string or `Signal<string>`).               |

## DOM, geometry, scroll, hotkeys and directives

| Primitive / Directive       | Signature / Selector                                    | Purpose                                                                                               |
| --------------------------- | ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `injectHotkeys`             | `(hotkeys, options?) => void`                           | Registers global shortcuts (`"mod+k"`, `"ctrl+shift+p"`, `"Escape"`, `"?"`); skips inputs by default. |
| `clickOutside`              | `(target, handler, { enabled?, ignoreRefs? }?) => void` | Fires when `mousedown` or `touchstart` lands outside the target element.                              |
| `elementSizeSignal`         | `(target) => Signal<{ width, height }>`                 | Measures border-box dimensions with `ResizeObserver`.                                                 |
| `viewportSizeSignal`        | `() => Signal<{ width, height }>`                       | Tracks `window.innerWidth` and `window.innerHeight`.                                                  |
| `intersectionSignal`        | `(target, options?) => { entry, isIntersecting }`       | Tracks viewport or container visibility, with optional `freezeOnceVisible`.                           |
| `windowScrollSignal`        | `() => [Signal<{ x, y }>, scrollTo]`                    | Tracks window scroll offset and exposes a safe `scrollTo` helper.                                     |
| `hoverSignal`               | `(target) => Signal<boolean>`                           | Tracks pointer hover state (`mouseenter` / `mouseleave`) on an element target.                        |
| `mergeElementRefs`          | `(...refs) => (node: T \| null) => void`                | Combines writable signals, callback refs and mutable ref objects into one setter.                     |
| `FastClickOutsideDirective` | `[fastClickOutside]` / `(fastClickOutside)`             | Standalone template directive wrapping `clickOutside` (with `[fastClickOutsideEnabled]` / `Ignore`).  |
| `FastHoverDirective`        | `[fastHover]` (`exportAs: "fastHover"`)                 | Standalone template directive exposing `hover.hovered()` directly in templates.                       |

```ts
import { ChangeDetectionStrategy, Component } from "@angular/core";
import { FastCommandPaletteComponent } from "@primecoderin/fast-ui-angular";
import { createDisclosure, injectHotkeys } from "@primecoderin/fast-ui-angular/signals";

@Component({
  selector: "app-global-palette",
  imports: [FastCommandPaletteComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fast-command-palette
      [open]="palette.open()"
      (openChange)="palette.onOpenChange($event)"
      [groups]="[]"
      [labels]="{ title: 'Command palette', placeholder: 'Search commands...', noResults: 'No matches' }"
    />
  `,
})
export class GlobalPaletteComponent {
  protected readonly palette = createDisclosure();

  constructor() {
    injectHotkeys([["mod+k", () => this.palette.onToggle()]]);
  }
}
```

## Timers and hydration

| Primitive        | Signature                                                                        | Purpose                                                                                         |
| ---------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `hydratedSignal` | `() => Signal<boolean>`                                                          | Returns `false` on server and initial render, then `true` after browser hydration.              |
| `createInterval` | `(callback, delayMs \| null \| Signal<number \| null>) => void`                  | Declarative `setInterval` that pauses when `delayMs` is `null` and cleans up on destroy.        |
| `createTimeout`  | `(callback, delayMs \| null \| Signal<number \| null>, { autoStart? }?) => ctrl` | Declarative or imperative `setTimeout` (`{ start, clear, isPending }`) with cleanup on destroy. |

See [Getting started](getting-started.md) for installation and [SSR and zoneless](ssr.md) for server rendering
details.
