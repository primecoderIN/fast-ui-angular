/* Pure decade grid helpers for YearPicker. Server-safe. */

export interface DecadeYearCell {
  year: number;
  /** True for the ten years inside the active decade (`decadeStart`..`decadeStart + 9`). */
  inDecade: boolean;
}

/** First year of the 10-year decade containing `year`, e.g. `2026` -> `2020`. */
export const decadeStartOf = (year: number): number => Math.floor(Math.trunc(year) / 10) * 10;

/** Twelve consecutive years forming a 4×3 grid around a decade (one before, ten inside, one after). */
export const decadeYears = (decadeStart: number): readonly DecadeYearCell[] => {
  const start = decadeStartOf(decadeStart);
  const cells: DecadeYearCell[] = [];
  for (let year = start - 1; year <= start + 10; year += 1) {
    cells.push({
      year,
      inDecade: year >= start && year <= start + 9,
    });
  }
  return cells;
};

/** Checks whether `year` falls within optional inclusive `[min, max]` year bounds. */
export const isYearAllowed = (year: number, min?: number, max?: number): boolean => {
  if (min !== undefined && Number.isFinite(min) && year < Math.trunc(min)) return false;
  if (max !== undefined && Number.isFinite(max) && year > Math.trunc(max)) return false;
  return true;
};
