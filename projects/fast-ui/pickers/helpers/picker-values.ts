import type { Locale } from "date-fns";
import { addDays } from "date-fns/addDays";
import { addMonths } from "date-fns/addMonths";
import { eachDayOfInterval } from "date-fns/eachDayOfInterval";
import { eachMonthOfInterval } from "date-fns/eachMonthOfInterval";
import { endOfMonth } from "date-fns/endOfMonth";
import { endOfWeek } from "date-fns/endOfWeek";
import { endOfYear } from "date-fns/endOfYear";
import { format } from "date-fns/format";
import { getDate } from "date-fns/getDate";
import { isExists } from "date-fns/isExists";
import { parseISO } from "date-fns/parseISO";
import { set } from "date-fns/set";
import { startOfMonth } from "date-fns/startOfMonth";
import { startOfWeek } from "date-fns/startOfWeek";
import { startOfYear } from "date-fns/startOfYear";

/** What the picker holds: a day, a day and a time, or a time. */
export type PickerKind = "date" | "datetime" | "time";

/** A value taken apart. The part the kind does not hold is null. */
export interface PickerParts {
  /** "yyyy-MM-dd" */
  day: string | null;
  /** "HH:mm:ss" */
  time: string | null;
}

const DAY_FORMAT = "yyyy-MM-dd";
const MONTH_FORMAT = "yyyy-MM";
const DAY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/;
const CLOCK_DAY = "2000-01-01";
const START_OF_DAY = "00:00:00";
const END_OF_DAY = "23:59:59";

const readDay = (text: string): string | null => {
  const match = DAY_PATTERN.exec(text);
  if (!match) return null;
  return isExists(Number(match[1]), Number(match[2]) - 1, Number(match[3])) ? text : null;
};

const readTime = (text: string): string | null => {
  const match = TIME_PATTERN.exec(text);
  return match ? `${match[1]}:${match[2]}:${match[3] ?? "00"}` : null;
};

const toDate = (day: string, time: string | null = null): Date => parseISO(`${day}T${time ?? START_OF_DAY}`);

/** The value as parts, or null for an empty or unreadable one, or one of another kind. */
export const readPickerValue = (value: string, kind: PickerKind): PickerParts | null => {
  if (kind === "date") {
    const day = readDay(value);
    return day === null ? null : { day, time: null };
  }
  if (kind === "time") {
    const time = readTime(value);
    return time === null ? null : { day: null, time };
  }
  const [dayText = "", timeText = ""] = value.split("T");
  const day = readDay(dayText);
  const time = readTime(timeText);
  return day === null || time === null ? null : { day, time };
};

/** The text of a value, with or without seconds; empty if a part the kind needs is missing. */
export const joinPickerValue = ({ day, time }: PickerParts, kind: PickerKind, withSeconds: boolean): string => {
  const clock = time === null ? null : withSeconds ? time : time.slice(0, 5);
  if (kind === "date") return day ?? "";
  if (kind === "time") return clock ?? "";
  return day === null || clock === null ? "" : `${day}T${clock}`;
};

/** A time with its seconds set to ":00" unless the picker has seconds. */
export const roundTime = (time: string, withSeconds: boolean): string =>
  withSeconds ? time : `${time.slice(0, 5)}:00`;

/** Today and the time now. */
export const currentParts = (now: Date = new Date()): PickerParts => ({
  day: format(now, DAY_FORMAT),
  time: format(now, "HH:mm:ss"),
});

/** The time of day a text names ("00:00", "23:59:59"), or the time now if it names none. */
export const timeOrNow = (text: string | undefined): string =>
  (text === undefined ? null : readTime(text)) ?? currentParts().time ?? START_OF_DAY;

/** The hour, minute and second of "HH:mm:ss". */
export const clockOf = (time: string): { hour: number; minute: number; second: number } => {
  const [hour = 0, minute = 0, second = 0] = time.split(":").map(Number);
  return { hour, minute, second };
};

/** "HH:mm:ss" for an hour, a minute and a second. */
export const timeOf = (hour: number, minute: number, second: number): string =>
  format(set(toDate(CLOCK_DAY), { hours: hour, minutes: minute, seconds: second }), "HH:mm:ss");

/** The earliest and latest value the picker accepts, as parts. Either may be missing. */
export interface PickerBounds {
  min: PickerParts | null;
  max: PickerParts | null;
}

const readBound = (text: string | undefined, kind: PickerKind, edge: "min" | "max"): PickerParts | null => {
  if (text === undefined || text === "") return null;
  const whole = readPickerValue(text, kind);
  if (whole) return whole;
  const day = kind === "datetime" ? readDay(text) : null;
  return day === null ? null : { day, time: edge === "min" ? START_OF_DAY : END_OF_DAY };
};

/** The range from the `min` and `max` texts (and, for datetime, bare days). */
export const readBounds = (min: string | undefined, max: string | undefined, kind: PickerKind): PickerBounds => ({
  min: readBound(min, kind, "min"),
  max: readBound(max, kind, "max"),
});

const comparable = (parts: PickerParts, kind: PickerKind): string =>
  kind === "date" ? (parts.day ?? "") : kind === "time" ? (parts.time ?? "") : `${parts.day ?? ""}T${parts.time ?? ""}`;

/** Clamps a value into the allowed bounds; leaves incomplete values unchanged. */
export const clampPickerParts = (parts: PickerParts, kind: PickerKind, { min, max }: PickerBounds): PickerParts => {
  const key = comparable(parts, kind);
  if (kind !== "time" && parts.day === null) return parts;
  if (kind !== "date" && parts.time === null) return parts;
  if (min && key < comparable(min, kind)) return min;
  if (max && key > comparable(max, kind)) return max;
  return parts;
};

const FIRST_DAY = "0000-01-01";
const LAST_DAY = "9999-12-31";

/** Whether a day may be picked. */
export const isDayAllowed = (day: string, { min, max }: PickerBounds): boolean =>
  day >= (min?.day ?? FIRST_DAY) && day <= (max?.day ?? LAST_DAY);

/** The day, or the nearest day inside the range if outside. */
export const nearestAllowedDay = (day: string, { min, max }: PickerBounds): string => {
  const earliest = min?.day ?? FIRST_DAY;
  const latest = max?.day ?? LAST_DAY;
  return day < earliest ? earliest : day > latest ? latest : day;
};

export interface CalendarCell {
  /** "yyyy-MM-dd" */
  day: string;
  /** The day of the month, 1 to 31. */
  date: number;
  /** False for the days of neighbouring months that fill the first and last weeks. */
  inMonth: boolean;
}

const weekOf = (locale: Locale | undefined) => ({ weekStartsOn: locale?.options?.weekStartsOn ?? 0 });

/** The weeks of a month ("yyyy-MM"), starting on the locale's first day of the week. */
export const monthWeeks = (month: string, locale?: Locale): CalendarCell[][] => {
  const first = startOfMonth(toDate(`${month}-01`));
  const days = eachDayOfInterval({
    start: startOfWeek(first, weekOf(locale)),
    end: endOfWeek(endOfMonth(first), weekOf(locale)),
  });
  const weeks: CalendarCell[][] = [];
  for (let start = 0; start < days.length; start += 7) {
    weeks.push(
      days.slice(start, start + 7).map((date) => ({
        day: format(date, DAY_FORMAT),
        date: getDate(date),
        inMonth: format(date, MONTH_FORMAT) === month,
      })),
    );
  }
  return weeks;
};

export const monthOf = (day: string): string => day.slice(0, 7);

const clampYearDate = (d: Date): Date => {
  const y = d.getFullYear();
  if (y < 1) return toDate("0001-01-01");
  if (y > 9999) return toDate("9999-12-31");
  return d;
};

export const shiftMonth = (month: string, by: number): string =>
  format(clampYearDate(addMonths(toDate(`${month}-01`), by)), MONTH_FORMAT);

export const shiftDay = (day: string, by: number): string =>
  format(clampYearDate(addDays(toDate(day), by)), DAY_FORMAT);

export const shiftDayByMonths = (day: string, by: number): string =>
  format(clampYearDate(addMonths(toDate(day), by)), DAY_FORMAT);

export const weekEdge = (day: string, edge: "start" | "end", locale?: Locale): string =>
  format((edge === "start" ? startOfWeek : endOfWeek)(toDate(day), weekOf(locale)), DAY_FORMAT);

export const weekdayNames = (locale: Locale): { narrow: string; long: string }[] =>
  eachDayOfInterval({
    start: startOfWeek(toDate(CLOCK_DAY), weekOf(locale)),
    end: endOfWeek(toDate(CLOCK_DAY), weekOf(locale)),
  }).map((day) => ({ narrow: format(day, "EEEEE", { locale }), long: format(day, "EEEE", { locale }) }));

export const monthNames = (locale: Locale): { short: string; long: string }[] =>
  eachMonthOfInterval({ start: startOfYear(toDate(CLOCK_DAY)), end: endOfYear(toDate(CLOCK_DAY)) }).map((month) => ({
    short: format(month, "LLL", { locale }),
    long: format(month, "LLLL", { locale }),
  }));

export const monthTitle = (month: string, locale: Locale): string =>
  format(toDate(`${month}-01`), "LLLL yyyy", { locale });

export const yearOf = (month: string): string => month.slice(0, 4);

/** WCAG 2.5.3 Label-in-Name friendly accessible day label (contains the day number). */
export const dayLabel = (day: string, locale: Locale): string => format(toDate(day), "EEEE d MMMM yyyy", { locale });

export interface PickerDisplay {
  withSeconds: boolean;
  dayMonth: boolean;
  locale: Locale;
}

/** Formats a picker value as "24/10/2026", "24/10/2026 14:05", "14:05", or "24 October". */
export const formatPickerValue = (
  value: string,
  kind: PickerKind,
  { withSeconds, dayMonth, locale }: PickerDisplay,
): string => {
  const parts = readPickerValue(value, kind);
  if (!parts) return "";
  const clock = withSeconds ? "HH:mm:ss" : "HH:mm";
  const pattern =
    kind === "time" ? clock : kind === "date" ? (dayMonth ? "dd MMMM" : "dd/MM/yyyy") : `dd/MM/yyyy ${clock}`;
  return format(toDate(parts.day ?? CLOCK_DAY, parts.time), pattern, { locale });
};
