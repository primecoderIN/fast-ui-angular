import { ChangeDetectionStrategy, Component, computed, DestroyRef, effect, inject, input, signal } from "@angular/core";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { FastButtonComponent, type FieldOrientation, type FieldSize } from "@primecoderin/fast-ui-angular";
import { ENGLISH_EDITOR_LABELS, type RichTextEditorLabels } from "@primecoderin/fast-ui-angular/editor";
import { FastFormRichTextFieldComponent } from "@primecoderin/fast-ui-angular/editor-forms";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";

@Component({
  selector: "sb-form-rich-text-host",
  imports: [ReactiveFormsModule, FastFormRichTextFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-xl flex-col gap-3">
      <fast-form-rich-text-field
        [control]="control"
        [label]="label()"
        [hideLabel]="hideLabel()"
        [hint]="hint()"
        [successMessage]="successMessage()"
        [minHeight]="minHeight()"
        [labels]="labels()"
        [size]="size()"
        [orientation]="orientation()"
        [required]="required()"
        [disabled]="disabled()"
      />
      <code class="text-caption break-all text-fg-secondary">html: {{ htmlText() }}</code>
    </div>
  `,
})
class FormRichTextHostComponent {
  readonly label = input<string | undefined>("Notes");
  readonly hideLabel = input<boolean>(false);
  readonly hint = input<string | undefined>(undefined);
  readonly successMessage = input<string | undefined>(undefined);
  readonly minHeight = input<number>(100);
  readonly labels = input<RichTextEditorLabels>(ENGLISH_EDITOR_LABELS);
  readonly size = input<FieldSize>("medium");
  readonly orientation = input<FieldOrientation>("vertical");
  readonly required = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly errorMessage = input<string | undefined>(undefined);

  readonly control = new FormControl<string | null>("");
  private readonly currentValue = signal<string>(this.control.value ?? "");
  protected readonly htmlText = computed(() => JSON.stringify(this.currentValue()));

  constructor() {
    const destroyRef = inject(DestroyRef);
    const sub = this.control.valueChanges.subscribe((next) => this.currentValue.set(next ?? ""));
    destroyRef.onDestroy(() => sub.unsubscribe());

    effect(() => {
      const err = this.errorMessage();
      if (err) {
        this.control.markAsTouched();
        this.control.setErrors({ story: err });
      } else {
        this.control.setErrors(null);
      }
    });
  }
}

const onFormSubmit = fn().mockName("submit");

@Component({
  selector: "sb-form-rich-text-in-form",
  imports: [ReactiveFormsModule, FastButtonComponent, FastFormRichTextFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form class="flex max-w-xl flex-col gap-3" (submit)="handleSubmit($event)">
      <fast-form-rich-text-field [control]="control" label="Notes" [minHeight]="100" [labels]="labels" />
      <fast-button type="submit" className="self-start">Save</fast-button>
      <code class="text-caption break-all text-fg-secondary">html: {{ htmlText() }}</code>
    </form>
  `,
})
class FormRichTextInFormComponent {
  readonly labels = ENGLISH_EDITOR_LABELS;
  readonly control = new FormControl<string | null>("<p>Read the docs</p>");
  private readonly currentValue = signal<string>(this.control.value ?? "");
  protected readonly htmlText = computed(() => JSON.stringify(this.currentValue()));

  constructor() {
    const destroyRef = inject(DestroyRef);
    const sub = this.control.valueChanges.subscribe((next) => this.currentValue.set(next ?? ""));
    destroyRef.onDestroy(() => sub.unsubscribe());
  }

  protected handleSubmit(event: Event): void {
    event.preventDefault();
    onFormSubmit();
  }
}

const meta: Meta<FastFormRichTextFieldComponent> = {
  title: "Patterns/Form fields/FormRichTextField",
  component: FastFormRichTextFieldComponent,
  decorators: [
    moduleMetadata({
      imports: [
        ReactiveFormsModule,
        FastButtonComponent,
        FastFormRichTextFieldComponent,
        FormRichTextHostComponent,
        FormRichTextInFormComponent,
      ],
    }),
  ],
  args: {
    label: "Notes",
    hideLabel: false,
    hint: undefined,
    successMessage: undefined,
    minHeight: 100,
    labels: ENGLISH_EDITOR_LABELS,
    size: "medium",
    orientation: "vertical",
    required: false,
    disabled: false,
    errorMessage: undefined,
  },
  argTypes: {
    size: { control: "select", options: ["small", "medium", "large"] },
    orientation: { control: "select", options: ["vertical", "horizontal"] },
    errorMessage: {
      control: "text",
      description: "Validation error message applied to the bound Angular `FormControl`.",
    },
  },
  parameters: { controls: { exclude: ["control", "formatError"] } },
  render: (args) => ({
    props: args,
    template: `
      <sb-form-rich-text-host
        [label]="label"
        [hideLabel]="hideLabel"
        [hint]="hint"
        [successMessage]="successMessage"
        [minHeight]="minHeight"
        [labels]="labels"
        [size]="size"
        [orientation]="orientation"
        [required]="required"
        [disabled]="disabled"
        [errorMessage]="errorMessage"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastFormRichTextFieldComponent>;

/** Bound TipTap rich text editor storing sanitized HTML in an Angular `FormControl<string | null>`. */
export const Playground: Story = {};

/** Helper copy shown below the editor surface. */
export const WithHint: Story = {
  args: { hint: "Supports bold, italic, headings, lists, and relative or HTTPS links.", required: true },
};

/** The error message is announced as an alert and wired to the contenteditable textbox via `aria-describedby`. */
export const Invalid: Story = {
  args: { required: true, hint: "Anything the team should know.", errorMessage: "Write a note" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = await canvas.findByRole("textbox", { name: /Notes/ });
    await waitFor(() => expect(box).toHaveAttribute("aria-invalid", "true"));
    await expectFieldError(canvasElement, box, "Write a note", { required: true });
  },
};

/** Green confirmation message shown once rich text content passes validation. */
export const WithSuccess: Story = {
  args: { successMessage: "Draft saved to workspace" },
};

/** Places the field label in a side column beside the rich text editor. */
export const Horizontal: Story = {
  args: { orientation: "horizontal", hint: "Visible in the changelog." },
};

/** Disabled state locks all formatting toolbar buttons and prevents editing inside ProseMirror. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Tab reaches the formatting toolbar (roving Arrow keys between buttons), then moves into the writing area; Mod+K opens the inline link bar. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** Inside an enclosing `<form>`, pressing Enter or clicking Apply in the inline link bar sets a relative link without submitting the app's form. */
export const InFormInteractions: Story = {
  tags: ["!autodocs"],
  render: () => ({ template: `<sb-form-rich-text-in-form />` }),
  play: async ({ canvasElement }) => {
    onFormSubmit.mockClear();
    const canvas = within(canvasElement);
    const box = await canvas.findByRole("textbox", { name: /Notes/ });
    await waitFor(() => expect(box).toHaveAttribute("contenteditable", "true"));
    await expect(canvasElement.querySelectorAll("form")).toHaveLength(1);

    await userEvent.click(box);
    await userEvent.keyboard("{Control>}a{/Control}");
    await userEvent.click(canvas.getByRole("button", { name: "Link" }));
    await userEvent.type(canvas.getByRole("textbox", { name: "Link address" }), "/docs{Enter}");
    await waitFor(() => expect(canvas.getByText(/href=\\"\/docs\\"/)).toBeVisible());
    await expect(onFormSubmit).not.toHaveBeenCalled();

    // Clicking Apply inside the link bar also must not submit the enclosing form.
    await userEvent.click(canvas.getByRole("button", { name: "Link" }));
    const urlInput = canvas.getByRole("textbox", { name: "Link address" });
    await userEvent.clear(urlInput);
    await userEvent.type(urlInput, "/guide");
    await userEvent.click(canvas.getByRole("button", { name: "Apply" }));
    await waitFor(() => expect(canvas.getByText(/href=\\"\/guide\\"/)).toBeVisible());
    await expect(onFormSubmit).not.toHaveBeenCalled();
  },
};

/** Typing into the TipTap editor updates the bound `FormControl` with serialized HTML. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = await canvas.findByRole("textbox", { name: /Notes/ });
    await waitFor(() => expect(box).toHaveAttribute("contenteditable", "true"));
    await userEvent.click(box);
    await userEvent.keyboard("Ship it");
    await waitFor(() => expect(canvas.getByText('html: "<p>Ship it</p>"')).toBeVisible(), { timeout: 4000 });
  },
};
