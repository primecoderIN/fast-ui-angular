import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { FastTreeSelectComponent, type TreeSelectOption } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

const ORGANIZATIONS: readonly TreeSelectOption[] = [
  {
    value: "acme",
    label: "Acme Inc",
    children: [
      { value: "acme-north", label: "Acme North" },
      { value: "acme-south", label: "Acme South" },
    ],
  },
  {
    value: "globex",
    label: "Globex",
    children: [{ value: "globex-labs", label: "Globex Labs" }],
  },
  { value: "initech", label: "Initech" },
  { value: "archived", label: "Archived Division", disabled: true },
];

@Component({
  selector: "sb-tree-select-interactive-demo",
  imports: [FastTreeSelectComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-90 flex-col gap-3 pb-70">
      <fast-tree-select
        [options]="options"
        [value]="value()"
        (valueChange)="value.set($event)"
        aria-label="Organization"
        placeholder="Choose an organization"
        emptyText="No organization matches"
      />
      <code class="text-caption text-fg-secondary">value: {{ value() || "(none)" }}</code>
    </div>
  `,
})
class TreeSelectInteractiveDemo {
  readonly options = ORGANIZATIONS;
  readonly value = signal("initech");
}

const meta: Meta<FastTreeSelectComponent> = {
  title: "Patterns/TreeSelect",
  component: FastTreeSelectComponent,
  decorators: [moduleMetadata({ imports: [FastTreeSelectComponent] })],
  args: {
    options: ORGANIZATIONS,
    value: "",
    placeholder: "Choose an organization",
    emptyText: "No organization matches",
    ariaLabel: "Organization",
    size: "medium",
    invalid: false,
    disabled: false,
  },
  argTypes: {
    size: { control: "select", options: ["small", "medium", "large"] },
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <div class="max-w-90 pb-70">
        <fast-tree-select
          [(value)]="value"
          [options]="options"
          [placeholder]="placeholder"
          [emptyText]="emptyText"
          [size]="size"
          [invalid]="invalid"
          [disabled]="disabled"
          [aria-label]="ariaLabelText"
        />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastTreeSelectComponent>;

/** Searchable hierarchical dropdown where branches expand on demand or automatically while filtering. */
export const Playground: Story = {};

/** A pre-selected child node renders its label inside the trigger button. */
export const WithValue: Story = {
  args: { value: "acme-north" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Organization: Acme North" })).toBeVisible();
  },
};

/** Small, medium, and large control heights matching standard select fields. */
export const Sizes: Story = {
  render: () => ({
    props: { options: ORGANIZATIONS },
    template: `
      <div class="flex max-w-90 flex-col gap-3">
        <fast-tree-select size="small" value="acme-north" [options]="options" aria-label="Small organization" />
        <fast-tree-select size="medium" value="acme-north" [options]="options" aria-label="Medium organization" />
        <fast-tree-select size="large" value="acme-north" [options]="options" aria-label="Large organization" />
      </div>
    `,
  }),
};

/** `disabled` dims the trigger button and prevents opening the tree popup. */
export const Disabled: Story = {
  args: { disabled: true, value: "globex" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Organization: Globex" });
    await expect(trigger).toBeDisabled();
  },
};

/** `invalid` highlights the trigger with the error border token via `data-invalid`. */
export const Invalid: Story = {
  args: { invalid: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: /^Organization/ })).toHaveAttribute("data-invalid", "");
  },
};

/** Tab focuses the trigger button; Enter/Space opens the tree dialog, typing filters branches, ArrowUp/ArrowDown + Enter choose, and Escape restores focus. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** Opening the popup, filtering by a child name keeps its parent branch visible, and choosing updates the trigger label. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [TreeSelectInteractiveDemo] })],
  render: () => ({ template: `<sb-tree-select-interactive-demo />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Organization: Initech" });
    await userEvent.click(trigger);

    const dialog = await screen.findByRole("dialog", { name: "Organization" });
    const search = within(dialog).getByRole("textbox", { name: "Filter Organization" });
    await userEvent.type(search, "north");

    const listbox = within(dialog).getByRole("listbox", { name: "Organization" });
    const options = within(listbox).getAllByRole("option");
    await expect(options).toHaveLength(2);
    await expect(within(listbox).getByRole("option", { name: "Acme Inc" })).toBeVisible();
    await userEvent.click(within(listbox).getByRole("option", { name: "Acme North" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(canvas.getByText("value: acme-north")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Organization: Acme North" })).toBeVisible();
  },
};

/** Expanding a branch manually, checking empty-state filtering, and dismissing with Escape restores focus to the trigger. */
export const FilterAndExpandInteractions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [TreeSelectInteractiveDemo] })],
  render: () => ({ template: `<sb-tree-select-interactive-demo />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Organization: Initech" });
    await userEvent.click(trigger);

    const dialog = await screen.findByRole("dialog", { name: "Organization" });
    await userEvent.click(within(dialog).getByRole("button", { name: "Expand Globex" }));
    await expect(within(dialog).getByRole("option", { name: "Globex Labs" })).toBeVisible();

    const search = within(dialog).getByRole("textbox", { name: "Filter Organization" });
    await userEvent.type(search, "zzz");
    await expect(within(dialog).getByText("No organization matches")).toBeVisible();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
    await expect(canvas.getByText("value: initech")).toBeVisible();
  },
};
