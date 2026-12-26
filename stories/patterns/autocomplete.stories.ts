import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { FastAutocompleteComponent } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";
import { findOpenPopup } from "../popup";

const CITIES = ["Amsterdam", "Athens", "Berlin", "Brussels", "Budapest", "Copenhagen", "Dublin", "Lisbon", "London"];

const meta: Meta<FastAutocompleteComponent> = {
  title: "Patterns/Autocomplete",
  component: FastAutocompleteComponent,
  decorators: [moduleMetadata({ imports: [FastAutocompleteComponent] })],
  args: {
    suggestions: CITIES,
    value: "",
    placeholder: "Start typing a city",
    noMatchesLabel: undefined,
    size: "medium",
    disabled: false,
    invalid: false,
    required: false,
  },
  argTypes: {
    size: { control: "select", options: ["small", "medium", "large"] },
  },
  render: (args) => ({
    props: { ...args },
    template: `
      <div class="flex max-w-90 flex-col gap-3 pb-70">
        <fast-autocomplete
          [(value)]="value"
          [suggestions]="suggestions"
          [placeholder]="placeholder"
          [noMatchesLabel]="noMatchesLabel"
          [size]="size"
          [disabled]="disabled"
          [invalid]="invalid"
          [required]="required"
          aria-label="City"
        />
        <code class="text-caption text-fg-secondary">value: "{{ value }}"</code>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastAutocompleteComponent>;

/** Free-text input with live suggestion completion; any custom value stays accepted. */
export const Playground: Story = {};

/** Three field sizes (`small`, `medium`, `large`) matching all other form controls. */
export const Sizes: Story = {
  render: () => ({
    props: { cities: CITIES, sm: "", md: "", lg: "" },
    template: `
      <div class="flex max-w-90 flex-col gap-3 pb-52">
        <fast-autocomplete size="small" [(value)]="sm" [suggestions]="cities" placeholder="Small" aria-label="Small city" />
        <fast-autocomplete size="medium" [(value)]="md" [suggestions]="cities" placeholder="Medium" aria-label="Medium city" />
        <fast-autocomplete size="large" [(value)]="lg" [suggestions]="cities" placeholder="Large" aria-label="Large city" />
      </div>
    `,
  }),
};

/** `noMatchesLabel` keeps the popup open with an empty-state hint when nothing matches; without it the popup closes. */
export const WithNoMatchesText: Story = {
  args: { noMatchesLabel: "No suggestion" },
};

/** Marks the combobox invalid with `aria-invalid="true"` and error border styling. */
export const Invalid: Story = {
  args: { invalid: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("combobox", { name: "City" })).toHaveAttribute("aria-invalid", "true");
  },
};

/** Disabled state prevents editing and never opens the suggestion popup. */
export const Disabled: Story = {
  args: { disabled: true, value: "Lisbon" },
};

/** Tab focuses the input; ArrowDown and ArrowUp move through suggestions, Enter accepts one, and Escape closes the list. */
export const Keyboard: Story = {
  ...keyboardFocus("input"),
};

/** Typing filters matching suggestions, clicking accepts one, non-matching free text stays intact, and Escape dismisses. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("combobox", { name: "City" });

    await userEvent.type(input, "li");
    const list = await findOpenPopup("listbox");
    // Berlin, Dublin, and Lisbon contain "li".
    await waitFor(() => expect(within(list).getAllByRole("option")).toHaveLength(3));
    await userEvent.click(within(list).getByRole("option", { name: "Lisbon" }));
    await expect(input).toHaveValue("Lisbon");
    await expect(canvas.getByText('value: "Lisbon"')).toBeVisible();
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());

    await userEvent.clear(input);
    await userEvent.type(input, "Gotham");
    await expect(input).toHaveValue("Gotham");
    await expect(canvas.getByText('value: "Gotham"')).toBeVisible();
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
  },
};
