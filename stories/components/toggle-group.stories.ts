import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { Bold, Italic, Underline } from "lucide";
import { expect, userEvent, within } from "storybook/test";
import { FastToggleGroupComponent, type ToggleGroupItem } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

const TEXT_ITEMS: readonly ToggleGroupItem[] = [
  { value: "bold", label: "Bold" },
  { value: "italic", label: "Italic" },
  { value: "underline", label: "Underline" },
];

const ICON_ITEMS: readonly ToggleGroupItem[] = [
  { value: "bold", label: "Bold", icon: Bold, hideLabel: true },
  { value: "italic", label: "Italic", icon: Italic, hideLabel: true },
  { value: "underline", label: "Underline", icon: Underline, hideLabel: true },
];

const formatValue = (value: readonly string[]) => JSON.stringify(value);
const layer = (element: Element) => Number.parseInt(getComputedStyle(element).zIndex, 10) || 0;

const meta: Meta<FastToggleGroupComponent> = {
  title: "Components/ToggleGroup",
  component: FastToggleGroupComponent,
  decorators: [moduleMetadata({ imports: [FastToggleGroupComponent] })],
  args: {
    items: TEXT_ITEMS,
    value: ["bold"],
    multiple: false,
    size: "medium",
    disabled: false,
    ariaLabel: "Text style",
  },
  argTypes: {
    multiple: { control: "boolean" },
    size: { control: "select", options: ["small", "medium", "large"] },
    disabled: { control: "boolean" },
    ariaLabel: { control: "text" },
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel, formatValue },
    template: `
      <div class="flex flex-col gap-3">
        <fast-toggle-group
          [items]="items"
          [(value)]="value"
          [multiple]="multiple"
          [size]="size"
          [disabled]="disabled"
          [aria-label]="ariaLabelText"
        />
        <code class="text-caption text-fg-secondary">value: {{ formatValue(value) }}</code>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastToggleGroupComponent>;

/** Single-selection toggle group by default: pressing another option releases the first, and pressing the active option clears it. */
export const Playground: Story = {};

/** `multiple: true` allows any combination of items to remain pressed simultaneously. */
export const Multiple: Story = {
  args: { multiple: true, value: ["bold", "italic"] },
};

/** `hideLabel: true` renders square icon-only buttons while preserving each item's `label` as `aria-label`. */
export const IconsOnly: Story = {
  args: {
    multiple: true,
    items: ICON_ITEMS,
    value: ["bold", "italic"],
  },
};

/** Compact `small` height for dense editor toolbars. */
export const Small: Story = {
  args: { size: "small", value: ["italic"] },
};

/** Roomier `large` height matching large buttons. */
export const Large: Story = {
  args: { size: "large", value: ["bold"] },
};

/** Disabled toggle group dims all buttons and suppresses clicks and keyboard navigation. */
export const Disabled: Story = {
  args: { disabled: true, value: ["bold"] },
};

/** Tab enters the group at the active stop; arrow keys, Home, and End move focus; Space or Enter toggles. */
export const Keyboard: Story = { ...keyboardFocus("button") };

/** Single-select mode keeps at most one button pressed and lets clicking the active button clear the selection. */
export const SingleInteractions: Story = {
  tags: ["!autodocs"],
  args: { value: [] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const bold = canvas.getByRole("button", { name: "Bold" });
    const italic = canvas.getByRole("button", { name: "Italic" });

    await userEvent.click(bold);
    await expect(canvas.getByText('value: ["bold"]')).toBeVisible();

    await userEvent.click(italic);
    await expect(bold).toHaveAttribute("aria-pressed", "false");
    await expect(italic).toHaveAttribute("aria-pressed", "true");
    await expect(canvas.getByText('value: ["italic"]')).toBeVisible();

    await userEvent.click(italic);
    await expect(canvas.getByText("value: []")).toBeVisible();
  },
};

/** With `multiple: true`, each button toggles independently without affecting its neighbours. */
export const MultipleInteractions: Story = {
  ...Multiple,
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Underline" }));
    await expect(canvas.getByText('value: ["bold","italic","underline"]')).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Bold" }));
    await expect(canvas.getByText('value: ["italic","underline"]')).toBeVisible();
  },
};

/** The keyboard-focused item stacks above pressed neighbours (`focus-visible:z-2` > `data-pressed:z-1`) so its focus ring is never clipped. */
export const FocusRingInteractions: Story = {
  tags: ["!autodocs"],
  args: { value: ["italic"] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    const focused = document.activeElement;
    if (!focused) throw new Error("Tab did not focus an item");
    for (const item of canvas.getAllByRole("button").filter((button) => button !== focused)) {
      await expect(layer(focused)).toBeGreaterThan(layer(item));
    }
  },
};
