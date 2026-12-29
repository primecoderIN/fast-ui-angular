import "@angular/compiler";
import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { BrowserTestingModule, platformBrowserTesting } from "@angular/platform-browser/testing";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { FastButtonComponent, provideFastUi } from "@primecoderin/fast-ui-angular/core";
import {
  FastAutocompleteComponent,
  FastCascaderComponent,
  FastComboboxComponent,
  FastFileUploadComponent,
  FastMentionsInputComponent,
  FastMultiSelectComponent,
  FastTagsInputComponent,
  FastTreeSelectComponent,
  type CascaderOption,
  type ComboboxOption,
  type FileUploadRejection,
  type MentionSuggestion,
  type TreeSelectOption,
} from "@primecoderin/fast-ui-angular/inputs";
import {
  FastCarouselComponent,
  FastListComponent,
  FastTimelineComponent,
  FastTreeViewComponent,
  type ListItem,
  type TimelineEvent,
  type TreeViewItem,
} from "@primecoderin/fast-ui-angular/data";
import {
  FastContextMenuComponent,
  FastMenuCheckboxItemComponent,
  FastMenuComponent,
  FastMenuGroupComponent,
  FastMenuItemComponent,
  FastMenuLinkItemComponent,
  FastMenuRadioGroupComponent,
  FastMenuRadioItemComponent,
  FastMenuSeparatorComponent,
  FastMenuSubmenuComponent,
} from "@primecoderin/fast-ui-angular/overlays";
import {
  FastCalendarComponent,
  FastDateInputComponent,
  FastDateRangePickerComponent,
  FastMonthPickerComponent,
  FastTimeInputComponent,
  FastYearPickerComponent,
  type DateRangePreset,
  type DateRangeValue,
} from "@primecoderin/fast-ui-angular/pickers";

beforeAll(() => {
  try {
    TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
  } catch {
    // Already initialized.
  }
});

describe("Deep interactive coverage: advanced inputs, data display, menus, and pickers", () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it("exercises FastComboboxComponent, FastAutocompleteComponent, FastMultiSelectComponent, and FastTagsInputComponent", () => {
    @Component({
      imports: [FastComboboxComponent, FastAutocompleteComponent, FastMultiSelectComponent, FastTagsInputComponent],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `
        <fast-combobox
          [(value)]="combo"
          [options]="options"
          placeholder="Pick framework"
          [resultsLabel]="resultsLabel"
        />
        <fast-autocomplete [(value)]="auto" [suggestions]="suggestions" placeholder="Search city" />
        <fast-multi-select [(value)]="multi" [options]="options" placeholder="Pick frameworks" />
        <fast-tags-input [(value)]="tags" [maxTags]="3" [isValidTag]="validTag" placeholder="Add tag" />
      `,
    })
    class AdvancedInputsHostComponent {
      readonly options: readonly ComboboxOption[] = [
        { value: "ng", label: "Angular" },
        { value: "rx", label: "RxJS" },
        { value: "tw", label: "Tailwind" },
        { value: "dis", label: "Disabled", disabled: true },
      ];
      readonly suggestions = ["Bengaluru", "Berlin", "Boston"];
      readonly resultsLabel = (n: number) => `${n} results`;
      readonly validTag = (t: string) => t.length >= 2;
      readonly combo = signal("");
      readonly auto = signal("");
      readonly multi = signal<string[]>([]);
      readonly tags = signal<string[]>(["angular"]);
    }

    TestBed.configureTestingModule({ providers: [provideFastUi()] });
    const fixture = TestBed.createComponent(AdvancedInputsHostComponent);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const comp = fixture.componentInstance;

    // 1. Combobox: focus, type filter, ArrowDown/ArrowUp/Home/End/Enter, Escape
    const comboInput = host.querySelector<HTMLInputElement>("fast-combobox input")!;
    comboInput.dispatchEvent(new FocusEvent("focus"));
    fixture.detectChanges();
    comboInput.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", cancelable: true }));
    comboInput.dispatchEvent(new KeyboardEvent("keydown", { key: "End", cancelable: true }));
    comboInput.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", cancelable: true }));
    comboInput.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", cancelable: true }));
    fixture.detectChanges();
    comboInput.value = "Tai";
    comboInput.dispatchEvent(new Event("input"));
    fixture.detectChanges();
    comboInput.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", cancelable: true }));
    fixture.detectChanges();
    expect(comp.combo()).toBe("tw");

    // Combobox empty filter + Escape
    comboInput.dispatchEvent(new FocusEvent("focus"));
    comboInput.value = "zzzzzz";
    comboInput.dispatchEvent(new Event("input"));
    fixture.detectChanges();
    comboInput.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", cancelable: true }));
    fixture.detectChanges();

    // 2. Autocomplete: focus, type, ArrowDown, Enter
    const autoInput = host.querySelector<HTMLInputElement>("fast-autocomplete input")!;
    autoInput.dispatchEvent(new FocusEvent("focus"));
    autoInput.value = "Ber";
    autoInput.dispatchEvent(new Event("input"));
    fixture.detectChanges();
    autoInput.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", cancelable: true }));
    autoInput.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", cancelable: true }));
    fixture.detectChanges();
    expect(comp.auto()).toBe("Berlin");

    // 3. MultiSelect: focus, pick 2 options, Backspace removes last, chip button removes remaining
    const multiInput = host.querySelector<HTMLInputElement>("fast-multi-select input")!;
    multiInput.dispatchEvent(new FocusEvent("focus"));
    fixture.detectChanges();
    const multiOpts = document.querySelectorAll<HTMLButtonElement>('div[aria-multiselectable="true"] [role="option"]');
    expect(multiOpts.length).toBeGreaterThanOrEqual(3);
    multiOpts[0]!.click();
    multiOpts[1]!.click();
    fixture.detectChanges();
    expect(comp.multi()).toEqual(["ng", "rx"]);

    multiInput.dispatchEvent(new KeyboardEvent("keydown", { key: "Backspace", cancelable: true }));
    fixture.detectChanges();
    expect(comp.multi()).toEqual(["ng"]);

    const removeChipBtn = host.querySelector<HTMLButtonElement>("fast-multi-select button")!;
    removeChipBtn.click();
    fixture.detectChanges();
    expect(comp.multi()).toEqual([]);

    // 4. TagsInput: Enter, comma separator, duplicate guard, invalid guard, maxTags, Backspace
    const tagsInput = host.querySelector<HTMLInputElement>("fast-tags-input input")!;
    tagsInput.value = "signals";
    tagsInput.dispatchEvent(new Event("input"));
    tagsInput.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", cancelable: true }));
    fixture.detectChanges();
    expect(comp.tags()).toEqual(["angular", "signals"]);

    // Duplicate & invalid (<2 chars) ignored
    tagsInput.value = "signals";
    tagsInput.dispatchEvent(new Event("input"));
    tagsInput.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", cancelable: true }));
    tagsInput.value = "x";
    tagsInput.dispatchEvent(new Event("input"));
    tagsInput.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", cancelable: true }));
    fixture.detectChanges();
    expect(comp.tags()).toEqual(["angular", "signals"]);

    // Comma separator key adds third tag, fourth rejected by maxTags=3
    tagsInput.value = "cdk";
    tagsInput.dispatchEvent(new Event("input"));
    tagsInput.dispatchEvent(new KeyboardEvent("keydown", { key: ",", cancelable: true }));
    fixture.detectChanges();
    expect(comp.tags()).toEqual(["angular", "signals", "cdk"]);

    tagsInput.value = "extra";
    tagsInput.dispatchEvent(new Event("input"));
    tagsInput.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", cancelable: true }));
    fixture.detectChanges();
    expect(comp.tags()).toEqual(["angular", "signals", "cdk"]);

    // Backspace removes last tag
    tagsInput.value = "";
    tagsInput.dispatchEvent(new Event("input"));
    tagsInput.dispatchEvent(new KeyboardEvent("keydown", { key: "Backspace", cancelable: true }));
    fixture.detectChanges();
    expect(comp.tags()).toEqual(["angular", "signals"]);
  });

  it("exercises FastTreeSelectComponent, FastCascaderComponent, FastFileUploadComponent, and FastMentionsInputComponent", () => {
    @Component({
      imports: [FastTreeSelectComponent, FastCascaderComponent, FastFileUploadComponent, FastMentionsInputComponent],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `
        <fast-tree-select [(value)]="treeVal" [options]="treeOptions" placeholder="Select node" />
        <fast-cascader [(value)]="cascaderVal" [options]="cascaderOptions" placeholder="Select location" />
        <fast-file-upload
          [(files)]="files"
          accept=".txt"
          [maxSizeBytes]="100"
          [maxFiles]="2"
          (rejected)="rejections.push(...$event)"
        />
        <fast-mentions-input [(value)]="mentionText" [suggestions]="mentions" placeholder="Write a note..." />
      `,
    })
    class ComplexInputsHostComponent {
      readonly treeOptions: readonly TreeSelectOption[] = [
        {
          value: "eng",
          label: "Engineering",
          children: [
            { value: "fe", label: "Frontend" },
            { value: "be", label: "Backend" },
          ],
        },
      ];
      readonly cascaderOptions: readonly CascaderOption[] = [
        {
          value: "in",
          label: "India",
          children: [{ value: "ka", label: "Karnataka", children: [{ value: "blr", label: "Bengaluru" }] }],
        },
      ];
      readonly mentions: readonly MentionSuggestion[] = [
        { id: "maya", label: "Maya Lin", subtitle: "Staff Engineer" },
        { id: "priya", label: "Priya Nair", subtitle: "Design Lead" },
      ];
      readonly treeVal = signal("");
      readonly cascaderVal = signal<string[]>([]);
      readonly files = signal<File[]>([]);
      readonly rejections: FileUploadRejection[] = [];
      readonly mentionText = signal("");
    }

    TestBed.configureTestingModule({ providers: [provideFastUi()] });
    const fixture = TestBed.createComponent(ComplexInputsHostComponent);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const comp = fixture.componentInstance;

    // 1. TreeSelect: open, expand parent, select child
    const treeTrigger = host.querySelector<HTMLButtonElement>("fast-tree-select button")!;
    treeTrigger.click();
    fixture.detectChanges();
    const expandBtn = document.querySelector<HTMLButtonElement>('button[aria-label="Expand Engineering"]');
    expandBtn?.click();
    fixture.detectChanges();
    const frontendBtn = [...document.querySelectorAll<HTMLButtonElement>('button[role="option"]')].find((el) =>
      el.textContent?.includes("Frontend"),
    );
    frontendBtn?.click();
    fixture.detectChanges();
    expect(comp.treeVal()).toBe("fe");

    // 2. Cascader: open and drill India -> Karnataka -> Bengaluru
    const cascaderTrigger = host.querySelector<HTMLButtonElement>("fast-cascader button")!;
    cascaderTrigger.click();
    fixture.detectChanges();
    const clickOptionByText = (label: string) => {
      const btn = [
        ...document.querySelectorAll<HTMLButtonElement>('button[role="option"], button[role="menuitem"]'),
      ].find((el) => el.textContent?.includes(label));
      expect(btn, `Cascader option ${label}`).toBeTruthy();
      btn!.click();
      fixture.detectChanges();
    };
    clickOptionByText("India");
    clickOptionByText("Karnataka");
    clickOptionByText("Bengaluru");
    expect(comp.cascaderVal()).toEqual(["in", "ka", "blr"]);

    // 3. FileUpload: accept valid .txt file, reject oversized & wrong-type files, then remove valid file
    const fileInput = host.querySelector<HTMLInputElement>('fast-file-upload input[type="file"]')!;
    const okFile = new File(["hello"], "notes.txt", { type: "text/plain" });
    const badType = new File(["x"], "script.exe", { type: "application/octet-stream" });
    const bigFile = new File(["a".repeat(250)], "huge.txt", { type: "text/plain" });
    Object.defineProperty(fileInput, "files", { value: [okFile, badType, bigFile], configurable: true });
    fileInput.dispatchEvent(new Event("change"));
    fixture.detectChanges();
    expect(comp.files().length).toBe(1);
    expect(comp.rejections.length).toBe(2);

    // 4. MentionsInput: type "@ma", pick Maya Lin via Enter
    const mentionArea = host.querySelector<HTMLTextAreaElement>("fast-mentions-input textarea")!;
    mentionArea.value = "Hi @ma";
    mentionArea.selectionStart = 6;
    mentionArea.selectionEnd = 6;
    mentionArea.dispatchEvent(new Event("input"));
    fixture.detectChanges();
    mentionArea.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", cancelable: true }));
    mentionArea.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", cancelable: true }));
    mentionArea.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", cancelable: true }));
    fixture.detectChanges();
    expect(comp.mentionText()).toContain("@Maya Lin");
  });

  it("exercises FastListComponent, FastTreeViewComponent, FastCarouselComponent, and FastTimelineComponent", () => {
    @Component({
      imports: [FastListComponent, FastTreeViewComponent, FastCarouselComponent, FastTimelineComponent],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `
        <fast-list [items]="listItems" selection="single" [(selectedId)]="singleId" aria-label="Single list" />
        <fast-list [items]="listItems" selection="multiple" [(value)]="multiIds" aria-label="Multi list" />
        <fast-list [items]="linkItems" selection="none" aria-label="Links list" />
        <fast-tree-view
          [items]="treeItems"
          [(selectedId)]="treeSelected"
          [(expandedIds)]="expanded"
          aria-label="Files"
        />
        <fast-carousel [(activeIndex)]="slide" [slides]="slides" loop aria-label="Gallery" />
        <fast-timeline [events]="events" compact aria-label="History" />
      `,
    })
    class DataDisplayHostComponent {
      readonly listItems: readonly ListItem[] = [
        { id: "1", primary: "First", secondary: "Sub 1", trailing: "1m" },
        { id: "2", primary: "Second", secondary: "Sub 2", trailing: "2m" },
        { id: "3", primary: "Third", disabled: true },
      ];
      readonly linkItems: readonly ListItem[] = [
        { id: "a", primary: "Docs", href: "/docs" },
        { id: "b", primary: "Static" },
      ];
      readonly treeItems: readonly TreeViewItem[] = [
        {
          id: "src",
          label: "src",
          children: [
            { id: "app", label: "app.ts" },
            { id: "main", label: "main.ts" },
          ],
        },
        { id: "pkg", label: "package.json" },
      ];
      readonly slides = ["One", "Two", "Three"];
      readonly events: readonly TimelineEvent[] = [
        { id: "e1", title: "Deployed", description: "v1.3", time: "10:00", tone: "success" },
        { id: "e2", title: "Verified", timestamp: "10:05", tone: "info" },
      ];
      readonly singleId = signal<string | null>("1");
      readonly multiIds = signal<string[]>([]);
      readonly treeSelected = signal("");
      readonly expanded = signal<string[]>([]);
      readonly slide = signal(0);
    }

    TestBed.configureTestingModule({ providers: [provideFastUi()] });
    const fixture = TestBed.createComponent(DataDisplayHostComponent);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const comp = fixture.componentInstance;

    // 1. List single radio + arrow keys
    const radioGroup = host.querySelector<HTMLElement>('[role="radiogroup"]')!;
    const radios = radioGroup.querySelectorAll<HTMLButtonElement>('[role="radio"]');
    radios[1]!.click();
    fixture.detectChanges();
    expect(comp.singleId()).toBe("2");
    radioGroup.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", cancelable: true }));
    radioGroup.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", cancelable: true }));
    radioGroup.dispatchEvent(new KeyboardEvent("keydown", { key: "End", cancelable: true }));

    // 2. List multiple checkbox toggle
    const listChecks = host.querySelectorAll<HTMLButtonElement>('fast-list [role="checkbox"]');
    listChecks[0]!.click();
    listChecks[1]!.click();
    fixture.detectChanges();
    expect(comp.multiIds()).toEqual(["1", "2"]);
    listChecks[0]!.click();
    fixture.detectChanges();
    expect(comp.multiIds()).toEqual(["2"]);

    // 3. TreeView expand, move, collapse, select
    const tree = host.querySelector<HTMLElement>('[role="tree"]')!;
    const firstNode = tree.querySelector<HTMLElement>('[role="treeitem"]')!;
    firstNode.focus();
    firstNode.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(comp.expanded()).toContain("src");
    firstNode.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true }));
    firstNode.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true, cancelable: true }));
    firstNode.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true, cancelable: true }));
    firstNode.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(comp.treeSelected()).toBe("src");
    firstNode.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(comp.expanded()).not.toContain("src");

    // 4. Carousel next/prev/loop/dots/keyboard
    const carousel = host.querySelector<HTMLElement>("fast-carousel")!;
    const nextBtn = carousel.querySelector<HTMLButtonElement>('button[aria-label="Next slide"]')!;
    const prevBtn = carousel.querySelector<HTMLButtonElement>('button[aria-label="Previous slide"]')!;
    nextBtn.click();
    fixture.detectChanges();
    expect(comp.slide()).toBe(1);
    nextBtn.click();
    nextBtn.click(); // wraps around with loop=true
    fixture.detectChanges();
    expect(comp.slide()).toBe(0);
    prevBtn.click(); // wraps to last slide (2)
    fixture.detectChanges();
    expect(comp.slide()).toBe(2);
    // Click indicator dot button to jump directly to slide 1 (index 0) and slide 2 (index 1)
    const dot1 = carousel.querySelector<HTMLButtonElement>('button[aria-label="Go to slide 1"]')!;
    dot1.click();
    fixture.detectChanges();
    expect(comp.slide()).toBe(0);
    const dot2 = carousel.querySelector<HTMLButtonElement>('button[aria-label="Go to slide 2"]')!;
    dot2.click();
    fixture.detectChanges();
    expect(comp.slide()).toBe(1);
  });

  it("exercises FastMenuComponent (items, checkbox, radio, submenu, link) and FastContextMenuComponent", () => {
    @Component({
      imports: [
        FastButtonComponent,
        FastMenuComponent,
        FastMenuGroupComponent,
        FastMenuItemComponent,
        FastMenuCheckboxItemComponent,
        FastMenuRadioGroupComponent,
        FastMenuRadioItemComponent,
        FastMenuSeparatorComponent,
        FastMenuSubmenuComponent,
        FastMenuLinkItemComponent,
        FastContextMenuComponent,
      ],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `
        <fast-menu [(open)]="menuOpen" aria-label="Actions">
          <fast-button slot="trigger" variant="secondary">Open menu</fast-button>
          <fast-menu-group label="Edit">
            <fast-menu-item (selected)="log.push('rename')">Rename</fast-menu-item>
            <fast-menu-checkbox-item [(checked)]="pinned">Pin to top</fast-menu-checkbox-item>
          </fast-menu-group>
          <fast-menu-separator />
          <fast-menu-radio-group [(value)]="density" label="Density">
            <fast-menu-radio-item value="compact">Compact</fast-menu-radio-item>
            <fast-menu-radio-item value="comfortable">Comfortable</fast-menu-radio-item>
          </fast-menu-radio-group>
          <fast-menu-submenu label="More">
            <fast-menu-item (selected)="log.push('archive')">Archive</fast-menu-item>
          </fast-menu-submenu>
          <fast-menu-link-item href="https://example.com">Help</fast-menu-link-item>
        </fast-menu>

        <fast-context-menu [(open)]="ctxOpen" aria-label="Row context">
          <div class="ctx-target">Right-click me</div>
          <div slot="menu">
            <fast-menu-item (selected)="log.push('copy')">Copy</fast-menu-item>
          </div>
        </fast-context-menu>
      `,
    })
    class MenusHostComponent {
      readonly menuOpen = signal(false);
      readonly ctxOpen = signal(false);
      readonly pinned = signal(false);
      readonly density = signal("comfortable");
      readonly log: string[] = [];
    }

    TestBed.configureTestingModule({ providers: [provideFastUi()] });
    const fixture = TestBed.createComponent(MenusHostComponent);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const comp = fixture.componentInstance;

    // 1. Open menu via trigger click
    const triggerBtn = host.querySelector<HTMLButtonElement>("fast-menu button")!;
    triggerBtn.click();
    fixture.detectChanges();
    expect(comp.menuOpen()).toBe(true);

    const menuEl = document.querySelector<HTMLElement>('[role="menu"]')!;
    expect(menuEl).toBeTruthy();
    menuEl.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", cancelable: true }));
    menuEl.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", cancelable: true }));
    menuEl.dispatchEvent(new KeyboardEvent("keydown", { key: "End", cancelable: true }));
    menuEl.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", cancelable: true }));

    // Toggle checkbox item
    const cbItem = document.querySelector<HTMLButtonElement>('[role="menuitemcheckbox"]')!;
    cbItem.click();
    fixture.detectChanges();
    expect(comp.pinned()).toBe(true);

    // Switch radio item (closes menu per WAI-ARIA menu pattern)
    const radioItems = document.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]');
    radioItems[0]!.click();
    fixture.detectChanges();
    expect(comp.density()).toBe("compact");
    expect(comp.menuOpen()).toBe(false);

    // Reopen menu, open submenu, and click normal menu item -> fires output and closes menu
    triggerBtn.click();
    fixture.detectChanges();
    const subTrigger = [...document.querySelectorAll<HTMLButtonElement>('[role="menuitem"][aria-haspopup="menu"]')][0];
    subTrigger?.click();
    fixture.detectChanges();
    const renameBtn = [...document.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')].find((el) =>
      el.textContent?.includes("Rename"),
    )!;
    renameBtn.click();
    fixture.detectChanges();
    expect(comp.log).toContain("rename");
    expect(comp.menuOpen()).toBe(false);

    // 2. Context menu opens on contextmenu event and closes on Escape (bubbling to document)
    const ctxTarget = host.querySelector<HTMLElement>(".ctx-target")!;
    ctxTarget.dispatchEvent(
      new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 50, clientY: 60 }),
    );
    fixture.detectChanges();
    expect(comp.ctxOpen()).toBe(true);
    const ctxMenu = document.querySelector<HTMLElement>('[role="menu"]')!;
    ctxMenu.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true }));
    ctxMenu.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(comp.ctxOpen()).toBe(false);

    // Shift+F10 opens context menu and outside pointerdown dismisses it
    ctxTarget.parentElement!.dispatchEvent(
      new KeyboardEvent("keydown", { key: "F10", shiftKey: true, bubbles: true, cancelable: true }),
    );
    fixture.detectChanges();
    expect(comp.ctxOpen()).toBe(true);
    document.body.dispatchEvent(new Event("pointerdown", { bubbles: true }));
    fixture.detectChanges();
    expect(comp.ctxOpen()).toBe(false);
  });

  it("exercises FastCalendarComponent, FastDateRangePickerComponent, FastDateInputComponent, FastTimeInputComponent, FastMonthPickerComponent, and FastYearPickerComponent", () => {
    @Component({
      imports: [
        FastCalendarComponent,
        FastDateRangePickerComponent,
        FastDateInputComponent,
        FastTimeInputComponent,
        FastMonthPickerComponent,
        FastYearPickerComponent,
      ],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `
        <fast-calendar [(value)]="calRange" mode="range" defaultMonth="2026-06" aria-label="Range calendar" />
        <fast-date-range-picker [(value)]="rangeVal" [presets]="presets" aria-label="Date range" />
        <fast-date-input [(value)]="dateStr" showCalendar clearable aria-label="Birth date" />
        <fast-time-input
          [(value)]="timeStr"
          [hourCycle]="12"
          showSeconds
          showSliders
          clearable
          aria-label="Meeting time"
        />
        <fast-month-picker
          [(value)]="monthVal"
          [defaultYear]="2026"
          min="2026-02"
          max="2026-11"
          aria-label="Billing month"
        />
        <fast-year-picker [(value)]="yearVal" [defaultYear]="2026" [min]="2020" [max]="2030" aria-label="Fiscal year" />
      `,
    })
    class PickersHostComponent {
      readonly calRange = signal<DateRangeValue | null>(null);
      readonly rangeVal = signal<DateRangeValue>({ start: "", end: "" });
      readonly presets: readonly DateRangePreset[] = [
        { label: "Q1 2026", range: { start: "2026-01-01", end: "2026-03-31" } },
      ];
      readonly dateStr = signal("2026-06-15");
      readonly timeStr = signal("14:30:15");
      readonly monthVal = signal("2026-06");
      readonly yearVal = signal<number | null>(2026);
    }

    TestBed.configureTestingModule({ providers: [provideFastUi()] });
    const fixture = TestBed.createComponent(PickersHostComponent);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const comp = fixture.componentInstance;

    // 1. Calendar range pick + month navigation + keyboard nav
    const cal = host.querySelector<HTMLElement>("fast-calendar")!;
    const dayBtns = [...cal.querySelectorAll<HTMLButtonElement>("button[data-day]")];
    expect(dayBtns.length).toBeGreaterThan(20);
    dayBtns[5]!.click();
    dayBtns[12]!.click();
    fixture.detectChanges();
    expect(comp.calRange()?.start).toBeTruthy();
    expect(comp.calRange()?.end).toBeTruthy();
    dayBtns[12]!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }));
    dayBtns[12]!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true }));
    dayBtns[12]!.dispatchEvent(new KeyboardEvent("keydown", { key: "PageDown", bubbles: true, cancelable: true }));
    dayBtns[12]!.dispatchEvent(new KeyboardEvent("keydown", { key: "PageUp", bubbles: true, cancelable: true }));

    // 2. DateRangePicker: open popup and select preset
    const rangeTrigger = host.querySelector<HTMLButtonElement>("fast-date-range-picker button")!;
    rangeTrigger.click();
    fixture.detectChanges();
    const presetBtn = [...document.querySelectorAll<HTMLButtonElement>("button")].find((b) =>
      b.textContent?.includes("Q1 2026"),
    );
    presetBtn?.click();
    fixture.detectChanges();
    expect(comp.rangeVal()).toEqual({ start: "2026-01-01", end: "2026-03-31" });

    // 3. DateInput: step segments with ArrowUp/ArrowDown, digit typing, Backspace, clear
    const dateSpins = host.querySelectorAll<HTMLElement>('fast-date-input [role="spinbutton"]');
    expect(dateSpins.length).toBe(3);
    dateSpins[0]!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", cancelable: true }));
    dateSpins[0]!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", cancelable: true }));
    dateSpins[0]!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", cancelable: true }));
    dateSpins[1]!.dispatchEvent(new KeyboardEvent("keydown", { key: "2", cancelable: true }));
    dateSpins[1]!.dispatchEvent(new KeyboardEvent("keydown", { key: "Backspace", cancelable: true }));
    fixture.detectChanges();

    const dateClear = host.querySelector<HTMLButtonElement>('fast-date-input button[aria-label*="Clear"]')!;
    dateClear.click();
    fixture.detectChanges();
    expect(comp.dateStr()).toBe("");

    // 4. TimeInput: 12h + seconds spinbuttons, AM/PM toggle, sliders toggle, clear
    const timeSpins = host.querySelectorAll<HTMLElement>('fast-time-input [role="spinbutton"]');
    expect(timeSpins.length).toBeGreaterThanOrEqual(3);
    timeSpins[0]!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", cancelable: true }));
    timeSpins[1]!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", cancelable: true }));
    timeSpins[2]!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", cancelable: true }));
    const periodBtn = host.querySelector<HTMLElement>('fast-time-input [data-segment="dayPeriod"]');
    periodBtn?.dispatchEvent(new KeyboardEvent("keydown", { key: "a", cancelable: true }));
    fixture.detectChanges();
    const timeClear = host.querySelector<HTMLButtonElement>('fast-time-input button[aria-label*="Clear"]')!;
    timeClear.click();
    fixture.detectChanges();
    expect(comp.timeStr()).toBe("");

    // 5. MonthPicker: navigate year & pick month
    const monthBtns = [...host.querySelectorAll<HTMLButtonElement>("fast-month-picker button")];
    const marBtn = monthBtns.find((b) => /mar/i.test(b.textContent ?? ""));
    marBtn?.click();
    fixture.detectChanges();
    expect(comp.monthVal()).toBe("2026-03");

    // 6. YearPicker: navigate decade & pick year
    const yearBtns = [...host.querySelectorAll<HTMLButtonElement>("fast-year-picker button")];
    const y2028 = yearBtns.find((b) => (b.textContent ?? "").trim() === "2028");
    y2028?.click();
    fixture.detectChanges();
    expect(comp.yearVal()).toBe(2028);
  });
});
