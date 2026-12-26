import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect } from "storybook/test";
import { FastAspectRatioComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastAspectRatioComponent> = {
  title: "Components/AspectRatio",
  component: FastAspectRatioComponent,
  decorators: [moduleMetadata({ imports: [FastAspectRatioComponent] })],
  args: { ratio: 16 / 9 },
  argTypes: {
    ratio: { control: { type: "number", min: 0.25, max: 4, step: 0.1 } },
  },
  render: (args) => ({
    props: args,
    template: `
      <div class="max-w-90">
        <fast-aspect-ratio [ratio]="ratio" className="rounded-lg border border-line bg-subtle">
          <div class="flex size-full items-center justify-center text-body-sm font-semibold text-fg-secondary">
            16 : 9
          </div>
        </fast-aspect-ratio>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<FastAspectRatioComponent>;

/** Holds a container to a fixed width-to-height ratio. */
export const Playground: Story = {};

/** Common media ratios side by side. */
export const Ratios: Story = {
  render: () => ({
    props: {
      ratios: [
        { label: "1 : 1", ratio: 1 },
        { label: "4 : 3", ratio: 4 / 3 },
        { label: "16 : 9", ratio: 16 / 9 },
      ],
    },
    template: `
      <div class="grid max-w-160 grid-cols-3 gap-4">
        @for (item of ratios; track item.label) {
          <fast-aspect-ratio [ratio]="item.ratio" className="rounded-lg border border-line bg-subtle">
            <div class="flex size-full items-center justify-center text-body-sm font-semibold text-fg-secondary">
              {{ item.label }}
            </div>
          </fast-aspect-ratio>
        }
      </div>
    `,
  }),
};

/** Verifies the computed aspect ratio geometry and safe fallback for invalid ratios. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: () => ({
    template: `
      <div class="flex gap-4">
        <div class="w-40" data-testid="wide-wrap">
          <fast-aspect-ratio [ratio]="2" className="rounded-md bg-subtle">
            <span class="sr-only">2 to 1 box</span>
          </fast-aspect-ratio>
        </div>
        <div class="w-40" data-testid="invalid-wrap">
          <fast-aspect-ratio [ratio]="0" className="rounded-md bg-subtle">
            <span class="sr-only">Fallback box</span>
          </fast-aspect-ratio>
        </div>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const wideBox = canvasElement.querySelector<HTMLElement>('[data-testid="wide-wrap"] fast-aspect-ratio > div');
    await expect(wideBox).not.toBeNull();
    const wide = wideBox!.getBoundingClientRect();
    await expect(Math.round(wide.width / wide.height)).toBe(2);

    const fallbackBox = canvasElement.querySelector<HTMLElement>(
      '[data-testid="invalid-wrap"] fast-aspect-ratio > div',
    );
    await expect(fallbackBox).not.toBeNull();
    const fallback = fallbackBox!.getBoundingClientRect();
    await expect(Math.round(fallback.width / fallback.height)).toBe(1);
  },
};
