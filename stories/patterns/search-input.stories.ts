import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { FastSearchInputComponent } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

@Component({
  selector: "sb-search-input-interactive-demo",
  imports: [FastSearchInputComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-90 flex-col gap-2">
      <fast-search-input
        placeholder="Search projects"
        aria-label="Search projects"
        clearLabel="Clear search"
        [value]="value()"
        (valueChange)="value.set($event)"
        (submitted)="lastSubmitted.set($event)"
      />
      <code class="text-caption text-fg-secondary">value: {{ value() || "(empty)" }}</code>
      <code class="text-caption text-fg-secondary">submitted: {{ lastSubmitted() || "(none)" }}</code>
    </div>
  `,
})
class SearchInputInteractiveDemo {
  readonly value = signal("");
  readonly lastSubmitted = signal("");
}

@Component({
  selector: "sb-search-input-prefilled-demo",
  imports: [FastSearchInputComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-90 flex-col gap-2">
      <fast-search-input
        placeholder="Search projects"
        aria-label="Search projects"
        clearLabel="Clear search"
        [value]="value()"
        (valueChange)="value.set($event)"
      />
      <code class="text-caption text-fg-secondary">value: {{ value() || "(empty)" }}</code>
    </div>
  `,
})
class SearchInputPrefilledDemo {
  readonly value = signal("invoice");
}

const meta: Meta<FastSearchInputComponent> = {
  title: "Patterns/SearchInput",
  component: FastSearchInputComponent,
  decorators: [moduleMetadata({ imports: [FastSearchInputComponent] })],
  args: {
    value: "",
    placeholder: "Search projects",
    clearLabel: "Clear search",
    size: "medium",
    disabled: false,
    ariaLabel: "Search projects",
  },
  argTypes: {
    size: { control: "select", options: ["small", "medium", "large"] },
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <div class="max-w-90">
        <fast-search-input
          [(value)]="value"
          [placeholder]="placeholder"
          [clearLabel]="clearLabel"
          [size]="size"
          [disabled]="disabled"
          [aria-label]="ariaLabelText"
        />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastSearchInputComponent>;

/** The standard field box with a leading magnifier icon and a focus-restoring clear button once text is entered. */
export const Playground: Story = {};

/** Pre-populated query showing the trailing clear button. */
export const WithText: Story = {
  args: { value: "invoice" },
};

/** Small, medium, and large heights matching the rest of the input family. */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div class="flex max-w-90 flex-col gap-3">
        <fast-search-input size="small" value="small query" placeholder="Search" aria-label="Small search" />
        <fast-search-input size="medium" value="medium query" placeholder="Search" aria-label="Medium search" />
        <fast-search-input size="large" value="large query" placeholder="Search" aria-label="Large search" />
      </div>
    `,
  }),
};

/** Disabled search input hides the clear control and blocks editing. */
export const Disabled: Story = {
  args: { value: "invoice", disabled: true },
};

/** Tab moves to the input and, once there is text, on to the clear button; Enter or Space empties the input and restores focus. */
export const Keyboard: Story = {
  ...keyboardFocus("input"),
};

/** The clear button works from the keyboard: Tab reaches it, Enter empties the input, and focus returns to the search box. */
export const KeyboardInteractions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [SearchInputPrefilledDemo] })],
  render: () => ({ template: `<sb-search-input-prefilled-demo />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("searchbox", { name: "Search projects" });
    input.focus();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Clear search" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(input).toHaveValue("");
    await expect(canvas.getByText("value: (empty)")).toBeVisible();
    await waitFor(() => expect(input).toHaveFocus());
  },
};

/** Typing updates the value, Enter emits `submitted`, and clicking the clear button resets the value and restores focus. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [SearchInputInteractiveDemo] })],
  render: () => ({ template: `<sb-search-input-interactive-demo />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("searchbox", { name: "Search projects" });
    await expect(canvas.queryByRole("button", { name: "Clear search" })).not.toBeInTheDocument();

    await userEvent.type(input, "web{Enter}");
    await expect(canvas.getByText("value: web")).toBeVisible();
    await expect(canvas.getByText("submitted: web")).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "Clear search" }));
    await expect(input).toHaveValue("");
    await expect(canvas.getByText("value: (empty)")).toBeVisible();
    await waitFor(() => expect(input).toHaveFocus());
    await expect(canvas.queryByRole("button", { name: "Clear search" })).not.toBeInTheDocument();
  },
};
