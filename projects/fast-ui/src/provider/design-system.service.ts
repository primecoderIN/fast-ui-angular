import { DOCUMENT, isPlatformBrowser } from "@angular/common";
import {
  computed,
  DestroyRef,
  inject,
  Injectable,
  InjectionToken,
  makeEnvironmentProviders,
  PLATFORM_ID,
  signal,
  type EnvironmentProviders,
  type Signal,
} from "@angular/core";
import type { Theme } from "../theme/create-theme";
import { BRANDING_STYLE_ID, setStyleElement, THEME_STYLE_ID } from "../theme/style-element";
import { brandingToCss, type TenantBranding } from "../theme/tenant-branding";
import { applyThemePreference } from "../theme/theme-switch";
import type { TextDirection, ThemeMode, ThemePreference } from "../types/direction";

/** Initial configuration accepted by `provideFastUi(...)`. */
export interface FastUiConfig {
  /** `"light"`, `"dark"`, or `"system"`. Defaults to `"light"`. */
  themeMode?: ThemePreference | undefined;
  /** `"ltr"` or `"rtl"`. Defaults to `"ltr"`. */
  direction?: TextDirection | undefined;
  /** Optional tenant branding (`primary` + derived shades). */
  branding?: TenantBranding | null | undefined;
  /** Optional full theme from `createTheme(...)`. */
  theme?: Theme | null | undefined;
  /** Content-Security-Policy nonce attached to injected `<style>` tags. */
  nonce?: string | undefined;
}

export const FAST_UI_CONFIG = /* @__PURE__ */ new InjectionToken<FastUiConfig>("FAST_UI_CONFIG");

/**
 * Application-wide design system state service powered by Angular Signals.
 * Applies `data-theme`, `dir`, tenant branding, and `createTheme()` stylesheets to `document.documentElement`
 * immediately on the browser while staying 100% SSR-safe.
 */
@Injectable({ providedIn: "root" })
export class FastUiThemeService {
  private readonly doc = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly initialConfig = inject(FAST_UI_CONFIG, { optional: true });

  private readonly _themeMode = signal<ThemePreference>(this.initialConfig?.themeMode ?? "light");
  private readonly _direction = signal<TextDirection>(this.initialConfig?.direction ?? "ltr");
  private readonly _branding = signal<TenantBranding | null>(this.initialConfig?.branding ?? null);
  private readonly _theme = signal<Theme | null>(this.initialConfig?.theme ?? null);
  private readonly _nonce = signal<string | undefined>(this.initialConfig?.nonce);
  private readonly _insideProvider = signal<boolean>(this.initialConfig !== null);
  private readonly _systemScheme = signal<ThemeMode>("light");
  private stopThemeListener: (() => void) | null = null;

  readonly themeMode: Signal<ThemePreference> = this._themeMode.asReadonly();
  readonly direction: Signal<TextDirection> = this._direction.asReadonly();
  readonly branding: Signal<TenantBranding | null> = this._branding.asReadonly();
  readonly theme: Signal<Theme | null> = this._theme.asReadonly();
  readonly nonce: Signal<string | undefined> = this._nonce.asReadonly();
  readonly insideProvider: Signal<boolean> = this._insideProvider.asReadonly();

  readonly resolvedTheme: Signal<ThemeMode> = computed(() => {
    const mode = this._themeMode();
    return mode === "system" ? this._systemScheme() : mode;
  });

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      if (typeof window.matchMedia === "function") {
        const media = window.matchMedia("(prefers-color-scheme: dark)");
        this._systemScheme.set(media.matches ? "dark" : "light");
        const onScheme = (event: MediaQueryListEvent) => {
          this._systemScheme.set(event.matches ? "dark" : "light");
        };
        media.addEventListener("change", onScheme);
        this.destroyRef.onDestroy(() => media.removeEventListener("change", onScheme));
      }
      this.syncThemeMode();
      this.syncDirection();
      this.syncStyles();
      this.destroyRef.onDestroy(() => {
        this.stopThemeListener?.();
        this.stopThemeListener = null;
      });
    }
  }

  private syncThemeMode(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.stopThemeListener?.();
    this.stopThemeListener = applyThemePreference(this._themeMode(), this._nonce(), this.doc);
  }

  private syncDirection(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.doc.documentElement.dir = this._direction();
  }

  private syncStyles(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const branding = this._branding();
    const theme = this._theme();
    const nonce = this._nonce();
    const brandingCss = branding ? brandingToCss(branding) : null;
    const themeCss = theme && theme.css !== "" ? theme.css : null;
    setStyleElement(this.doc, BRANDING_STYLE_ID, brandingCss, nonce, THEME_STYLE_ID);
    setStyleElement(this.doc, THEME_STYLE_ID, themeCss, nonce);
  }

  setThemeMode(mode: ThemePreference): void {
    if (this._themeMode() === mode) return;
    this._themeMode.set(mode);
    this.syncThemeMode();
  }

  setDirection(direction: TextDirection): void {
    if (this._direction() === direction) return;
    this._direction.set(direction);
    this.syncDirection();
  }

  setBranding(branding: TenantBranding | null): void {
    if (this._branding() === branding) return;
    this._branding.set(branding);
    this.syncStyles();
  }

  setTheme(theme: Theme | null): void {
    if (this._theme() === theme) return;
    this._theme.set(theme);
    this.syncStyles();
  }

  setNonce(nonce: string | undefined): void {
    if (this._nonce() === nonce) return;
    this._nonce.set(nonce);
    this.syncThemeMode();
    this.syncStyles();
  }

  markProviderMounted(mounted: boolean): void {
    this._insideProvider.set(mounted);
  }
}

/** Provides default Fast UI theme, direction, branding, and CSP nonce at application bootstrap. */
export const provideFastUi = (config: FastUiConfig = {}): EnvironmentProviders =>
  makeEnvironmentProviders([{ provide: FAST_UI_CONFIG, useValue: config }]);
