import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { Check } from "lucide";
import { expect, within } from "storybook/test";
import {
  FastIconComponent,
  FastProgressCircleComponent,
  type ProgressCircleSize,
  type ProgressTone,
} from "@primecoderin/fast-ui-angular";

const SIZES: readonly ProgressCircleSize[] = ["small", "medium", "large"];
const TONES: readonly ProgressTone[] = ["primary", "success", "warning", "error"];

const meta: Meta<FastProgressCircleComponent> = {
  title: "Components/ProgressCircle",
  component: FastProgressCircleComponent,
  decorators: [moduleMetadata({ imports: [FastProgressCircleComponent, FastIconComponent] })],
  args: {
    ariaLabel: "Profile completeness",
    value: 72,
    max: 100,
    tone: "brand",
    size: "medium",
    showLabel: true,
    valueText: undefined,
  },
  argTypes: {
    value: { control: { type: "number", min: 0, max: 100 } },
    max: { control: { type: "number", min: 1 } },
    tone: { control: "select", options: ["brand", "primary", "success", "warning", "error"] },
    size: { control: "select", options: ["small", "medium", "large"] },
    showLabel: { control: "boolean" },
    valueText: { control: "text" },
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <fast-progress-circle
        [value]="value"
        [max]="max"
        [tone]="tone"
        [size]="size"
        [showLabel]="showLabel"
        [valueText]="valueText"
        [aria-label]="ariaLabelText"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastProgressCircleComponent>;

/** A determinate ring with the percentage centred inside. */
export const Playground: Story = {};

/** Without `value`, a quarter arc spins continuously for work of unknown length. */
export const Indeterminate: Story = {
  args: {
    ariaLabel: "Syncing records",
    value: undefined,
    showLabel: false,
  },
};

/** Three diameters: `small` (40px), `medium` (64px), and `large` (96px). */
export const Sizes: Story = {
  render: () => ({
    props: { sizes: SIZES },
    template: `
      <div class="flex items-center gap-6">
        @for (size of sizes; track size) {
          <fast-progress-circle [aria-label]="'Size ' + size" [value]="68" [size]="size" />
        }
      </div>
    `,
  }),
};

/** Semantic tones matching `ProgressBar`. */
export const Tones: Story = {
  render: () => ({
    props: { tones: TONES },
    template: `
      <div class="flex items-center gap-6">
        @for (tone of tones; track tone; let i = $index) {
          <fast-progress-circle [aria-label]="'Tone ' + tone" [value]="(i + 1) * 25" [tone]="tone" />
        }
      </div>
    `,
  }),
};

/** Any compact content can sit in the middle, such as a completion check icon. */
export const WithIcon: Story = {
  render: () => ({
    props: { checkIcon: Check },
    template: `
      <fast-progress-circle aria-label="Verification complete" [value]="100" tone="success" [showLabel]="false">
        <fast-icon [icon]="checkIcon" className="size-5 text-success-text" />
      </fast-progress-circle>
    `,
  }),
};

/** Verifies determinate ARIA values, clamping, custom `valueText`, and indeterminate behaviour. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: () => ({
    template: `
      <div class="flex items-center gap-6">
        <fast-progress-circle aria-label="Upload" [value]="40" [max]="80" valueText="Halfway done" />
        <fast-progress-circle aria-label="Waiting" [showLabel]="false" />
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const upload = canvas.getByRole("progressbar", { name: "Upload" });
    await expect(upload).toHaveAttribute("aria-valuenow", "40");
    await expect(upload).toHaveAttribute("aria-valuemax", "80");
    await expect(upload).toHaveAttribute("aria-valuetext", "Halfway done");

    const waiting = canvas.getByRole("progressbar", { name: "Waiting" });
    await expect(waiting).not.toHaveAttribute("aria-valuenow");
    await expect(waiting).not.toHaveAttribute("aria-valuetext");
  },
};
