import { ChangeDetectionStrategy, Component, input, linkedSignal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import {
  FastCascaderComponent,
  type CascaderLabels,
  type CascaderOption,
  type FieldSize,
} from "@primecoderin/fast-ui-angular";
import { keyboardFocus, readingKeys } from "../keyboard";
import { findOpenPopup } from "../popup";

const OPTIONS: readonly CascaderOption[] = [
  {
    value: "europe",
    label: "Europe",
    children: [
      {
        value: "germany",
        label: "Germany",
        children: [
          { value: "berlin", label: "Berlin" },
          { value: "munich", label: "Munich" },
        ],
      },
      { value: "france", label: "France", children: [{ value: "paris", label: "Paris" }] },
    ],
  },
  {
    value: "asia",
    label: "Asia",
    children: [{ value: "japan", label: "Japan", children: [{ value: "tokyo", label: "Tokyo" }] }],
  },
  { value: "antarctica", label: "Antarctica", disabled: true },
];

const LABELS: CascaderLabels = {
  empty: "No options",
  choose: "Choose a location",
  column: (level: number) => `Level ${String(level)}`,
};

@Component({
  selector: "sb-cascader-host",
  imports: [FastCascaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-90 flex-col gap-3 pb-80">
      <fast-cascader
        [(value)]="value"
        [options]="options()"
        [placeholder]="placeholder()"
        [labels]="labels"
        [size]="size()"
        [disabled]="disabled()"
        [invalid]="invalid()"
        aria-label="Location"
      />
      <code class="text-caption text-fg-secondary">value: {{ formattedValue() }}</code>
    </div>
  `,
})
class CascaderStoryHostComponent {
  readonly initialValue = input<string[]>([]);
  readonly options = input<readonly CascaderOption[]>(OPTIONS);
  readonly placeholder = input<string>("Choose a location");
  readonly size = input<FieldSize>("medium");
  readonly disabled = input<boolean>(false);
  readonly invalid = input<boolean>(false);

  protected readonly labels = LABELS;
  protected readonly value = linkedSignal<string[]>(() => [...this.initialValue()]);

  protected formattedValue(): string {
    return JSON.stringify(this.value());
  }
}

const meta: Meta<FastCascaderComponent> = {
  title: "Patterns/Cascader",
  component: FastCascaderComponent,
  decorators: [moduleMetadata({ imports: [FastCascaderComponent, CascaderStoryHostComponent] })],
  args: {
    options: OPTIONS,
    value: [],
    placeholder: "Choose a location",
    size: "medium",
    disabled: false,
    invalid: false,
  },
  argTypes: {
    size: { control: "select", options: ["small", "medium", "large"] },
  },
  render: (args) => ({
    props: args,
    template: `
      <sb-cascader-host
        [initialValue]="value"
        [options]="options"
        [placeholder]="placeholder"
        [size]="size"
        [disabled]="disabled"
        [invalid]="invalid"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastCascaderComponent>;

/** Multi-column hierarchical picker opening sibling child columns as you drill down into a leaf path. */
export const Playground: Story = {};

/** Pre-populated cascader displaying the joined path in the trigger button's text and accessible name. */
export const Chosen: Story = {
  args: { value: ["europe", "germany", "berlin"] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Location: Europe / Germany / Berlin" })).toBeVisible();
  },
};

/** Small, medium, and large trigger sizes matching the rest of the form field system. */
export const Sizes: Story = {
  render: () => ({
    props: { options: OPTIONS, labels: LABELS },
    template: `
      <div class="flex max-w-90 flex-col gap-3 pb-70">
        <fast-cascader size="small" [options]="options" [labels]="labels" placeholder="Small" aria-label="Small location" />
        <fast-cascader size="medium" [options]="options" [labels]="labels" placeholder="Medium" aria-label="Medium location" />
        <fast-cascader size="large" [options]="options" [labels]="labels" placeholder="Large" aria-label="Large location" />
      </div>
    `,
  }),
};

/** Marks the cascader trigger invalid with error border styling. */
export const Invalid: Story = {
  args: { invalid: true },
};

/** Disables the cascader trigger so the column dialog cannot open. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Tab focuses the trigger; Enter or Space opens the columns and puts focus on the first enabled option. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** Each parent click opens its child column beside it; selecting a leaf commits the full path and closes the dialog. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Location: Choose a location" }));
    const panel = await findOpenPopup("dialog", { name: "Choose a location" });
    await expect(within(panel).getAllByRole("listbox")).toHaveLength(1);

    await userEvent.click(within(panel).getByRole("option", { name: "Europe" }));
    await expect(within(panel).getByRole("listbox", { name: "Level 2" })).toBeVisible();

    await userEvent.click(within(panel).getByRole("option", { name: "Germany" }));
    await expect(within(panel).getByRole("listbox", { name: "Level 3" })).toBeVisible();

    await userEvent.click(within(panel).getByRole("option", { name: "Berlin" }));
    await expect(canvas.getByText('value: ["europe","germany","berlin"]')).toBeVisible();
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(canvas.getByRole("button", { name: "Location: Europe / Germany / Berlin" })).toBeVisible();
  },
};

/** ArrowUp/Down navigate within a column (skipping disabled options), reading-order arrows drill in/out, and Enter commits a leaf. */
export const KeyboardInteractions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const { next, previous } = readingKeys();
    await userEvent.click(canvas.getByRole("button", { name: "Location: Choose a location" }));
    await findOpenPopup("dialog", { name: "Choose a location" });

    await waitFor(() => expect(screen.getByRole("option", { name: "Europe" })).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(screen.getByRole("option", { name: "Asia" })).toHaveFocus());
    // Disabled Antarctica is skipped when stepping down.
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(screen.getByRole("option", { name: "Europe" })).toHaveFocus());
    await userEvent.keyboard("{ArrowUp}");
    await waitFor(() => expect(screen.getByRole("option", { name: "Asia" })).toHaveFocus());

    await userEvent.keyboard(next);
    await waitFor(() => expect(screen.getByRole("option", { name: "Japan" })).toHaveFocus());
    await userEvent.keyboard(previous);
    await waitFor(() => expect(screen.getByRole("option", { name: "Asia" })).toHaveFocus());

    await userEvent.keyboard(next);
    await waitFor(() => expect(screen.getByRole("option", { name: "Japan" })).toHaveFocus());
    await userEvent.keyboard(next);
    await waitFor(() => expect(screen.getByRole("option", { name: "Tokyo" })).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText('value: ["asia","japan","tokyo"]')).toBeVisible();
  },
};
