import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastSliderComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastSliderComponent> = {
  title: "Components/Slider",
  component: FastSliderComponent,
  decorators: [moduleMetadata({ imports: [FastSliderComponent] })],
  args: { value: 65, min: 0, max: 100, step: 1, showValue: true, disabled: false },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-md"><fast-slider [(value)]="value" [min]="min" [max]="max" [step]="step" [showValue]="showValue" [disabled]="disabled" aria-label="Threshold" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastSliderComponent>;

export const Playground: Story = {};
export const Disabled: Story = { args: { disabled: true, value: 40 } };
