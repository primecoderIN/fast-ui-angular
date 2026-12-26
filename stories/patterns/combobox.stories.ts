import { ChangeDetectionStrategy, Component, input, linkedSignal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { FastComboboxComponent, type ComboboxOption, type FieldSize } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";
import { findOpenPopup } from "../popup";

const FRUIT: readonly ComboboxOption[] = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "grape", label: "Grape" },
  { value: "grapefruit", label: "Grapefruit" },
  { value: "mango", label: "Mango", disabled: true },
  { value: "pear", label: "Pear" },
];

@Component({
  selector: "sb-combobox-host",
  imports: [FastComboboxComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-90 flex-col gap-3 pb-70">
      <fast-combobox
        [(value)]="value"
        [options]="options()"
        [placeholder]="placeholder()"
        [emptyText]="emptyText()"
        [resultsLabel]="resultsLabel()"
        [size]="size()"
        [disabled]="disabled()"
        [invalid]="invalid()"
        aria-label="Fruit"
      />
      <code class="text-caption text-fg-secondary">value: "{{ value() }}"</code>
    </div>
  `,
})
class ComboboxStoryHostComponent {
  readonly initialValue = input<string>("");
  readonly options = input<readonly ComboboxOption[]>(FRUIT);
  readonly placeholder = input<string>("Choose a fruit");
  readonly emptyText = input<string>("No fruit matches");
  readonly resultsLabel = input<((count: number) => string) | undefined>(undefined);
  readonly size = input<FieldSize>("medium");
  readonly disabled = input<boolean>(false);
  readonly invalid = input<boolean>(false);

  protected readonly value = linkedSignal(() => this.initialValue());
}

const meta: Meta<FastComboboxComponent> = {
  title: "Patterns/Combobox",
  component: FastComboboxComponent,
  decorators: [moduleMetadata({ imports: [FastComboboxComponent, ComboboxStoryHostComponent] })],
  args: {
    options: FRUIT,
    value: "",
    placeholder: "Choose a fruit",
    emptyText: "No fruit matches",
    size: "medium",
    disabled: false,
    invalid: false,
  },
  argTypes: {
    size: { control: "select", options: ["small", "medium", "large"] },
    resultsLabel: { control: false },
  },
  render: (args) => ({
    props: args,
    template: `
      <sb-combobox-host
        [initialValue]="value"
        [options]="options"
        [placeholder]="placeholder"
        [emptyText]="emptyText"
        [resultsLabel]="resultsLabel"
        [size]="size"
        [disabled]="disabled"
        [invalid]="invalid"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastComboboxComponent>;

/** `value` stores the selected option's key while the input shows its label; empty value renders the placeholder. */
export const Playground: Story = {};

/** Pre-selected option displayed immediately in the input with a checkmark indicator in the popup. */
export const Chosen: Story = {
  args: { value: "pear" },
};

/** Small, medium, and large control heights aligned with all other form inputs. */
export const Sizes: Story = {
  render: () => ({
    props: { fruit: FRUIT },
    template: `
      <div class="flex max-w-90 flex-col gap-3 pb-60">
        <fast-combobox size="small" [options]="fruit" placeholder="Small" aria-label="Small fruit" />
        <fast-combobox size="medium" [options]="fruit" placeholder="Medium" aria-label="Medium fruit" />
        <fast-combobox size="large" [options]="fruit" placeholder="Large" aria-label="Large fruit" />
      </div>
    `,
  }),
};

/** Marks the combobox invalid (`aria-invalid="true"`) with error border styling. */
export const Invalid: Story = {
  args: { invalid: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("combobox", { name: "Fruit" })).toHaveAttribute("aria-invalid", "true");
  },
};

/** Disabled state prevents typing and suppresses the listbox overlay. */
export const Disabled: Story = {
  args: { disabled: true, value: "banana" },
};

/** Tab focuses the input; typing filters options, ArrowDown/Up/Home/End move focus highlight, Enter picks, and Escape closes. */
export const Keyboard: Story = {
  ...keyboardFocus("input"),
};

/** Typing filters options live, disabled options stay blocked, selecting updates value and closes, and zero matches show `emptyText`. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("combobox", { name: "Fruit" });
    await userEvent.click(input);
    const list = await findOpenPopup("listbox");
    await expect(within(list).getAllByRole("option")).toHaveLength(6);
    await expect(within(list).getByRole("option", { name: "Mango" })).toHaveAttribute("aria-disabled", "true");

    await userEvent.type(input, "gra");
    await waitFor(() => expect(within(list).getAllByRole("option")).toHaveLength(2));
    await userEvent.click(within(list).getByRole("option", { name: "Grapefruit" }));
    await expect(input).toHaveValue("Grapefruit");
    await expect(canvas.getByText('value: "grapefruit"')).toBeVisible();
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());

    await userEvent.clear(input);
    await userEvent.type(input, "zzz");
    await expect(await screen.findByText("No fruit matches")).toBeVisible();
  },
};

/** `resultsLabel` announces the live filtered option count in a polite `role="status"` region for screen readers. */
export const ResultCountInteractions: Story = {
  tags: ["!autodocs"],
  args: { resultsLabel: (count: number) => `${String(count)} fruits` },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("combobox", { name: "Fruit" });
    await userEvent.click(input);
    await findOpenPopup("listbox");
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("6 fruits"));
    await userEvent.type(input, "gra");
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("2 fruits"));
  },
};
