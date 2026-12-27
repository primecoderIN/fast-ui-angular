import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { FastMentionsInputComponent, type MentionSuggestion } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

const PEOPLE: readonly MentionSuggestion[] = [
  { id: "jane", label: "Jane Doe", description: "jane@example.com" },
  { id: "jack", label: "Jack Ryan", description: "jack@example.com" },
  { id: "maria", label: "Maria Lopez", description: "maria@example.com" },
];

const CHANNELS: readonly MentionSuggestion[] = [
  { id: "design", label: "design-systems", subtitle: "Tokens and UI kits" },
  { id: "platform", label: "core-platform", subtitle: "Build and release" },
  { id: "a11y", label: "accessibility", subtitle: "WCAG AA audits" },
];

@Component({
  selector: "sb-mentions-interactive-demo",
  imports: [FastMentionsInputComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-110 flex-col gap-3 pb-48">
      <fast-mentions-input
        [suggestions]="suggestions"
        [value]="value()"
        (valueChange)="value.set($event)"
        (mentioned)="lastMentioned.set($event.id)"
        aria-label="Comment"
        placeholder="Write a comment. Type @ to mention someone."
      />
      <code class="text-caption text-fg-secondary">value: {{ valueJson() }}</code>
      <code class="text-caption text-fg-secondary">mentioned: {{ lastMentioned() || "none" }}</code>
    </div>
  `,
})
class MentionsInteractiveDemo {
  readonly suggestions = PEOPLE;
  readonly value = signal("");
  readonly lastMentioned = signal("");
  valueJson(): string {
    return JSON.stringify(this.value());
  }
}

const meta: Meta<FastMentionsInputComponent> = {
  title: "Patterns/MentionsInput",
  component: FastMentionsInputComponent,
  decorators: [moduleMetadata({ imports: [FastMentionsInputComponent] })],
  args: {
    value: "",
    suggestions: PEOPLE,
    trigger: "@",
    maxSuggestions: 6,
    rows: 4,
    size: "medium",
    disabled: false,
    invalid: false,
    required: false,
    ariaLabel: "Comment",
    placeholder: "Write a comment. Type @ to mention someone.",
  },
  argTypes: {
    size: { control: "select", options: ["small", "medium", "large"] },
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <div class="flex max-w-110 flex-col gap-3 pb-48">
        <fast-mentions-input
          [(value)]="value"
          [suggestions]="suggestions"
          [trigger]="trigger"
          [maxSuggestions]="maxSuggestions"
          [placeholder]="placeholder"
          [rows]="rows"
          [size]="size"
          [disabled]="disabled"
          [invalid]="invalid"
          [required]="required"
          [aria-label]="ariaLabelText"
        />
        <code class="text-caption text-fg-secondary">value: {{ value }}</code>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastMentionsInputComponent>;

/** Caret-aware textarea that opens a portaled suggestion listbox whenever `@` starts a mention token. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = canvas.getByRole("textbox", { name: "Comment" });
    await expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    await expect(box).toHaveAttribute("aria-autocomplete", "list");
  },
};

/** Custom trigger character (`#`) for referencing channels or topics instead of people. */
export const CustomTrigger: Story = {
  args: {
    trigger: "#",
    suggestions: CHANNELS,
    value: "Tracked in #design-systems ",
    placeholder: "Type # to reference a channel...",
    ariaLabel: "Channel note",
  },
};

/** Invalid state sets `aria-invalid="true"` and applies error border styling. */
export const Invalid: Story = {
  args: { invalid: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("textbox", { name: "Comment" })).toHaveAttribute("aria-invalid", "true");
  },
};

/** Disabled textarea prevents typing and suppresses the mention popover. */
export const Disabled: Story = {
  args: { disabled: true, value: "Thanks @Jane Doe" },
};

/** Tab focuses the textarea; once `@` opens suggestions, ArrowUp/ArrowDown navigate, Enter/Tab insert, and Escape dismisses. */
export const Keyboard: Story = {
  ...keyboardFocus("textarea"),
};

/** Typing `@` filters suggestions; ArrowDown + Enter inserts the chosen mention and emits `mentioned`. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [MentionsInteractiveDemo] })],
  render: () => ({ template: `<sb-mentions-interactive-demo />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = canvas.getByRole("textbox", { name: "Comment" });
    await userEvent.type(box, "Ask @ja");
    const listbox = await screen.findByRole("listbox");
    await expect(listbox).toBeVisible();
    await expect(box).toHaveAttribute("aria-activedescendant");

    const options = within(listbox).getAllByRole("option");
    await expect(options).toHaveLength(2);
    await expect(options[0]).toHaveAttribute("aria-selected", "true");

    await userEvent.keyboard("{ArrowDown}");
    await expect(within(listbox).getByRole("option", { name: /Jack Ryan/ })).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{Enter}");

    await expect(canvas.getByText('value: "Ask @Jack Ryan "')).toBeVisible();
    await expect(canvas.getByText("mentioned: jack")).toBeVisible();
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());

    await userEvent.keyboard("to look");
    await expect(canvas.getByText('value: "Ask @Jack Ryan to look"')).toBeVisible();
  },
};

/** Pointer click inserts a mention, Escape dismisses the popup, and email addresses never trigger suggestions. */
export const PointerAndEscapeInteractions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [MentionsInteractiveDemo] })],
  render: () => ({ template: `<sb-mentions-interactive-demo />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = canvas.getByRole("textbox", { name: "Comment" });
    await userEvent.type(box, "@mar");
    const option = await screen.findByRole("option", { name: /Maria Lopez/ });
    await userEvent.click(option);
    await expect(canvas.getByText('value: "@Maria Lopez "')).toBeVisible();

    await userEvent.clear(box);
    await userEvent.type(box, "@j");
    await expect(await screen.findByRole("listbox")).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());

    await userEvent.clear(box);
    await userEvent.type(box, "mail me@ja");
    await expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  },
};

/** Blurring the textarea closes the popup; focusing back onto the mention reopens it and clicking keeps focus in the textarea. */
export const BlurInteractions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [MentionsInteractiveDemo] })],
  render: () => ({ template: `<sb-mentions-interactive-demo />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = canvas.getByRole("textbox", { name: "Comment" });
    await userEvent.type(box, "Ask @ja");
    await expect(await screen.findByRole("listbox", { name: "Comment" })).toBeVisible();

    await userEvent.click(canvas.getByText(/^value:/));
    await expect(box).not.toHaveFocus();
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
    await expect(box).not.toHaveAttribute("aria-activedescendant");

    await userEvent.click(box);
    await userEvent.keyboard("{End}");
    await expect(await screen.findByRole("listbox")).toBeVisible();
    await userEvent.click(screen.getByRole("option", { name: /Jack Ryan/ }));
    await expect(canvas.getByText('value: "Ask @Jack Ryan "')).toBeVisible();
    await waitFor(() => expect(box).toHaveFocus());
  },
};

/** Dismissing with Escape suppresses only that mention token; deleting and starting a new `@` reopens suggestions. */
export const EscapeThenNewMentionInteractions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [MentionsInteractiveDemo] })],
  render: () => ({ template: `<sb-mentions-interactive-demo />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = canvas.getByRole("textbox", { name: "Comment" });
    await userEvent.type(box, "@j");
    await expect(await screen.findByRole("listbox")).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());

    await userEvent.keyboard("a");
    await expect(screen.queryByRole("listbox")).not.toBeInTheDocument();

    await userEvent.keyboard("{Backspace}{Backspace}{Backspace}@j");
    await expect(await screen.findByRole("listbox")).toBeVisible();
  },
};
