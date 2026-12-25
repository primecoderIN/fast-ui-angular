import { BidiModule } from "@angular/cdk/bidi";
import { ChangeDetectionStrategy, Component, effect, inject, input, OnDestroy } from "@angular/core";
import type { Locale } from "date-fns";
import type { Theme } from "../theme/create-theme";
import type { TenantBranding } from "../theme/tenant-branding";
import type { TextDirection, ThemePreference, UiDensity } from "../types/direction";
import { FastAppToasterComponent } from "./app-toaster.component";
import { FastUiThemeService, type FastUiGlobalLabels } from "./design-system.service";
import type { ToastLabelsInput } from "./toast.service";

/**
 * Root wrapper mirroring React's `<DesignSystemProvider>`.
 * Synchronizes `themeMode`, `direction`, `density`, `branding`, `theme`, `locale`, `labels`, and CSP `nonce`
 * into `FastUiThemeService`, provides CDK `BidiModule` directionality, and hosts `<fast-app-toaster>`.
 */
@Component({
  selector: "fast-design-system-provider",
  imports: [BidiModule, FastAppToasterComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div [dir]="direction()" class="contents">
      <ng-content />
    </div>
    <fast-app-toaster [labels]="toastLabels()" />
  `,
})
export class FastDesignSystemProviderComponent implements OnDestroy {
  private readonly themeService = inject(FastUiThemeService);

  readonly themeMode = input<ThemePreference>("light");
  readonly direction = input<TextDirection>("ltr");
  readonly density = input<UiDensity | undefined>(undefined);
  readonly branding = input<TenantBranding | null>(null);
  readonly theme = input<Theme | null>(null);
  readonly toastLabels = input<ToastLabelsInput | undefined>(undefined);
  readonly locale = input<Locale | undefined>(undefined);
  readonly intlLocale = input<string | undefined>(undefined);
  readonly labels = input<FastUiGlobalLabels | undefined>(undefined);
  readonly nonce = input<string | undefined>(undefined);

  constructor() {
    this.themeService.markProviderMounted(true);

    effect(() => {
      this.themeService.setThemeMode(this.themeMode());
    });
    effect(() => {
      this.themeService.setDirection(this.direction());
    });
    effect(() => {
      const d = this.density();
      if (d !== undefined) this.themeService.setDensity(d);
    });
    effect(() => {
      this.themeService.setBranding(this.branding());
    });
    effect(() => {
      this.themeService.setTheme(this.theme());
    });
    effect(() => {
      const loc = this.locale();
      if (loc !== undefined) this.themeService.setLocale(loc);
    });
    effect(() => {
      const intl = this.intlLocale();
      if (intl !== undefined) this.themeService.setIntlLocale(intl);
    });
    effect(() => {
      const globalLabels = this.labels();
      if (globalLabels !== undefined) this.themeService.setLabels(globalLabels);
    });
    effect(() => {
      this.themeService.setNonce(this.nonce());
    });
  }

  ngOnDestroy(): void {
    this.themeService.markProviderMounted(false);
  }
}
