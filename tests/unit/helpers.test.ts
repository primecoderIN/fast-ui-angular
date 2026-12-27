import { describe, expect, it } from "vitest";
import { addFiles } from "../../projects/fast-ui/inputs/helpers/add-files";
import { hexToHsv, hsvToHex, parseHex } from "../../projects/fast-ui/inputs/helpers/color-value";
import {
  DATE_ORDER_SEGMENTS,
  DATE_ORDER_SEPARATOR,
  daysInMonth,
  formatDateValue,
  parseDateValue,
  parsePastedDate,
} from "../../projects/fast-ui/pickers/helpers/date-segments";
import { decadeStartOf, decadeYears, isYearAllowed } from "../../projects/fast-ui/pickers/helpers/decade";
import { formatFileSize, matchesAccept } from "../../projects/fast-ui/inputs/helpers/file-size";
import {
  applyMask,
  caretAfterSlots,
  countSlotsBefore,
  maskPlaceholder,
} from "../../projects/fast-ui/inputs/helpers/mask-engine";
import { applyMention, findMention } from "../../projects/fast-ui/inputs/helpers/mention-text";
import { getPageItems } from "../../projects/fast-ui/navigation/helpers/page-items";
import {
  dividerRange,
  normalizeSizes,
  reconcileSizes,
  resizeSizes,
  sameIds,
} from "../../projects/fast-ui/core/helpers/panel-sizes";
import { joinPhone, readInternationalPhone, splitPhone } from "../../projects/fast-ui/inputs/helpers/phone-value";
import {
  clampPickerParts,
  clockOf,
  isDayAllowed,
  joinPickerValue,
  readBounds,
  readPickerValue,
  timeOf,
} from "../../projects/fast-ui/pickers/helpers/picker-values";
import { circleStroke, clampProgress } from "../../projects/fast-ui/core/helpers/progress-math";
import { qrPath } from "../../projects/fast-ui/core/helpers/qr-path";
import {
  formatTimeValue,
  parsePastedTime,
  parseTimeValue,
  to12Hour,
  to24Hour,
} from "../../projects/fast-ui/pickers/helpers/time-segments";
import { cn } from "../../projects/fast-ui/core/utils/cn";
import { clampGaugeValue, gaugeBandColor, gaugeFraction } from "../../projects/fast-ui/charts/gauge-math";
import { sparklineAreaPath, sparklinePath, sparklinePoints } from "../../projects/fast-ui/charts/sparkline-path";

describe("core pure helpers", () => {
  it("cn preserves custom typography and color tokens without clashing", () => {
    expect(cn("text-body-sm text-fg-secondary", "text-primary-text")).toBe("text-body-sm text-primary-text");
    expect(cn("rounded-md", "rounded-pill")).toBe("rounded-pill");
  });

  it("color conversion round-trips hex and HSV", () => {
    expect(parseHex("#6d2")).toBe("#66dd22");
    expect(parseHex("invalid")).toBeNull();
    const hsv = hexToHsv("#4f46e5");
    expect(hsv).not.toBeNull();
    expect(hsvToHex(hsv!)).toBe("#4f46e5");
  });

  it("mask engine formats digits, placeholders, and caret positions", () => {
    expect(applyMask("12345678", "9999-9999")).toEqual({
      masked: "1234-5678",
      unmasked: "12345678",
      complete: true,
    });
    expect(maskPlaceholder("(999) 999-9999")).toBe("(___) ___-____");
    expect(countSlotsBefore("1234-56", 6, "9999-9999")).toBe(5);
    expect(caretAfterSlots("1234-5678", 4, "9999-9999")).toBe(4);
    expect(caretAfterSlots("1234-5678", 5, "9999-9999")).toBe(6);
  });

  it("phone helpers split and join E.164 values", () => {
    expect(joinPhone("+1", "4155550199")).toBe("+14155550199");
    expect(splitPhone("+972-54-123 4567", ["+1", "+972"])).toEqual({ dialCode: "+972", digits: "541234567" });
    expect(readInternationalPhone("+44 7700 900123", ["+44", "+1"])).toEqual({
      dialCode: "+44",
      digits: "7700900123",
    });
  });

  it("file upload size, accept checks, deduplication, and limit rejections", () => {
    expect(formatFileSize(1536, "en-US")).toContain("1.5");
    expect(matchesAccept({ name: "photo.png", type: "image/png" }, "image/*")).toBe(true);
    expect(matchesAccept({ name: "doc.pdf", type: "application/pdf" }, "image/*")).toBe(false);

    const f1 = new File(["hello"], "a.png", { type: "image/png", lastModified: 100 });
    const f1Dup = new File(["hello"], "a.png", { type: "image/png", lastModified: 100 });
    const f2 = new File(["x".repeat(2048)], "b.pdf", { type: "application/pdf", lastModified: 200 });
    const res = addFiles([f1], [f1Dup, f2], { accept: "image/*", maxSize: 1000, maxFiles: 2, multiple: true });
    expect(res.files.length).toBe(1);
    expect(res.rejected.some((r) => r.file === f2 && r.reason === "type")).toBe(true);

    const single = addFiles([], [f1, new File(["y"], "c.png", { type: "image/png", lastModified: 300 })], {
      multiple: false,
    });
    expect(single.files.length).toBe(1);
    expect(single.rejected.length).toBe(1);
  });

  it("date, time, month, and decade pure helpers match React semantics", () => {
    expect(DATE_ORDER_SEGMENTS.dmy).toEqual(["day", "month", "year"]);
    expect(DATE_ORDER_SEPARATOR.ymd).toBe("-");
    expect(DATE_ORDER_SEPARATOR.dmy).toBe("/");
    expect(daysInMonth(2024, 2)).toBe(29);
    expect(daysInMonth(2025, 2)).toBe(28);
    expect(parseDateValue("2026-12-25")).toEqual({ year: 2026, month: 12, day: 25 });
    expect(formatDateValue({ year: 2026, month: 2, day: 31 })).toBe("");
    expect(formatDateValue({ year: 2026, month: 12, day: 25 })).toBe("2026-12-25");
    expect(parsePastedDate("25/12/2026", "dmy")).toBe("2026-12-25");
    expect(parsePastedDate("2026-07-04", "mdy")).toBe("2026-07-04");

    expect(to12Hour(0)).toEqual({ hour12: 12, period: "am" });
    expect(to12Hour(15)).toEqual({ hour12: 3, period: "pm" });
    expect(to24Hour(12, "am")).toBe(0);
    expect(to24Hour(12, "pm")).toBe(12);
    expect(parseTimeValue("14:30:15")).toEqual({ hour: 14, minute: 30, second: 15, period: "pm" });
    expect(formatTimeValue({ hour: 14, minute: 30, second: 15, period: "pm" }, true)).toBe("14:30:15");
    expect(parsePastedTime("2:45 pm", false)).toBe("14:45");
    expect(parsePastedTime("09:05:30", true)).toBe("09:05:30");

    expect(decadeStartOf(2026)).toBe(2020);
    expect(decadeYears(2020)).toHaveLength(12);
    expect(isYearAllowed(2025, 2020, 2030)).toBe(true);
    expect(isYearAllowed(2019, 2020, 2030)).toBe(false);

    const parsedDt = readPickerValue("2026-12-25T14:30", "datetime");
    expect(parsedDt).not.toBeNull();
    expect(joinPickerValue(parsedDt!, "datetime", false)).toBe("2026-12-25T14:30");
    expect(clockOf("14:30:15")).toEqual({ hour: 14, minute: 30, second: 15 });
    expect(timeOf(9, 5, 0)).toBe("09:05:00");
    const bounds = readBounds("2026-12-10T09:00", "2026-12-20T18:00", "datetime");
    expect(isDayAllowed("2026-12-15", bounds)).toBe(true);
    expect(isDayAllowed("2026-12-25", bounds)).toBe(false);
    expect(clampPickerParts({ day: "2026-12-10", time: "07:00:00" }, "datetime", bounds).time).toBe("09:00:00");
  });

  it("mention-text, panel-sizes, and page-items helpers work across edge cases", () => {
    // Email addresses must NOT open mentions; caret mid-text preserves suffix
    expect(findMention("email test@acme.io", 18, "@")).toBeNull();
    const hit = findMention("Hi @ma please review", 6, "@");
    expect(hit).toEqual({ start: 3, query: "ma" });
    expect(applyMention("Hi @ma please review", hit!, "maya", 6, "@")).toEqual({
      text: "Hi @maya  please review",
      caret: 9,
    });

    expect(normalizeSizes(2, [30, 70])).toEqual([30, 70]);
    expect(sameIds(["a", "b"], [{ id: "a" }, { id: "b" }])).toBe(true);
    const resized = resizeSizes([50, 50], 0, 20, [15, 15]);
    expect(resized).toEqual([70, 30]);
    expect(dividerRange([50, 50], 0, [15, 20])).toEqual({ min: 15, max: 80 });
    expect(reconcileSizes({ ids: ["a", "b"], sizes: [40, 60] }, [{ id: "a" }, { id: "b" }, { id: "c" }]).length).toBe(
      3,
    );

    // Single page produces [1] without stray ellipsis
    expect(getPageItems(1, 1)).toEqual([{ type: "page", page: 1 }]);
    expect(getPageItems(5, 10).some((e) => e.type === "gap")).toBe(true);
  });

  it("progress, QR, gauge, and sparkline math", () => {
    expect(clampProgress(120, 100)).toEqual({ max: 100, value: 100, percent: 100 });
    expect(circleStroke(50, 10).offset).toBeCloseTo(Math.PI * 10);
    expect(qrPath([[true, true, false]])).toBe("M0 0h2v1h-2z");

    expect(clampGaugeValue(150, 0, 100)).toBe(100);
    expect(gaugeFraction(25, 0, 100)).toBe(0.25);
    expect(
      gaugeBandColor(70, [
        { upTo: 50, color: "green" },
        { upTo: 80, color: "amber" },
        { upTo: 100, color: "red" },
      ]),
    ).toBe("amber");

    expect(sparklinePoints([10, 20, 15]).length).toBe(3);
    expect(sparklinePath([0, 100])).toBe("M0 100 L100 0");
    expect(sparklineAreaPath([0, 100])).toContain("L100 100 L0 100 Z");
  });
});
