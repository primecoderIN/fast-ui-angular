import { inject, type Signal } from "@angular/core";
import type { Locale } from "date-fns";
import {
  FastUiThemeService,
  FastUiToastService,
  type FastUiComponentDefaults,
  type FastUiGlobalLabels,
  type TenantBranding,
  type TextDirection,
  type ThemeMode,
  type ThemePreference,
  type UiDensity,
} from "@primecoderin/fast-ui-angular";

/** Live signal view of the nearest `FastUiThemeService` / `FastDesignSystemProviderComponent`. */
export interface ThemeSignals {
  readonly themeMode: Signal<ThemePreference>;
  readonly resolvedTheme: Signal<ThemeMode>;
  readonly direction: Signal<TextDirection>;
  readonly density: Signal<UiDensity>;
  readonly branding: Signal<TenantBranding | null>;
  readonly locale: Signal<Locale | undefined>;
  readonly intlLocale: Signal<string | undefined>;
  readonly labels: Signal<FastUiGlobalLabels>;
  readonly defaults: Signal<FastUiComponentDefaults>;
  readonly insideProvider: Signal<boolean>;
}

/** Reads live theme, direction, density, branding, locale, and global label signals from `FastUiThemeService`. */
export const injectTheme = (): ThemeSignals => {
  const service = inject(FastUiThemeService);
  return {
    themeMode: service.themeMode,
    resolvedTheme: service.resolvedTheme,
    direction: service.direction,
    density: service.density,
    branding: service.branding,
    locale: service.locale,
    intlLocale: service.intlLocale,
    labels: service.labels,
    defaults: service.defaults,
    insideProvider: service.insideProvider,
  };
};

/** Injects `FastUiToastService` for raising application toasts. */
export const injectAppToast = (): FastUiToastService => inject(FastUiToastService);
