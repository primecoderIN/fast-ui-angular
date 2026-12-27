import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { expect, within } from "storybook/test";
import { FastCardComponent } from "@primecoderin/fast-ui-angular";
import { FastSparklineComponent } from "@primecoderin/fast-ui-angular/charts";

const meta: Meta<FastSparklineComponent> = {
  title: "Patterns/Charts/Sparkline",
  component: FastSparklineComponent,
  decorators: [moduleMetadata({ imports: [FastSparklineComponent, FastCardComponent] })],
  args: {
    values: [3, 5, 4, 8, 6, 9, 12],
    width: 96,
    height: 32,
    color: "var(--fast-chart-1)",
    fill: false,
    ariaLabel: "Sales, last 7 days: rising",
  },
  argTypes: {
    variant: { control: "select", options: [undefined, "line", "area"] },
  },
  render: ({ ariaLabel, ...rest }) => ({
    props: { ...rest, ariaLabelText: ariaLabel },
    template: `
      <fast-sparkline
        [values]="values"
        [width]="width"
        [height]="height"
        [color]="color"
        [variant]="variant"
        [fill]="fill"
        [aria-label]="ariaLabelText"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<FastSparklineComponent>;

/** Compact inline SVG trend line (`role="img"`) scaled cleanly to its min/max data range. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const image = canvas.getByRole("img", { name: "Sales, last 7 days: rising" });
    await expect(image.querySelector("path")?.getAttribute("d")).toBe(
      "M0 100 L16.67 77.78 L33.33 88.89 L50 44.44 L66.67 66.67 L83.33 33.33 L100 0",
    );
    await expect(image.querySelector("path")?.getAttribute("stroke")).toBe("var(--fast-chart-1)");
  },
};

/** `variant="area"` adds a soft translucent fill beneath the trend line. */
export const Area: Story = {
  args: { variant: "area" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("img").querySelectorAll("path")).toHaveLength(2);
  },
};

/** Falling trend coloured with the semantic error tone token (`--fast-tone-error-solid`). */
export const Falling: Story = {
  args: {
    values: [12, 9, 10, 6, 4, 2],
    color: "var(--fast-tone-error-solid)",
    ariaLabel: "Returns, last 6 days: falling",
  },
};

/** Larger dimensions (`160×48`) for detail drawers and summary headers. */
export const Bigger: Story = {
  args: { width: 160, height: 48 },
};

/** Inline inside a KPI card alongside headline metrics without taking extra flow height. */
export const InACard: Story = {
  render: () => ({
    template: `
      <div class="max-w-sm">
        <fast-card>
          <div class="flex items-center justify-between gap-6">
            <div>
              <p class="m-0 text-caption text-fg-secondary">Orders this week</p>
              <p class="m-0 text-h3 font-semibold text-fg tabular-nums">1,284</p>
            </div>
            <fast-sparkline
              [values]="[3, 5, 4, 8, 6, 9, 12]"
              aria-label="Orders, last 7 days: rising"
              variant="area"
            />
          </div>
        </fast-card>
      </div>
    `,
  }),
};
