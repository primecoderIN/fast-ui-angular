# Advanced components

| For                                               | Use                                                                                                                                                                                                             |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A search over commands, opened from a shortcut    | `FastCommandPaletteComponent` (open via `injectHotkeys([["mod+k", ...]])`)                                                                                                                                      |
| Panels with draggable, keyboard-operable dividers | `FastResizablePanelsComponent`                                                                                                                                                                                  |
| Moving items between two lists                    | `FastTransferListComponent`                                                                                                                                                                                     |
| Choosing through levels (country, region, city)   | `FastCascaderComponent`                                                                                                                                                                                         |
| Hierarchical dropdown picker                      | `FastTreeSelectComponent`                                                                                                                                                                                       |
| A text area that suggests people after "@"        | `FastMentionsInputComponent`                                                                                                                                                                                    |
| A guided spotlight walk through the page          | `FastTourComponent` (spotlight ring + positioned step card)                                                                                                                                                     |
| The page's main action in a corner                | `FastFloatingActionButtonComponent` (with `[actions]`, opens a speed-dial menu)                                                                                                                                 |
| A QR code for a link                              | `FastQrCodeComponent` (SVG, dark on white in every theme)                                                                                                                                                       |
| AI chat thread, composer & reasoning traces       | `FastMessageBubbleComponent`, `FastMessageScrollerComponent`, `FastPromptInputComponent`, `FastPromptSuggestionsComponent`, `FastCodeBlockComponent`, `FastTraceComponent` (`@primecoderin/fast-ui-angular/ai`) |
| Formatted text                                    | `FastRichTextEditorComponent`, from [its own entry](#rich-text)                                                                                                                                                 |

`FastQrCodeComponent` always draws dark modules on a white background, because inverted QR codes fail on many
scanners. It exposes `role="img"` named by `aria-label`; place the destination URL or code in readable text beside
it too.

## Programmatic dialogs, drawers, overlay stacking, and async toasts

In addition to declarative `<fast-dialog [(open)]>` and `<fast-drawer [(open)]>`, inject `FastDialogService`,
`FastDrawerService` or `FastConfirmService` to open standalone components or alert confirmations imperatively.

- **Stacked overlays (`FastOverlayStackService`):** Opening a `<fast-dialog>` or `<fast-command-palette>` from inside
  an open `<fast-drawer>` (or stacking multiple dialogs) automatically raises `z-index` for newer layers and ensures
  pressing `Escape` dismisses **only** the topmost active overlay.
- **Resizable drawers:** Add `resizable` (with optional `[minSize]`, `[maxSize]`, `[resizeLabel]`, and `(resized)`) on
  `<fast-drawer>` to enable pointer and RTL-aware keyboard edge resizing (`Arrow` keys, `Home`, `End`).
- **Async promise toasts:** Use `toast.promise(save(), { loading: "Saving…", success: "Saved", error: "Failed" })` on
  `FastToastService` to show a persistent loading toast that transitions in-place on resolve or reject, with hover and
  focus pause (`data-paused`).

```ts
import { Component, inject } from "@angular/core";
import {
  FAST_DIALOG_DATA,
  FAST_DIALOG_REF,
  FastConfirmService,
  FastDialogRef,
  FastDialogService,
} from "@primecoderin/fast-ui-angular";

@Component({
  template: `<button (click)="ref.close('saved')">Save {{ data.name }}</button>`,
})
class EditTenantBody {
  readonly data = inject(FAST_DIALOG_DATA) as { name: string };
  readonly ref = inject(FAST_DIALOG_REF) as FastDialogRef<string>;
}

// Inside a caller component or service:
const confirm = inject(FastConfirmService);
const dialogs = inject(FastDialogService);

const ok = await confirm.confirm({
  title: "Delete tenant?",
  description: "This permanently removes all tenant data.",
  tone: "destructive",
});
if (ok) {
  const ref = dialogs.open<EditTenantBody, { name: string }, string>(EditTenantBody, {
    title: "Edit tenant",
    data: { name: "Acme" },
  });
  const result = await ref.afterClosed();
}
```

## Rich text

The rich text editor is built on [TipTap 3](https://tiptap.dev), which an app installs only if it uses `/editor` or
`/editor-forms`:

```bash
npm install @tiptap/core @tiptap/pm @tiptap/starter-kit
```

```ts
import { FastRichTextEditorComponent } from "@primecoderin/fast-ui-angular/editor";
import { FastFormRichTextFieldComponent } from "@primecoderin/fast-ui-angular/editor-forms";
```

The two are separate entry points so using the standalone editor does not require `@angular/forms`, and using
`/forms` without the editor never loads TipTap.

- **Constrained schema.** The editor outputs clean HTML limited to paragraphs, heading levels 2 and 3, bulleted and
  numbered lists, bold, italic, links and line breaks (`Shift+Enter`): only what the toolbar creates. Unsupported
  elements pasted or typed via shortcuts are stripped, and links keep only `href` and a fixed
  `rel="noopener noreferrer nofollow"` (no `class`, `target` or `title`).
- **Keyboard link bar.** Pressing `Ctrl+K` / `Cmd+K` (or clicking the Link toolbar button) opens the inline URL bar;
  invalid or disallowed protocols (such as `javascript:`) keep the bar open and mark the input invalid.
- **Empty document normalization.** When the document is empty, `value` emits `""` rather than `"<p></p>"`, so
  required validators work as expected.
- **Server-side sanitization.** Always sanitize HTML on your server before displaying content written by another
  user: the editor constrains what it writes, but a client can submit arbitrary payloads over HTTP.
- **SSR, CSP and i18n.** TipTap mounts only in the browser (`isPlatformBrowser`), attaches the provider's CSP
  `nonce`, and reads every toolbar and link-bar label from `[labels]` (`ENGLISH_EDITOR_LABELS` is the English
  default).
