import { InjectionToken, makeEnvironmentProviders, type EnvironmentProviders } from "@angular/core";
import type { FastIconNode } from "./icons";

/**
 * Optional multi-provider registry mapping string icon names (`icon="search"`) to Lucide `FastIconNode` trees.
 * Register via `provideFastUiIcons(FAST_ICONS)` (or with only the icons your app needs) so apps that pass
 * Lucide icon nodes directly (`[icon]="checkIcon"`) bundle zero unused icons.
 */
export const FAST_ICON_REGISTRY = /* @__PURE__ */ new InjectionToken<readonly Readonly<Record<string, FastIconNode>>[]>(
  "FAST_ICON_REGISTRY",
);

/**
 * Registers named icons for `<fast-icon icon="...">` string lookups.
 * Tree-shakable: only icons passed to this provider enter your application bundle.
 */
export const provideFastUiIcons = (icons: Readonly<Record<string, FastIconNode>>): EnvironmentProviders =>
  makeEnvironmentProviders([{ provide: FAST_ICON_REGISTRY, useValue: icons, multi: true }]);
