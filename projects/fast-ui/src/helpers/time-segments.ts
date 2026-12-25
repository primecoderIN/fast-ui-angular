/* Pure time-segment parsing, 12/24h conversion, stepping and digit-entry helpers for TimeInput. Server-safe. */

import { readPickerValue } from "./picker-values";

export type TimeHourCycle = 12 | 24;
export type TimePeriod = "am" | "pm";
export type TimeSegmentKey = "hour" | "minute" | "second" | "period";

export interface TimeSegments {
  /** Hour in 24-hour format (0–23), or null when empty. */
  hour: number | null;
  /** Minute (0–59), or null when empty. */
  minute: number | null;
  /** Second (0–59), or null when empty. */
  second: number | null;
  /** AM/PM period used in 12-hour mode (kept in sync with `hour` when `hour` is set). */
  period: TimePeriod;
}

export interface TimeDigitResult {
  parts: TimeSegments;
  nextBuffer: string;
  advance: boolean;
}

const pad2 = (n: number): string => String(n).padStart(2, "0");

/** Converts a 24-hour value (`0`–`23`) into 12-hour display (`1`–`12`) and `"am"` / `"pm"`. */
export const to12Hour = (hour24: number): { hour12: number; period: TimePeriod } => {
  const period: TimePeriod = hour24 >= 12 ? "pm" : "am";
  const mod = hour24 % 12;
  return { hour12: mod === 0 ? 12 : mod, period };
};

/** Converts a 12-hour value (`1`–`12`) and `"am"` / `"pm"` into 24-hour (`0`–`23`). */
export const to24Hour = (hour12: number, period: TimePeriod): number => {
  const clamped = Math.max(1, Math.min(12, hour12));
  if (period === "am") return clamped === 12 ? 0 : clamped;
  return clamped === 12 ? 12 : clamped + 12;
};

/** Parses `"HH:mm"` or `"HH:mm:ss"` into `TimeSegments`, or empty segments when blank/invalid. */
export const parseTimeValue = (value: string): TimeSegments => {
  const parsed = readPickerValue(value, "time");
  if (!parsed?.time) {
    return { hour: null, minute: null, second: null, period: "am" };
  }
  const hour = Number(parsed.time.slice(0, 2));
  const minute = Number(parsed.time.slice(3, 5));
  const second = Number(parsed.time.slice(6, 8));
  return { hour, minute, second, period: hour >= 12 ? "pm" : "am" };
};

/** Formats complete segments into 24-hour `"HH:mm"` (or `"HH:mm:ss"` when `showSeconds`), else `""`. */
export const formatTimeValue = (parts: TimeSegments, showSeconds: boolean): string => {
  if (parts.hour === null || parts.minute === null) return "";
  if (showSeconds && parts.second === null) return "";
  const base = `${pad2(parts.hour)}:${pad2(parts.minute)}`;
  return showSeconds ? `${base}:${pad2(parts.second ?? 0)}` : base;
};

/** Steps one time segment up or down with wrap-around. */
export const stepTimeSegment = (
  parts: TimeSegments,
  segment: TimeSegmentKey,
  delta: 1 | -1,
  hourCycle: TimeHourCycle,
): TimeSegments => {
  if (segment === "period") {
    const nextPeriod: TimePeriod = parts.period === "am" ? "pm" : "am";
    if (parts.hour === null) return { ...parts, period: nextPeriod };
    const { hour12 } = to12Hour(parts.hour);
    return { ...parts, period: nextPeriod, hour: to24Hour(hour12, nextPeriod) };
  }

  if (segment === "hour") {
    if (hourCycle === 12) {
      if (parts.hour === null) {
        const default12 = delta === 1 ? 12 : 11;
        return { ...parts, hour: to24Hour(default12, parts.period) };
      }
      const { hour12, period } = to12Hour(parts.hour);
      const next12 = hour12 + delta;
      const wrapped12 = next12 > 12 ? 1 : next12 < 1 ? 12 : next12;
      return { ...parts, hour: to24Hour(wrapped12, period), period };
    }

    if (parts.hour === null) {
      return { ...parts, hour: delta === 1 ? 0 : 23, period: delta === 1 ? "am" : "pm" };
    }
    const next24 = (parts.hour + delta + 24) % 24;
    return { ...parts, hour: next24, period: next24 >= 12 ? "pm" : "am" };
  }

  if (segment === "minute") {
    if (parts.minute === null) return { ...parts, minute: delta === 1 ? 0 : 59 };
    return { ...parts, minute: (parts.minute + delta + 60) % 60 };
  }

  if (parts.second === null) return { ...parts, second: delta === 1 ? 0 : 59 };
  return { ...parts, second: (parts.second + delta + 60) % 60 };
};

/** Applies one typed digit (`0`–`9`) to a numeric time segment (`hour`, `minute` or `second`). */
export const typeTimeDigit = (
  parts: TimeSegments,
  segment: Exclude<TimeSegmentKey, "period">,
  digit: number,
  buffer: string,
  hourCycle: TimeHourCycle,
): TimeDigitResult => {
  if (segment === "hour") {
    if (hourCycle === 12) {
      if (buffer === "") {
        if (digit === 0) return { parts, nextBuffer: "0", advance: false };
        if (digit > 1) {
          return { parts: { ...parts, hour: to24Hour(digit, parts.period) }, nextBuffer: "", advance: true };
        }
        return { parts: { ...parts, hour: to24Hour(digit, parts.period) }, nextBuffer: String(digit), advance: false };
      }
      const combined = Math.max(1, Math.min(12, Number(buffer) * 10 + digit));
      return { parts: { ...parts, hour: to24Hour(combined, parts.period) }, nextBuffer: "", advance: true };
    }

    if (buffer === "") {
      if (digit > 2) return { parts: { ...parts, hour: digit, period: "am" }, nextBuffer: "", advance: true };
      return { parts: { ...parts, hour: digit, period: "am" }, nextBuffer: String(digit), advance: false };
    }
    const combined = Math.min(23, Number(buffer) * 10 + digit);
    return { parts: { ...parts, hour: combined, period: combined >= 12 ? "pm" : "am" }, nextBuffer: "", advance: true };
  }

  if (buffer === "") {
    if (digit > 5) return { parts: { ...parts, [segment]: digit }, nextBuffer: "", advance: true };
    return { parts: { ...parts, [segment]: digit }, nextBuffer: String(digit), advance: false };
  }
  const combined = Math.min(59, Number(buffer) * 10 + digit);
  return { parts: { ...parts, [segment]: combined }, nextBuffer: "", advance: true };
};

/** Parses pasted time text such as `"14:30"`, `"14:30:15"`, `"2:30 PM"`, or `"12:05 am"` into 24-hour format. */
export const parsePastedTime = (text: string, showSeconds: boolean): string | null => {
  const match = /^\s*(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(am|pm)?\s*$/i.exec(text);
  if (!match) return null;
  let hour = Number(match[1]);
  const minute = Number(match[2]);
  const second = match[3] === undefined ? 0 : Number(match[3]);
  const meridiem = match[4]?.toLowerCase();

  if (minute > 59 || second > 59) return null;
  if (meridiem === "am" || meridiem === "pm") {
    if (hour < 1 || hour > 12) return null;
    hour = to24Hour(hour, meridiem);
  } else if (hour > 23) {
    return null;
  }

  return showSeconds ? `${pad2(hour)}:${pad2(minute)}:${pad2(second)}` : `${pad2(hour)}:${pad2(minute)}`;
};

/** Formats display text for a time segment. */
export const formatTimeSegmentText = (
  parts: TimeSegments,
  segment: TimeSegmentKey,
  hourCycle: TimeHourCycle,
  labels: { hourPlaceholder: string; minutePlaceholder: string; secondPlaceholder: string; am: string; pm: string },
): string => {
  if (segment === "period") return parts.period === "am" ? labels.am : labels.pm;
  if (segment === "hour") {
    if (parts.hour === null) return labels.hourPlaceholder;
    return pad2(hourCycle === 12 ? to12Hour(parts.hour).hour12 : parts.hour);
  }
  if (segment === "minute") return parts.minute === null ? labels.minutePlaceholder : pad2(parts.minute);
  return parts.second === null ? labels.secondPlaceholder : pad2(parts.second);
};
