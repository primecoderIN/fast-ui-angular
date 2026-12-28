/* Pure date-segment parsing, stepping and digit-entry helpers for DateInput. Server-safe. */

import { isExists } from "date-fns/isExists";
import { readPickerValue } from "./picker-values";

export type DateOrder = "dmy" | "mdy" | "ymd";
export type DateSegmentKey = "day" | "month" | "year";

export interface DateSegments {
  day: number | null;
  month: number | null;
  year: number | null;
}

export interface DateDigitResult {
  parts: DateSegments;
  nextBuffer: string;
  advance: boolean;
}

export const DATE_ORDER_SEGMENTS: Record<DateOrder, readonly DateSegmentKey[]> = {
  dmy: ["day", "month", "year"],
  mdy: ["month", "day", "year"],
  ymd: ["year", "month", "day"],
};

export const DATE_ORDER_SEPARATOR: Record<DateOrder, string> = {
  dmy: "/",
  mdy: "/",
  ymd: "-",
};

const pad2 = (n: number): string => String(n).padStart(2, "0");
const pad4 = (n: number): string => String(n).padStart(4, "0");

/** Number of days in a month (1–12), accounting for leap years. */
export const daysInMonth = (year: number | null, month: number | null): number => {
  if (month === null) return 31;
  if (month === 2) {
    if (year === null) return 29;
    return isExists(year, 1, 29) ? 29 : 28;
  }
  if (month === 4 || month === 6 || month === 9 || month === 11) return 30;
  return 31;
};

/** Splits an ISO `"yyyy-MM-dd"` string into numeric segments, or all `null` if empty/invalid. */
export const parseDateValue = (value: string): DateSegments => {
  const parsed = readPickerValue(value, "date");
  if (!parsed?.day) return { day: null, month: null, year: null };
  return {
    year: Number(parsed.day.slice(0, 4)),
    month: Number(parsed.day.slice(5, 7)),
    day: Number(parsed.day.slice(8, 10)),
  };
};

/** Formats complete, valid segments as `"yyyy-MM-dd"`, or `""` when incomplete/invalid. */
export const formatDateValue = ({ day, month, year }: DateSegments): string => {
  if (day === null || month === null || year === null) return "";
  if (year < 1 || year > 9999) return "";
  if (!isExists(year, month - 1, day)) return "";
  return `${pad4(year)}-${pad2(month)}-${pad2(day)}`;
};

const clampDay = (parts: DateSegments): DateSegments => {
  if (parts.day === null) return parts;
  const maxDay = daysInMonth(parts.year, parts.month);
  return parts.day > maxDay ? { ...parts, day: maxDay } : parts;
};

/** Steps one segment with wrap-around for day/month and day clamping on month/year changes. */
export const stepDateSegment = (
  parts: DateSegments,
  segment: DateSegmentKey,
  delta: 1 | -1,
  fallback: { day: number; month: number; year: number },
): DateSegments => {
  if (segment === "day") {
    const maxDay = daysInMonth(parts.year, parts.month);
    if (parts.day === null) return { ...parts, day: Math.min(fallback.day, maxDay) };
    const next = parts.day + delta;
    const wrapped = next > maxDay ? 1 : next < 1 ? maxDay : next;
    return { ...parts, day: wrapped };
  }

  if (segment === "month") {
    if (parts.month === null) return clampDay({ ...parts, month: fallback.month });
    const next = parts.month + delta;
    const wrapped = next > 12 ? 1 : next < 1 ? 12 : next;
    return clampDay({ ...parts, month: wrapped });
  }

  if (parts.year === null) return clampDay({ ...parts, year: fallback.year });
  const nextYear = Math.max(1, Math.min(9999, parts.year + delta));
  return clampDay({ ...parts, year: nextYear });
};

/** Applies one typed digit (`0`–`9`) to a date segment and reports whether focus should advance. */
export const typeDateDigit = (
  parts: DateSegments,
  segment: DateSegmentKey,
  digit: number,
  buffer: string,
): DateDigitResult => {
  if (segment === "day") {
    const maxDay = daysInMonth(parts.year, parts.month);
    if (buffer === "") {
      if (digit === 0) return { parts, nextBuffer: "0", advance: false };
      if (digit * 10 > maxDay) return { parts: { ...parts, day: digit }, nextBuffer: "", advance: true };
      return { parts: { ...parts, day: digit }, nextBuffer: String(digit), advance: false };
    }
    const combined = Number(buffer) * 10 + digit;
    const clamped = Math.max(1, Math.min(maxDay, combined));
    return { parts: { ...parts, day: clamped }, nextBuffer: "", advance: true };
  }

  if (segment === "month") {
    if (buffer === "") {
      if (digit === 0) return { parts, nextBuffer: "0", advance: false };
      if (digit > 1) return { parts: clampDay({ ...parts, month: digit }), nextBuffer: "", advance: true };
      return { parts: clampDay({ ...parts, month: digit }), nextBuffer: String(digit), advance: false };
    }
    const combined = Number(buffer) * 10 + digit;
    const clamped = Math.max(1, Math.min(12, combined));
    return { parts: clampDay({ ...parts, month: clamped }), nextBuffer: "", advance: true };
  }

  const nextRaw = (buffer + String(digit)).slice(0, 4);
  const yearNum = Number(nextRaw);
  const partsNext = yearNum >= 1 ? clampDay({ ...parts, year: yearNum }) : parts;
  const complete = nextRaw.length >= 4;
  return { parts: partsNext, nextBuffer: complete ? "" : nextRaw, advance: complete };
};

/** Parses pasted text such as `"2026-10-24"` or `"24/10/2026"` into `"yyyy-MM-dd"`, respecting `order`. */
export const parsePastedDate = (text: string, order: DateOrder): string | null => {
  const trimmed = text.trim();
  const iso = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/.exec(trimmed);
  if (iso) {
    const formatted = formatDateValue({ day: Number(iso[3]), month: Number(iso[2]), year: Number(iso[1]) });
    return formatted || null;
  }

  const slash = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(trimmed);
  if (slash) {
    const first = Number(slash[1]);
    const second = Number(slash[2]);
    const year = Number(slash[3]);
    const day = order === "mdy" ? second : first;
    const month = order === "mdy" ? first : second;
    const formatted = formatDateValue({ day, month, year });
    return formatted || null;
  }

  return null;
};

/** Formats a segment's display text (padded digits when filled, placeholder when empty). */
export const formatDateSegmentText = (
  parts: DateSegments,
  segment: DateSegmentKey,
  placeholders: { day: string; month: string; year: string },
): string => {
  if (segment === "day") return parts.day === null ? placeholders.day : pad2(parts.day);
  if (segment === "month") return parts.month === null ? placeholders.month : pad2(parts.month);
  return parts.year === null ? placeholders.year : pad4(parts.year);
};
