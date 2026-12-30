import { Location } from "@angular/common";
import { inject, Injectable } from "@angular/core";
import { Subject } from "rxjs";
import type {
  FastRouterActiveMatchOptions,
  FastRouterLike,
  FastRouterNavigationExtras,
} from "@primecoderin/fast-ui-angular/core";

/**
 * Zero-dependency browser router implementing `FastRouterLike` for the Playwright E2E harness.
 * Updates browser history via `Location` and triggers `popstate` so Angular CDK's `disposeOnNavigation: true`
 * and `FastRouterBridgeService` both operate identically to a real `@angular/router` navigation.
 */
@Injectable({ providedIn: "root" })
export class E2eMockRouter implements FastRouterLike {
  private readonly location = inject(Location);
  private currentUrl = typeof window !== "undefined" ? window.location.pathname || "/" : "/";
  readonly events = new Subject<{ url: string }>();

  get url(): string {
    return this.currentUrl;
  }

  createUrlTree(commands: readonly unknown[], extras?: FastRouterNavigationExtras): string {
    let base = commands
      .map((c, i) => (i === 0 ? String(c).replace(/\/+$/, "") || "/" : String(c).replace(/^\/+|\/+$/g, "")))
      .filter((p, i) => i === 0 || p.length > 0)
      .join("/")
      .replace(/\/{2,}/g, "/");
    if (!base.startsWith("/")) base = `/${base}`;
    if (extras?.queryParams) {
      const qs = new URLSearchParams();
      for (const [k, v] of Object.entries(extras.queryParams)) {
        if (v !== undefined && v !== null) qs.set(k, String(v));
      }
      const str = qs.toString();
      if (str) base += `?${str}`;
    }
    if (extras?.fragment) base += `#${extras.fragment}`;
    return base;
  }

  serializeUrl(urlTree: unknown): string {
    return String(urlTree ?? "/");
  }

  navigate(commands: readonly unknown[], extras?: FastRouterNavigationExtras): boolean {
    return this.navigateByUrl(this.createUrlTree(commands, extras));
  }

  navigateByUrl(urlTree: string | unknown): boolean {
    const next = String(urlTree ?? "/");
    this.currentUrl = next;
    this.location.go(next);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new PopStateEvent("popstate"));
    }
    this.events.next({ url: next });
    return true;
  }

  isActive(urlTree: string | unknown, matchOptions: boolean | FastRouterActiveMatchOptions): boolean {
    const target = String(urlTree ?? "/");
    const exact = typeof matchOptions === "boolean" ? matchOptions : matchOptions.paths === "exact";
    return exact ? this.currentUrl === target : this.currentUrl.startsWith(target);
  }
}
