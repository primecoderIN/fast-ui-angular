import { ChangeDetectionStrategy, Component, effect, input, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, waitFor, within } from "storybook/test";
import {
  ENGLISH_EDITOR_LABELS,
  FastRichTextEditorComponent,
  type RichTextEditorLabels,
} from "@primecoderin/fast-ui-angular/editor";
import { keyboardFocus } from "../keyboard";

const modKey = () => (/Mac|iP(hone|[oa]d)/.test(navigator.platform) ? "Meta" : "Control");

@Component({
  selector: "sb-rich-text-editor-demo",
  imports: [FastRichTextEditorComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-140 flex-col gap-3">
      <fast-rich-text-editor
        [value]="value()"
        (valueChange)="value.set($event)"
        [labels]="labels()"
        [minHeight]="minHeight()"
        [disabled]="disabled()"
        [invalid]="invalid()"
        [required]="required()"
        [aria-label]="ariaLabel()"
      />
      <code data-testid="html-output" class="text-caption break-all text-fg-secondary">html: {{ valueJson() }}</code>
    </div>
  `,
})
class RichTextEditorDemo {
  readonly initialValue = input<string>("");
  readonly labels = input<RichTextEditorLabels>(ENGLISH_EDITOR_LABELS);
  readonly minHeight = input<number>(120);
  readonly disabled = input<boolean>(false);
  readonly invalid = input<boolean>(false);
  readonly required = input<boolean>(false);
  readonly ariaLabel = input<string>("Notes");

  readonly value = signal("");

  constructor() {
    effect(() => {
      this.value.set(this.initialValue());
    });
  }

  valueJson(): string {
    return JSON.stringify(this.value());
  }
}

const meta: Meta<FastRichTextEditorComponent> = {
  title: "Patterns/RichTextEditor",
  component: FastRichTextEditorComponent,
  decorators: [moduleMetadata({ imports: [FastRichTextEditorComponent, RichTextEditorDemo] })],
  args: {
    value: "",
    labels: ENGLISH_EDITOR_LABELS,
    ariaLabel: "Notes",
    minHeight: 120,
    disabled: false,
    invalid: false,
    required: false,
  },
  render: (args) => ({
    props: { ...args, defaultLabels: ENGLISH_EDITOR_LABELS },
    template: `
      <sb-rich-text-editor-demo
        [initialValue]="value ?? ''"
        [labels]="labels ?? defaultLabels"
        [minHeight]="minHeight ?? 120"
        [disabled]="disabled ?? false"
        [invalid]="invalid ?? false"
        [required]="required ?? false"
        [ariaLabel]="ariaLabel ?? 'Notes'"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastRichTextEditorComponent>;

/** Formatting toolbar over a TipTap 3 multi-line rich-text writing surface (`role="textbox" aria-multiline="true"`). */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = await canvas.findByRole("textbox", { name: "Notes" });
    await expect(box).toHaveAttribute("aria-multiline", "true");
    await expect(canvas.getByRole("toolbar", { name: "Text formatting" })).toBeVisible();
  },
};

/** Pre-populated semantic HTML with heading, inline emphasis, and bulleted list items. */
export const WithContent: Story = {
  args: {
    value: "<h2>Plan</h2><p>Ship <strong>before</strong> the review.</p><ul><li>Tests</li><li>Docs</li></ul>",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByRole("textbox", { name: "Notes" });
    await waitFor(() => expect(canvas.getByRole("heading", { level: 2, name: "Plan" })).toBeVisible());
    await expect(canvas.getAllByRole("listitem")).toHaveLength(2);
  },
};

/** Invalid and required states propagate `aria-invalid="true"` and `aria-required="true"` directly onto the editable surface. */
export const Invalid: Story = {
  args: { invalid: true, required: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = await canvas.findByRole("textbox", { name: "Notes" });
    await waitFor(() => expect(box).toHaveAttribute("aria-invalid", "true"));
    await expect(box).toHaveAttribute("aria-required", "true");
  },
};

/** Disabled editor marks the surface `aria-disabled="true"` / `contenteditable="false"` and disables every toolbar control. */
export const Disabled: Story = {
  args: { disabled: true, value: "<p>Read only for now.</p>" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = await canvas.findByRole("textbox", { name: "Notes" });
    await waitFor(() => expect(box).toHaveAttribute("aria-disabled", "true"));
    await expect(box).toHaveAttribute("contenteditable", "false");
    await expect(canvas.getByRole("button", { name: "Bold" })).toHaveAttribute("aria-disabled", "true");
  },
};

/** Tab enters the roving toolbar (one stop), then moves into the writing area; Ctrl/Cmd+K opens the inline link bar. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** Verifies Tab from toolbar into the writing surface, Ctrl/Cmd+K opening the inline link bar, applying a link via Enter, and restoring focus. */
export const KeyboardInteractions: Story = {
  tags: ["!autodocs"],
  args: { value: "<p>Read the docs</p>" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = await canvas.findByRole("textbox", { name: "Notes" });
    await waitFor(() => expect(box).toHaveAttribute("contenteditable", "true"));

    const bold = canvas.getByRole("button", { name: "Bold" });
    bold.focus();
    await expect(bold).toHaveFocus();
    await userEvent.tab();
    await expect(box).toHaveFocus();

    const mod = modKey();
    await userEvent.keyboard(`{${mod}>}a{/${mod}}`);
    await userEvent.keyboard(`{${mod}>}k{/${mod}}`);

    const field = await canvas.findByRole("textbox", { name: "Link address" });
    await waitFor(() => expect(field).toHaveFocus());
    await expect(canvas.getByRole("group", { name: "Link" })).toContainElement(field);
    await userEvent.type(field, "/docs{Enter}");

    await waitFor(() =>
      expect(canvas.getByTestId("html-output")).toHaveTextContent(
        'html: "<p><a rel=\\"noopener noreferrer nofollow\\" href=\\"/docs\\">Read the docs</a></p>"',
      ),
    );
    await expect(canvas.queryByRole("textbox", { name: "Link address" })).not.toBeInTheDocument();
    await waitFor(() => expect(box).toHaveFocus());
  },
};

/** Typing creates paragraphs, toolbar controls toggle formatting marks and lists, and Undo reverts cleanly. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = await canvas.findByRole("textbox", { name: "Notes" });
    await waitFor(() => expect(box).toHaveAttribute("contenteditable", "true"));

    await userEvent.click(box);
    await userEvent.keyboard("Hello");
    await waitFor(() => expect(canvas.getByTestId("html-output")).toHaveTextContent('html: "<p>Hello</p>"'));

    const mod = modKey();
    await userEvent.keyboard(`{${mod}>}a{/${mod}}`);
    await userEvent.click(canvas.getByRole("button", { name: "Bold" }));
    await waitFor(() =>
      expect(canvas.getByTestId("html-output")).toHaveTextContent('html: "<p><strong>Hello</strong></p>"'),
    );
    await expect(canvas.getByRole("button", { name: "Bold" })).toHaveAttribute("aria-pressed", "true");

    await userEvent.click(canvas.getByRole("button", { name: "Bulleted list" }));
    await waitFor(() =>
      expect(canvas.getByTestId("html-output")).toHaveTextContent("<ul><li><p><strong>Hello</strong></p></li></ul>"),
    );

    await userEvent.click(canvas.getByRole("button", { name: "Undo" }));
    await waitFor(() =>
      expect(canvas.getByTestId("html-output")).toHaveTextContent('html: "<p><strong>Hello</strong></p>"'),
    );
  },
};

/** Clicking the Link button opens the inline URL bar, applies a link, and updates the button's `aria-pressed` state. */
export const LinkInteractions: Story = {
  tags: ["!autodocs"],
  args: { value: "<p>Read the docs</p>" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = await canvas.findByRole("textbox", { name: "Notes" });
    await waitFor(() => expect(box).toHaveAttribute("contenteditable", "true"));

    await userEvent.click(box);
    const mod = modKey();
    await userEvent.keyboard(`{${mod}>}a{/${mod}}`);
    await userEvent.click(canvas.getByRole("button", { name: "Link" }));

    const field = await canvas.findByRole("textbox", { name: "Link address" });
    await waitFor(() => expect(field).toHaveFocus());
    await userEvent.type(field, "https://example.com");
    await userEvent.click(canvas.getByRole("button", { name: "Apply" }));

    await waitFor(() => expect(canvas.getByTestId("html-output")).toHaveTextContent('href=\\"https://example.com\\"'));
    await expect(canvas.queryByRole("textbox", { name: "Link address" })).not.toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Link" })).toHaveAttribute("aria-pressed", "true");
  },
};

/** Dangerous `javascript:` URLs are refused with `aria-invalid="true"` until replaced with a safe address. */
export const RefusedLinkInteractions: Story = {
  tags: ["!autodocs"],
  args: { value: "<p>Read the docs</p>" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = await canvas.findByRole("textbox", { name: "Notes" });
    await waitFor(() => expect(box).toHaveAttribute("contenteditable", "true"));

    await userEvent.click(box);
    const mod = modKey();
    await userEvent.keyboard(`{${mod}>}a{/${mod}}`);
    await userEvent.click(canvas.getByRole("button", { name: "Link" }));

    const field = await canvas.findByRole("textbox", { name: "Link address" });
    await userEvent.type(field, "javascript:alert(1)");
    await userEvent.click(canvas.getByRole("button", { name: "Apply" }));

    await expect(field).toBeInTheDocument();
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await expect(canvas.getByTestId("html-output")).not.toHaveTextContent("<a");

    await userEvent.clear(field);
    await expect(field).not.toHaveAttribute("aria-invalid");
    await userEvent.type(field, "https://example.com{Enter}");
    await waitFor(() => expect(canvas.getByTestId("html-output")).toHaveTextContent('href=\\"https://example.com\\"'));
    await expect(canvas.queryByRole("textbox", { name: "Link address" })).not.toBeInTheDocument();
  },
};

/** Incoming or pasted links strip `class`, `target`, and `title`, always enforcing `rel="noopener noreferrer nofollow"`. */
export const LinkAttributes: Story = {
  args: { value: '<p><a class="x" target="_blank" title="Example" rel="opener" href="https://e.com">Example</a></p>' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = await canvas.findByRole("textbox", { name: "Notes" });
    await waitFor(() => expect(box).toHaveAttribute("contenteditable", "true"));
    const link = box.querySelector("a");
    await expect(link).toHaveAttribute("href", "https://e.com");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer nofollow");
    await expect(link).not.toHaveAttribute("class");
    await expect(link).not.toHaveAttribute("target");
    await expect(link).not.toHaveAttribute("title");

    await userEvent.click(box);
    const mod = modKey();
    await userEvent.keyboard(`{${mod}>}a{/${mod}}{${mod}>}i{/${mod}}`);
    await waitFor(() =>
      expect(canvas.getByTestId("html-output")).toHaveTextContent(
        '<a rel=\\"noopener noreferrer nofollow\\" href=\\"https://e.com\\">',
      ),
    );
    await expect(canvas.getByTestId("html-output")).not.toHaveTextContent(/class=|target=|title=/);
  },
};

/** Unsupported schema elements (`blockquote`, `pre`, `code`, `hr`, `s`, `u`) are stripped down to clean text content. */
export const OnlyToolbarElements: Story = {
  args: {
    value:
      "<blockquote><p>Quoted</p></blockquote><pre><code>code()</code></pre><hr><p><s>gone</s> <u>under</u> <code>x</code></p>",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = await canvas.findByRole("textbox", { name: "Notes" });
    await waitFor(() => expect(box).toHaveAttribute("contenteditable", "true"));
    await expect(box.querySelector("blockquote, pre, code, hr, s, u")).toBeNull();

    await userEvent.click(box);
    const mod = modKey();
    await userEvent.keyboard(`{${mod}>}a{/${mod}}{${mod}>}i{/${mod}}`);
    await waitFor(() =>
      expect(canvas.getByTestId("html-output")).toHaveTextContent(/Quoted.*code\(\).*gone.*under.*x/),
    );
    await expect(canvas.getByTestId("html-output")).not.toHaveTextContent(/<(blockquote|pre|code|hr|s|u)[\s>/]/);
  },
};
