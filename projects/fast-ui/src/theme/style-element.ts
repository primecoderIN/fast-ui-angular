/** Id of the `<style>` element holding a `createTheme()` stylesheet. */
export const THEME_STYLE_ID = "fast-theme";

/** Id of the `<style>` element holding runtime `TenantBranding` variables. */
export const BRANDING_STYLE_ID = "fast-tenant-branding";

export const setStyleElement = (
  doc: Document,
  id: string,
  css: string | null,
  nonce?: string,
  beforeId?: string,
): void => {
  const found = doc.getElementById(id);
  const existing = found?.tagName === "STYLE" ? (found as HTMLStyleElement) : null;
  if (css === null) {
    found?.remove();
    return;
  }
  if (existing) {
    const nonceChanged = existing.nonce !== (nonce ?? "");
    if (nonceChanged) existing.nonce = nonce ?? "";
    if (nonceChanged || existing.textContent !== css) existing.textContent = css;
    return;
  }
  found?.remove();

  const style = doc.createElement("style");
  style.id = id;
  if (nonce) style.nonce = nonce;
  style.textContent = css;
  const before = beforeId ? doc.getElementById(beforeId) : null;
  if (before?.parentNode === doc.head) doc.head.insertBefore(style, before);
  else doc.head.append(style);
};

export const cssRule = (selector: string, declarations: Readonly<Record<string, string>>): string =>
  `${selector} {\n${Object.entries(declarations)
    .map(([property, value]) => `  ${property}: ${value};`)
    .join("\n")}\n}`;

const UNSAFE_VALUE = /[;{}<>\\\r\n\f]|\/\*|\*\/|url\(|image\(|image-set\(|src\(|@import|expression\(/i;
const CLOSING: Readonly<Record<string, string>> = { "(": ")", "[": "]" };

const isBalanced = (value: string): boolean => {
  let quote: string | null = null;
  const expected: string[] = [];
  for (const char of value) {
    if (quote !== null) {
      if (char === quote) quote = null;
    } else if (char === '"' || char === "'") {
      quote = char;
    } else if (char === "(" || char === "[") {
      expected.push(CLOSING[char] ?? "");
    } else if ((char === ")" || char === "]") && expected.pop() !== char) {
      return false;
    }
  }
  return quote === null && expected.length === 0;
};

export const isSafeCssValue = (value: string): boolean =>
  value.trim() !== "" && !UNSAFE_VALUE.test(value) && isBalanced(value);
