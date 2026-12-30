import { BidiModule } from "@angular/cdk/bidi";
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  OnDestroy,
  untracked,
} from "@angular/core";
import type { Locale } from "date-fns";
import type { Theme } from "../theme/create-theme";
import type { TenantBranding } from "../theme/tenant-branding";
import type { TextDirection, ThemePreference, UiDensity } from "../types/direction";
import { FastAppToasterComponent } from "./app-toaster.component";
import { FastUiThemeService, type FastUiGlobalLabels } from "./design-system.service";
import type { ToastLabelsInput } from "./toast.service";

/**
 * Root wrapper mirroring React's `<DesignSystemProvider>`.
 * Synchronizes explicitly bound `themeMode`, `direction`, `density`, `branding`, `theme`, `locale`, `labels`,
 * and CSP `nonce` into `FastUiThemeService` without overwriting bootstrap `provideFastUi(...)` defaults when omitted,
 * provides CDK `BidiModule` directionality, and hosts `<fast-app-toaster>`.
 */
@Component({
  selector: "fast-design-system-provider",
  imports: [BidiModule, FastAppToasterComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    <div [dir]="resolvedDirection()" class="contents">
      <ng-content />
    </div>
    <fast-app-toaster [labels]="toastLabels()" />
  `,
})
export class FastDesignSystemProviderComponent implements OnDestroy {
  private readonly themeService = inject(FastUiThemeService);

  readonly themeMode = input<ThemePreference | undefined>(undefined);
  readonly direction = input<TextDirection | undefined>(undefined);
  readonly density = input<UiDensity | undefined>(undefined);
  readonly branding = input<TenantBranding | null | undefined>(undefined);
  readonly theme = input<Theme | null | undefined>(undefined);
  readonly toastLabels = input<ToastLabelsInput | undefined>(undefined);
  readonly locale = input<Locale | undefined>(undefined);
  readonly intlLocale = input<string | undefined>(undefined);
  readonly labels = input<FastUiGlobalLabels | undefined>(undefined);
  readonly nonce = input<string | undefined>(undefined);

  protected readonly resolvedDirection = computed(() => this.direction() ?? this.themeService.direction());

  constructor() {
    this.themeService.markProviderMounted(true);

    effect(() => {
      const mode = this.themeMode();
      if (mode !== undefined) untracked(() => this.themeService.setThemeMode(mode));
    });
    effect(() => {
      const dir = this.direction();
      if (dir !== undefined) untracked(() => this.themeService.setDirection(dir));
    });
    effect(() => {
      const d = this.density();
      if (d !== undefined) untracked(() => this.themeService.setDensity(d));
    });
    effect(() => {
      const b = this.branding();
      if (b !== undefined) untracked(() => this.themeService.setBranding(b));
    });
    effect(() => {
      const t = this.theme();
      if (t !== undefined) untracked(() => this.themeService.setTheme(t));
    });
    effect(() => {
      const loc = this.locale();
      if (loc !== undefined) untracked(() => this.themeService.setLocale(loc));
    });
    effect(() => {
      const intl = this.intlLocale();
      if (intl !== undefined) untracked(() => this.themeService.setIntlLocale(intl));
    });
    effect(() => {
      const globalLabels = this.labels();
      if (globalLabels !== undefined) untracked(() => this.themeService.setLabels(globalLabels));
    });
    effect(() => {
      const n = this.nonce();
      if (n !== undefined) untracked(() => this.themeService.setNonce(n));
    });
  }

  ngOnDestroy(): void {
    this.themeService.markProviderMounted(false);
  }
}
