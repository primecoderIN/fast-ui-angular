import "@angular/compiler";
import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { BrowserTestingModule, platformBrowserTesting } from "@angular/platform-browser/testing";
import { disabled, email, form, FormField, hidden, required } from "@angular/forms/signals";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import {
  FastAppToasterComponent,
  FastToastService,
  provideFastUi,
  provideFastUiDefaults,
} from "@primecoderin/fast-ui-angular/core";
import {
  FastCheckboxFieldComponent,
  FastPasswordFieldComponent,
  FastSelectFieldComponent,
  FastTextFieldComponent,
  type SelectOption,
} from "@primecoderin/fast-ui-angular/inputs";
import {
  FastPromptInputComponent,
  FastPromptSuggestionsComponent,
  type PromptSuggestion,
} from "@primecoderin/fast-ui-angular/ai";
import {
  FastDialogComponent,
  FastDrawerComponent,
  FastOverlayStackService,
} from "@primecoderin/fast-ui-angular/overlays";
import { FastDataTableComponent, type DataTableColumn } from "@primecoderin/fast-ui-angular/data";
import { FastTabsComponent, type TabItem } from "@primecoderin/fast-ui-angular/navigation";

beforeAll(() => {
  try {
    TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
  } catch {
    // Already initialized.
  }
});

describe("v1.3 platform & DX upgrades", () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it("binds Angular 22 @angular/forms/signals [formField] directly to Fast UI controls with errors, hidden, disabled, and touch", () => {
    @Component({
      imports: [
        FormField,
        FastTextFieldComponent,
        FastSelectFieldComponent,
        FastCheckboxFieldComponent,
        FastPasswordFieldComponent,
      ],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `
        <fast-text-field label="Email" [formField]="accountForm.email" />
        <fast-select-field label="Role" [options]="roles" [formField]="accountForm.role" />
        <fast-checkbox-field label="Agree" [formField]="accountForm.agree" />
        <fast-password-field label="Admin secret" [formField]="accountForm.secret" />
      `,
    })
    class SignalFormHostComponent {
      readonly roles: readonly SelectOption[] = [
        { value: "viewer", label: "Viewer" },
        { value: "admin", label: "Admin" },
      ];
      readonly model = signal({
        email: "",
        role: "viewer",
        agree: false,
        secret: "",
      });
      readonly accountForm = form(this.model, (s) => {
        required(s.email, { message: "Email is required" });
        email(s.email, { message: "Enter a valid email" });
        hidden(s.secret, { when: ({ valueOf }) => valueOf(s.role) !== "admin" });
        disabled(s.agree, { when: ({ valueOf }) => valueOf(s.email) === "locked@example.com" });
      });
    }

    TestBed.configureTestingModule({ providers: [provideFastUi()] });
    const fixture = TestBed.createComponent(SignalFormHostComponent);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const comp = fixture.componentInstance;

    // 1. Conditional hidden() hides the password field while role !== "admin"
    expect(host.querySelector('input[type="password"]')).toBeNull();

    // 2. Blurring empty required email marks field touched and displays automatic error message
    const emailInput = host.querySelector('input[type="text"]') as HTMLInputElement;
    expect(emailInput).toBeTruthy();
    emailInput.dispatchEvent(new FocusEvent("blur"));
    fixture.detectChanges();
    expect(comp.accountForm.email().touched()).toBe(true);
    expect(host.querySelector('[role="alert"]')?.textContent).toContain("Email is required");

    // 3. Typing an invalid email syncs model and switches error message
    emailInput.value = "bad-email";
    emailInput.dispatchEvent(new Event("input"));
    fixture.detectChanges();
    expect(comp.model().email).toBe("bad-email");
    expect(host.querySelector('[role="alert"]')?.textContent).toContain("Enter a valid email");

    // 4. Typing a valid email clears the alert
    emailInput.value = "dev@fast-ui.dev";
    emailInput.dispatchEvent(new Event("input"));
    fixture.detectChanges();
    expect(comp.accountForm.email().valid()).toBe(true);
    expect(host.querySelector('[role="alert"]')).toBeNull();

    // 5. Updating role to "admin" unhides FastPasswordFieldComponent
    comp.model.update((m) => ({ ...m, role: "admin" }));
    fixture.detectChanges();
    expect(host.querySelector('input[type="password"]')).not.toBeNull();

    // 6. Toggling checkbox updates model().agree
    const checkbox = host.querySelector('input[type="checkbox"]') as HTMLInputElement;
    expect(checkbox.disabled).toBe(false);
    checkbox.click();
    fixture.detectChanges();
    expect(comp.model().agree).toBe(true);

    // 7. Conditional disabled() disables the checkbox
    comp.model.update((m) => ({ ...m, email: "locked@example.com" }));
    fixture.detectChanges();
    expect(checkbox.disabled).toBe(true);
  });

  it("supports FastPromptInputComponent submit/newline/streaming/slots and FastPromptSuggestionsComponent selection", () => {
    @Component({
      imports: [FastPromptInputComponent, FastPromptSuggestionsComponent],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `
        <fast-prompt-suggestions [items]="suggestions" variant="cards" (selected)="picked.set($event)" />
        <fast-prompt-input
          [(value)]="draft"
          [streaming]="streaming()"
          (submitted)="sent.push($event)"
          (stopped)="stopCount.set(stopCount() + 1)"
        >
          <span slot="header" class="hdr-chip">context.ts</span>
          <span slot="footer" class="ftr-chip">Model: Pro</span>
        </fast-prompt-input>
      `,
    })
    class PromptHostComponent {
      readonly suggestions: readonly PromptSuggestion[] = [
        { id: "s1", label: "Summarize PR", description: "Highlight breaking changes", prompt: "Summarize this PR" },
        { id: "s2", label: "Disabled", disabled: true },
      ];
      readonly picked = signal<PromptSuggestion | null>(null);
      readonly draft = signal("");
      readonly streaming = signal(false);
      readonly sent: string[] = [];
      readonly stopCount = signal(0);
    }

    TestBed.configureTestingModule({ providers: [provideFastUi()] });
    const fixture = TestBed.createComponent(PromptHostComponent);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const comp = fixture.componentInstance;

    // Header & footer slots projected
    expect(host.querySelector(".hdr-chip")?.textContent).toBe("context.ts");
    expect(host.querySelector(".ftr-chip")?.textContent).toBe("Model: Pro");

    // Prompt suggestions click emits selected; disabled suggestion ignored
    const suggestionBtns = host.querySelectorAll<HTMLButtonElement>('fast-prompt-suggestions button[data-slot="item"]');
    expect(suggestionBtns.length).toBe(2);
    suggestionBtns[1]!.click();
    expect(comp.picked()).toBeNull();
    suggestionBtns[0]!.click();
    expect(comp.picked()?.id).toBe("s1");

    // Enter submits trimmed text and auto-clears
    const textarea = host.querySelector<HTMLTextAreaElement>('textarea[data-slot="textarea"]')!;
    textarea.value = "  Build a dashboard  ";
    textarea.dispatchEvent(new Event("input"));
    fixture.detectChanges();

    // Shift+Enter does NOT submit
    textarea.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", shiftKey: true, cancelable: true }));
    expect(comp.sent).toEqual([]);

    // Plain Enter submits and clears draft
    textarea.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", cancelable: true }));
    fixture.detectChanges();
    expect(comp.sent).toEqual(["Build a dashboard"]);
    expect(comp.draft()).toBe("");

    // Streaming mode swaps send button for stop button
    comp.streaming.set(true);
    fixture.detectChanges();
    const stopBtn = host.querySelector<HTMLButtonElement>('button[data-slot="submit-button"]')!;
    expect(stopBtn.getAttribute("aria-label")).toBe("Stop generating");
    stopBtn.click();
    expect(comp.stopCount()).toBe(1);
  });

  it("handles FastToastService.promise() lifecycle and hover-pause data-paused state", async () => {
    @Component({
      imports: [FastAppToasterComponent],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `<fast-app-toaster />`,
    })
    class ToasterHostComponent {}

    TestBed.configureTestingModule({ providers: [provideFastUi()] });
    const fixture = TestBed.createComponent(ToasterHostComponent);
    const toast = TestBed.inject(FastToastService);
    fixture.detectChanges();

    let resolveTask!: (v: number) => void;
    const pending = new Promise<number>((r) => {
      resolveTask = r;
    });
    const prom = toast.promise(pending, {
      loading: "Saving record...",
      success: (n) => `Saved #${n}`,
      error: "Save failed",
    });
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    let card = host.querySelector<HTMLElement>("[data-intent]")!;
    expect(card.getAttribute("data-intent")).toBe("loading");
    expect(card.textContent).toContain("Saving record...");

    resolveTask(42);
    const result = await prom;
    expect(result).toBe(42);
    fixture.detectChanges();

    card = host.querySelector<HTMLElement>("[data-intent]")!;
    expect(card.getAttribute("data-intent")).toBe("success");
    expect(card.textContent).toContain("Saved #42");

    // Hover sets data-paused, mouseleave clears it
    card.dispatchEvent(new MouseEvent("mouseenter"));
    fixture.detectChanges();
    expect(card.hasAttribute("data-paused")).toBe(true);
    card.dispatchEvent(new MouseEvent("mouseleave"));
    fixture.detectChanges();
    expect(card.hasAttribute("data-paused")).toBe(false);

    // Rejected promise transitions to error toast and re-throws
    await expect(
      toast.promise(Promise.reject(new Error("boom")), {
        loading: "Deleting...",
        success: "Deleted",
        error: (e) => `Error: ${(e as Error).message}`,
      }),
    ).rejects.toThrow("boom");
    fixture.detectChanges();
    expect(toast.toasts().some((t) => t.intent === "error" && t.message === "Error: boom")).toBe(true);

    toast.clearAll();
  });

  it("stacks nested Drawer + Dialog z-index and closes only the topmost layer on Escape", () => {
    @Component({
      imports: [FastDrawerComponent, FastDialogComponent],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `
        <fast-drawer [(open)]="drawerOpen" title="Inspector">
          <p>Drawer body</p>
        </fast-drawer>
        <fast-dialog [(open)]="dialogOpen" title="Confirm delete">
          <p>Dialog body</p>
        </fast-dialog>
      `,
    })
    class StackedOverlaysHostComponent {
      readonly drawerOpen = signal(false);
      readonly dialogOpen = signal(false);
    }

    TestBed.configureTestingModule({ providers: [provideFastUi()] });
    const fixture = TestBed.createComponent(StackedOverlaysHostComponent);
    const comp = fixture.componentInstance;
    const stack = TestBed.inject(FastOverlayStackService);

    comp.drawerOpen.set(true);
    fixture.detectChanges();
    expect(stack.stack().length).toBe(1);

    comp.dialogOpen.set(true);
    fixture.detectChanges();
    expect(stack.stack().length).toBe(2);

    const backdrops = (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('[data-slot="backdrop"]');
    expect(backdrops.length).toBe(2);
    const drawerZ = Number(backdrops[0]!.style.zIndex);
    const dialogZ = Number(backdrops[1]!.style.zIndex);
    expect(dialogZ).toBeGreaterThan(drawerZ);

    // First Escape closes ONLY the topmost dialog
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", cancelable: true }));
    fixture.detectChanges();
    expect(comp.dialogOpen()).toBe(false);
    expect(comp.drawerOpen()).toBe(true);
    expect(stack.stack().length).toBe(1);

    // Second Escape closes the underlying drawer
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", cancelable: true }));
    fixture.detectChanges();
    expect(comp.drawerOpen()).toBe(false);
    expect(stack.stack().length).toBe(0);
  });

  it("merges global provideFastUiDefaults({ slotClasses }) with local slotClasses and emits data-slot hooks", () => {
    @Component({
      imports: [FastDialogComponent, FastTabsComponent, FastPromptInputComponent],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `
        <fast-dialog [open]="true" title="Themed" [slotClasses]="{ panel: 'local-panel-cls' }">Body</fast-dialog>
        <fast-tabs [items]="tabs" [slotClasses]="{ tab: 'local-tab-cls' }" />
        <fast-prompt-input [slotClasses]="{ root: 'local-prompt-cls' }" />
      `,
    })
    class GlobalSlotsHostComponent {
      readonly tabs: readonly TabItem[] = [{ id: "a", label: "Tab A", content: "Panel A" }];
    }

    TestBed.configureTestingModule({
      providers: [
        provideFastUi(),
        provideFastUiDefaults({
          slotClasses: {
            dialog: { panel: "global-panel-cls", header: "global-header-cls" },
            tabs: { tab: "global-tab-cls" },
            promptInput: { root: "global-prompt-cls" },
          },
        }),
      ],
    });
    const fixture = TestBed.createComponent(GlobalSlotsHostComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;

    const panel = host.querySelector<HTMLElement>('fast-dialog [data-slot="panel"]')!;
    expect(panel.className).toContain("global-panel-cls");
    expect(panel.className).toContain("local-panel-cls");
    expect(host.querySelector<HTMLElement>('fast-dialog [data-slot="header"]')!.className).toContain(
      "global-header-cls",
    );

    const tab = host.querySelector<HTMLElement>('fast-tabs [data-slot="tab"]')!;
    expect(tab.className).toContain("global-tab-cls");
    expect(tab.className).toContain("local-tab-cls");

    const promptRoot = host.querySelector<HTMLElement>('fast-prompt-input [data-slot="root"]')!;
    expect(promptRoot.className).toContain("global-prompt-cls");
    expect(promptRoot.className).toContain("local-prompt-cls");
  });

  it("supports keyboard resizing with clamped bounds on FastDrawerComponent", () => {
    @Component({
      imports: [FastDrawerComponent],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `
        <fast-drawer
          [open]="true"
          title="Resizable Inspector"
          resizable
          [minSize]="280"
          [maxSize]="600"
          (resized)="widths.push($event)"
        >
          Details
        </fast-drawer>
      `,
    })
    class ResizableDrawerHostComponent {
      readonly widths: number[] = [];
    }

    TestBed.configureTestingModule({ providers: [provideFastUi()] });
    const fixture = TestBed.createComponent(ResizableDrawerHostComponent);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const comp = fixture.componentInstance;
    const handle = host.querySelector<HTMLElement>('[data-slot="resize-handle"]')!;
    expect(handle.getAttribute("role")).toBe("separator");
    expect(handle.getAttribute("aria-valuemin")).toBe("280");
    expect(handle.getAttribute("aria-valuemax")).toBe("600");

    // ArrowLeft grows end-side drawer by 16px (448 -> 464)
    handle.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", cancelable: true }));
    fixture.detectChanges();
    expect(comp.widths.at(-1)).toBe(464);

    // Home clamps to minSize (280), End clamps to maxSize (600)
    handle.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", cancelable: true }));
    fixture.detectChanges();
    expect(comp.widths.at(-1)).toBe(280);

    handle.dispatchEvent(new KeyboardEvent("keydown", { key: "End", cancelable: true }));
    fixture.detectChanges();
    expect(comp.widths.at(-1)).toBe(600);
    const panel = host.querySelector<HTMLElement>('[data-slot="panel"]')!;
    expect(panel.style.width).toBe("600px");
  });

  it("toggles visible columns via FastDataTableComponent built-in columnToggleable popover", () => {
    interface Row extends Record<string, unknown> {
      id: string;
      name: string;
      owner: string;
      status: string;
    }

    @Component({
      imports: [FastDataTableComponent],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `
        <fast-data-table
          [rows]="rows"
          [columns]="columns"
          columnToggleable
          [(hiddenColumns)]="hidden"
          aria-label="Projects"
        />
      `,
    })
    class ColumnChooserHostComponent {
      readonly rows: readonly Row[] = [{ id: "1", name: "Alpha", owner: "Maya", status: "Active" }];
      readonly columns: readonly DataTableColumn<Row>[] = [
        { key: "name", header: "Name" },
        { key: "owner", header: "Owner" },
        { key: "status", header: "Status" },
      ];
      readonly hidden = signal<string[]>([]);
    }

    TestBed.configureTestingModule({ providers: [provideFastUi()] });
    const fixture = TestBed.createComponent(ColumnChooserHostComponent);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const comp = fixture.componentInstance;

    expect(host.querySelectorAll("th").length).toBe(3);

    const columnsBtn = host.querySelector<HTMLButtonElement>('button[aria-haspopup="menu"]')!;
    expect(columnsBtn.textContent).toContain("Columns");
    columnsBtn.click();
    fixture.detectChanges();

    const menuItems = document.querySelectorAll<HTMLButtonElement>('button[role="menuitemcheckbox"]');
    expect(menuItems.length).toBe(3);

    // Hide the "Owner" column
    menuItems[1]!.click();
    fixture.detectChanges();
    expect(comp.hidden()).toEqual(["owner"]);
    expect(host.querySelectorAll("th").length).toBe(2);

    // Re-show the "Owner" column
    menuItems[1]!.click();
    fixture.detectChanges();
    expect(comp.hidden()).toEqual([]);
    expect(host.querySelectorAll("th").length).toBe(3);
  });
});
