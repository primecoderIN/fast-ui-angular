import { isPlatformBrowser } from "@angular/common";
import {
  AfterViewInit,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  effect,
  ElementRef,
  inject,
  input,
  model,
  OnDestroy,
  output,
  PLATFORM_ID,
  signal,
  untracked,
  viewChild,
} from "@angular/core";
import { Editor, Extension, type Mark } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import {
  ɵIconBold as Bold,
  ɵIconHeading2 as Heading2,
  ɵIconItalic as Italic,
  ɵIconLink2 as Link2,
  ɵIconList as List,
  ɵIconListOrdered as ListOrdered,
  ɵIconRedo2 as Redo2,
  ɵIconUndo2 as Undo2,
} from "@primecoderin/fast-ui-angular/core";
import {
  cn,
  FastButtonComponent,
  FastUiThemeService,
  isSafeUrl,
  type SignalFormDisabledReason,
  type SignalFormValidationError,
} from "@primecoderin/fast-ui-angular/core";
import {
  FastToolbarButtonComponent,
  FastToolbarComponent,
  FastToolbarSeparatorComponent,
} from "@primecoderin/fast-ui-angular/navigation";

export interface RichTextEditorLabels {
  toolbar: string;
  bold: string;
  italic: string;
  heading?: string | undefined;
  heading2?: string | undefined;
  heading3?: string | undefined;
  strike?: string | undefined;
  code?: string | undefined;
  bulletList: string;
  orderedList: string;
  blockquote?: string | undefined;
  link?: string | undefined;
  linkUrl?: string | undefined;
  linkApply?: string | undefined;
  linkRemove?: string | undefined;
  linkCancel?: string | undefined;
  undo: string;
  redo: string;
}

export const ENGLISH_EDITOR_LABELS: RichTextEditorLabels = {
  toolbar: "Text formatting",
  bold: "Bold",
  italic: "Italic",
  heading: "Heading",
  heading2: "Heading 2",
  bulletList: "Bulleted list",
  orderedList: "Numbered list",
  link: "Link",
  linkUrl: "Link address",
  linkApply: "Apply",
  linkRemove: "Remove link",
  linkCancel: "Cancel",
  undo: "Undo",
  redo: "Redo",
};

const LINK_REL = "noopener noreferrer nofollow";
const fixedAttribute = (value: string | null) => ({ default: value, parseHTML: () => value });

const createEditorKit = () =>
  StarterKit.extend({
    addExtensions() {
      return (this.parent?.() ?? []).map((ext) =>
        ext.name === "link"
          ? (ext as Mark).extend({
              addAttributes() {
                return {
                  ...this.parent?.(),
                  target: fixedAttribute(null),
                  rel: fixedAttribute(LINK_REL),
                  class: fixedAttribute(null),
                  title: fixedAttribute(null),
                };
              },
            })
          : ext,
      );
    },
  }).configure({
    heading: { levels: [2, 3] },
    link: {
      openOnClick: false,
      autolink: true,
      defaultProtocol: "https",
      protocols: ["http", "https", "mailto", "tel"],
      isAllowedUri: (url) => isSafeUrl(url),
      shouldAutoLink: (url) => isSafeUrl(url),
      HTMLAttributes: { target: null, rel: LINK_REL, class: null },
    },
    blockquote: false,
    code: false,
    codeBlock: false,
    horizontalRule: false,
    strike: false,
    underline: false,
  });

let cachedEditorKit: ReturnType<typeof createEditorKit> | null = null;
const getEditorKit = (): ReturnType<typeof createEditorKit> => (cachedEditorKit ??= createEditorKit());

const htmlOf = (editor: Editor): string => (editor.isEmpty ? "" : editor.getHTML());

/**
 * SSR-safe TipTap 3 rich text editor with roving `<fast-toolbar>`, inline link bar + `Mod-k` shortcut,
 * empty-document `""` normalization, `.fast-prose` Tailwind 4 typography, CSP nonce support, and reactive ARIA sync.
 */
@Component({
  selector: "fast-rich-text-editor",
  imports: [FastButtonComponent, FastToolbarComponent, FastToolbarButtonComponent, FastToolbarSeparatorComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "contents" },
  template: `
    @if (!hidden()) {
      <div
        [attr.data-invalid]="invalid() ? '' : null"
        [attr.data-disabled]="disabled() ? '' : null"
        [attr.data-readonly]="readonly() ? '' : null"
        [attr.class]="
          cn(
            'overflow-hidden rounded-md border border-line bg-surface text-fg transition-[border-color,box-shadow] duration-150 ease-standard focus-within:border-primary-active focus-within:ring-3 focus-within:ring-primary/12 data-disabled:bg-subtle data-disabled:text-fg-secondary data-invalid:border-error-solid data-invalid:ring-3 data-invalid:ring-error-solid/8',
            className()
          )
        "
      >
        <fast-toolbar
          [aria-label]="labels().toolbar"
          className="w-full flex-wrap rounded-none border-0 border-b border-line"
        >
          <fast-toolbar-button
            [icon]="boldIcon"
            [aria-label]="labels().bold"
            [pressed]="activeState().bold"
            [disabled]="disabled() || readonly()"
            (clicked)="run('bold')"
          />
          <fast-toolbar-button
            [icon]="italicIcon"
            [aria-label]="labels().italic"
            [pressed]="activeState().italic"
            [disabled]="disabled() || readonly()"
            (clicked)="run('italic')"
          />
          <fast-toolbar-separator />
          <fast-toolbar-button
            [icon]="h2Icon"
            [aria-label]="labels().heading ?? labels().heading2 ?? 'Heading'"
            [pressed]="activeState().heading"
            [disabled]="disabled() || readonly()"
            (clicked)="run('h2')"
          />
          <fast-toolbar-button
            [icon]="bulletIcon"
            [aria-label]="labels().bulletList"
            [pressed]="activeState().bulletList"
            [disabled]="disabled() || readonly()"
            (clicked)="run('bulletList')"
          />
          <fast-toolbar-button
            [icon]="orderedIcon"
            [aria-label]="labels().orderedList"
            [pressed]="activeState().orderedList"
            [disabled]="disabled() || readonly()"
            (clicked)="run('orderedList')"
          />
          <fast-toolbar-separator />
          <fast-toolbar-button
            [icon]="linkIcon"
            [aria-label]="labels().link ?? 'Link'"
            [pressed]="activeState().link"
            [disabled]="disabled() || readonly()"
            (clicked)="openLinkBar()"
          />
          <fast-toolbar-separator />
          <fast-toolbar-button
            [icon]="undoIcon"
            [aria-label]="labels().undo"
            [disabled]="disabled() || readonly() || !activeState().canUndo"
            (clicked)="run('undo')"
          />
          <fast-toolbar-button
            [icon]="redoIcon"
            [aria-label]="labels().redo"
            [disabled]="disabled() || readonly() || !activeState().canRedo"
            (clicked)="run('redo')"
          />
        </fast-toolbar>

        @if (linkOpen() && !disabled() && !readonly()) {
          <div
            role="group"
            [attr.aria-label]="labels().link ?? 'Link'"
            class="flex flex-wrap items-center gap-2 border-b border-line bg-subtle px-3 py-2"
          >
            <input
              #linkInput
              type="text"
              inputmode="url"
              autocomplete="off"
              spellcheck="false"
              [attr.aria-label]="labels().linkUrl ?? 'Link address'"
              [attr.aria-invalid]="linkRefused() ? 'true' : null"
              [value]="linkAddress()"
              (input)="onLinkInput($event)"
              (keydown)="onLinkKeydown($event)"
              class="m-0 h-8 min-w-48 flex-1 rounded-sm border border-line bg-surface px-2.5 text-body-sm text-fg outline-none focus:border-primary-active focus:ring-2 focus:ring-primary/12 aria-invalid:border-error-solid aria-invalid:ring-error-solid/8"
            />
            <fast-button variant="primary" size="small" className="shadow-none" (clicked)="applyLink()">
              {{ labels().linkApply ?? "Apply" }}
            </fast-button>
            @if (activeState().link) {
              <fast-button variant="secondary" size="small" (clicked)="removeLink()">
                {{ labels().linkRemove ?? "Remove link" }}
              </fast-button>
            }
            <fast-button variant="subtle" size="small" (clicked)="closeLinkBar()">
              {{ labels().linkCancel ?? "Cancel" }}
            </fast-button>
            @if (linkRefused()) {
              <span role="alert" class="w-full text-caption text-error-text">Invalid or unsafe link URL</span>
            }
          </div>
        }

        <div
          #editorHost
          class="fast-prose cursor-text outline-none [&_.ProseMirror]:min-h-(--editor-min-height) [&_.ProseMirror]:px-3 [&_.ProseMirror]:py-2.5 [&_.ProseMirror]:text-body-sm [&_.ProseMirror]:text-fg [&_.ProseMirror]:outline-none"
          [style.--editor-min-height.px]="minHeight()"
          [style.minHeight.px]="minHeight()"
          (click)="focusEditorArea($event)"
        ></div>
      </div>
    }
  `,
})
export class FastRichTextEditorComponent implements AfterViewInit, OnDestroy {
  private readonly theme = inject(FastUiThemeService);
  private readonly platformId = inject(PLATFORM_ID);
  protected readonly cn = cn;
  protected readonly boldIcon = Bold;
  protected readonly italicIcon = Italic;
  protected readonly h2Icon = Heading2;
  protected readonly bulletIcon = List;
  protected readonly orderedIcon = ListOrdered;
  protected readonly linkIcon = Link2;
  protected readonly undoIcon = Undo2;
  protected readonly redoIcon = Redo2;

  private readonly editorHost = viewChild<ElementRef<HTMLDivElement>>("editorHost");
  private readonly linkInput = viewChild<ElementRef<HTMLInputElement>>("linkInput");
  private editor: Editor | null = null;

  readonly value = model<string>("");
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly minHeight = input<number>(160);
  readonly labels = input<RichTextEditorLabels>(ENGLISH_EDITOR_LABELS);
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

  protected readonly linkOpen = signal<boolean>(false);
  protected readonly linkAddress = signal<string>("");
  protected readonly linkRefused = signal<boolean>(false);

  protected readonly activeState = signal({
    bold: false,
    italic: false,
    heading: false,
    bulletList: false,
    orderedList: false,
    link: false,
    canUndo: false,
    canRedo: false,
  });

  constructor() {
    effect(() => {
      const next = this.value();
      if (this.editor && htmlOf(this.editor) !== next) {
        this.editor.commands.setContent(next, { emitUpdate: false });
        this.syncMarks();
      }
    });
    effect(() => {
      const locked = this.disabled() || this.readonly();
      this.editor?.setEditable(!locked);
      if (locked && untracked(() => this.linkOpen())) this.linkOpen.set(false);
    });
    effect(() => {
      const attrs = this.buildEditorAttributes();
      this.editor?.setOptions({ editorProps: { attributes: attrs } });
    });
  }

  private buildEditorAttributes(): Record<string, string> {
    const attrs: Record<string, string> = {
      role: "textbox",
      "aria-multiline": "true",
    };
    const label = this.ariaLabel();
    const labelledBy = this.ariaLabelledBy();
    const describedBy = this.ariaDescribedBy();
    if (label) attrs["aria-label"] = label;
    if (labelledBy) attrs["aria-labelledby"] = labelledBy;
    if (describedBy) attrs["aria-describedby"] = describedBy;
    if (this.invalid()) attrs["aria-invalid"] = "true";
    if (this.required()) attrs["aria-required"] = "true";
    if (this.disabled()) attrs["aria-disabled"] = "true";
    if (this.readonly()) attrs["aria-readonly"] = "true";
    return attrs;
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const host = this.editorHost()?.nativeElement;
    if (!host) return;
    const nonce = this.theme.nonce();

    const linkShortcutExt = Extension.create({
      name: "linkShortcut",
      addKeyboardShortcuts: () => ({
        "Mod-k": () => {
          if (this.disabled() || this.readonly()) return false;
          this.openLinkBar();
          return true;
        },
      }),
    });

    this.editor = new Editor({
      element: host,
      extensions: [getEditorKit(), linkShortcutExt],
      content: this.value(),
      editable: !this.disabled() && !this.readonly(),
      ...(nonce ? { injectNonce: nonce } : {}),
      editorProps: { attributes: this.buildEditorAttributes() },
      onUpdate: ({ editor }) => {
        this.value.set(htmlOf(editor));
        this.syncMarks();
      },
      onSelectionUpdate: () => this.syncMarks(),
      onTransaction: () => this.syncMarks(),
      onBlur: () => {
        this.blurred.emit();
        this.touch.emit();
      },
    });
    this.syncMarks();
  }

  ngOnDestroy(): void {
    this.editor?.destroy();
    this.editor = null;
  }

  focus(): void {
    if (!this.disabled()) this.editor?.commands.focus();
  }

  protected focusEditorArea(event: MouseEvent): void {
    if (!this.editor || this.disabled() || this.readonly()) return;
    if (event.target === this.editorHost()?.nativeElement) {
      this.editor.commands.focus("end");
    }
  }

  protected run(action: string): void {
    if (!this.editor || this.disabled() || this.readonly()) return;
    const chain = this.editor.chain().focus();
    switch (action) {
      case "bold":
        chain.toggleBold().run();
        break;
      case "italic":
        chain.toggleItalic().run();
        break;
      case "h2":
        chain.toggleHeading({ level: 2 }).run();
        break;
      case "bulletList":
        chain.toggleBulletList().run();
        break;
      case "orderedList":
        chain.toggleOrderedList().run();
        break;
      case "undo":
        chain.undo().run();
        break;
      case "redo":
        chain.redo().run();
        break;
    }
    this.syncMarks();
  }

  protected openLinkBar(): void {
    if (!this.editor || this.disabled() || this.readonly()) return;
    const currentHref = (this.editor.getAttributes("link")["href"] as string | undefined) ?? "";
    this.linkAddress.set(currentHref);
    this.linkRefused.set(false);
    this.linkOpen.set(true);
    queueMicrotask(() => {
      if (this.editor) this.linkInput()?.nativeElement.focus();
    });
  }

  protected closeLinkBar(): void {
    this.linkOpen.set(false);
    this.linkRefused.set(false);
    this.editor?.commands.focus();
  }

  protected onLinkInput(event: Event): void {
    this.linkAddress.set((event.target as HTMLInputElement).value);
    this.linkRefused.set(false);
  }

  protected onLinkKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape") {
      event.preventDefault();
      this.closeLinkBar();
    } else if (event.key === "Enter") {
      event.preventDefault();
      this.applyLink();
    }
  }

  protected applyLink(): void {
    if (!this.editor || this.disabled() || this.readonly()) return;
    const href = this.linkAddress().trim();
    if (href === "") {
      this.editor.chain().focus().extendMarkRange("link").unsetLink().run();
      this.linkOpen.set(false);
      this.syncMarks();
      return;
    }
    // Reject unsafe URL schemes (javascript:, vbscript:, data:, control chars, etc.)
    if (!isSafeUrl(href)) {
      this.linkRefused.set(true);
      return;
    }
    const ok = this.editor.chain().extendMarkRange("link").setLink({ href }).run();
    if (!ok) {
      this.linkRefused.set(true);
      return;
    }
    this.linkOpen.set(false);
    this.linkRefused.set(false);
    this.editor.commands.focus();
    this.syncMarks();
  }

  protected removeLink(): void {
    if (!this.editor || this.disabled() || this.readonly()) return;
    this.editor.chain().focus().extendMarkRange("link").unsetLink().run();
    this.linkOpen.set(false);
    this.linkRefused.set(false);
    this.syncMarks();
  }

  private syncMarks(): void {
    const ed = this.editor;
    if (!ed) return;
    const next = {
      bold: ed.isActive("bold"),
      italic: ed.isActive("italic"),
      heading: ed.isActive("heading", { level: 2 }),
      bulletList: ed.isActive("bulletList"),
      orderedList: ed.isActive("orderedList"),
      link: ed.isActive("link"),
      canUndo: ed.can().undo(),
      canRedo: ed.can().redo(),
    };
    const prev = this.activeState();
    if (
      prev.bold !== next.bold ||
      prev.italic !== next.italic ||
      prev.heading !== next.heading ||
      prev.bulletList !== next.bulletList ||
      prev.orderedList !== next.orderedList ||
      prev.link !== next.link ||
      prev.canUndo !== next.canUndo ||
      prev.canRedo !== next.canRedo
    ) {
      this.activeState.set(next);
    }
  }
}
