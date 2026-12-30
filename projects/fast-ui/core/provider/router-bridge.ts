import {
  DestroyRef,
  inject,
  Injectable,
  InjectionToken,
  makeEnvironmentProviders,
  signal,
  type EnvironmentProviders,
  type ProviderToken,
} from "@angular/core";
import { isSafeUrl } from "../utils/safe-url";

/** Route command input matching Angular `RouterLink` (`"/settings"` or `["/users", user.id]`). */
export type FastRouterLink = string | readonly unknown[];

/** Structural match options compatible with Angular Router's `IsActiveMatchOptions`. */
export interface FastRouterActiveMatchOptions {
  paths: "exact" | "subset";
  queryParams: "exact" | "subset" | "ignored";
  fragment: "exact" | "ignored";
  matrixParams: "exact" | "subset" | "ignored";
}

/** Active-link matching options compatible with Angular's `routerLinkActiveOptions`. */
export type FastRouterLinkActiveOptions = { exact: boolean } | FastRouterActiveMatchOptions;

/** Optional navigation extras compatible with Angular Router's `NavigationExtras`. */
export interface FastRouterNavigationExtras {
  queryParams?: Record<string, unknown> | null | undefined;
  fragment?: string | undefined;
  queryParamsHandling?: "merge" | "preserve" | "" | null | undefined;
  replaceUrl?: boolean | undefined;
  state?: Record<string, unknown> | undefined;
}

/**
 * Structural subset of Angular's `Router` (Angular 19–22).
 * Keeps `@angular/router` completely optional while letting apps pass `Router` directly to
 * `provideFastUiRouter(Router)` or `provideFastUi({ router: Router })`.
 */
export interface FastRouterLike {
  readonly url: string;
  readonly events?: { subscribe(next: (event: unknown) => void): { unsubscribe(): void } } | undefined;
  createUrlTree(commands: readonly unknown[], extras?: FastRouterNavigationExtras): unknown;
  serializeUrl(urlTree: unknown): string;
  navigate(commands: readonly unknown[], extras?: FastRouterNavigationExtras): Promise<boolean> | boolean;
  navigateByUrl?(url: string | unknown, extras?: FastRouterNavigationExtras): Promise<boolean> | boolean;
  isActive(url: string | unknown, matchOptions: boolean | FastRouterActiveMatchOptions): boolean;
}

/** Injection token supplying an optional Angular `Router`-compatible instance for SPA navigation components. */
export const FAST_ROUTER = /* @__PURE__ */ new InjectionToken<FastRouterLike>("FAST_ROUTER");

/**
 * Connects Angular's `Router` to `<fast-link>`, `<fast-side-nav>`, `<fast-navigation-menu>`,
 * `<fast-breadcrumbs>`, and `<fast-menu-link-item>` without making `@angular/router` a mandatory dependency.
 *
 * Usage in `app.config.ts`: `providers: [provideRouter(routes), provideFastUiRouter(Router)]`.
 */
export const provideFastUiRouter = (routerToken: ProviderToken<FastRouterLike>): EnvironmentProviders =>
  makeEnvironmentProviders([{ provide: FAST_ROUTER, useExisting: routerToken }]);

const toCommands = (link: FastRouterLink): readonly unknown[] => (Array.isArray(link) ? link : [link]);

const fallbackSerialize = (link: FastRouterLink, extras?: FastRouterNavigationExtras): string => {
  const parts = Array.isArray(link) ? link.map((seg) => String(seg)) : [String(link)];
  let url = parts
    .map((part, idx) => (idx === 0 ? part.replace(/\/+$/, "") || "/" : part.replace(/^\/+|\/+$/g, "")))
    .filter((part, idx) => idx === 0 || part.length > 0)
    .join("/")
    .replace(/\/{2,}/g, "/");
  if (!url) url = "/";

  const qp = extras?.queryParams;
  if (qp) {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(qp)) {
      if (v === undefined || v === null) continue;
      if (Array.isArray(v)) {
        for (const item of v) params.append(k, String(item));
      } else {
        params.set(k, String(v));
      }
    }
    const qs = params.toString();
    if (qs) {
      const hashIdx = url.indexOf("#");
      const base = hashIdx >= 0 ? url.slice(0, hashIdx) : url;
      const existingHash = hashIdx >= 0 ? url.slice(hashIdx) : "";
      const sep = base.includes("?") ? "&" : "?";
      url = `${base}${sep}${qs}${existingHash}`;
    }
  }
  if (extras?.fragment) {
    const hashIdx = url.indexOf("#");
    const base = hashIdx >= 0 ? url.slice(0, hashIdx) : url;
    url = `${base}#${extras.fragment}`;
  }
  return url;
};

/**
 * Signal-reactive bridge to Angular's `Router` (when provided via `provideFastUiRouter(Router)`).
 * Resolves real `<a href>` URLs (preserving middle-click / Cmd+click / right-click "Open in new tab"),
 * intercepts unmodified primary left-clicks for SPA navigation, and tracks active routes reactively.
 */
@Injectable({ providedIn: "root" })
export class FastRouterBridgeService {
  private readonly router = inject(FAST_ROUTER, { optional: true });
  private readonly destroyRef = inject(DestroyRef);

  /** Increments on every router event so `computed()` active-link checks stay in sync automatically. */
  readonly navigationTick = signal(0);

  constructor() {
    const sub = this.router?.events?.subscribe(() => {
      this.navigationTick.update((n) => n + 1);
    });
    if (sub) {
      this.destroyRef.onDestroy(() => sub.unsubscribe());
    }
  }

  /** Returns `true` when a router has been connected via `provideFastUiRouter(Router)`. */
  hasRouter(): boolean {
    return this.router !== null;
  }

  /** Serializes a `routerLink` (or falls back to `href`) into a concrete, sanitized `href` attribute string. */
  resolveHref(
    routerLink: FastRouterLink | null | undefined,
    href?: string | undefined,
    extras?: FastRouterNavigationExtras | undefined,
  ): string | null {
    if (routerLink === null || routerLink === undefined) {
      if (!href) return null;
      return isSafeUrl(href) ? href : null;
    }
    let resolved: string;
    if (this.router) {
      try {
        const tree = this.router.createUrlTree(toCommands(routerLink), extras);
        resolved = this.router.serializeUrl(tree);
      } catch {
        resolved = fallbackSerialize(routerLink, extras);
      }
    } else {
      resolved = fallbackSerialize(routerLink, extras);
    }
    return isSafeUrl(resolved) ? resolved : null;
  }

  /** Reactively checks whether `routerLink` matches the current Angular `Router` URL. */
  isActive(
    routerLink: FastRouterLink | null | undefined,
    options?: FastRouterLinkActiveOptions | undefined,
    extras?: FastRouterNavigationExtras | undefined,
  ): boolean {
    this.navigationTick();
    if (!this.router || routerLink === null || routerLink === undefined) return false;
    try {
      const tree = this.router.createUrlTree(toCommands(routerLink), extras);
      const matchOptions: boolean | FastRouterActiveMatchOptions =
        options === undefined ? false : "exact" in options ? Boolean(options.exact) : options;
      return this.router.isActive(tree, matchOptions);
    } catch {
      return false;
    }
  }

  /**
   * Intercepts unmodified primary left-clicks on `<a>` elements when `routerLink` and `FAST_ROUTER` are active.
   * Returns `true` if handled (prevented default navigation), or `false` to let native browser navigation proceed.
   */
  handleClick(
    event: MouseEvent,
    routerLink: FastRouterLink | null | undefined,
    extras?: FastRouterNavigationExtras | undefined,
    disabled = false,
  ): boolean {
    if (disabled) {
      event.preventDefault();
      return true;
    }
    if (!this.router || routerLink === null || routerLink === undefined) return false;
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return false;
    }
    event.preventDefault();
    try {
      const commands = toCommands(routerLink);
      if (this.router.navigateByUrl) {
        const tree = this.router.createUrlTree(commands, extras);
        void Promise.resolve(this.router.navigateByUrl(tree, extras)).catch(() => {});
      } else {
        void Promise.resolve(this.router.navigate(commands, extras)).catch(() => {});
      }
    } catch {
      // Ignore navigation errors from malformed commands.
    }
    return true;
  }
}
