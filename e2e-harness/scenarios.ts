import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  inject,
  input,
  OnInit,
  Renderer2,
  signal,
  type Type,
} from "@angular/core";
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { FastPromptInputComponent } from "@primecoderin/fast-ui-angular/ai";
import {
  FastAccordionComponent,
  FastAccordionItemComponent,
  FastButtonComponent,
  FastButtonDirective,
  FastDesignSystemProviderComponent,
  FastLinkComponent,
  FastLinkDirective,
  FastStatComponent,
  FastStatGroupComponent,
  FastToastService,
  FastUiThemeService,
  isSafeUrl,
} from "@primecoderin/fast-ui-angular/core";
import {
  FastCarouselComponent,
  FastColumnComponent,
  FastDataTableComponent,
  FastTableBodyComponent,
  FastTableCaptionComponent,
  FastTableCellComponent,
  FastTableComponent,
  FastTableFooterComponent,
  FastTableHeadComponent,
  FastTableHeaderCellComponent,
  FastTableRowComponent,
  type DataTableColumn,
} from "@primecoderin/fast-ui-angular/data";
import {
  FastAutoFocusDirective,
  FastHighlightDirective,
  FastKeyFilterDirective,
  FastSensitiveDirective,
} from "@primecoderin/fast-ui-angular/directives";
import { FastRichTextEditorComponent } from "@primecoderin/fast-ui-angular/editor";
import { FastFormRichTextFieldComponent } from "@primecoderin/fast-ui-angular/editor-forms";
import { FastFormTextFieldComponent } from "@primecoderin/fast-ui-angular/forms";
import { FastInputDirective } from "@primecoderin/fast-ui-angular/inputs";
import {
  FastBreadcrumbsComponent,
  FastMenubarComponent,
  FastMenubarMenuComponent,
  FastNavigationMenuComponent,
  FastSideNavComponent,
  FastTabComponent,
  FastTabsComponent,
  FastToolbarButtonComponent,
  FastToolbarComponent,
  FastToolbarSeparatorComponent,
} from "@primecoderin/fast-ui-angular/navigation";
import {
  FAST_DIALOG_REF,
  FastConfirmService,
  FastContextMenuComponent,
  FastDialogComponent,
  FastDialogService,
  FastDrawerService,
  FastMenuCheckboxItemComponent,
  FastMenuComponent,
  FastMenuGroupComponent,
  FastMenuItemComponent,
  FastMenuLinkItemComponent,
  FastMenuRadioGroupComponent,
  FastMenuRadioItemComponent,
  FastMenuSeparatorComponent,
  FastMenuSubmenuComponent,
  FastPopconfirmComponent,
  FastPopoverComponent,
  FastTooltipComponent,
  FastTooltipDirective,
} from "@primecoderin/fast-ui-angular/overlays";
import {
  FastClickOutsideDirective,
  FastHoverDirective,
  debouncedSignal,
  previousSignal,
  throttledSignal,
} from "@primecoderin/fast-ui-angular/signals";
import { E2eMockRouter } from "./mock-router";

/** Mimics Angular's `RouterLinkActive` by applying an active CSS class via `Renderer2.addClass`. */
@Directive({ selector: "[e2eActiveClass]" })
class E2eActiveClassDirective implements OnInit {
  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly renderer = inject(Renderer2);
  readonly e2eActiveClass = input.required<string>();

  ngOnInit(): void {
    this.renderer.addClass(this.el.nativeElement, this.e2eActiveClass());
  }
}

@Component({
  selector: "e2e-sync-close-content",
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<p>Auto closing</p>`,
})
class SyncCloseContentComponent implements OnInit {
  private readonly ref = inject(FAST_DIALOG_REF);
  ngOnInit(): void {
    this.ref.close("closed-sync");
  }
}

@Component({
  selector: "e2e-open-content",
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<p data-testid="service-overlay-body">Service overlay content</p>`,
})
class OpenOverlayContentComponent {}

@Component({
  selector: "e2e-scenario-service-overlays",
  imports: [FastButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-wrap gap-2">
      <fast-button data-testid="btn-sync-dialog" (clicked)="openSyncDialog()">Sync Close Dialog</fast-button>
      <fast-button data-testid="btn-sync-drawer" (clicked)="openSyncDrawer()">Sync Close Drawer</fast-button>
      <fast-button data-testid="btn-nav-dialog" (clicked)="openNavDialog()">Nav Dialog</fast-button>
      <fast-button data-testid="btn-nav-drawer" (clicked)="openNavDrawer()">Nav Drawer</fast-button>
      <fast-button data-testid="btn-confirm-svc" (clicked)="openConfirm()">Confirm Service</fast-button>
      <fast-button data-testid="btn-toast-svc" (clicked)="triggerToast()">Toast Service</fast-button>
      <fast-button data-testid="btn-go-other" (clicked)="navigateOther()">Navigate Other</fast-button>
      <span data-testid="overlay-result">{{ result() }}</span>
    </div>
  `,
})
export class ScenarioServiceOverlaysComponent {
  private readonly dialogs = inject(FastDialogService);
  private readonly drawers = inject(FastDrawerService);
  private readonly confirm = inject(FastConfirmService);
  private readonly toast = inject(FastToastService);
  private readonly router = inject(E2eMockRouter);
  protected readonly result = signal("idle");

  protected openSyncDialog(): void {
    const ref = this.dialogs.open(SyncCloseContentComponent, { title: "Sync Dialog" });
    ref.afterClosed().then((val) => this.result.set(`dialog:${String(val)}`));
  }

  protected openSyncDrawer(): void {
    const ref = this.drawers.open(SyncCloseContentComponent, { title: "Sync Drawer" });
    ref.afterClosed().then((val) => this.result.set(`drawer:${String(val)}`));
  }

  protected openNavDialog(): void {
    const ref = this.dialogs.open(OpenOverlayContentComponent, { title: "Nav Dialog" });
    ref.afterClosed().then((val) => this.result.set(`nav-dialog:${String(val)}`));
  }

  protected openNavDrawer(): void {
    const ref = this.drawers.open(OpenOverlayContentComponent, { title: "Nav Drawer" });
    ref.afterClosed().then((val) => this.result.set(`nav-drawer:${String(val)}`));
  }

  protected openConfirm(): void {
    void this.confirm
      .confirm({
        title: "Delete item?",
        description: "Cannot be undone",
        confirmLabel: "Confirm",
        cancelLabel: "Cancel",
      })
      .then((ok) => this.result.set(`confirm:${String(ok)}`));
  }

  protected triggerToast(): void {
    const id = this.toast.loading("Saving...", { timeoutMs: 0 });
    this.toast.update(id, { intent: "success", message: "Saved successfully", timeoutMs: 4000 });
    this.result.set(`toast:${id}`);
  }

  protected navigateOther(): void {
    void this.router.navigateByUrl("/other");
  }
}

@Component({
  selector: "e2e-scenario-context-submenu",
  imports: [FastContextMenuComponent, FastMenuItemComponent, FastMenuSubmenuComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <fast-context-menu>
        <div
          data-testid="ctx-target"
          class="flex h-24 w-64 items-center justify-center rounded-md border border-line bg-surface"
        >
          Right-click target
        </div>
        <div slot="menu" class="contents">
          <fast-menu-item (selected)="picked.set('top')">Top item</fast-menu-item>
          <fast-menu-submenu label="More actions">
            <fast-menu-item (selected)="picked.set('sub-action')">Sub Action</fast-menu-item>
          </fast-menu-submenu>
        </div>
      </fast-context-menu>
      <span data-testid="ctx-picked">{{ picked() }}</span>
    </div>
  `,
})
export class ScenarioContextSubmenuComponent {
  protected readonly picked = signal("none");
}

@Component({
  selector: "e2e-scenario-stacked-overlays",
  imports: [FastDialogComponent, FastPopoverComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col gap-3">
      <button type="button" data-testid="dlg-opener" (click)="dialogOpen.set(true)">Open Stacked Dialog</button>
      <button type="button" data-testid="dlg-prog-close" (click)="dialogOpen.set(false)">Programmatic Close</button>
      <fast-dialog title="Parent Dialog" [(open)]="dialogOpen">
        <p>Inside dialog</p>
        <fast-popover [(open)]="popoverOpen">
          <button slot="trigger" type="button" data-testid="inner-popover-btn">Open Inner Popover</button>
          <div data-testid="inner-popover-body">Popover body</div>
        </fast-popover>
      </fast-dialog>
      <span data-testid="stacked-state">dialog={{ dialogOpen() }} popover={{ popoverOpen() }}</span>
    </div>
  `,
})
export class ScenarioStackedOverlaysComponent {
  protected readonly dialogOpen = signal(false);
  protected readonly popoverOpen = signal(false);
}

@Component({
  selector: "e2e-scenario-overlay-escape",
  imports: [
    FastTooltipComponent,
    FastPopconfirmComponent,
    FastMenuComponent,
    FastMenuItemComponent,
    FastMenuCheckboxItemComponent,
    FastMenuRadioGroupComponent,
    FastMenuRadioItemComponent,
    FastMenuGroupComponent,
    FastMenuSeparatorComponent,
    FastMenuLinkItemComponent,
    FastMenuSubmenuComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-wrap items-center gap-6">
      <fast-tooltip content="Helpful tip" [delayMs]="0">
        <button type="button" data-testid="tt-trigger">Hover Tooltip</button>
      </fast-tooltip>

      <fast-popconfirm
        title="Delete record?"
        confirmLabel="Confirm"
        cancelLabel="Cancel"
        [loading]="confirmLoading()"
        (confirmed)="onConfirm()"
      >
        <button slot="trigger" type="button" data-testid="pc-trigger">Delete</button>
      </fast-popconfirm>
      <span data-testid="pc-count">{{ confirmCount() }}</span>

      <fast-menu>
        <button slot="trigger" type="button" data-testid="menu-trigger">Open Menu</button>
        <fast-menu-group label="Actions">
          <fast-menu-item (selected)="lastAction.set('first')">First</fast-menu-item>
          <fast-menu-checkbox-item [(checked)]="menuChecked">Wrap lines</fast-menu-checkbox-item>
          <fast-menu-link-item href="/other">Link item</fast-menu-link-item>
        </fast-menu-group>
        <fast-menu-separator />
        <fast-menu-radio-group [(value)]="menuRadio" aria-label="Sort">
          <fast-menu-radio-item value="asc">Asc</fast-menu-radio-item>
          <fast-menu-radio-item value="desc">Desc</fast-menu-radio-item>
        </fast-menu-radio-group>
        <fast-menu-submenu label="Sub">
          <fast-menu-item (selected)="lastAction.set('child')">Child</fast-menu-item>
        </fast-menu-submenu>
      </fast-menu>
      <span data-testid="menu-state">{{ lastAction() }}|{{ menuChecked() }}|{{ menuRadio() }}</span>
    </div>
  `,
})
export class ScenarioOverlayEscapeComponent {
  protected readonly confirmLoading = signal(false);
  protected readonly confirmCount = signal(0);
  protected readonly lastAction = signal("none");
  protected readonly menuChecked = signal(false);
  protected readonly menuRadio = signal("asc");

  protected onConfirm(): void {
    this.confirmCount.update((n) => n + 1);
    this.confirmLoading.set(true);
    setTimeout(() => this.confirmLoading.set(false), 400);
  }
}

@Component({
  selector: "e2e-scenario-reactive-forms",
  imports: [ReactiveFormsModule, FastFormTextFieldComponent, FastFormRichTextFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form [formGroup]="form" class="flex flex-col gap-4">
      <fast-form-text-field formControlName="submitField" label="Submit Field" />
      <fast-form-text-field formControlName="blurField" label="Blur Field" />
      <fast-form-rich-text-field formControlName="rteField" label="Rich Text" />
      <button type="button" data-testid="outside-btn">Outside Focus</button>
      <span data-testid="form-values">
        submit={{ form.controls.submitField.value }}|blur={{ form.controls.blurField.value }}
      </span>
    </form>
  `,
})
export class ScenarioReactiveFormsComponent {
  protected readonly form = new FormGroup({
    submitField: new FormControl("initial", { nonNullable: true, updateOn: "submit" }),
    blurField: new FormControl("initial-blur", { nonNullable: true, updateOn: "blur" }),
    rteField: new FormControl("<p>hello</p>", { nonNullable: true, updateOn: "submit" }),
  });
}

@Component({
  selector: "e2e-scenario-directives",
  imports: [
    ReactiveFormsModule,
    E2eActiveClassDirective,
    FastButtonDirective,
    FastLinkDirective,
    FastInputDirective,
    FastTooltipDirective,
    FastAutoFocusDirective,
    FastSensitiveDirective,
    FastHighlightDirective,
    FastKeyFilterDirective,
    FastClickOutsideDirective,
    FastHoverDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col gap-4">
      <a fastButton href="#home" e2eActiveClass="e2e-active-route" class="e2e-keep-btn" data-testid="dir-btn">
        Router Button
      </a>
      <a fastLink href="#home" e2eActiveClass="e2e-active-link" class="e2e-keep-link" data-testid="dir-link">
        Router Link
      </a>
      <input
        fastInput
        [formControl]="ctrl"
        class="e2e-keep-input"
        data-testid="dir-input"
        aria-label="Directive input"
      />
      <p id="existing-hint">Existing hint</p>
      <input
        [fastTooltip]="'Extra tip'"
        [fastTooltipDelay]="0"
        aria-describedby="existing-hint"
        aria-label="Tooltip input"
        data-testid="dir-tooltip-input"
      />
      <input
        [fastAutoFocus]="true"
        fastKeyFilter="int"
        aria-label="Autofocus keyfilter input"
        data-testid="dir-autofocus-keyfilter"
      />
      <span [fastSensitive]="true" [revealOnClick]="true" data-testid="dir-sensitive">4111-1111</span>
      <p [fastHighlight]="'Angular'" fastHighlightText="Fast UI Angular Signals" data-testid="dir-highlight"></p>
      <div
        fastHover
        #hv="fastHover"
        (fastClickOutside)="outsideClicks.set(outsideClicks() + 1)"
        data-testid="dir-hover-outside"
        class="rounded border border-line p-2"
      >
        hovered={{ hv.hovered() }}|outside={{ outsideClicks() }}
      </div>
      <button type="button" data-testid="dir-outside-target">Outside Target</button>
    </div>
  `,
})
export class ScenarioDirectivesComponent {
  protected readonly ctrl = new FormControl("", [Validators.required]);
  protected readonly outsideClicks = signal(0);
}

@Component({
  selector: "e2e-scenario-composites",
  imports: [
    FastAccordionComponent,
    FastAccordionItemComponent,
    FastTableComponent,
    FastTableHeadComponent,
    FastTableBodyComponent,
    FastTableFooterComponent,
    FastTableRowComponent,
    FastTableHeaderCellComponent,
    FastTableCellComponent,
    FastTableCaptionComponent,
    FastDataTableComponent,
    FastColumnComponent,
    FastToolbarComponent,
    FastToolbarButtonComponent,
    FastToolbarSeparatorComponent,
    FastMenubarComponent,
    FastMenubarMenuComponent,
    FastMenuItemComponent,
    FastStatGroupComponent,
    FastStatComponent,
    FastLinkComponent,
    FastSideNavComponent,
    FastNavigationMenuComponent,
    FastBreadcrumbsComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col gap-6">
      <fast-accordion [(value)]="accOpen">
        <fast-accordion-item id="a1" title="Section 1">Body 1</fast-accordion-item>
        <fast-accordion-item id="a2" title="Section 2">Body 2</fast-accordion-item>
      </fast-accordion>

      <fast-table aria-label="Semantic table">
        <caption fastTableCaption>
          Summary caption
        </caption>
        <thead fastTableHead>
          <tr fastTableRow>
            <th fastTableHeaderCell>Item</th>
            <th fastTableHeaderCell align="end">Count</th>
          </tr>
        </thead>
        <tbody fastTableBody>
          <tr fastTableRow>
            <td fastTableCell>Alpha</td>
            <td fastTableCell align="end" numeric>42</td>
          </tr>
        </tbody>
        <tfoot fastTableFooter>
          <tr fastTableRow>
            <td fastTableCell>Total</td>
            <td fastTableCell align="end" numeric>42</td>
          </tr>
        </tfoot>
      </fast-table>

      <fast-data-table [rows]="dtRows" aria-label="Declarative columns table">
        <fast-column key="name" header="Name" sortable />
        <fast-column key="score" header="Score" sortable align="end" />
      </fast-data-table>

      <fast-toolbar aria-label="Editor toolbar">
        <fast-toolbar-button (clicked)="toolbarAction.set('bold')">Bold</fast-toolbar-button>
        <fast-toolbar-separator />
        <fast-toolbar-button (clicked)="toolbarAction.set('italic')">Italic</fast-toolbar-button>
      </fast-toolbar>

      <fast-menubar aria-label="App menu">
        <fast-menubar-menu label="File">
          <fast-menu-item (selected)="toolbarAction.set('new')">New</fast-menu-item>
        </fast-menubar-menu>
      </fast-menubar>

      <fast-stat-group variant="strip" [columns]="2">
        <fast-stat label="Users" value="1,200" delta="+5%" trend="up" />
        <fast-stat label="Errors" value="0" trend="flat" />
      </fast-stat-group>

      <fast-breadcrumbs
        [items]="[
          { label: 'Home', routerLink: '/' },
          { label: 'Other', routerLink: '/other' },
        ]"
      />
      <fast-link routerLink="/other" data-testid="router-fast-link">Go Other</fast-link>
      <fast-side-nav [sections]="sideSections" />
      <fast-navigation-menu [items]="navItems" />
      <span data-testid="composites-action">{{ toolbarAction() }}</span>
    </div>
  `,
})
export class ScenarioCompositesComponent {
  protected readonly accOpen = signal<string[]>(["a1"]);
  protected readonly dtRows = [
    { id: "1", name: "Beta", score: -2 },
    { id: "2", name: "Alpha", score: -10 },
  ];
  protected readonly toolbarAction = signal("idle");
  protected readonly sideSections = [
    {
      id: "main",
      label: "Nav",
      items: [
        { id: "home", label: "Home", routerLink: "/" },
        { id: "other", label: "Other", routerLink: "/other" },
        { id: "dis", label: "Disabled Link", href: "/disabled", disabled: true },
      ],
    },
  ];
  protected readonly navItems = [
    { id: "n1", label: "Home", routerLink: "/" },
    { id: "n2", label: "Other", routerLink: "/other" },
  ];
}

@Component({
  selector: "e2e-scenario-carousel-projected",
  imports: [FastCarouselComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fast-carousel [totalSlides]="3" className="w-80">
      <div class="h-24 bg-primary-light">Slide One</div>
      <div class="h-24 bg-subtle">Slide Two</div>
      <div class="h-24 bg-muted">Slide Three</div>
    </fast-carousel>
  `,
})
export class ScenarioCarouselProjectedComponent {}

@Component({
  selector: "e2e-scenario-hidden-prompt",
  imports: [FastPromptInputComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <button type="button" data-testid="reveal-prompt" (click)="shown.set(true)">Reveal</button>
      <div [style.display]="shown() ? 'block' : 'none'">
        <fast-prompt-input [(value)]="text" placeholder="Type prompt" />
      </div>
    </div>
  `,
})
export class ScenarioHiddenPromptComponent {
  protected readonly shown = signal(false);
  protected readonly text = signal("Line 1\nLine 2");
}

@Component({
  selector: "e2e-scenario-subtree-theme",
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div data-theme="dark" class="p-4">
      <div data-theme="light" data-testid="nested-light" class="bg-surface p-4 text-fg">
        <span data-testid="dark-variant-probe" class="text-fg dark:text-error-text">Probe</span>
      </div>
    </div>
  `,
})
export class ScenarioSubtreeThemeComponent {}

@Component({
  selector: "e2e-scenario-density-virtual-table",
  imports: [FastDataTableComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col gap-3">
      <button type="button" data-testid="shrink-rows" (click)="shrink()">Shrink to 3 rows</button>
      <fast-data-table
        [rows]="rows()"
        [columns]="columns"
        [virtualHeight]="220"
        [rowHeight]="40"
        aria-label="Virtual table"
      />
    </div>
  `,
})
export class ScenarioDensityVirtualTableComponent {
  protected readonly columns: readonly DataTableColumn<{ id: number; name: string; score: number }>[] = [
    { key: "id", header: "ID", sortable: true },
    { key: "name", header: "Name", sortable: true },
    { key: "score", header: "Score", sortable: true },
  ];
  protected readonly rows = signal(
    Array.from({ length: 250 }, (_, i) => ({
      id: i + 1,
      name: `Row ${i + 1}`,
      score: i % 2 === 0 ? -(i + 1) : i + 0.2,
    })),
  );

  protected shrink(): void {
    this.rows.set([
      { id: 1, name: "Filtered 1", score: -10 },
      { id: 2, name: "Filtered 2", score: -2 },
      { id: 3, name: "Filtered 3", score: 1.2 },
    ]);
  }
}

@Component({
  selector: "e2e-scenario-tabs-disabled",
  imports: [FastTabsComponent, FastTabComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fast-tabs [(value)]="active">
      <fast-tab id="t1" label="Disabled First" [disabled]="true">First body</fast-tab>
      <fast-tab id="t2" label="Enabled Second">Second body</fast-tab>
    </fast-tabs>
  `,
})
export class ScenarioTabsDisabledComponent {
  protected readonly active = signal("missing-id");
}

@Component({
  selector: "e2e-scenario-rich-text-code",
  imports: [FastRichTextEditorComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="fast-prose">
      <div class="ProseMirror"><code data-testid="prose-code-probe">inlineCode()</code></div>
    </div>
    <fast-rich-text-editor [(value)]="html" [readonly]="readonly()" aria-label="Editor" />
  `,
})
export class ScenarioRichTextCodeComponent {
  protected readonly html = signal("<p>Hello <code>inlineCode()</code></p>");
  protected readonly readonly = signal(true);
}

@Component({
  selector: "e2e-required-signal-child",
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span data-testid="sig-val">{{ debounced() }}|{{ throttled() }}|{{ prev() ?? "none" }}</span>`,
})
class RequiredSignalChildComponent {
  readonly query = input.required<string>();
  protected readonly debounced = debouncedSignal(this.query, 50);
  protected readonly throttled = throttledSignal(this.query, 50);
  protected readonly prev = previousSignal(this.query);
}

@Component({
  selector: "e2e-scenario-signal-required",
  imports: [RequiredSignalChildComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<e2e-required-signal-child [query]="q()" />`,
})
export class ScenarioSignalRequiredComponent {
  protected readonly q = signal("hello");
}

@Component({
  selector: "e2e-scenario-provider-theme",
  imports: [FastDesignSystemProviderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fast-design-system-provider>
      <button type="button" data-testid="switch-dark" (click)="theme.setThemeMode('dark')">Set Dark</button>
      <span data-testid="provider-mode">{{ theme.themeMode() }}</span>
    </fast-design-system-provider>
  `,
})
export class ScenarioProviderThemeComponent {
  protected readonly theme = inject(FastUiThemeService);
}

@Component({
  selector: "e2e-scenario-safe-url",
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span data-testid="safe-url-out">{{ output }}</span>`,
})
export class ScenarioSafeUrlComponent {
  protected readonly output = JSON.stringify({
    backslashSlash: isSafeUrl("/\\evil.example"),
    slashBackslash: isSafeUrl("\\/evil.example"),
    httpsOk: isSafeUrl("https://example.com"),
    jsBlocked: isSafeUrl("javascript:alert(1)"),
  });
}

export const SCENARIO_REGISTRY: Readonly<Record<string, Type<unknown>>> = {
  "service-overlays": ScenarioServiceOverlaysComponent,
  "context-submenu": ScenarioContextSubmenuComponent,
  "stacked-overlays": ScenarioStackedOverlaysComponent,
  "overlay-escape": ScenarioOverlayEscapeComponent,
  "reactive-forms": ScenarioReactiveFormsComponent,
  directives: ScenarioDirectivesComponent,
  composites: ScenarioCompositesComponent,
  "carousel-projected": ScenarioCarouselProjectedComponent,
  "hidden-prompt": ScenarioHiddenPromptComponent,
  "subtree-theme": ScenarioSubtreeThemeComponent,
  "density-virtual-table": ScenarioDensityVirtualTableComponent,
  "tabs-disabled": ScenarioTabsDisabledComponent,
  "rich-text-code": ScenarioRichTextCodeComponent,
  "signal-required": ScenarioSignalRequiredComponent,
  "provider-theme": ScenarioProviderThemeComponent,
  "safe-url": ScenarioSafeUrlComponent,
};
