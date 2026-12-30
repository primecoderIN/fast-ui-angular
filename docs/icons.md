# Icons

The icons follow the [lucide](https://lucide.dev) SVG `IconNode` tuple format (`readonly [tag, attrs][]`). The 70
icons used internally by Fast UI and exported in `FAST_ICONS` are **inlined directly into the library** at build time,
so `@primecoderin/fast-ui-angular` has **zero runtime `lucide` barrel imports** — keeping Angular production builds
(`ng build --configuration production`) fast without transforming Lucide's 2,212 ESM files. To pass custom Lucide
icons beyond `FAST_ICONS`, install `lucide` in your app and import icons directly (for fastest production builds on
Windows, prefer deep icon imports or small custom icon tuples).

## Passing an icon to a component

Components that take an icon (`FastButtonComponent`, `FastMenuItemComponent`, `FastIconTileComponent`,
`FastStatComponent`, `FastEmptyStateComponent`, `FastDialogComponent`, `FastDrawerComponent`,
`FastToggleButtonComponent` ...) accept a Lucide `IconNode` or a `FAST_ICONS` string key in `[icon]`:

```ts
import { ChangeDetectionStrategy, Component } from "@angular/core";
import { Plus } from "lucide";
import { FAST_ICONS, FastButtonComponent } from "@primecoderin/fast-ui-angular";

@Component({
  selector: "app-add-action",
  imports: [FastButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fast-button [icon]="plusIcon">Add</fast-button>
    <fast-button variant="icon" [icon]="icons.add" aria-label="Add item" />
    <!-- String keys such as icon="add" also work once provideFastUiIcons(FAST_ICONS) is registered (see below). -->
  `,
})
export class AddActionComponent {
  protected readonly plusIcon = Plus;
  protected readonly icons = FAST_ICONS;
}
```

- **Icons are decorative by default.** `FastIconComponent` sets `aria-hidden="true"` unless you pass `aria-label`. A
  control that renders only an icon needs an `aria-label` on the control itself:
  `<fast-button variant="icon" [icon]="plusIcon" aria-label="Add" />`.
- **Colour follows the text** (`currentColor`), so an icon takes the control's colour in every theme and state.
- **Standalone rendering.** Use `<fast-icon [icon]="searchIcon" className="size-4" />` anywhere you need an icon
  outside a fast-ui control. Its stroke width defaults to `1.5` (matching the design system foundation) and can be
  adjusted with `[strokeWidth]`.

## One icon for each thing (zero-bloat opt-in registry)

`FAST_ICONS` names one icon for each common concept (`search`, `filter`, `add`, `edit`, `delete`, `download`,
`calendar`, `settings`, `check`, `warning`, `error`, `info` ...), so the same action uses the same icon on every
screen. To keep single-component bundles completely free of unused icons, `FastIconComponent` does **not** import
`FAST_ICONS` statically:

- **Direct icon nodes (zero registry needed, best tree-shaking):** pass `[icon]="plusIcon"` (from `lucide`) or
  `[icon]="FAST_ICONS.search"` — only the exact icon you reference enters your bundle.
- **String shorthand (`icon="search"`):** register once at bootstrap with `provideFastUiIcons(FAST_ICONS)` (or pass
  only the subset your app uses, or `provideFastUi({ icons: FAST_ICONS })`):

```ts
import { FAST_ICONS, provideFastUi, provideFastUiIcons, type FastIconName } from "@primecoderin/fast-ui-angular";

// In app.config.ts:
export const appConfig = {
  providers: [provideFastUi(), provideFastUiIcons(FAST_ICONS)],
};

const searchNode = FAST_ICONS.search;
const iconKey: FastIconName = "search";
```

`FAST_ICONS` covers navigation (`dashboard`, `home`, `activity`, `analytics`, `billing`, `invoices`, `plans`, `tags`,
`messages`, `customers`, `users`, `groups`, `settings`), actions (`search`, `filter`, `add`, `edit`, `delete`,
`download`, `calendar`, `arrow`) and status (`bolt`, `check`, `close`, `warning`, `error`, `info`). Import directly
from `lucide` for anything else.

## Right to left

Lucide icons do not mirror automatically. An icon that conveys direction (`arrow`, chevrons meaning "next" or
"previous") should flip in a right-to-left layout with `rtl:rotate-180`, as the calendar and pagination arrows do:

```html
<fast-icon icon="arrow" className="size-4 rtl:rotate-180" />
```

See [Internationalization](internationalization.md).

## Size

Inside controls, icons size relative to font size (`1em`), so they scale with the component's `size` variant. To size
a standalone `<fast-icon>`, pass a Tailwind size utility via `className` (`size-4` is 16px, `size-5` is 20px; see
[Styling and customization](customization.md)).
