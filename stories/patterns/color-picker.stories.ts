import { ChangeDetectionStrategy, Component, input, linkedSignal } from "@angular/core";
import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { FastColorPickerComponent, type ColorPickerLabels, type FieldSize } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";
import { findOpenPopup } from "../popup";

const LABELS: ColorPickerLabels = {
  choose: "Choose a colour",
  area: "Saturation and brightness",
  areaValue: (saturation: number, brightness: number) =>
    `Saturation ${String(saturation)}%, brightness ${String(brightness)}%`,
  hue: "Hue",
  hex: "Hex colour",
  swatches: "Colour swatches",
};

const SWATCHES: readonly string[] = ["#ef4444", "#f59e0b", "#10b981", "#3b82f6", "#6d28d9", "#111827"];

@Component({
  selector: "sb-color-picker-host",
  imports: [FastColorPickerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-60 flex-col gap-3 pb-95">
      <fast-color-picker
        [(value)]="value"
        [swatches]="swatches()"
        [labels]="labels"
        [placeholder]="placeholder()"
        [size]="size()"
        [disabled]="disabled()"
        [invalid]="invalid()"
        aria-label="Brand colour"
      />
      <code class="text-caption text-fg-secondary">value: "{{ value() }}"</code>
    </div>
  `,
})
class ColorPickerStoryHostComponent {
  readonly initialValue = input<string>("#6d28d9");
  readonly swatches = input<readonly string[]>(SWATCHES);
  readonly placeholder = input<string | undefined>(undefined);
  readonly size = input<FieldSize>("medium");
  readonly disabled = input<boolean>(false);
  readonly invalid = input<boolean>(false);

  protected readonly labels = LABELS;
  protected readonly value = linkedSignal(() => this.initialValue());
}

const meta: Meta<FastColorPickerComponent> = {
  title: "Patterns/ColorPicker",
  component: FastColorPickerComponent,
  decorators: [moduleMetadata({ imports: [FastColorPickerComponent, ColorPickerStoryHostComponent] })],
  args: {
    value: "#6d28d9",
    swatches: SWATCHES,
    placeholder: undefined,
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
      <sb-color-picker-host
        [initialValue]="value"
        [swatches]="swatches"
        [placeholder]="placeholder"
        [size]="size"
        [disabled]="disabled"
        [invalid]="invalid"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastColorPickerComponent>;

/** Controlled hex value (`"#6d28d9"`) with portaled 2D saturation/brightness area, hue slider, hex input, and swatches. */
export const Playground: Story = {};

/** Empty value displays the placeholder until a colour is selected. */
export const Empty: Story = {
  args: { value: "", placeholder: "Pick a colour" },
};

/** Passing an empty `swatches` array hides the preset swatch grid while keeping area, hue, and hex editing. */
export const WithoutSwatches: Story = {
  args: { swatches: [] },
};

/** Compact trigger sizing (`size="small"`) for dense inspector panels and toolbars. */
export const Small: Story = {
  args: { size: "small" },
};

/** Marks the colour picker trigger invalid with error border styling. */
export const Invalid: Story = {
  args: { invalid: true },
};

/** Disabled state prevents opening the popover dialog. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Enter or Space opens the panel with focus on the colour area; arrows adjust saturation/brightness (Shift for 10% steps), and Tab reaches hue, hex, and swatches. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** Hex editing (with invalid blur revert), swatch selection, 2D colour board arrows, hue slider, and Escape dismissal all update the bound colour. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Brand colour: #6d28d9" });
    await userEvent.click(trigger);
    const panel = await findOpenPopup("dialog", { name: "Choose a colour" });
    const inPanel = within(panel);

    const hex = inPanel.getByRole("textbox", { name: "Hex colour" });
    await userEvent.clear(hex);
    await userEvent.type(hex, "#ff0000");
    await expect(canvas.getByText('value: "#ff0000"')).toBeVisible();

    await userEvent.clear(hex);
    await userEvent.type(hex, "zzz");
    await expect(hex).toHaveAttribute("aria-invalid", "true");
    await userEvent.tab();
    await expect(hex).toHaveValue("#ff0000");

    await userEvent.click(inPanel.getByRole("button", { name: "#10b981" }));
    await expect(canvas.getByText('value: "#10b981"')).toBeVisible();
    await expect(inPanel.getByRole("button", { name: "#10b981" })).toHaveAttribute("aria-pressed", "true");

    const area = inPanel.getByRole("slider", { name: "Saturation and brightness" });
    area.focus();
    const before = Number(area.getAttribute("aria-valuenow"));
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    await expect(Number(area.getAttribute("aria-valuenow"))).toBe(before - 2);
    await expect(area).toHaveAttribute("aria-valuetext", expect.stringMatching(/^Saturation \d+%, brightness \d+%$/));

    const hue = inPanel.getByRole("slider", { name: "Hue" });
    hue.focus();
    await userEvent.keyboard("{Home}");
    await expect(hue).toHaveValue("0");
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await expect(hue).toHaveValue("2");
    await userEvent.keyboard("{ArrowLeft}");
    await expect(hue).toHaveValue("1");

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  },
};

/** Duplicate swatches written in different letter cases (`"#10B981"`, `"#10b981"`) are deduplicated automatically. */
export const RepeatedSwatches: Story = {
  tags: ["!autodocs"],
  args: { swatches: ["#10B981", "#10b981", "#3b82f6", "#3B82F6"] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Brand colour: #6d28d9" }));
    const panel = await findOpenPopup("dialog", { name: "Choose a colour" });
    const swatches = within(panel).getAllByRole("button");
    await expect(swatches.map((s) => s.getAttribute("aria-label"))).toEqual(["#10b981", "#3b82f6"]);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  },
};
