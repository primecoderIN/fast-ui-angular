# Design principles

The components and design tokens that interfaces are built from: colour, type, spacing, radius, shadows and icons,
and the controls and patterns made of them.

## Built on

**Angular CDK** (`@angular/cdk/overlay`, `@angular/cdk/a11y`, `@angular/cdk/bidi`, `@angular/cdk/portal`) provides
focus trapping, keyboard directionality and positioned popups; **Angular Signals** (`input()`, `model()`, `output()`,
`computed()`) and **`ChangeDetectionStrategy.OnPush`** drive reactive updates cleanly with or without Zone.js;
**Tailwind CSS 4** does all the styling; **CVA** (class-variance-authority) defines the variants; **`cn()`** (clsx
with tailwind-merge) merges class names; the icons are **lucide**.

## Principles

- **Tokens, never colour values.** Colours are utilities such as `bg-primary`, `text-fg-secondary`, `border-line` and
  the tone roles (`bg-success-tint`, `text-error-text`). Tailwind's own palette, type, radius and shadow scales are
  switched off, so `bg-red-500` or `text-lg` produces nothing. All 161 `--fast-*` tokens match
  `@primecoderin/fast-ui-react` 1:1.
- **Canonical Tailwind classes.** `w-4`, not `w-[16px]`; `bg-(--x)`, not `bg-[--x]`.
- **Variants with CVA, merging with `cn()`.** Components merge a caller's `className` last through `cn()`, so layout
  or width overrides win predictably over defaults.
- **State is styled with data attributes**: `data-checked`, `data-disabled`, `data-highlighted`, `data-popup-open`,
  `data-invalid`, `data-selected`, `data-active`.
- **Presentation only.** Components hold no copy of their own: every text a user reads arrives through inputs
  (`label`, `PaginationLabels`, `ToastLabels`, `PhoneFieldLabels`, `DateTimePickerLabels`), so the caller translates
  it with any Angular i18n setup.
- **Plain fields in the main entry, Reactive Forms in `/forms`.** A plain field (`FastTextFieldComponent`,
  `FastSelectFieldComponent`, ...) takes `[(value)]` and `[errorMessage]`, so it works with plain Signals, Signal
  Forms or any state library without loading `@angular/forms`. Its `FastForm*FieldComponent` twin in `/forms` binds
  to Angular Reactive Forms (`[control]`, `formControlName`, `[formControl]`) and `[(ngModel)]` via
  `ControlValueAccessor`, and accepts `formatError` to turn validation keys into translated copy.
- **Standalone, `OnPush`, zoneless and SSR-safe.** Every component is standalone and guards browser-only APIs behind
  `isPlatformBrowser` / `typeof window !== "undefined"`.

## Accessibility

- Text meets WCAG AA contrast (4.5:1, large text 3:1) in both light and dark themes. Where the brand teal is too pale
  for text, its darker `-text` shade is used, and text on the teal fill is dark.
- Every control works from the keyboard: Tab and Shift+Tab move between controls, Enter or Space activates, arrow
  keys move inside menus, lists, tabs, calendars, trees and toolbars, and Escape closes a popup and returns focus to
  what opened it.
- The focus ring (`ring-focus`) shows for keyboard focus (`focus-visible`) only.
- Dialogs and drawers trap focus while open and focus the first focusable field on open.
- Labels, hints, success text and error messages are tied to their control via `aria-labelledby` and
  `aria-describedby`, and errors announce as `role="alert"`.
- Controls with no visible text accept `aria-label`, and decorative icons carry `aria-hidden="true"`.

## Responsive behaviour

Layouts adapt at Tailwind's `sm` breakpoint (640px), and `FastAppShellComponent`'s navigation switches between drawer
and persistent sidebar at `md` (768px). Below `sm`, `FastStatGroupComponent` stacks its stats, and dialogs and
drawers fit within the viewport with safe margins. Right to left mirrors every layout through logical CSS utilities
(`ps-*`, `pe-*`, `ms-*`, `inset-s-*`, `text-start`); `rtl:` is used only for directional glyphs or slides that must
flip.
