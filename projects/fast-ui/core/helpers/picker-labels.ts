/** Every text the date and time picker shows or announces, in the user's language. */
export interface DateTimePickerLabels {
  /** The field's text while it has no value. */
  select: string;
  today: string;
  now: string;
  clear: string;
  done: string;
  /** The heading of the time sliders. */
  time: string;
  hour: string;
  minute: string;
  second: string;
  previousMonth: string;
  nextMonth: string;
  previousYear: string;
  nextYear: string;
  /** Names the button that shows the month and opens the list of months and years. */
  chooseMonth: string;
  /** Names the button that shows the year and returns to the days. */
  backToCalendar: string;
  /** The panel's name for a date picker. */
  chooseDate: string;
  /** The panel's name for a date and time picker. */
  chooseDateTime: string;
  /** The panel's name for a time picker. */
  chooseTime: string;
}

/** The texts used when a picker is given none. */
export const ENGLISH_PICKER_LABELS: DateTimePickerLabels = {
  select: "Select",
  today: "Today",
  now: "Now",
  clear: "Clear",
  done: "Done",
  time: "Time",
  hour: "Hour",
  minute: "Minute",
  second: "Second",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  previousYear: "Previous year",
  nextYear: "Next year",
  chooseMonth: "Choose month and year",
  backToCalendar: "Back to the calendar",
  chooseDate: "Choose date",
  chooseDateTime: "Choose date and time",
  chooseTime: "Choose time",
};
