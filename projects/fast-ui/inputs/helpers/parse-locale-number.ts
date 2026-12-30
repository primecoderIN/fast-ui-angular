/**
 * Parses a localized numeric/currency string (e.g. `"1,234.56"` in `en-US`, `"1.234,56"` or `"12,50"` in `de-DE`,
 * `"1\u202f234,56"` in `fr-FR`) into a finite JS number, or `null` when empty/incomplete/unparseable.
 */
export function parseLocaleNumber(raw: string, locale?: string): number | null {
  const trimmed = raw.trim().replace(/\u2212/g, "-");
  if (trimmed === "" || trimmed === "-" || trimmed === "." || trimmed === ",") return null;

  let decimal = ".";
  let group = ",";
  try {
    const parts = new Intl.NumberFormat(locale).formatToParts(12345.6);
    decimal = parts.find((p) => p.type === "decimal")?.value ?? ".";
    group = parts.find((p) => p.type === "group")?.value ?? (decimal === "," ? "." : ",");
  } catch {
    // Fall back to standard en-US separators.
  }

  // Strip currency symbols, letters, and whitespace while keeping digits, signs, and separators.
  let normalized = trimmed.replace(/[\s\u00a0\u202f]/g, "");
  if (decimal !== ".") {
    // Comma-decimal (or non-dot decimal) locales such as de-DE, fr-FR, es-ES, pt-BR.
    if (normalized.includes(decimal)) {
      if (group) normalized = normalized.split(group).join("");
      normalized = normalized.split(decimal).join(".");
    } else if (group === "." && /^\-?\d{1,3}(?:\.\d{3})+$/.test(normalized)) {
      // Pure grouped integer like "1.234" or "1.234.567" in de-DE.
      normalized = normalized.split(".").join("");
    }
  } else if (group) {
    normalized = normalized.split(group).join("");
  }

  normalized = normalized.replace(/[^0-9.-]/g, "");
  if (normalized === "" || normalized === "-" || normalized === ".") return null;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

/** Formats a raw number for focus editing using the locale's decimal separator without group separators. */
export function formatEditableNumber(value: number, locale?: string, maxDecimals = 20): string {
  try {
    return new Intl.NumberFormat(locale, {
      useGrouping: false,
      maximumFractionDigits: Math.max(0, Math.min(20, maxDecimals)),
    }).format(value);
  } catch {
    return String(value);
  }
}
