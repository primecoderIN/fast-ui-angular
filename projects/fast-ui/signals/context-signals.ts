import { inject, type Signal } from "@angular/core";
import {
  FastUiThemeService,
  FastUiToastService,
  type TenantBranding,
  type TextDirection,
  type ThemeMode,
  type ThemePreference,
} from "@primecoderin/fast-ui-angular";

/** Live signal view of the nearest `FastUiThemeService` / `FastDesignSystemProviderComponent`. */
export interface ThemeSignals {
  readonly themeMode: Signal<ThemePreference>;
  readonly resolvedTheme: Signal<ThemeMode>;
  readonly direction: Signal<TextDirection>;
  readonly branding: Signal<TenantBranding | null>;
  readonly insideProvider: Signal<boolean>;
}

/** Reads live theme, direction and tenant branding signals from `FastUiThemeService`. */
export const injectTheme = (): ThemeSignals => {
  const service = inject(FastUiThemeService);
  return {
    themeMode: service.themeMode,
    resolvedTheme: service.resolvedTheme,
    direction: service.direction,
    branding: service.branding,
    insideProvider: service.insideProvider,
  };
};

/** Injects `FastUiToastService` for raising application toasts. */
export const injectAppToast = (): FastUiToastService => inject(FastUiToastService);
