import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, userEvent, within } from "storybook/test";
import { FastRatingComponent } from "@primecoderin/fast-ui-angular";
import { keyboardFocus, readingKeys } from "../keyboard";

const getValueLabel = (value: number, max: number) => `${String(value)} of ${String(max)} stars`;

const meta: Meta<FastRatingComponent> = {
  title: "Components/Rating",
  component: FastRatingComponent,
  decorators: [moduleMetadata({ imports: [FastRatingComponent] })],
  args: {
    ariaLabel: "Rate this order",
    value: 3,
    max: 5,
    size: "medium",
    readonly: false,
    disabled: false,
    clearable: false,
    invalid: false,
    getValueLabel,
  },
  argTypes: {
    value: { control: { type: "number", min: 0, max: 10 } },
    max: { control: { type: "number", min: 1, max: 10 } },
    size: { control: "select", options: ["small", "medium", "large"] },
    readonly: { control: "boolean" },
    disabled: { control: "boolean" },
    clearable: { control: "boolean" },
    invalid: { control: "boolean" },
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <div class="flex flex-col gap-3">
        <fast-rating
          [(value)]="value"
          [max]="max"
          [size]="size"
          [readonly]="readonly"
          [disabled]="disabled"
          [clearable]="clearable"
          [invalid]="invalid"
          [getValueLabel]="getValueLabel"
          [aria-label]="ariaLabelText"
        />
        <code class="text-caption text-fg-secondary">value: {{ value }}</code>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastRatingComponent>;

/** Interactive star rating with roving-tabindex keyboard support and live value readout. */
export const Playground: Story = {};

/** `readonly` shows a rating as an image whose accessible name announces the current score. */
export const ReadOnly: Story = {
  args: { readonly: true, value: 4 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("img", { name: "Rate this order: 4 of 5 stars" })).toBeVisible();
  },
};

/** An interactive rating can be named by an external label (`aria-labelledby`) and described by a hint (`aria-describedby`). */
export const LabelledBy: Story = {
  render: () => ({
    props: { value: 4, getValueLabel },
    template: `
      <div class="flex flex-col gap-1">
        <span id="rating-average-label" class="text-body-sm font-medium text-fg">Average rating</span>
        <fast-rating
          aria-labelledby="rating-average-label"
          aria-describedby="rating-average-hint"
          [(value)]="value"
          [getValueLabel]="getValueLabel"
        />
        <span id="rating-average-hint" class="text-caption text-fg-secondary">From 120 reviews</span>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole("radiogroup", { name: "Average rating" });
    await expect(group).toHaveAccessibleDescription("From 120 reviews");
  },
};

/** Read-only stars sit 2px apart across `small`, `medium`, and `large`. */
export const Sizes: Story = {
  render: () => ({
    props: { sizes: ["small", "medium", "large"] as const, getValueLabel },
    template: `
      <div class="flex flex-col gap-3">
        @for (size of sizes; track size) {
          <fast-rating [aria-label]="size" [size]="size" [value]="3" [readonly]="true" [getValueLabel]="getValueLabel" />
        }
      </div>
    `,
  }),
};

/** Interactive stars provide at least 24px touch targets across all sizes. */
export const ChoosableSizes: Story = {
  render: () => ({
    props: { sizes: ["small", "medium", "large"] as const, getValueLabel },
    template: `
      <div class="flex flex-col gap-3">
        @for (size of sizes; track size) {
          <fast-rating [aria-label]="size" [size]="size" [value]="3" [getValueLabel]="getValueLabel" />
        }
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const targets = Array.from(canvasElement.querySelectorAll<HTMLElement>('button[role="radio"]'));
    await expect(targets).toHaveLength(15);
    for (const target of targets) {
      const box = target.getBoundingClientRect();
      await expect(box.width).toBeGreaterThanOrEqual(24);
      await expect(box.height).toBeGreaterThanOrEqual(24);
    }
  },
};

/** `max` sets how many stars there are. */
export const TenStars: Story = {
  args: { max: 10, value: 7 },
};

/** Disabled stars are dimmed and ignore pointer and keyboard input. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Tab enters the group at the chosen star; the arrow keys, Home, and End move and choose. */
export const Keyboard: Story = { ...keyboardFocus('button[role="radio"][aria-checked="true"]') };

/** A click chooses a star and the arrow keys move the choice in reading order. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const { next, previous } = readingKeys();

    const five = canvas.getByRole("radio", { name: "5 of 5 stars" });
    await userEvent.click(five);
    await expect(canvas.getByText("value: 5")).toBeVisible();
    await expect(five).toHaveAttribute("aria-checked", "true");

    await userEvent.keyboard(previous);
    await expect(canvas.getByText("value: 4")).toBeVisible();
    await expect(canvas.getByRole("radio", { name: "4 of 5 stars" })).toHaveAttribute("aria-checked", "true");

    await userEvent.keyboard(next);
    await expect(canvas.getByText("value: 5")).toBeVisible();
    await expect(five).toHaveAttribute("aria-checked", "true");
  },
};

/** With `clearable`, clicking the chosen star resets the rating back to 0. */
export const ClearableInteractions: Story = {
  tags: ["!autodocs"],
  args: { clearable: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const three = canvas.getByRole("radio", { name: "3 of 5 stars" });
    await userEvent.click(three);
    await expect(canvas.getByText("value: 0")).toBeVisible();
    const radios = canvas.getAllByRole("radio");
    for (const radio of radios) {
      await expect(radio).toHaveAttribute("aria-checked", "false");
    }
  },
};
