import { cssRule, isSafeCssValue, setStyleElement, THEME_STYLE_ID } from "./style-element";
import { brandingToCss, type TenantBranding } from "./tenant-branding";
import { TOKEN_NAMES, type TokenName } from "./token-names";

const KNOWN_TOKENS: ReadonlySet<string> = /* @__PURE__ */ new Set(TOKEN_NAMES);

export type TokenValues = Partial<Record<TokenName, string>>;

export interface ThemeDefinition {
  branding?: TenantBranding | undefined;
  tokens?: TokenValues | undefined;
  light?: TokenValues | undefined;
  dark?: TokenValues | undefined;
}

export interface Theme {
  readonly css: string;
  readonly ignored: readonly string[];
}

type TokenGroup = "tokens" | "light" | "dark";

const SELECTORS: Readonly<Record<TokenGroup, string>> = {
  tokens: ":root:root:root",
  light: ':root:root:not([data-theme="dark"]), [data-theme="light"]',
  dark: ':root:root[data-theme="dark"], [data-theme="dark"]',
};

const toDeclarations = (
  group: TokenGroup,
  values: TokenValues | undefined,
  ignored: string[],
): Record<string, string> => {
  const declarations: Record<string, string> = {};
  for (const [name, value] of Object.entries(values ?? {})) {
    if (value === undefined) continue;
    if (!KNOWN_TOKENS.has(name) || typeof value !== "string" || !isSafeCssValue(value)) {
      ignored.push(`${group}.${name}`);
      continue;
    }
    declarations[`--fast-${name}`] = value.trim();
  }
  return declarations;
};

export const createTheme = (definition: ThemeDefinition): Theme => {
  const ignored: string[] = [];
  const parts: string[] = [];

  if (definition.branding) {
    const branding = brandingToCss(definition.branding);
    if (branding === null) ignored.push("branding");
    else parts.push(branding);
  }

  for (const group of ["tokens", "light", "dark"] as const) {
    const declarations = toDeclarations(group, definition[group], ignored);
    if (Object.keys(declarations).length > 0) parts.push(cssRule(SELECTORS[group], declarations));
  }

  return Object.freeze({ css: parts.join("\n"), ignored: Object.freeze(ignored) });
};

export const applyTheme = (theme: Theme | null, doc?: Document, nonce?: string): void => {
  const targetDoc = doc ?? (typeof document !== "undefined" ? document : undefined);
  if (!targetDoc) return;
  setStyleElement(targetDoc, THEME_STYLE_ID, theme && theme.css !== "" ? theme.css : null, nonce);
};
