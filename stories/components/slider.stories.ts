import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, within } from "storybook/test";
import { FastSliderComponent } from "@primecoderin/fast-ui-angular";
import { keyboardFocus } from "../keyboard";

const formatValue = (value: number | readonly number[]) => JSON.stringify(value);

const meta: Meta<FastSliderComponent> = {
  title: "Components/Slider",
  component: FastSliderComponent,
  decorators: [moduleMetadata({ imports: [FastSliderComponent] })],
  args: {
    value: 40,
    min: 0,
    max: 100,
    step: 1,
    largeStep: 10,
    range: false,
    showValue: false,
    disabled: false,
    invalid: false,
    ariaLabel: "Volume",
    thumbLabels: undefined,
    getValueText: undefined,
    ariaDescribedBy: undefined,
  },
  argTypes: {
    min: { control: "number" },
    max: { control: "number" },
    step: { control: "number" },
    largeStep: { control: "number" },
    range: { control: "boolean" },
    showValue: { control: "boolean" },
    disabled: { control: "boolean" },
    invalid: { control: "boolean" },
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel, formatValue },
    template: `
      <div class="flex max-w-90 flex-col gap-3">
        <fast-slider
          [(value)]="value"
          [min]="min"
          [max]="max"
          [step]="step"
          [largeStep]="largeStep"
          [range]="range"
          [showValue]="showValue"
          [disabled]="disabled"
          [invalid]="invalid"
          [thumbLabels]="thumbLabels"
          [getValueText]="getValueText"
          [aria-label]="ariaLabelText"
          [aria-describedby]="ariaDescribedBy"
        />
        <code class="text-caption text-fg-secondary">value: {{ formatValue(value) }}</code>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastSliderComponent>;

/** Single-thumb slider with pointer capture, RTL direction awareness, and keyboard stepping. */
export const Playground: Story = {};

/** Built-in header displaying the slider label and live tabular numeric readout (`showValue`). */
export const WithValueReadout: Story = {
  args: {
    value: 65,
    showValue: true,
    ariaLabel: "Threshold",
  },
};

/** An array value (or `range: true`) renders two independent thumbs named via `thumbLabels`. */
export const Range: Story = {
  args: {
    range: true,
    value: [20, 60],
    thumbLabels: ["Minimum price", "Maximum price"] as const,
    ariaLabel: undefined,
  },
};

/** Custom `min`, `max`, `step`, and `getValueText` for human-readable screen reader announcements. */
export const Stepped: Story = {
  args: {
    value: 15,
    min: 0,
    max: 30,
    step: 5,
    largeStep: 10,
    ariaLabel: "Distance",
    getValueText: (val: number) => `${val} km`,
  },
};

/** Disabled slider suppresses pointer dragging and keyboard stepping. */
export const Disabled: Story = {
  args: { disabled: true, value: 40 },
};

/**
 * `invalid` marks the slider thumb `aria-invalid="true"`, and `aria-describedby` links it to the error message
 * rendered below the control.
 */
export const Invalid: Story = {
  render: () => ({
    props: { value: 95, formatValue },
    template: `
      <div class="flex max-w-90 flex-col gap-2">
        <fast-slider
          [(value)]="value"
          [invalid]="true"
          aria-label="Volume"
          aria-describedby="slider-volume-error"
        />
        <p id="slider-volume-error" class="m-0 text-caption text-error-text">
          Keep the volume under 90 to protect your hearing.
        </p>
        <code class="text-caption text-fg-secondary">value: {{ formatValue(value) }}</code>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const thumb = canvas.getByRole("slider", { name: "Volume" });
    await expect(thumb).toHaveAttribute("aria-invalid", "true");
    await expect(thumb).toHaveAccessibleDescription("Keep the volume under 90 to protect your hearing.");
  },
};

/** In a range slider, both thumbs expose `aria-invalid` and share the error description. */
export const InvalidRange: Story = {
  tags: ["!autodocs"],
  render: () => ({
    props: {
      value: [20, 60] as readonly number[],
      thumbLabels: ["Minimum price", "Maximum price"] as readonly [string, string],
    },
    template: `
      <div class="flex max-w-90 flex-col gap-2">
        <fast-slider
          [(value)]="value"
          [range]="true"
          [invalid]="true"
          [thumbLabels]="thumbLabels"
          aria-describedby="slider-price-error"
        />
        <p id="slider-price-error" class="m-0 text-caption text-error-text">
          Choose a range of at least 10.
        </p>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const name of ["Minimum price", "Maximum price"]) {
      const thumb = canvas.getByRole("slider", { name });
      await expect(thumb).toHaveAttribute("aria-invalid", "true");
      await expect(thumb).toHaveAccessibleDescription("Choose a range of at least 10.");
    }
  },
};

/** Tab moves to the thumb. Arrow keys step by `step`, Page Up / Page Down by `largeStep`, Home and End jump to the bounds. */
export const Keyboard: Story = { ...keyboardFocus('[role="slider"]') };

/** Keyboard stepping updates `aria-valuenow` and the bound value across Arrow, Page, Home, and End keys. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const thumb = canvas.getByRole("slider", { name: "Volume" });
    await expect(thumb).toHaveAttribute("aria-valuenow", "40");
    thumb.focus();
    await userEvent.keyboard("{ArrowUp}{ArrowUp}");
    await expect(thumb).toHaveAttribute("aria-valuenow", "42");
    await expect(canvas.getByText("value: 42")).toBeVisible();

    await userEvent.keyboard("{PageUp}");
    await expect(thumb).toHaveAttribute("aria-valuenow", "52");

    await userEvent.keyboard("{End}");
    await expect(thumb).toHaveAttribute("aria-valuenow", "100");

    await userEvent.keyboard("{Home}");
    await expect(thumb).toHaveAttribute("aria-valuenow", "0");
    await expect(canvas.getByText("value: 0")).toBeVisible();
  },
};

/** The two thumbs of a range slider move independently and each keeps its own accessible name. */
export const RangeInteractions: Story = {
  ...Range,
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const minimum = canvas.getByRole("slider", { name: "Minimum price" });
    const maximum = canvas.getByRole("slider", { name: "Maximum price" });

    minimum.focus();
    await userEvent.keyboard("{ArrowUp}");
    await expect(minimum).toHaveAttribute("aria-valuenow", "21");
    await expect(canvas.getByText("value: [21,60]")).toBeVisible();

    maximum.focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(maximum).toHaveAttribute("aria-valuenow", "59");
    await expect(canvas.getByText("value: [21,59]")).toBeVisible();
  },
};
