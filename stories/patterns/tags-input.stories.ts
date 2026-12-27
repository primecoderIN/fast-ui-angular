import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, within } from "storybook/test";
import { FastTagsInputComponent, type TagsInputLabels } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

const TAG_LABELS: TagsInputLabels = {
  removeTag: (tag: string) => `Remove ${tag}`,
};

const isEmailTag = (tag: string) => /^[^@\s]+@[^@\s]+$/.test(tag);

@Component({
  selector: "sb-tags-input-interactive-demo",
  imports: [FastTagsInputComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-90 flex-col gap-3">
      <fast-tags-input
        [value]="value()"
        (valueChange)="value.set($event)"
        aria-label="Keywords"
        placeholder="Type a keyword and press Enter"
        [labels]="labels"
      />
      <code class="text-caption text-fg-secondary">value: {{ valueJson() }}</code>
    </div>
  `,
})
class TagsInputInteractiveDemo {
  readonly labels = TAG_LABELS;
  readonly value = signal<string[]>([]);
  valueJson(): string {
    return JSON.stringify(this.value());
  }
}

@Component({
  selector: "sb-tags-input-validated-demo",
  imports: [FastTagsInputComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-90 flex-col gap-3">
      <fast-tags-input
        [value]="value()"
        (valueChange)="value.set($event)"
        aria-label="Keywords"
        placeholder="Type an email address"
        [isValidTag]="validate"
        [labels]="labels"
      />
      <code class="text-caption text-fg-secondary">value: {{ valueJson() }}</code>
    </div>
  `,
})
class TagsInputValidatedDemo {
  readonly labels = TAG_LABELS;
  readonly validate = isEmailTag;
  readonly value = signal<string[]>([]);
  valueJson(): string {
    return JSON.stringify(this.value());
  }
}

const meta: Meta<FastTagsInputComponent> = {
  title: "Patterns/TagsInput",
  component: FastTagsInputComponent,
  decorators: [moduleMetadata({ imports: [FastTagsInputComponent] })],
  args: {
    value: [],
    placeholder: "Type a keyword and press Enter",
    ariaLabel: "Keywords",
    labels: TAG_LABELS,
    allowDuplicates: false,
    separators: [","],
    size: "medium",
    disabled: false,
    invalid: false,
    required: false,
  },
  argTypes: {
    size: { control: "select", options: ["small", "medium", "large"] },
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <div class="flex max-w-90 flex-col gap-3">
        <fast-tags-input
          [(value)]="value"
          [placeholder]="placeholder"
          [maxTags]="maxTags"
          [allowDuplicates]="allowDuplicates"
          [separators]="separators"
          [isValidTag]="isValidTag"
          [labels]="labels"
          [size]="size"
          [disabled]="disabled"
          [invalid]="invalid"
          [required]="required"
          [aria-label]="ariaLabelText"
        />
        <code class="text-caption text-fg-secondary">value: {{ value.join(", ") || "(none)" }}</code>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastTagsInputComponent>;

/** Free-form tag entry field committing on Enter, separator keys, paste, or blur. */
export const Playground: Story = {};

/** Pre-populated tags rendered as removable chips. */
export const WithTags: Story = {
  args: { value: ["design", "tokens", "accessibility"] },
};

/** `isValidTag` filters out entries that do not pass the predicate before adding them. */
export const Validated: Story = {
  args: {
    placeholder: "Type an email address",
    isValidTag: isEmailTag,
  },
};

/** `maxTags` caps the total number of tags accepted into the field. */
export const Limited: Story = {
  args: { maxTags: 3, value: ["one", "two"] },
};

/** Invalid state sets `aria-invalid="true"` and renders the error border token. */
export const Invalid: Story = {
  args: { invalid: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("textbox", { name: "Keywords" })).toHaveAttribute("aria-invalid", "true");
  },
};

/** Disabled state prevents adding or removing tags. */
export const Disabled: Story = {
  args: { disabled: true, value: ["design"] },
};

/** Tab focuses the input; Enter or `,` commits a tag, and Backspace on an empty draft removes the last chip. */
export const Keyboard: Story = {
  ...keyboardFocus("input"),
};

/** Enter and comma commit tags, duplicates are ignored, Backspace and chip buttons remove tags, and blur commits pending text. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [TagsInputInteractiveDemo] })],
  render: () => ({ template: `<sb-tags-input-interactive-demo />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("textbox", { name: "Keywords" });
    await userEvent.type(input, "alpha{Enter}beta,");
    await expect(canvas.getByText('value: ["alpha","beta"]')).toBeVisible();
    await expect(input).toHaveValue("");

    await userEvent.type(input, "alpha,gamma{Enter}");
    await expect(canvas.getByText('value: ["alpha","beta","gamma"]')).toBeVisible();

    await userEvent.keyboard("{Backspace}");
    await expect(canvas.getByText('value: ["alpha","beta"]')).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "Remove alpha" }));
    await expect(canvas.getByText('value: ["beta"]')).toBeVisible();

    await userEvent.type(input, "delta");
    await userEvent.tab();
    await expect(canvas.getByText('value: ["beta","delta"]')).toBeVisible();
  },
};

/** Pasting separator-delimited text splits and commits every trimmed tag in one step. */
export const PasteInteractions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [TagsInputInteractiveDemo] })],
  render: () => ({ template: `<sb-tags-input-interactive-demo />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("textbox", { name: "Keywords" }));
    await userEvent.paste("red, green ,blue");
    await expect(canvas.getByText('value: ["red","green","blue"]')).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: "Keywords" })).toHaveValue("");
  },
};

/** Entries rejected by `isValidTag` are not added while valid entries commit normally. */
export const ValidationInteractions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [TagsInputValidatedDemo] })],
  render: () => ({ template: `<sb-tags-input-validated-demo />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("textbox", { name: "Keywords" });
    await userEvent.type(input, "not-an-email{Enter}");
    await expect(canvas.getByText("value: []")).toBeVisible();

    await userEvent.type(input, "jane@example.com{Enter}");
    await expect(canvas.getByText('value: ["jane@example.com"]')).toBeVisible();
  },
};

/** Enter fired during IME composition (`isComposing: true`) does not prematurely split or commit the draft. */
export const CompositionInteractions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [TagsInputInteractiveDemo] })],
  render: () => ({ template: `<sb-tags-input-interactive-demo />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("textbox", { name: "Keywords" });
    await userEvent.type(input, "東京");
    input.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", isComposing: true, bubbles: true, cancelable: true }),
    );
    await expect(canvas.getByText("value: []")).toBeVisible();
    await expect(input).toHaveValue("東京");

    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText('value: ["東京"]')).toBeVisible();
    await expect(input).toHaveValue("");
  },
};
