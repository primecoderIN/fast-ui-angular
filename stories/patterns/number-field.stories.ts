import { moduleMetadata, type Meta, type StoryObj } from "@analogjs/storybook-angular";
import { FastNumberFieldComponent } from "@primecoderin/fast-ui-angular";

const meta: Meta<FastNumberFieldComponent> = {
  title: "Patterns/NumberField",
  component: FastNumberFieldComponent,
  decorators: [moduleMetadata({ imports: [FastNumberFieldComponent] })],
  args: { value: 12, min: 1, max: 100, step: 1 },
  render: (args) => ({
    props: args,
    template: `<div class="max-w-xs"><fast-number-field [(value)]="value" [min]="min" [max]="max" [step]="step" aria-label="Seats" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<FastNumberFieldComponent>;

export const Playground: Story = {};
