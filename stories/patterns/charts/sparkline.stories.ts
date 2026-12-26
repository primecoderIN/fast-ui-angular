import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastSparklineComponent } from "@primecoderin/fast-ui-angular/charts";

const meta: Meta<FastSparklineComponent> = {
  title: "Patterns/Charts/Sparkline",
  component: FastSparklineComponent,
  decorators: [moduleMetadata({ imports: [FastSparklineComponent] })],
  args: { values: [12, 18, 15, 24, 21, 32, 41], width: 180, height: 44, fill: true },
  render: (args) => ({
    props: args,
    template: `<fast-sparkline [values]="values" [width]="width" [height]="height" [fill]="fill" />`,
  }),
};

export default meta;
type Story = StoryObj<FastSparklineComponent>;

export const Playground: Story = {};

export const DownwardTrend: Story = {
  render: () => ({
    template: `<fast-sparkline [values]="[40, 35, 38, 29, 26, 30, 22]" [width]="180" [height]="44" color="var(--fast-error-solid)" />`,
  }),
};
