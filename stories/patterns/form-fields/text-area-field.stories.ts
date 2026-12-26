import { signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { FastTextAreaFieldComponent } from "@primecoderin/fast-ui-angular";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";

const meta: Meta<FastTextAreaFieldComponent> = {
  title: "Patterns/Form fields/TextAreaField",
  component: FastTextAreaFieldComponent,
  decorators: [moduleMetadata({ imports: [FastTextAreaFieldComponent] })],
  args: {
    label: "Notes",
    placeholder: "Anything the team should know…",
    value: "",
    rows: 4,
    resize: "vertical",
    size: "medium",
    orientation: "vertical",
    showCount: false,
    required: false,
    disabled: false,
    readonly: false,
    valueChange: fn(),
  },
  argTypes: {
    size: { control: "select", options: ["small", "medium", "large"] },
    orientation: { control: "select", options: ["vertical", "horizontal"] },
    resize: { control: "select", options: ["none", "vertical", "horizontal", "both"] },
  },
  render: (args) => {
    const current = signal(args.value ?? "");
    return {
      props: {
        ...args,
        current,
        onValueChange: (next: string) => {
          current.set(next);
          args.valueChange?.(next);
        },
      },
      template: `
        <div class="flex max-w-115 flex-col gap-3">
          <fast-text-area-field
            [label]="label"
            [hideLabel]="hideLabel ?? false"
            [placeholder]="placeholder"
            [hint]="hint"
            [errorMessage]="errorMessage"
            [successMessage]="successMessage"
            [rows]="rows ?? 4"
            [resize]="resize ?? 'vertical'"
            [maxLength]="maxLength"
            [showCount]="showCount ?? false"
            [size]="size ?? 'medium'"
            [orientation]="orientation ?? 'vertical'"
            [required]="required ?? false"
            [disabled]="disabled ?? false"
            [readonly]="readonly ?? false"
            [invalid]="invalid ?? false"
            [value]="current()"
            (valueChange)="onValueChange($event)"
          />
          <code class="text-caption text-fg-secondary">value: "{{ current() }}"</code>
        </div>
      `,
    };
  },
};

export default meta;
type Story = StoryObj<FastTextAreaFieldComponent>;

/** Controlled multi-line text area field keeping its value in Angular signal state. */
export const Playground: Story = {};

/** Combines `hint`, `maxLength`, and `showCount` to display a live character counter below the field. */
export const WithHint: Story = {
  args: {
    hint: "Up to 500 characters.",
    maxLength: 500,
    showCount: true,
    value: "Building accessible Angular apps.",
  },
};

/** `successMessage` displays a green confirmation in a polite live region when no error is present. */
export const WithSuccess: Story = {
  args: { value: "Release checklist verified by QA.", successMessage: "Draft saved" },
};

/** `errorMessage` links to the textarea via `aria-describedby` and announces via `role="alert"`. */
export const Invalid: Story = {
  args: { required: true, errorMessage: "Notes are required" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expectFieldError(canvasElement, canvas.getByRole("textbox", { name: "Notes" }), "Notes are required", {
      required: true,
    });
  },
};

/** Small, medium, and large text area paddings and typography sizes. */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div class="flex max-w-115 flex-col gap-4">
        <fast-text-area-field label="Small" size="small" [rows]="2" placeholder="Compact note" />
        <fast-text-area-field label="Medium" size="medium" [rows]="3" placeholder="Default note" />
        <fast-text-area-field label="Large" size="large" [rows]="3" placeholder="Detailed summary" />
      </div>
    `,
  }),
};

/** Horizontal orientation aligns the label beside the textarea for structured settings pages. */
export const Horizontal: Story = {
  args: { orientation: "horizontal", hint: "Included in the weekly digest." },
};

/** Disabled textarea prevents focus and editing. */
export const Disabled: Story = {
  args: { disabled: true, value: "Ship before the review." },
};

/** `readonly` allows selecting and copying text without permitting edits. */
export const ReadOnly: Story = {
  args: { readonly: true, value: "Approved by design review." },
};

/** Tab focuses the textarea; label, hint, and error text are wired via standard ARIA attributes. */
export const Keyboard: Story = {
  ...keyboardFocus("textarea"),
};

/** Verifies Enter inserts a newline and every keystroke updates the controlled value and `valueChange` output. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  args: { valueChange: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const notes = canvas.getByRole("textbox", { name: "Notes" });
    await userEvent.type(notes, "Line one{Enter}Line two");
    await waitFor(async () => {
      await expect(notes).toHaveValue("Line one\nLine two");
      await expect(args.valueChange).toHaveBeenLastCalledWith("Line one\nLine two");
    });
  },
};
