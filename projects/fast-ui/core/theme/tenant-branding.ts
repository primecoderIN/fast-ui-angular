import { BRANDING_STYLE_ID, cssRule, isSafeCssValue, setStyleElement, THEME_STYLE_ID } from "./style-element";

/** Runtime tenant branding derived from a primary CSS colour. */
export interface TenantBranding {
  primary: string;
  primaryHover?: string | undefined;
  primaryActive?: string | undefined;
  primaryLight?: string | undefined;
  primaryPale?: string | undefined;
  primaryText?: string | undefined;
  onPrimary?: string | undefined;
}

const mix = (percent: number, into: string): string =>
  `color-mix(in srgb, var(--fast-primary) ${String(percent)}%, ${into})`;

const lightShades = (branding: TenantBranding): Record<string, string> => ({
  "--fast-primary": branding.primary,
  "--fast-primary-hover": branding.primaryHover ?? mix(82, "#000"),
  "--fast-primary-active": branding.primaryActive ?? mix(68, "#000"),
  "--fast-primary-light": branding.primaryLight ?? mix(16, "#fff"),
  "--fast-primary-pale": branding.primaryPale ?? mix(8, "#fff"),
  "--fast-primary-text": branding.primaryText ?? mix(55, "#000"),
  "--fast-primary-text-hover": branding.primaryText ?? mix(48, "#000"),
  "--fast-primary-text-pressed": branding.primaryText ?? mix(40, "#000"),
  "--fast-primary-large": branding.primaryActive ?? mix(68, "#000"),
  "--fast-focus": branding.primaryActive ?? mix(68, "#000"),
  ...(branding.onPrimary ? { "--fast-on-primary": branding.onPrimary } : {}),
});

const darkShades = (branding: TenantBranding): Record<string, string> => ({
  "--fast-primary": branding.primary,
  "--fast-primary-hover": branding.primaryHover ?? mix(88, "#fff"),
  "--fast-primary-active": branding.primaryActive ?? mix(88, "#000"),
  "--fast-primary-light": branding.primaryLight ?? mix(24, "#000"),
  "--fast-primary-pale": branding.primaryPale ?? mix(18, "#000"),
  "--fast-primary-text": branding.primaryText ?? mix(60, "#fff"),
  "--fast-primary-text-hover": branding.primaryText ?? mix(50, "#fff"),
  "--fast-primary-text-pressed": branding.primaryText ?? mix(40, "#fff"),
  "--fast-primary-large": branding.primaryText ?? mix(60, "#fff"),
  "--fast-focus": branding.primaryText ?? mix(60, "#fff"),
  ...(branding.onPrimary ? { "--fast-on-primary": branding.onPrimary } : {}),
});

const canCheckColour = (): boolean =>
  typeof (globalThis.CSS as Partial<typeof CSS> | null | undefined)?.supports === "function";

const isSafeColour = (value: unknown): boolean =>
  typeof value === "string" && isSafeCssValue(value) && (!canCheckColour() || CSS.supports("color", value));

const isValidBranding = (branding: TenantBranding): boolean =>
  typeof branding === "object" &&
  branding !== null &&
  isSafeColour(branding.primary) &&
  Object.values(branding).every((value) => value === undefined || isSafeColour(value));

export const brandingToCss = (branding: TenantBranding): string | null =>
  isValidBranding(branding)
    ? [
        cssRule(':root:root, [data-theme="light"]', lightShades(branding)),
        cssRule(':root:root[data-theme="dark"], [data-theme="dark"]', darkShades(branding)),
      ].join("\n")
    : null;

export const applyTenantBranding = (branding: TenantBranding | null, doc?: Document, nonce?: string): void => {
  const targetDoc = doc ?? (typeof document !== "undefined" ? document : undefined);
  if (!targetDoc) return;
  setStyleElement(targetDoc, BRANDING_STYLE_ID, branding ? brandingToCss(branding) : null, nonce, THEME_STYLE_ID);
};
