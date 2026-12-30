import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from "@angular/core";
import {
  cn,
  FastButtonComponent,
  FastCheckboxBoxComponent,
  FastIconComponent,
  FastIdService,
  ɵIconChevronRight as ChevronRight,
  ɵIconChevronsRight as ChevronsRight,
  type SignalFormDisabledReason,
  type SignalFormValidationError,
} from "@primecoderin/fast-ui-angular/core";

export interface TransferListItem {
  id: string;
  label: string;
  disabled?: boolean | undefined;
}

export interface TransferListLabels {
  available: string;
  selected?: string | undefined;
  moveRight?: string | undefined;
  moveLeft?: string | undefined;
  moveAllRight?: string | undefined;
  moveAllLeft?: string | undefined;
  searchPlaceholder?: string | undefined;
  count?: ((ticked: number, total: number) => string) | undefined;
}

/**
 * Dual-list shuttle component transferring items between available and chosen lists,
 * preserving chosen insertion order, semantic `<fieldset>`/`<ul>` structure,
 * `role="checkbox"` rows, movable-only disabled guards, and RTL-mirrored transfer icons.
 */
@Component({
  selector: "fast-transfer-list",
  imports: [FastButtonComponent, FastCheckboxBoxComponent, FastIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (!hidden()) {
      <div
        #rootEl
        role="group"
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.aria-labelledby]="ariaLabelledBy() ?? null"
        [attr.aria-describedby]="ariaDescribedBy() ?? null"
        [attr.aria-invalid]="invalid() ? 'true' : null"
        [attr.aria-required]="required() ? 'true' : null"
        [attr.data-invalid]="invalid() ? '' : null"
        [attr.data-disabled]="disabled() ? '' : null"
        [attr.data-readonly]="readonly() ? '' : null"
        (focusout)="onFocusOut($event)"
        [attr.class]="
          cn('grid grid-cols-1 items-stretch gap-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]', className())
        "
      >
        <fieldset
          [attr.class]="
            cn(
              'm-0 flex min-w-0 flex-1 flex-col overflow-hidden rounded-md border bg-surface p-0',
              invalid() ? 'border-error-solid' : 'border-line'
            )
          "
        >
          <legend class="sr-only">{{ labels().available }}</legend>
          <div aria-hidden="true" class="flex items-baseline justify-between gap-2 border-b border-line px-3 py-2">
            <span class="text-body-sm font-semibold text-fg">{{ labels().available }}</span>
            <span class="text-caption text-fg-secondary">{{
              countText(tickedAvailable().length, availableItems().length)
            }}</span>
          </div>
          @if (searchable()) {
            <div class="border-b border-line-subtle p-2">
              <input
                type="search"
                [attr.aria-label]="labels().available + ' ' + (labels().searchPlaceholder ?? 'Filter')"
                [attr.placeholder]="labels().searchPlaceholder ?? 'Filter...'"
                [value]="leftQuery()"
                (input)="onLeftQueryInput($event)"
                class="w-full rounded-sm border border-line bg-surface px-2.5 py-1 text-caption text-fg outline-none focus:border-primary-active"
              />
            </div>
          }
          <ul class="m-0 flex list-none flex-col overflow-y-auto p-0" [style.height.px]="listHeight()">
            @for (item of availableItems(); track item.id; let i = $index) {
              <li>
                <label
                  [attr.class]="
                    cn(
                      'flex cursor-pointer items-center gap-2.5 px-3 py-2 text-body-sm text-fg hover:bg-subtle',
                      (item.disabled || disabled()) && 'cursor-not-allowed opacity-48'
                    )
                  "
                >
                  <button
                    type="button"
                    role="checkbox"
                    [disabled]="disabled() || readonly() || (item.disabled ?? false)"
                    [attr.aria-checked]="isTicked(item.id)"
                    [attr.aria-labelledby]="rowLabelId('avail', i)"
                    (click)="toggleTick(item.id)"
                    class="inline-flex cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none disabled:cursor-not-allowed"
                  >
                    <fast-checkbox-box
                      [checked]="isTicked(item.id)"
                      [disabled]="disabled() || readonly() || (item.disabled ?? false)"
                    />
                  </button>
                  <span [attr.id]="rowLabelId('avail', i)" class="truncate">{{ item.label }}</span>
                </label>
              </li>
            }
          </ul>
        </fieldset>

        <div class="flex shrink-0 flex-row items-center justify-center gap-1.5 md:flex-col">
          <fast-button
            variant="secondary"
            size="small"
            [aria-label]="labels().moveAllRight ?? 'Move all to right'"
            [disabled]="disabled() || readonly() || movableAvailable().length === 0"
            (clicked)="moveAllRight()"
          >
            <fast-icon [icon]="chevronsRight" className="size-4 rtl:rotate-180" />
          </fast-button>
          <fast-button
            variant="secondary"
            size="small"
            [aria-label]="labels().moveRight ?? 'Move selected to right'"
            [disabled]="disabled() || readonly() || tickedAvailable().length === 0"
            (clicked)="moveSelectedRight()"
          >
            <fast-icon [icon]="chevronRight" className="size-4 rtl:rotate-180" />
          </fast-button>
          <fast-button
            variant="secondary"
            size="small"
            [aria-label]="labels().moveLeft ?? 'Move selected to left'"
            [disabled]="disabled() || readonly() || tickedChosen().length === 0"
            (clicked)="moveSelectedLeft()"
          >
            <fast-icon [icon]="chevronRight" className="size-4 rotate-180 rtl:rotate-0" />
          </fast-button>
          <fast-button
            variant="secondary"
            size="small"
            [aria-label]="labels().moveAllLeft ?? 'Move all to left'"
            [disabled]="disabled() || readonly() || movableChosen().length === 0"
            (clicked)="moveAllLeft()"
          >
            <fast-icon [icon]="chevronsRight" className="size-4 rotate-180 rtl:rotate-0" />
          </fast-button>
        </div>

        <fieldset
          [attr.class]="
            cn(
              'm-0 flex min-w-0 flex-1 flex-col overflow-hidden rounded-md border bg-surface p-0',
              invalid() ? 'border-error-solid' : 'border-line'
            )
          "
        >
          <legend class="sr-only">{{ chosenHeading() }}</legend>
          <div aria-hidden="true" class="flex items-baseline justify-between gap-2 border-b border-line px-3 py-2">
            <span class="text-body-sm font-semibold text-fg">{{ chosenHeading() }}</span>
            <span class="text-caption text-fg-secondary">{{
              countText(tickedChosen().length, chosenItems().length)
            }}</span>
          </div>
          @if (searchable()) {
            <div class="border-b border-line-subtle p-2">
              <input
                type="search"
                [attr.aria-label]="chosenHeading() + ' ' + (labels().searchPlaceholder ?? 'Filter')"
                [attr.placeholder]="labels().searchPlaceholder ?? 'Filter...'"
                [value]="rightQuery()"
                (input)="onRightQueryInput($event)"
                class="w-full rounded-sm border border-line bg-surface px-2.5 py-1 text-caption text-fg outline-none focus:border-primary-active"
              />
            </div>
          }
          <ul class="m-0 flex list-none flex-col overflow-y-auto p-0" [style.height.px]="listHeight()">
            @for (item of chosenItems(); track item.id; let i = $index) {
              <li>
                <label
                  [attr.class]="
                    cn(
                      'flex cursor-pointer items-center gap-2.5 px-3 py-2 text-body-sm text-fg hover:bg-subtle',
                      (item.disabled || disabled()) && 'cursor-not-allowed opacity-48'
                    )
                  "
                >
                  <button
                    type="button"
                    role="checkbox"
                    [disabled]="disabled() || readonly() || (item.disabled ?? false)"
                    [attr.aria-checked]="isTicked(item.id)"
                    [attr.aria-labelledby]="rowLabelId('chosen', i)"
                    (click)="toggleTick(item.id)"
                    class="inline-flex cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none disabled:cursor-not-allowed"
                  >
                    <fast-checkbox-box
                      [checked]="isTicked(item.id)"
                      [disabled]="disabled() || readonly() || (item.disabled ?? false)"
                    />
                  </button>
                  <span [attr.id]="rowLabelId('chosen', i)" class="truncate">{{ item.label }}</span>
                </label>
              </li>
            }
          </ul>
        </fieldset>
      </div>
    }
  `,
})
export class FastTransferListComponent {
  private readonly ids = inject(FastIdService);
  protected readonly cn = cn;
  protected readonly chevronRight = ChevronRight;
  protected readonly chevronsRight = ChevronsRight;
  private readonly uid = this.ids.next("fast-tl");
  private readonly rootEl = viewChild<ElementRef<HTMLDivElement>>("rootEl");

  private readonly ticked = signal<readonly string[]>([]);
  protected readonly leftQuery = signal("");
  protected readonly rightQuery = signal("");

  readonly items = input<readonly TransferListItem[]>([]);
  readonly value = model<string[]>([]);
  readonly searchable = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly listHeight = input<number>(240);
  readonly labels = input<TransferListLabels>({
    available: "Available",
    selected: "Selected",
    moveRight: "Move selected to right",
    moveLeft: "Move selected to left",
    moveAllRight: "Move all to right",
    moveAllLeft: "Move all to left",
    searchPlaceholder: "Filter...",
  });
  readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
  readonly ariaLabelledBy = input<string | undefined>(undefined, { alias: "aria-labelledby" });
  readonly ariaDescribedBy = input<string | undefined>(undefined, { alias: "aria-describedby" });
  readonly className = input<string>("");
  readonly blurred = output<void>();
  /** Angular 22 Signal Forms `hidden` state. */
  readonly hidden = input(false, { transform: booleanAttribute });
  /** Angular 22 Signal Forms `touched` state. */
  readonly touched = input(false, { transform: booleanAttribute });
  /** Angular 22 Signal Forms `dirty` state. */
  readonly dirty = input(false, { transform: booleanAttribute });
  /** Angular 22 Signal Forms validation errors. */
  readonly errors = input<readonly SignalFormValidationError[]>([]);
  /** Angular 22 Signal Forms disabled reasons. */
  readonly disabledReasons = input<readonly SignalFormDisabledReason[]>([]);
  /** Angular 22 Signal Forms `FormValueControl` touch signal emitted on blur. */
  readonly touch = output<void>();

  protected readonly chosenHeading = computed(() => this.labels().selected ?? "Selected");

  protected readonly availableItems = computed(() => {
    const sel = new Set(this.value());
    const q = this.leftQuery().trim().toLowerCase();
    return this.items().filter((i) => !sel.has(i.id) && (!q || i.label.toLowerCase().includes(q)));
  });

  /** Chosen items preserve the insertion order stored in `value()`. */
  protected readonly chosenItems = computed(() => {
    const byId = new Map(this.items().map((i) => [i.id, i]));
    const q = this.rightQuery().trim().toLowerCase();
    const ordered: TransferListItem[] = [];
    for (const id of this.value()) {
      const item = byId.get(id);
      if (item && (!q || item.label.toLowerCase().includes(q))) ordered.push(item);
    }
    return ordered;
  });

  protected readonly movableAvailable = computed(() => this.availableItems().filter((i) => !i.disabled));
  protected readonly movableChosen = computed(() => this.chosenItems().filter((i) => !i.disabled));

  protected readonly tickedAvailable = computed(() => {
    const t = new Set(this.ticked());
    return this.movableAvailable().filter((i) => t.has(i.id));
  });

  protected readonly tickedChosen = computed(() => {
    const t = new Set(this.ticked());
    return this.movableChosen().filter((i) => t.has(i.id));
  });

  protected onLeftQueryInput(event: Event): void {
    this.leftQuery.set((event.target as HTMLInputElement).value);
  }

  protected onRightQueryInput(event: Event): void {
    this.rightQuery.set((event.target as HTMLInputElement).value);
  }

  protected rowLabelId(side: "avail" | "chosen", index: number): string {
    return `${this.uid}-${side}-${index}`;
  }

  protected countText(tickedCount: number, total: number): string {
    const fn = this.labels().count;
    return fn ? fn(tickedCount, total) : `${tickedCount} of ${total} selected`;
  }

  protected isTicked(id: string): boolean {
    return this.ticked().includes(id);
  }

  protected toggleTick(id: string): void {
    if (this.disabled() || this.readonly()) return;
    this.ticked.update((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  }

  private addMoving(moving: readonly TransferListItem[]): void {
    if (this.disabled() || this.readonly() || moving.length === 0) return;
    const movingIds = moving.map((i) => i.id);
    const movingSet = new Set(movingIds);
    this.value.set([...this.value(), ...movingIds.filter((id) => !this.value().includes(id))]);
    this.ticked.update((cur) => cur.filter((id) => !movingSet.has(id)));
  }

  private removeMoving(moving: readonly TransferListItem[]): void {
    if (this.disabled() || this.readonly() || moving.length === 0) return;
    const movingSet = new Set(moving.map((i) => i.id));
    this.value.set(this.value().filter((id) => !movingSet.has(id)));
    this.ticked.update((cur) => cur.filter((id) => !movingSet.has(id)));
  }

  protected moveSelectedRight(): void {
    this.addMoving(this.tickedAvailable());
  }

  protected moveAllRight(): void {
    this.addMoving(this.movableAvailable());
  }

  protected moveSelectedLeft(): void {
    this.removeMoving(this.tickedChosen());
  }

  protected moveAllLeft(): void {
    this.removeMoving(this.movableChosen());
  }

  protected onFocusOut(event: FocusEvent): void {
    if (!this.rootEl()?.nativeElement.contains(event.relatedTarget as Node | null)) {
      this.blurred.emit();
      this.touch.emit();
    }
  }
}
