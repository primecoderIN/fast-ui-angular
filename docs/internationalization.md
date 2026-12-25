# Internationalization

The package holds no text of its own, so it works in any language your Angular app translates, and mirrors right to
left automatically.

## Text

Every string a user reads arrives through inputs: `label`, `hint`, `errorMessage`, `title`, and `labels` objects for
composite controls (`PaginationLabels`, `ToastLabels`, `PhoneFieldLabels`, `DateTimePickerLabels`,
`DateRangePickerLabels`, `DateInputLabels`, `TimeInputLabels`, `MonthPickerLabels`, `YearPickerLabels`,
`RichTextEditorLabels`, `TransferListLabels`, `NumberFieldLabels`, and so on). Pass translated strings from
`@angular/localize`, Transloco, `ngx-translate` or your own i18n service; the package depends on none of them.

A few components export English defaults so demos work out of the box: `ENGLISH_PICKER_LABELS`,
`ENGLISH_CALENDAR_LABELS`, `ENGLISH_RANGE_LABELS`, `ENGLISH_DATE_INPUT_LABELS`, `ENGLISH_TIME_INPUT_LABELS`,
`ENGLISH_MONTH_PICKER_LABELS`, `ENGLISH_YEAR_PICKER_LABELS`, `ENGLISH_TOAST_LABELS` and `ENGLISH_EDITOR_LABELS`.
They are English-only defaults meant to be replaced in localised apps.

### Global DI locale and labels (configure once)

Rather than passing `[locale]` and `[labels]` to every picker, toaster and confirmation dialog, provide them once at
application bootstrap (per-instance inputs still override global defaults whenever supplied):

```ts
import { ApplicationConfig } from "@angular/core";
import { de } from "date-fns/locale/de";
import { provideFastUi, provideFastUiLabels, provideFastUiLocale } from "@primecoderin/fast-ui-angular";

export const appConfig: ApplicationConfig = {
  providers: [
    provideFastUi({ themeMode: "light", direction: "ltr" }),
    provideFastUiLocale(de, "de-DE"),
    provideFastUiLabels({
      toast: { titles: { success: "Erfolg", error: "Fehler" }, dismiss: "Schließen" },
      picker: { select: "Datum wählen", today: "Heute", clear: "Löschen", done: "Fertig" },
      confirm: { confirm: "Bestätigen", cancel: "Abbrechen" },
    }),
  ],
};
```

Validation messages follow the same rule: plain fields take `[errorMessage]` in the user's language, and Reactive
Forms fields in `/forms` take `[formatError]` to map validator keys (such as `"required"` or `"email"`) to
translated display copy (see [Forms](forms.md)).

## Right to left

`<fast-design-system-provider>` (and `provideFastUi`) sets `dir` on `<html>` and supplies Angular CDK's `BidiModule`
directionality:

```html
<fast-design-system-provider themeMode="light" direction="rtl">
  <router-outlet />
</fast-design-system-provider>
```

- **Switching at run time.** Bind `[direction]="dir()"` (or call `FastUiThemeService.setDirection("rtl")`): `<html>`
  updates immediately, logical layouts mirror, arrow keys reverse and the RTL font rule applies with no reload.
- **Logical CSS everywhere.** Components use logical Tailwind utilities (`ps-*`, `pe-*`, `ms-*`, `me-*`,
  `inset-s-*`, `text-start`, `border-s`), so they mirror without per-component `rtl:` overrides. `rtl:` is used only
  for directional icons or slides that must flip.
- **Keyboard mirroring.** Horizontal arrow navigation inside tabs, segmented controls, calendars, toolbars, sliders
  and carousels follows the reading direction: in RTL, `ArrowRight` moves to the previous item.
- **Directional icons.** Icons that point left or right (such as calendar previous/next chevrons) flip via
  `rtl:rotate-180`. Charts keep a left-to-right data axis even on RTL pages, as numeric and date axes do.
- **Verified in RTL.** Every component is tested in Light LTR, Dark LTR and Light RTL in the automated component and
  Playwright `axe-core` suites.

## Numbers, dates and calendars

- `FastNumberFieldComponent` accepts `[locale]` and `[format]` (`Intl.NumberFormatOptions`).
- `formatFileSize(bytes, locale)` formats file sizes through `Intl.NumberFormat`.
- `FastCalendarComponent`, `FastDateRangePickerComponent`, `FastDateTimePickerComponent`,
  `FastMonthPickerComponent` and `FastYearPickerComponent` accept a `date-fns` `locale` (for example `he` or `ar-SA`
  from `date-fns/locale/<code>`) for month names, weekday names and the first day of the week. Dates are written
  day-first and times in 24-hour format (or 12-hour where `hourCycle` is configured). See
  [Dates, files and data](dates-files-data.md).

## Fonts

Inter, the bundled default font, covers Latin, Cyrillic, Greek and Vietnamese, but not Hebrew or Arabic, so a
right-to-left page switches to Arial by default. For Arabic, Persian, Urdu, Hebrew, CJK or Indic scripts, set a
script-appropriate font via `createTheme` (see [Theme, branding and tokens](theming.md)) and include a fallback
after it.

## Not covered

There is no built-in translation catalogue, pluralization engine or automatic locale detection: your app chooses the
locale and direction and passes both in.
