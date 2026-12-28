# Layout and navigation

An app that imports `styles.css` needs no Tailwind of its own, so the package provides page layout and navigation
components too:

| For                                            | Use                                                                                                                                                                                                                                                                                                                                |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Children in a row or a column, with a gap      | `FastStackComponent` (`direction`, `gap`, `align`, `justify`, `wrap`)                                                                                                                                                                                                                                                              |
| Equal columns, or as many as fit               | `FastGridComponent` (`columns`, or `minColumnWidth` for responsive wrapping cards)                                                                                                                                                                                                                                                 |
| A page's content, centred and bounded in width | `FastContainerComponent` (`size`: `"narrow"`, `"default"`, `"wide"`, `"full"`)                                                                                                                                                                                                                                                     |
| A rule between groups                          | `FastSeparatorComponent`                                                                                                                                                                                                                                                                                                           |
| Text that navigates somewhere                  | `FastLinkComponent`                                                                                                                                                                                                                                                                                                                |
| The path to the current page                   | `FastBreadcrumbsComponent`                                                                                                                                                                                                                                                                                                         |
| Sections that open and close                   | `FastAccordionComponent` (several), `FastCollapsibleComponent` (one)                                                                                                                                                                                                                                                               |
| A scrolling region with slim scrollbars        | `FastScrollAreaComponent`                                                                                                                                                                                                                                                                                                          |
| A row of controls sharing one roving Tab stop  | `FastToolbarComponent`, `FastToolbarButtonComponent`, `FastToolbarSeparatorComponent`                                                                                                                                                                                                                                              |
| Menus                                          | `FastMenuComponent`, `FastContextMenuComponent` (right click), `FastMenubarComponent` + `FastMenubarMenuComponent`; items: `FastMenuItemComponent`, `FastMenuCheckboxItemComponent`, `FastMenuRadioItemComponent`, `FastMenuLinkItemComponent`, `FastMenuSubmenuComponent`, `FastMenuGroupComponent`, `FastMenuSeparatorComponent` |
| The top navigation of a site                   | `FastNavigationMenuComponent`                                                                                                                                                                                                                                                                                                      |
| The navigation down the side of an app         | `FastSideNavComponent` (sections, groups, collapsed icon-rail mode with tooltips)                                                                                                                                                                                                                                                  |
| The frame of an app                            | `FastAppShellComponent` (sticky header, responsive sidebar/drawer, `<main>`, skip link)                                                                                                                                                                                                                                            |
| Tabs and pagination                            | `FastTabsComponent`, `FastPaginationComponent`                                                                                                                                                                                                                                                                                     |
| The steps of a process                         | `FastStepperComponent`                                                                                                                                                                                                                                                                                                             |

`FastStackComponent`, `FastGridComponent` and `FastContainerComponent` take `gap` in steps of 4px (`[gap]="4"` is
16px) rather than raw Tailwind classes, so they work out of the box with `styles.css`.

```ts
import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import {
  FastAppShellComponent,
  FastContainerComponent,
  FastSideNavComponent,
  FastStackComponent,
  type SideNavSection,
} from "@primecoderin/fast-ui-angular";

@Component({
  selector: "app-shell-layout",
  imports: [FastAppShellComponent, FastSideNavComponent, FastContainerComponent, FastStackComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fast-app-shell
      [labels]="{
        navigation: 'Main navigation',
        openNavigation: 'Open menu',
        closeNavigation: 'Close menu',
        skipToContent: 'Skip to content',
      }"
      [(navOpen)]="navOpen"
    >
      <strong slot="header">Acme</strong>
      <fast-side-nav
        slot="sidenav"
        aria-label="Main"
        [current]="current()"
        [sections]="sections"
        (itemSelect)="onNavigate($event.id)"
      />
      <fast-container>
        <fast-stack [gap]="6">
          <!-- page content -->
        </fast-stack>
      </fast-container>
    </fast-app-shell>
  `,
})
export class ShellLayoutComponent {
  readonly navOpen = signal(false);
  readonly current = signal("orders");
  readonly sections: SideNavSection[] = [
    {
      id: "workspace",
      label: "Workspace",
      items: [
        { id: "orders", label: "Orders", routerLink: "/orders" },
        { id: "billing", label: "Billing", routerLink: "/billing" },
      ],
    },
  ];

  onNavigate(id: string): void {
    this.current.set(id);
    this.navOpen.set(false);
  }
}
```

From the `md` breakpoint (768px) upward, the navigation renders as a column beside `<main>`, `--fast-size-sidenav`
wide; below `md` it becomes a slide-out drawer opened by the header menu button. Layout dimensions are tokens
(`size-header`, `size-sidenav`, `size-sidenav-collapsed`, `container-max`, `z-sticky`), so `createTheme` can adjust
them cleanly.

## Angular Router integration

Pass Angular's `Router` once at bootstrap via `provideFastUiRouter(Router)` (or `provideFastUi({ router: Router })`)
so `<fast-link>`, `<fast-side-nav>`, `<fast-navigation-menu>`, `<fast-breadcrumbs>`, and `<fast-menu-link-item>`
perform SPA navigation without full page reloads, serialize real `<a href>` URLs (preserving middle-click, Ctrl/Cmd+click,
and right-click "Open in new tab"), and automatically keep `aria-current="page"` and expanded sidebar groups in sync:

```ts
import { ApplicationConfig } from "@angular/core";
import { provideRouter, Router } from "@angular/router";
import { provideFastUi, provideFastUiRouter } from "@primecoderin/fast-ui-angular/core";

export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes), provideFastUi({ themeMode: "light" }), provideFastUiRouter(Router)],
};
```

For direct template composition with Angular's native `[routerLink]` and `routerLinkActive` directives, use the
`FastLinkDirective` (`a[fastLink]`) and `FastButtonDirective` (`a[fastButton], button[fastButton]`) attribute
directives from `@primecoderin/fast-ui-angular/core`:

```html
<a fastLink [routerLink]="['/settings']" routerLinkActive="text-primary-text" ariaCurrentWhenActive="page">Settings</a>
<a fastButton variant="primary" size="small" [routerLink]="['/projects/new']">New project</a>
```
