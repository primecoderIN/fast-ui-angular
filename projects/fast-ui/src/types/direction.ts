export type TextDirection = "ltr" | "rtl";

export type ThemeMode = "light" | "dark";

/** What an app asks for: a fixed theme, or `"system"` to follow the operating system setting. */
export type ThemePreference = ThemeMode | "system";
