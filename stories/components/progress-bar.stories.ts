import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, within } from "storybook/test";
import { FastProgressBarComponent, type ProgressTone } from "@primecoderin/fast-ui-angular";

const TONES: readonly ProgressTone[] = ["primary", "success", "warning", "error"];

const meta: Meta<FastProgressBarComponent> = {
  title: "Components/ProgressBar",
  component: FastProgressBarComponent,
  decorators: [moduleMetadata({ imports: [FastProgressBarComponent] })],
  args: {
    ariaLabel: "Loading",
    value: undefined,
    max: 100,
    tone: "brand",
    size: "medium",
    showLabel: false,
    displayValue: undefined,
    valueText: undefined,
  },
  argTypes: {
    value: { control: { type: "number", min: 0, max: 100 } },
    max: { control: { type: "number", min: 1 } },
    tone: { control: "select", options: ["brand", "primary", "success", "warning", "error"] },
    size: { control: "select", options: ["thin", "small", "medium", "large"] },
    showLabel: { control: "boolean" },
    displayValue: { control: "text" },
    valueText: { control: "text" },
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <div class="max-w-120">
        <fast-progress-bar
          [value]="value"
          [max]="max"
          [tone]="tone"
          [size]="size"
          [showLabel]="showLabel"
          [displayValue]="displayValue"
          [valueText]="valueText"
          [aria-label]="ariaLabelText"
        />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastProgressBarComponent>;

/**
 * Indeterminate: the block slides the way the text runs, so it reverses in right-to-left. With reduced motion
 * the block stays still and the whole bar shows, faded.
 */
export const Playground: Story = {};

/** With a numeric `value`, the bar fills determinately from 0 to `max` and can show its label and formatted value. */
export const Determinate: Story = {
  args: {
    ariaLabel: "Uploading invoices",
    value: 64,
    showLabel: true,
    displayValue: "64%",
  },
};

/** Semantic tones for active, completed, caution, and failed progress. */
export const Tones: Story = {
  render: () => ({
    props: { tones: TONES },
    template: `
      <div class="flex max-w-120 flex-col gap-4">
        @for (tone of tones; track tone; let i = $index) {
          <fast-progress-bar
            [aria-label]="'Status: ' + tone"
            [value]="(i + 1) * 25"
            [tone]="tone"
            [showLabel]="true"
            [displayValue]="(i + 1) * 25 + '%'"
          />
        }
      </div>
    `,
  }),
};

/** Track thicknesses: `thin` (2px), `medium` (6px), and `large` (10px). */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div class="flex max-w-120 flex-col gap-4">
        <fast-progress-bar aria-label="Thin" [value]="45" size="thin" [showLabel]="true" />
        <fast-progress-bar aria-label="Medium" [value]="65" size="medium" [showLabel]="true" />
        <fast-progress-bar aria-label="Large" [value]="85" size="large" [showLabel]="true" />
      </div>
    `,
  }),
};

/** Along the top edge of a card while its content refreshes. */
export const InACard: Story = {
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <div class="max-w-120 overflow-hidden rounded-lg border border-line bg-surface">
        <fast-progress-bar [value]="value" [tone]="tone" size="thin" [aria-label]="ariaLabelText" />
        <p class="m-0 p-5 text-body-sm text-fg-secondary">Refreshing the list.</p>
      </div>
    `,
  }),
};

/** `valueText` is what a screen reader says in place of a value, in the app's language. */
export const WithValueText: Story = {
  args: { ariaLabel: "Loading", valueText: "Refreshing the list" },
};

/**
 * Checks both indeterminate and determinate semantics: an indeterminate bar emits no numeric value attributes,
 * while a determinate bar exposes clamped `aria-valuenow` and `aria-valuemax`.
 */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <div class="flex max-w-120 flex-col gap-4">
        <fast-progress-bar [aria-label]="ariaLabelText" />
        <fast-progress-bar aria-label="Saving" valueText="Saving the changes" />
        <fast-progress-bar
          aria-label="Exporting rows"
          [value]="3"
          [max]="5"
          [showLabel]="true"
          displayValue="3 / 5"
          valueText="3 of 5 files exported"
        />
        <fast-progress-bar aria-label="Clamped" [value]="150" [max]="100" />
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const plain = canvas.getByRole("progressbar", { name: "Loading" });
    await expect(plain).not.toHaveAttribute("aria-valuetext");
    await expect(plain).not.toHaveAttribute("aria-valuenow");

    await expect(canvas.getByRole("progressbar", { name: "Saving" })).toHaveAttribute(
      "aria-valuetext",
      "Saving the changes",
    );

    const determinate = canvas.getByRole("progressbar", { name: "Exporting rows" });
    await expect(determinate).toHaveAttribute("aria-valuenow", "3");
    await expect(determinate).toHaveAttribute("aria-valuemax", "5");
    await expect(determinate).toHaveAttribute("aria-valuetext", "3 of 5 files exported");
    await expect(canvas.getByText("3 / 5")).toBeVisible();

    const clamped = canvas.getByRole("progressbar", { name: "Clamped" });
    await expect(clamped).toHaveAttribute("aria-valuenow", "100");
  },
};
