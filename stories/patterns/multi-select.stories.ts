import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { FastMultiSelectComponent, type ComboboxOption, type MultiSelectLabels } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

const TEAMS: readonly ComboboxOption[] = [
  { value: "design", label: "Design" },
  { value: "engineering", label: "Engineering" },
  { value: "marketing", label: "Marketing" },
  { value: "support", label: "Support" },
  { value: "finance", label: "Finance", disabled: true },
];

const TEAM_LABELS: MultiSelectLabels = {
  empty: "No team matches",
  removeItem: (label: string) => `Remove ${label}`,
};

@Component({
  selector: "sb-multi-select-interactive-demo",
  imports: [FastMultiSelectComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-90 flex-col gap-3 pb-64">
      <fast-multi-select
        [options]="options"
        [value]="value()"
        (valueChange)="value.set($event)"
        aria-label="Teams"
        placeholder="Choose teams"
        [labels]="labels"
      />
      <code class="text-caption text-fg-secondary">value: {{ valueJson() }}</code>
    </div>
  `,
})
class MultiSelectInteractiveDemo {
  readonly options = TEAMS;
  readonly labels = TEAM_LABELS;
  readonly value = signal<string[]>([]);
  valueJson(): string {
    return JSON.stringify(this.value());
  }
}

const meta: Meta<FastMultiSelectComponent> = {
  title: "Patterns/MultiSelect",
  component: FastMultiSelectComponent,
  decorators: [moduleMetadata({ imports: [FastMultiSelectComponent] })],
  args: {
    options: TEAMS,
    value: [],
    placeholder: "Choose teams",
    ariaLabel: "Teams",
    labels: TEAM_LABELS,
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
      <div class="flex max-w-90 flex-col gap-3 pb-64">
        <fast-multi-select
          [(value)]="value"
          [options]="options"
          [placeholder]="placeholder"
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
type Story = StoryObj<FastMultiSelectComponent>;

/** Filterable multi-value dropdown displaying selected items as removable chips inside the field box. */
export const Playground: Story = {};

/** The field box wraps onto multiple lines gracefully as chips accumulate. */
export const Chosen: Story = {
  args: { value: ["design", "engineering", "marketing", "support"] },
};

/** Small field size for compact filter bars and dense forms. */
export const Small: Story = {
  args: { size: "small", value: ["design"] },
};

/** Invalid state sets `aria-invalid="true"` on the combobox and highlights the border. */
export const Invalid: Story = {
  args: { invalid: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("combobox", { name: "Teams" })).toHaveAttribute("aria-invalid", "true");
  },
};

/** Disabled multi-select locks both chip removal buttons and the filter input. */
export const Disabled: Story = {
  args: { disabled: true, value: ["design"] },
};

/** Tab focuses the combobox; typing filters options, ArrowUp/ArrowDown + Enter toggle choices, Backspace removes the last chip. */
export const Keyboard: Story = {
  ...keyboardFocus("input"),
};

/** Selecting multiple options, removing a chip by button, filtering to empty state, and dismissing with Escape. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [MultiSelectInteractiveDemo] })],
  render: () => ({ template: `<sb-multi-select-interactive-demo />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("combobox", { name: "Teams" });
    await userEvent.click(input);
    const list = await screen.findByRole("listbox");

    await userEvent.click(within(list).getByRole("option", { name: "Design" }));
    await userEvent.click(within(list).getByRole("option", { name: "Support" }));
    await expect(canvas.getByText('value: ["design","support"]')).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Remove Design" })).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "Remove Design" }));
    await expect(canvas.getByText('value: ["support"]')).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Remove Design" })).not.toBeInTheDocument();

    await userEvent.type(input, "zzz");
    await expect(await screen.findByText("No team matches")).toBeVisible();
    await userEvent.clear(input);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
  },
};

/** Chips and bound values preserve selection order rather than sorting by option list order. */
export const OrderInteractions: Story = {
  tags: ["!autodocs"],
  decorators: [moduleMetadata({ imports: [MultiSelectInteractiveDemo] })],
  render: () => ({ template: `<sb-multi-select-interactive-demo />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("combobox", { name: "Teams" }));
    const list = await screen.findByRole("listbox");
    await userEvent.click(within(list).getByRole("option", { name: "Support" }));
    await userEvent.click(within(list).getByRole("option", { name: "Design" }));
    await expect(canvas.getByText('value: ["support","design"]')).toBeVisible();
    const removes = canvas
      .getAllByRole("button", { name: /^Remove / })
      .map((button) => button.getAttribute("aria-label"));
    await expect(removes).toEqual(["Remove Support", "Remove Design"]);
  },
};
