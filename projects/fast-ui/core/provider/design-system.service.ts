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
  untracked,
  type EnvironmentProviders,
  type ProviderToken,
  type Signal,
} from "@angular/core";
import type { Locale } from "date-fns";
import type { DateTimePickerLabels } from "../helpers/picker-labels";
import { FAST_ICON_REGISTRY } from "../icons/icon-registry";
import type { FastIconNode } from "../icons/icons";
import { FAST_ROUTER, type FastRouterLike } from "./router-bridge";
import type { Theme } from "../theme/create-theme";
import { BRANDING_STYLE_ID, setStyleElement, THEME_STYLE_ID } from "../theme/style-element";
import { brandingToCss, type TenantBranding } from "../theme/tenant-branding";
import { applyThemePreference } from "../theme/theme-switch";
import type { TextDirection, ThemeMode, ThemePreference, UiDensity } from "../types/direction";
import type { FieldSize } from "../utils/field-types";
import type { ToastLabelsInput } from "./toast.service";

/** Default labels for programmatic confirmation dialogs (`FastConfirmService`). */
export interface ConfirmDialogLabels {
  confirm?: string | undefined;
  cancel?: string | undefined;
  dismiss?: string | undefined;
}

/**
 * Application-wide i18n label overrides supplied once at bootstrap via `provideFastUi({ labels })`
 * or `provideFastUiLabels(...)`. Any per-component `[labels]` input overrides these defaults.
 */
export interface FastUiGlobalLabels {
  toast?: ToastLabelsInput | undefined;
  picker?: Partial<DateTimePickerLabels> | undefined;
  confirm?: ConfirmDialogLabels | undefined;
  [componentKey: string]: unknown;
}

/** Global per-slot Tailwind class defaults merged before each component's local `[slotClasses]` input. */
export interface FastUiSlotClassDefaults {
  dialog?: Partial<Record<"backdrop" | "panel" | "header" | "body" | "footer", string>> | undefined;
  drawer?: Partial<Record<"backdrop" | "panel" | "header" | "body" | "footer", string>> | undefined;
  dataTable?: Partial<Record<"container" | "table" | "header" | "row" | "cell" | "footer", string>> | undefined;
  fieldFrame?: Partial<Record<"root" | "label" | "hint" | "error" | "success", string>> | undefined;
  accordion?: Partial<Record<"root" | "item" | "trigger" | "content", string>> | undefined;
  appShell?: Partial<Record<"root" | "header" | "sidenav" | "main", string>> | undefined;
  sideNav?: Partial<Record<"root" | "section" | "sectionLabel" | "item" | "group", string>> | undefined;
  pagination?: Partial<Record<"root" | "summary" | "nav" | "pageButton", string>> | undefined;
  messageBubble?: Partial<Record<"root" | "avatar" | "bubble" | "header" | "actions", string>> | undefined;
  promptInput?: Partial<Record<"root" | "textarea" | "footer" | "submitButton", string>> | undefined;
  select?: Partial<Record<"trigger" | "popup" | "option", string>> | undefined;
  combobox?: Partial<Record<"trigger" | "popup" | "option", string>> | undefined;
  multiSelect?: Partial<Record<"trigger" | "popup" | "option", string>> | undefined;
  list?: Partial<Record<"root" | "item", string>> | undefined;
  tabs?: Partial<Record<"root" | "tablist" | "tab" | "panel", string>> | undefined;
}

/** Optional default visual sizing and per-slot classes across controls. */
export interface FastUiComponentDefaults {
  fieldSize?: FieldSize | undefined;
  buttonSize?: "small" | "medium" | "large" | undefined;
  /** Global per-slot Tailwind class defaults merged before local `[slotClasses]` overrides. */
  slotClasses?: FastUiSlotClassDefaults | undefined;
}

/** Initial configuration accepted by `provideFastUi(...)`. */
export interface FastUiConfig {
  /** `"light"`, `"dark"`, or `"system"`. Defaults to `"light"`. */
  themeMode?: ThemePreference | undefined;
  /** `"ltr"` or `"rtl"`. Defaults to `"ltr"`. */
  direction?: TextDirection | undefined;
  /** `"compact"`, `"comfortable"`, or `"spacious"`. Defaults to `"comfortable"`. */
  density?: UiDensity | undefined;
  /** Optional tenant branding (`primary` + derived shades). */
  branding?: TenantBranding | null | undefined;
  /** Optional full theme from `createTheme(...)`. */
  theme?: Theme | null | undefined;
  /** Content-Security-Policy nonce attached to injected `<style>` tags. */
  nonce?: string | undefined;
  /** Default `date-fns` locale for all calendars and date/time pickers. */
  locale?: Locale | undefined;
  /** Default BCP 47 locale string (e.g. `"en-GB"`, `"de-DE"`, `"ar-SA"`) for numbers and file sizes. */
  intlLocale?: string | undefined;
  /** Global i18n label defaults for toasts, pickers, confirm dialogs, and composite widgets. */
  labels?: FastUiGlobalLabels | undefined;
  /** Global default control sizing (`fieldSize`, `buttonSize`). */
  defaults?: FastUiComponentDefaults | undefined;
  /** Optional named icon registry for `<fast-icon icon="...">` string lookups (tree-shakable opt-in). */
  icons?: Readonly<Record<string, FastIconNode>> | undefined;
  /** Optional Angular `Router` token (e.g. `router: Router`) enabling SPA navigation on Fast UI link/nav components. */
  router?: ProviderToken<FastRouterLike> | undefined;
}

export const FAST_UI_CONFIG = /* @__PURE__ */ new InjectionToken<FastUiConfig>("FAST_UI_CONFIG");
export const FAST_UI_CONFIG_OVERRIDES = /* @__PURE__ */ new InjectionToken<readonly FastUiConfig[]>(
  "FAST_UI_CONFIG_OVERRIDES",
);

const mergeSlotClasses = (
  a: FastUiSlotClassDefaults | undefined,
  b: FastUiSlotClassDefaults | undefined,
): FastUiSlotClassDefaults => {
  if (!a) return { ...b };
  if (!b) return { ...a };
  const result: Record<string, Record<string, string | undefined>> = {};
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const key of keys) {
    const prev = (a as Record<string, Record<string, string | undefined> | undefined>)[key];
    const next = (b as Record<string, Record<string, string | undefined> | undefined>)[key];
    result[key] = { ...prev, ...next };
  }
  return result as FastUiSlotClassDefaults;
};

const mergeGlobalConfigs = (base: FastUiConfig | null, overrides: readonly FastUiConfig[] | null): FastUiConfig => {
  const list: FastUiConfig[] = [];
  if (base) list.push(base);
  if (overrides) list.push(...overrides);
  let merged: FastUiConfig = {};
  for (const cfg of list) {
    merged = {
      ...merged,
      ...cfg,
      labels:
        merged.labels || cfg.labels
          ? {
              ...merged.labels,
              ...cfg.labels,
              toast:
                merged.labels?.toast || cfg.labels?.toast
                  ? {
                      ...merged.labels?.toast,
                      ...cfg.labels?.toast,
                      titles: { ...merged.labels?.toast?.titles, ...cfg.labels?.toast?.titles },
                    }
                  : undefined,
              picker:
                merged.labels?.picker || cfg.labels?.picker
                  ? { ...merged.labels?.picker, ...cfg.labels?.picker }
                  : undefined,
              confirm:
                merged.labels?.confirm || cfg.labels?.confirm
                  ? { ...merged.labels?.confirm, ...cfg.labels?.confirm }
                  : undefined,
            }
          : undefined,
      defaults:
        merged.defaults || cfg.defaults
          ? {
              ...merged.defaults,
              ...cfg.defaults,
              slotClasses:
                merged.defaults?.slotClasses || cfg.defaults?.slotClasses
                  ? mergeSlotClasses(merged.defaults?.slotClasses, cfg.defaults?.slotClasses)
                  : undefined,
            }
          : undefined,
    };
  }
  return merged;
};

/**
 * Application-wide design system state service powered by Angular Signals.
 * Applies `data-theme`, `data-density`, `dir`, tenant branding, and `createTheme()` stylesheets to
 * `document.documentElement` in the browser while holding global i18n `locale`, `labels`, and defaults SSR-safely.
 */
@Injectable({ providedIn: "root" })
export class FastUiThemeService {
  private readonly doc = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly baseConfig = inject(FAST_UI_CONFIG, { optional: true });
  private readonly extraConfigs = inject(FAST_UI_CONFIG_OVERRIDES, { optional: true });
  private readonly initialConfig = mergeGlobalConfigs(this.baseConfig, this.extraConfigs);

  private readonly _themeMode = signal<ThemePreference>(this.initialConfig.themeMode ?? "light");
  private readonly _direction = signal<TextDirection>(this.initialConfig.direction ?? "ltr");
  private readonly _density = signal<UiDensity>(this.initialConfig.density ?? "comfortable");
  private readonly _branding = signal<TenantBranding | null>(this.initialConfig.branding ?? null);
  private readonly _theme = signal<Theme | null>(this.initialConfig.theme ?? null);
  private readonly _nonce = signal<string | undefined>(this.initialConfig.nonce);
  private readonly _locale = signal<Locale | undefined>(this.initialConfig.locale);
  private readonly _intlLocale = signal<string | undefined>(this.initialConfig.intlLocale);
  private readonly _labels = signal<FastUiGlobalLabels>(this.initialConfig.labels ?? {});
  private readonly _defaults = signal<FastUiComponentDefaults>(this.initialConfig.defaults ?? {});
  private readonly _insideProvider = signal<boolean>(
    this.baseConfig !== null || (this.extraConfigs !== null && this.extraConfigs.length > 0),
  );
  private readonly _systemScheme = signal<ThemeMode>("light");
  private stopThemeListener: (() => void) | null = null;

  readonly themeMode: Signal<ThemePreference> = this._themeMode.asReadonly();
  readonly direction: Signal<TextDirection> = this._direction.asReadonly();
  readonly density: Signal<UiDensity> = this._density.asReadonly();
  readonly branding: Signal<TenantBranding | null> = this._branding.asReadonly();
  readonly theme: Signal<Theme | null> = this._theme.asReadonly();
  readonly nonce: Signal<string | undefined> = this._nonce.asReadonly();
  readonly locale: Signal<Locale | undefined> = this._locale.asReadonly();
  readonly intlLocale: Signal<string | undefined> = this._intlLocale.asReadonly();
  readonly labels: Signal<FastUiGlobalLabels> = this._labels.asReadonly();
  readonly defaults: Signal<FastUiComponentDefaults> = this._defaults.asReadonly();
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
      this.syncDensity();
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

  private syncDensity(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const density = this._density();
    if (density === "comfortable") {
      this.doc.documentElement.removeAttribute("data-density");
    } else {
      this.doc.documentElement.setAttribute("data-density", density);
    }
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
    if (untracked(() => this._themeMode()) === mode) return;
    this._themeMode.set(mode);
    untracked(() => this.syncThemeMode());
  }

  setDirection(direction: TextDirection): void {
    if (untracked(() => this._direction()) === direction) return;
    this._direction.set(direction);
    untracked(() => this.syncDirection());
  }

  setDensity(density: UiDensity): void {
    if (untracked(() => this._density()) === density) return;
    this._density.set(density);
    untracked(() => this.syncDensity());
  }

  setBranding(branding: TenantBranding | null): void {
    if (untracked(() => this._branding()) === branding) return;
    this._branding.set(branding);
    untracked(() => this.syncStyles());
  }

  setTheme(theme: Theme | null): void {
    if (untracked(() => this._theme()) === theme) return;
    this._theme.set(theme);
    untracked(() => this.syncStyles());
  }

  setNonce(nonce: string | undefined): void {
    if (untracked(() => this._nonce()) === nonce) return;
    this._nonce.set(nonce);
    untracked(() => {
      this.syncThemeMode();
      this.syncStyles();
    });
  }

  setLocale(locale: Locale | undefined): void {
    if (untracked(() => this._locale()) === locale) return;
    this._locale.set(locale);
  }

  setIntlLocale(intlLocale: string | undefined): void {
    if (untracked(() => this._intlLocale()) === intlLocale) return;
    this._intlLocale.set(intlLocale);
  }

  setLabels(labels: FastUiGlobalLabels): void {
    this._labels.set(labels);
  }

  setDefaults(defaults: FastUiComponentDefaults): void {
    this._defaults.set(defaults);
  }

  markProviderMounted(mounted: boolean): void {
    this._insideProvider.set(mounted);
  }
}

/** Provides default Fast UI theme, direction, density, branding, locale, labels, icons, router, and CSP nonce at application bootstrap. */
export const provideFastUi = (config: FastUiConfig = {}): EnvironmentProviders =>
  makeEnvironmentProviders([
    { provide: FAST_UI_CONFIG, useValue: config },
    ...(config.icons ? [{ provide: FAST_ICON_REGISTRY, useValue: config.icons, multi: true }] : []),
    ...(config.router ? [{ provide: FAST_ROUTER, useExisting: config.router }] : []),
  ]);

/** Composable provider setting the default UI density (`"compact" | "comfortable" | "spacious"`). */
export const provideFastUiDensity = (density: UiDensity): EnvironmentProviders =>
  makeEnvironmentProviders([{ provide: FAST_UI_CONFIG_OVERRIDES, useValue: { density }, multi: true }]);

/** Composable provider setting the global `date-fns` locale and optional BCP 47 `intlLocale` string. */
export const provideFastUiLocale = (locale: Locale, intlLocale?: string): EnvironmentProviders =>
  makeEnvironmentProviders([{ provide: FAST_UI_CONFIG_OVERRIDES, useValue: { locale, intlLocale }, multi: true }]);

/** Composable provider supplying global i18n label overrides for toasts, pickers, confirm dialogs, and composite controls. */
export const provideFastUiLabels = (labels: FastUiGlobalLabels): EnvironmentProviders =>
  makeEnvironmentProviders([{ provide: FAST_UI_CONFIG_OVERRIDES, useValue: { labels }, multi: true }]);

/** Composable provider setting default component sizing (`fieldSize`, `buttonSize`). */
export const provideFastUiDefaults = (defaults: FastUiComponentDefaults): EnvironmentProviders =>
  makeEnvironmentProviders([{ provide: FAST_UI_CONFIG_OVERRIDES, useValue: { defaults }, multi: true }]);
