# Dates, files and data

| For                                                        | Use                                                                                       |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| A month of days always on show, to pick a day or a range   | `FastCalendarComponent` (`mode="range"` for a range)                                      |
| A start and an end day in one field                        | `FastDateRangePickerComponent`                                                            |
| Picking a date, a date and time, or a time in a popover    | `FastDateTimePickerComponent`                                                             |
| Typed segmented date or time inputs                        | `FastDateInputComponent`, `FastTimeInputComponent`                                        |
| Picking a month or a year                                  | `FastMonthPickerComponent`, `FastYearPickerComponent`                                     |
| Choosing files, by button or by drop                       | `FastFileUploadComponent` (`accept`, `maxSize`, `maxFiles`, per-file progress and errors) |
| Sortable, selectable, expandable tabular data              | `FastDataTableComponent` and semantic `FastTableComponent` primitives                     |
| Rows of text with an avatar and actions, optionally chosen | `FastListComponent`                                                                       |
| A hierarchy that opens and closes, with full keyboard nav  | `FastTreeViewComponent`                                                                   |
| One record's details as term and value pairs               | `FastDescriptionListComponent`                                                            |
| Events in order, joined by a line                          | `FastTimelineComponent`                                                                   |
| Slides that scroll and snap                                | `FastCarouselComponent`                                                                   |
| A keyboard key, code or a command                          | `FastKbdComponent`, `FastCodeSnippetComponent` (with copy button)                         |

`FastCalendarComponent` and `FastDateRangePickerComponent` hold days as ISO text, `"2026-10-24"`, like
`FastDateTimePickerComponent`, with no time zone. Each day button is named with its weekday and full date so the
accessible name includes what the button shows. Weeks start on the locale's first day of the week (Monday for `de`
or `enGB`; Sunday by default), and Home/End follow it. An unparseable or non-existent day (`"2026-02-31"`) is
treated as empty. On the server (SSR), "today" is not assumed when no value or `defaultMonth` is supplied, so
hydration never mismatches across time zones.

`FastFileUploadComponent` never uploads a file itself: your app performs the upload and reports per-file status
through `[statuses]` (`Map<File, { progress?: number; error?: string }>`). Rejected files (wrong MIME/extension
not matching `accept`, larger than `maxSize`, or exceeding `maxFiles`) emit `(rejected)` with structured reasons so
your app formats messages in the user's language. `formatFileSize(bytes, locale)` and `matchesAccept(file, accept)`
are exported from the main entry for reuse.

## The date and time picker

`FastDateTimePickerComponent` (`@primecoderin/fast-ui-angular/pickers`) and `FastFormDateTimeFieldComponent`
(`@primecoderin/fast-ui-angular/pickers-forms`)
pick a date (`mode="date"`), a date and time (`mode="datetime"`), or a time (`mode="time"`), with interactive
hour/minute/second time sliders. The value is plain text (`"2026-10-24"`, `"2026-10-24T14:05"`, `"14:05"`), with no
time zone.

Like every component, the picker holds no hard-coded copy: `FastDateTimePickerComponent` accepts `[labels]`
(`ENGLISH_PICKER_LABELS` is the English default) and `[locale]` (a `date-fns` locale for month and weekday names),
or you can configure both globally once via `provideFastUiLocale(he)` and `provideFastUiLabels({ picker: ... })` so
bound wrappers like `<fast-form-date-time-field>` inherit them automatically:

```ts
import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { he } from "date-fns/locale/he";
import { ENGLISH_PICKER_LABELS, type DateTimePickerLabels } from "@primecoderin/fast-ui-angular/core";
import { FastDateTimePickerComponent } from "@primecoderin/fast-ui-angular/pickers";

@Component({
  selector: "app-schedule-field",
  imports: [FastDateTimePickerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fast-date-time-picker
      [(value)]="startDate"
      mode="datetime"
      [labels]="labels"
      [locale]="locale"
      aria-label="Start date"
    />
  `,
})
export class ScheduleFieldComponent {
  readonly startDate = signal("");
  readonly locale = he;
  readonly labels: DateTimePickerLabels = {
    ...ENGLISH_PICKER_LABELS,
    select: "בחר",
    today: "היום",
  };
}
```

`date-fns` is a dependency of the package. If your app imports a locale directly (`date-fns/locale/he`), list
`date-fns` in your app's own `package.json` too so resolution does not rely on package-manager hoisting.

## Enterprise DataTable (`lazy`, column visibility, and footer summaries)

`FastDataTableComponent` (`@primecoderin/fast-ui-angular/data`) supports both client-side and server-side workflows:

- **Server-side / lazy mode:** Add `lazy` and listen to `(stateChange)` (`DataTableState`: `{ sorts, filterQuery, columnFilters }`) to fetch sorted/filtered pages from an API without duplicating client-side sorting or filtering.
- **Column visibility & built-in chooser:** Add `columnToggleable` (with optional `[columnsLabel]`) to render a CDK-portaled **Columns** popover in the toolbar, or bind `[(hiddenColumns)]="hidden"` directly (pairable with `localStorageSignal`) to hide columns from both rendering and `exportCsv()`.
- **Summary footers & expansion:** Pass `[footerTemplate]` to render a `<tfoot>` summary row and `expandable` + `[expandedTemplate]` for expandable detail panels.
