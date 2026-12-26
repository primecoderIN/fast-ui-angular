import { ChangeDetectionStrategy, Component, input, linkedSignal, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { FastEditableTextComponent } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

@Component({
  selector: "sb-editable-text-host",
  imports: [FastEditableTextComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="max-w-115">
      <fast-editable-text
        [(value)]="value"
        [placeholder]="placeholder()"
        [editLabel]="editLabel()"
        [size]="size()"
        [multiline]="multiline()"
        [disabled]="disabled()"
      />
    </div>
  `,
})
class EditableTextStoryHostComponent {
  readonly initialValue = input<string>("Quarterly Operations Review");
  readonly placeholder = input<string>("Untitled document");
  readonly editLabel = input<string>("Edit document title");
  readonly size = input<"small" | "medium" | "large">("medium");
  readonly multiline = input<boolean>(false);
  readonly disabled = input<boolean>(false);

  protected readonly value = linkedSignal(() => this.initialValue());
}

@Component({
  selector: "sb-editable-text-interactions",
  imports: [FastEditableTextComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-115 flex-col items-start gap-3">
      <fast-editable-text [(value)]="title" editLabel="Edit project title" />
      <button type="button" class="text-caption text-fg-secondary">Outside target</button>
    </div>
  `,
})
class EditableTextInteractionsHostComponent {
  protected readonly title = signal("Initial title");
}

const meta: Meta<FastEditableTextComponent> = {
  title: "Patterns/EditableText",
  component: FastEditableTextComponent,
  decorators: [
    moduleMetadata({
      imports: [FastEditableTextComponent, EditableTextStoryHostComponent, EditableTextInteractionsHostComponent],
    }),
  ],
  args: {
    value: "Quarterly Operations Review",
    editLabel: "Edit document title",
    placeholder: "Untitled document",
    size: "medium",
    multiline: false,
    disabled: false,
  },
  argTypes: {
    size: { control: "select", options: ["small", "medium", "large"] },
  },
  render: (args) => ({
    props: args,
    template: `
      <sb-editable-text-host
        [initialValue]="value"
        [editLabel]="editLabel"
        [placeholder]="placeholder"
        [size]="size"
        [multiline]="multiline"
        [disabled]="disabled"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastEditableTextComponent>;

/** Click or press Enter to edit in place; Enter or blur commits, Escape discards and restores focus. */
export const Playground: Story = {};

/** Large display scale (`size="large"`) suited for inline-editable page or workspace headings. */
export const LargeHeading: Story = {
  args: { size: "large", value: "Acme Production Workspace" },
};

/** Small, medium, and large typography scales adapting both the display button and inline editor. */
export const Sizes: Story = {
  render: () => ({
    props: { sm: "Small inline label", md: "Medium editable heading", lg: "Large page title" },
    template: `
      <div class="flex max-w-115 flex-col items-start gap-3">
        <fast-editable-text size="small" [(value)]="sm" editLabel="Edit small text" />
        <fast-editable-text size="medium" [(value)]="md" editLabel="Edit medium text" />
        <fast-editable-text size="large" [(value)]="lg" editLabel="Edit large title" />
      </div>
    `,
  }),
};

/** Multiline mode switches to a `<textarea>`; Ctrl/Cmd+Enter or blur commits while Escape cancels. */
export const Multiline: Story = {
  args: {
    multiline: true,
    value: "First quarter budget targets.\nIncludes cloud infrastructure and hiring.",
    editLabel: "Edit summary notes",
  },
};

/** Disabled text cannot enter edit mode and hides the hover pencil affordance. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Tab focuses the inline trigger button; Enter or Space opens the editor input with text selected. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** Verifies click-to-edit, Enter commit with focus restore, Escape cancellation, blur commit, and empty-value guard. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: () => ({
    template: `<sb-editable-text-interactions />`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const trigger = canvas.getByRole("button", { name: "Initial title — Edit project title" });
    await userEvent.click(trigger);
    const input = canvas.getByRole("textbox", { name: "Edit project title" });
    await waitFor(() => expect(input).toHaveFocus());
    await userEvent.clear(input);
    await userEvent.type(input, "Renamed title{Enter}");
    const updatedTrigger = canvas.getByRole("button", { name: "Renamed title — Edit project title" });
    await waitFor(() => expect(updatedTrigger).toHaveFocus());

    await userEvent.click(updatedTrigger);
    const secondInput = canvas.getByRole("textbox", { name: "Edit project title" });
    await waitFor(() => expect(secondInput).toHaveFocus());
    await userEvent.clear(secondInput);
    await userEvent.type(secondInput, "Discarded{Escape}");
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Renamed title — Edit project title" })).toHaveFocus(),
    );

    await userEvent.click(canvas.getByRole("button", { name: "Renamed title — Edit project title" }));
    const thirdInput = canvas.getByRole("textbox", { name: "Edit project title" });
    await waitFor(() => expect(thirdInput).toHaveFocus());
    await userEvent.clear(thirdInput);
    await userEvent.type(thirdInput, "Committed on blur");
    await userEvent.click(canvas.getByRole("button", { name: "Outside target" }));
    await expect(canvas.getByRole("button", { name: "Committed on blur — Edit project title" })).toBeVisible();

    // Empty submission reverts to the previous value when allowEmpty is false.
    await userEvent.click(canvas.getByRole("button", { name: "Committed on blur — Edit project title" }));
    const fourthInput = canvas.getByRole("textbox", { name: "Edit project title" });
    await waitFor(() => expect(fourthInput).toHaveFocus());
    await userEvent.clear(fourthInput);
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByRole("button", { name: "Committed on blur — Edit project title" })).toBeVisible();
  },
};
