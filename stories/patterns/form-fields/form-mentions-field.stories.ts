import { computed, signal } from "@angular/core";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import type { MentionSuggestion } from "@primecoderin/fast-ui-angular";
import { FastFormMentionsFieldComponent } from "@primecoderin/fast-ui-angular/forms";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";
import { findOpenPopup } from "../../popup";

const TEAMMATES: readonly MentionSuggestion[] = [
  { id: "jane", label: "Jane Doe", description: "Design" },
  { id: "jack", label: "Jack Ryan", description: "Engineering" },
];

type FormMentionsStoryArgs = FastFormMentionsFieldComponent & {
  initial?: string;
  error?: string;
};

const createControl = (initial = "", error?: string) => {
  const control = new FormControl(initial, {
    nonNullable: true,
    validators: error ? [() => ({ validation: error })] : [],
  });
  if (error) control.markAsTouched();
  const shown = signal(control.value);
  control.valueChanges.subscribe((next) => shown.set(next));
  const formatted = computed(() => JSON.stringify(shown()));
  return { control, formatted };
};

const meta: Meta<FormMentionsStoryArgs> = {
  title: "Patterns/Form fields/FormMentionsField",
  component: FastFormMentionsFieldComponent,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, FastFormMentionsFieldComponent] })],
  args: {
    label: "Comment",
    placeholder: "Type @ to mention a teammate…",
    suggestions: TEAMMATES,
    trigger: "@",
    rows: 3,
    initial: "",
    required: false,
    disabled: false,
  },
  argTypes: {
    initial: {
      control: "text",
      description: "Story only: initial text stored in the Angular FormControl.",
    },
    error: {
      control: "text",
      description: "Story only: validation error applied to the Angular FormControl.",
    },
  },
  parameters: { controls: { exclude: ["control", "formatError"] } },
  render: (args) => {
    const { control, formatted } = createControl(args.initial, args.error);
    return {
      props: { ...args, control, formatted },
      template: `
        <div class="flex max-w-110 flex-col gap-3 pb-56">
          <fast-form-mentions-field
            [control]="control"
            [label]="label"
            [hideLabel]="hideLabel ?? false"
            [hint]="hint"
            [successMessage]="successMessage"
            [placeholder]="placeholder"
            [suggestions]="suggestions ?? []"
            [trigger]="trigger ?? '@'"
            [rows]="rows ?? 3"
            [required]="required ?? false"
            [disabled]="disabled ?? false"
          />
          <code class="text-caption text-fg-secondary">value: {{ formatted() }}</code>
        </div>
      `,
    };
  },
};

export default meta;
type Story = StoryObj<FormMentionsStoryArgs>;

/** Reactive Forms bound caret-aware mentions textarea writing inserted `@mentions` into `FormControl<string>`. */
export const Playground: Story = {};

/** Contextual hint explaining the mention trigger character below the textarea. */
export const WithHint: Story = {
  args: { hint: "Type @ followed by a teammate's name to notify them.", required: true },
};

/** `successMessage` displays a green confirmation below the mentions input. */
export const WithSuccess: Story = {
  args: { initial: "cc @Jane Doe looks ready to ship.", successMessage: "Comment saved" },
};

/** Validation error announces via `role="alert"` and links to the textarea via `aria-describedby`. */
export const Invalid: Story = {
  args: { required: true, hint: "Type @ to mention someone.", error: "Write a comment" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expectFieldError(canvasElement, canvas.getByRole("textbox", { name: /Comment/ }), "Write a comment");
  },
};

/** Disabled state prevents typing and suppresses the suggestion popover. */
export const Disabled: Story = {
  args: { disabled: true, initial: "cc @Jane Doe" },
};

/** Tab focuses the textarea; typing `@` opens suggestions, Arrow keys move, Enter/Tab inserts, and Escape dismisses. */
export const Keyboard: Story = {
  ...keyboardFocus("textarea"),
};

/** Leaves the portaled suggestion listbox open while keeping focus in the textarea for a11y verification. */
export const OpenList: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = canvas.getByRole("textbox", { name: "Comment" });
    await userEvent.type(box, "Hi @j");
    const listbox = await findOpenPopup("listbox", { name: "Mention suggestions" });
    await expect(listbox).toBeVisible();
    await expect(box).toHaveFocus();
  },
};

/** Typing `@jan` and pressing Enter inserts `@Jane Doe ` into `FormControl` and closes the suggestion listbox. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = canvas.getByRole("textbox", { name: "Comment" });
    await userEvent.type(box, "Hi @jan");
    await findOpenPopup("listbox");
    await userEvent.keyboard("{Enter}");
    await waitFor(async () => {
      await expect(canvas.getByText('value: "Hi @Jane Doe "')).toBeVisible();
      await expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });
  },
};
