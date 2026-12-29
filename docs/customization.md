# Styling and customization

From the broadest change to the narrowest: the theme, a token in one place, a class on one element, a wrapper.

## 1. The theme: every component at once

`createTheme` sets the primary colour, the font, the radii or any other token for the whole app or for one tenant.
This is the way to apply a brand; it needs no CSS. See [Theme, branding and tokens](theming.md).

## 2. A token: one value, wherever it is used

Every colour, size and radius is a CSS variable (`--fast-primary`, `--fast-surface` ...) that the components read
through Tailwind utilities (`bg-primary`, `text-fg-secondary`, `border-line`). Change a variable on a container
element and everything inside it that reads that variable follows:

```css
.billing-section {
  --fast-primary: #6d28d9;
  --fast-primary-hover: #5b21b6;
  --fast-primary-active: #4c1d95;
  --fast-primary-text: #5b21b6;
  --fast-focus: #6d28d9;
}
```

Two limits apply to a variable set on an element rather than through `createTheme`:

- **Each shade is its own variable.** `--fast-primary` is only the fill: hover, pressed, light, pale, text and the
  focus ring are separate tokens, so set each one the section uses (the list above covers buttons and links). Tokens
  derived from others at the root (`selected`, `surface-hover`, the shadows, `chart-1`) keep the page's value.
  `createTheme`'s `branding` derives the whole ramp from one colour, for the whole page.
- **Popups render in the CDK overlay container.** Menus, dialogs, drawers, popovers, tooltips and pickers render in
  `.cdk-overlay-container` at the end of `<body>`, so they inherit the page's `:root` token values rather than a
  scoped child wrapper's.

The 161 variables, their groups and the Tailwind utilities that read them are listed in `llms-full.txt` (see
[AI coding assistants](ai-assistants.md)) and in the package's `tokens.css`.

## 3. A class on one element

Components accept a `className` input merged last via `cn()` (`clsx` + `tailwind-merge`), so your classes win over
defaults:

```html
<fast-button variant="primary" className="w-full">Save</fast-button>
```

- **Use the design system's utilities.** Tailwind's own palette, type, radius and shadow scales are switched off in
  `foundation.css`, so `bg-red-500` or `text-lg` produces nothing; use `bg-error-tint`, `text-body-sm` and the other
  token names. If you are migrating an existing Tailwind CSS 4 app gradually, import
  `@primecoderin/fast-ui-angular/foundation-additive.css` instead to keep Tailwind's default scales alongside
  `--fast-*` tokens.
- **Target inner parts with `[slotClasses]`, `data-slot`, and global `provideFastUiDefaults`.** All 15 multi-part
  composites (`FastDialogComponent`, `FastDrawerComponent`, `FastDataTableComponent`, `FastSideNavComponent`,
  `FastMessageBubbleComponent`, `FastPromptInputComponent`, `FastFieldFrameComponent`, `FastAccordionComponent`,
  `FastAppShellComponent`, `FastPaginationComponent`, `FastSelectFieldComponent`, `FastComboboxComponent`,
  `FastMultiSelectComponent`, `FastListComponent`, `FastTabsComponent`) expose semantic `data-slot="..."` attributes
  (`panel`, `header`, `body`, `footer`, `trigger`, `popup`, `option`, `row`, `cell`, etc.) and accept a typed
  `[slotClasses]` input merged via `cn()` without `::ng-deep`. To style slots globally across an entire app, pass
  `slotClasses` once to `provideFastUiDefaults({ slotClasses: { dialog: { panel: "rounded-xl" } } })` — per-instance
  `[slotClasses]` merge cleanly on top.
- **Customize option & item markup with `TemplateRef`.** `FastSelectFieldComponent`, `FastComboboxComponent`, and
  `FastMultiSelectComponent` accept `[optionTemplate]`; `FastListComponent` accepts `[itemTemplate]`; and
  `FastDataTableComponent` accepts `<fast-column>` cell templates, `[expandedTemplate]`, `[emptyTemplate]`, and
  `[footerTemplate]`.
- **An app that imports `styles.css` has no Tailwind of its own.** A utility class that none of the library's
  components already use is not in `styles.css`. Write plain CSS for custom layout rules, or run Tailwind CSS 4 in
  your Angular app with `foundation.css` or `foundation-additive.css` (see
  [Theme, branding and tokens](theming.md#an-app-that-runs-its-own-tailwind-4)).
- Check a component's inputs in the [component reference](components.md) to see its supported styling inputs.

## 4. Variants

Variants are typed signal inputs (`variant`, `size`, `tone`), defined with [CVA](https://cva.style). Because
Angular's template type-checker (`strictTemplates`) validates input types at compile time, a typo in a variant name
is a compile error rather than a silent fallback.

## 5. State

Components mark their state with data attributes: `data-checked`, `data-disabled`, `data-highlighted`,
`data-popup-open`, `data-invalid`, `data-selected`. Component stylesheets can target them, and Tailwind reads them
as variants (`data-[checked]:bg-primary`). Do not assert them in tests: assert state through ARIA attributes instead
(see [Testing](testing.md)).

## 6. Composing

- **Wrap, do not fork.** A standalone `AppSaveButtonComponent` that binds `variant="primary"` and forwards a few
  inputs keeps upgrades clean.
- **Build your own with the same parts.** `cn()`, `FastFieldFrameComponent`, `fieldControl`, `fieldInput`,
  `FastIconComponent` and the CSS tokens are exported from the main entry; a custom component built with them looks
  and themes identically to the rest of the library.
- **Icons.** The icons are [lucide](https://lucide.dev); pass any Lucide `IconNode` or `FAST_ICONS` key (see
  [Icons](icons.md)).

## Animation

Components animate with CSS transitions and obey `prefers-reduced-motion`: all non-essential transitions and
animations stop for visitors who request reduced motion, through a global rule in the stylesheet.
